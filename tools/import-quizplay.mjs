#!/usr/bin/env node
// Brings quizplay's projects into the content tree.
//
//   node tools/import-quizplay.mjs [path-to-quizplay/public/projects]
//
// Re-runnable, like tools/import-wiki.mjs: everything it writes carries
// `source: quizplay/<project>/...` and is rebuilt on each run; nothing else is touched.
// Run it after import-wiki.mjs (its games may go into folders that import made).
// Settings: tools/quizplay-import.json.
//
//   a game of type "lesson"   → a lesson (.lesson.md): each page becomes a "## title" section
//   any other game            → a game (.game.json); `settings` move to the top level
//   a project                 → "dest": a container for the project, a sub-container per subject
//                               "subjects": each subject's items go straight into an existing
//                               folder (the matching chapter of a guide)
// Ids get the project's prefix (`docker-quiz` → `devops-docker-quiz`), so they never
// clash with the rest of the site.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TREE = join(ROOT, 'content', 'tree');
const cfg = JSON.parse(readFileSync(join(ROOT, 'tools', 'quizplay-import.json'), 'utf8'));
const SRC = process.argv[2] || join(ROOT, cfg.source);
const MARK = 'quizplay/';
const pad = (n) => String(n).padStart(2, '0');
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));

// ---------- clean the previous run ----------
const dirs = [];
(function clean(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name.startsWith('_') || e.name === 'plan') continue;
      const meta = join(full, '_container.json');
      if (existsSync(meta) && String(json(meta).source || '').startsWith(MARK)) { rmSync(meta); dirs.push(full); }
      clean(full);
    } else if (e.name.endsWith('.game.json') && String(json(full).source || '').startsWith(MARK)) rmSync(full);
    else if (/\.(lesson|summary)\.md$|^_intro\.md$/.test(e.name) && new RegExp(`^source: ${MARK}`, 'm').test(readFileSync(full, 'utf8'))) rmSync(full);
  }
})(TREE);
for (const d of dirs.reverse()) if (!readdirSync(d).length) rmSync(d, { recursive: true });

// ---------- write ----------
const count = { containers: 0, lessons: 0, games: 0 };
// quizplay's own addresses (#/p/<project>, #/p/<project>/s/<subject>, #/play/<project>/<game>,
// #/mix/...) as aliases "qp/...", in one file the index reads. tools/quizplay-redirect.html
// sends the old quizplay site's links here.
const aliases = {};
const idFor = (prefix, id) => (id.startsWith(prefix + '-') ? id : `${prefix}-${id}`);

// A lesson game: pages of { title, text } → one Markdown lesson.
function lessonMd(id, title, game, src, lang) {
  const pages = (game.questions || []).map((p) => `${p.title ? `## ${p.title}\n\n` : ''}${String(p.text).trim()}\n`);
  const fm = [`id: ${id}`, `title: ${title}`, lang && lang !== 'he' && `lang: ${lang}`, `source: ${src}`].filter(Boolean);
  return `---\n${fm.join('\n')}\n---\n# ${game.title || title}\n\n${pages.join('\n')}`;
}

// A quizplay game file → a game here: settings at the top level, the project's language kept.
function gameJson(id, entry, game, src, lang) {
  const { $schema, settings = {}, questions, ...rest } = game;
  return {
    id, ...rest, title: entry.title || game.title, ...settings,
    ...(lang && lang !== 'he' && { lang }),
    ...(entry.icon && { emoji: entry.icon }),
    source: src,
    questions,
  };
}

// Items of one subject, written into `dir` numbered from `start`.
function writeItems(dir, project, prefix, subject, start, lang) {
  subject.games.forEach((g, i) => {
    const file = join(SRC, project, g.file);
    const game = json(file);
    const id = idFor(prefix, g.id);
    const src = `${MARK}${project}/${g.file}`;
    const num = pad(start + i);
    aliases[`qp/play/${project}/${g.id}`] = id;
    if ((g.type || game.type) === 'lesson') {
      writeFileSync(join(dir, `${num}-${id}.lesson.md`), lessonMd(id, g.title || game.title, game, src, lang));
      count.lessons++;
    } else {
      writeFileSync(join(dir, `${num}-${id}.game.json`), JSON.stringify(gameJson(id, g, { type: g.type, ...game }, src, lang), null, 2) + '\n');
      count.games++;
    }
  });
}

function container(dir, meta) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, '_container.json'), JSON.stringify(meta, null, 2) + '\n');
  count.containers++;
}

for (const [project, opt] of Object.entries(cfg.projects)) {
  const p = json(join(SRC, project, 'project.json'));
  const src = `${MARK}${project}`;
  const lang = p.lang;
  if (opt.dest) {
    const dir = join(TREE, opt.dest);
    container(dir, { id: `${opt.prefix}-games`, title: p.title, emoji: p.icon || '🎯', description: p.description, ...(lang !== 'he' && { lang }), source: src });
    aliases[`qp/p/${project}`] = aliases[`qp/mix/${project}`] = aliases[`qp/mistakes/${project}`] = aliases[`qp/review/${project}`] = `${opt.prefix}-games`;
    if (p.notice) writeFileSync(join(dir, '_intro.md'), `---\nsource: ${src}\n---\n> ⚠️ ${p.notice}\n`);
    p.subjects.forEach((s, i) => {
      const sdir = join(dir, `${pad(i + 1)}-${s.id}`);
      container(sdir, { id: idFor(opt.prefix, s.id), title: s.title, emoji: s.icon || '🎯', ...(s.description && { description: s.description }), ...(lang !== 'he' && { lang }), source: `${src}/${s.id}` });
      aliases[`qp/p/${project}/s/${s.id}`] = aliases[`qp/mix/${project}/${s.id}`] = idFor(opt.prefix, s.id);
      writeItems(sdir, project, opt.prefix, s, 1, lang);
    });
  } else {
    // Straight into existing folders, after what is already there (numbered from 70).
    const used = {};
    for (const s of p.subjects) {
      const rel = opt.subjects[s.id];
      if (!rel) { console.warn(`  ! ${project}/${s.id} has no place in the settings; skipped`); continue; }
      const dir = join(TREE, rel);
      if (!existsSync(dir)) { console.warn(`  ! ${rel} does not exist (run import-wiki.mjs first); skipped`); continue; }
      used[rel] ??= 70;
      const chapter = (existsSync(join(dir, '_container.json')) && json(join(dir, '_container.json')).id) || null;
      if (chapter) aliases[`qp/p/${project}/s/${s.id}`] = aliases[`qp/mix/${project}/${s.id}`] = chapter;
      const guide = opt.project;
      if (guide) aliases[`qp/p/${project}`] = aliases[`qp/mix/${project}`] = aliases[`qp/mistakes/${project}`] = aliases[`qp/review/${project}`] = guide;
      writeItems(dir, project, opt.prefix, s, used[rel], lang);
      used[rel] += s.games.length;
    }
  }
}
writeFileSync(join(TREE, '_aliases.quizplay.json'), JSON.stringify({ _note: 'Written by tools/import-quizplay.mjs.', aliases }, null, 2) + '\n');
console.log(`✔ quizplay → tree: ${count.containers} containers, ${count.lessons} lessons, ${count.games} games`);
