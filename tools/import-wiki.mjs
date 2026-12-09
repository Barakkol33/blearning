#!/usr/bin/env node
// Brings blearning's wiki pages (the Astro site's content/) into the content tree.
//
//   node tools/import-wiki.mjs [path-to-blearning/content]
//
// Re-runnable: until the sites merge, blearning stays the place its pages are edited,
// and each run rebuilds what came from there. Everything it writes is marked with
// `source: blearning/<path>` and is deleted and written again on the next run; files
// without the mark are never touched. Settings: tools/wiki-import.json.
//
//   a blearning folder (_index.md)  → a container; its text becomes _intro.md
//   a blearning page (.md)          → a summary ("play": a page that is a game, shown with the games)
//   _files/                         → copied next to it, links rewritten
//   links between pages             → [[id|text]], so backlinks work
//   the old URL of every page       → an alias, so links already shared keep working
//   site/src/animations/            → js/bl/ (the <bl-*> elements)
//
// A folder listed in "map" goes to that place in the tree. If a hand-made container
// is already there, the import adds its pages into it (and the old URL as an alias)
// without touching the container's own files.
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { join, dirname, basename, posix, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TREE = join(ROOT, 'content', 'tree');
const cfg = JSON.parse(readFileSync(join(ROOT, 'tools', 'wiki-import.json'), 'utf8'));
const SRC = process.argv[2] || join(ROOT, cfg.source);
const RESERVED = new Set(['me', 'math', 'c', 'courses', 'feed', 'mix', 'mistakes', 'home']);
const PREFIX = /^\d{2}-/;
const UNIT_ORDER = ['tips', 'allowed-aids', 'material', 'assignments', 'summaries', 'exams'];
const slugOf = (name) => name.replace(PREFIX, '').replace(/\.md$/, '');
const pad = (n) => String(n).padStart(2, '0');

// ---------- front matter (the small YAML subset blearning uses) ----------
function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { fm: {}, body: text };
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim().replace(/^(["'])(.*)\1$/, '$2');
    if (v === 'true' || v === 'false') v = v === 'true';
    else if (/^-?\d+(\.\d+)?$/.test(v)) v = Number(v);
    fm[kv[1]] = v;
  }
  return { fm, body: text.slice(m[0].length) };
}

// ---------- read blearning's content/ ----------
// Old URL id, as blearning's site/src/structure.mjs computes it.
const urlId = (rel) => rel.split('/').filter(Boolean).map(slugOf).join('/');

function readNode(dir, rel, base = SRC) {
  const idx = join(dir, '_index.md');
  const { fm, body } = existsSync(idx) ? frontmatter(readFileSync(idx, 'utf8')) : { fm: {}, body: '' };
  const node = { rel, base, name: basename(dir), fm, body, pages: [], children: [], hasFiles: existsSync(join(dir, '_files')) };
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('_') || e.name.startsWith('.')) continue;
    const childRel = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) {
      if (cfg.skip.includes(childRel) || !existsSync(join(dir, e.name, '_index.md'))) continue;
      const c = readNode(join(dir, e.name), childRel, base);
      if (!c.fm.draft) node.children.push(c);
    } else if (e.name.endsWith('.md')) {
      const p = frontmatter(readFileSync(join(dir, e.name), 'utf8'));
      if (!p.fm.draft) node.pages.push({ rel: childRel, name: e.name.replace(/\.md$/, ''), fm: p.fm, body: p.body, page: true });
    }
  }
  return node;
}

// blearning's sidebar order (structure.mjs sortKey).
function sortKey(item, parentKind) {
  if (parentKind === 'unit') {
    const i = UNIT_ORDER.indexOf(item.name);
    if (i >= 0) return [0, i, ''];
  }
  if (item.name === 'solutions') return [9, 0, ''];
  const p = item.name.match(/^(\d{2})-/);
  if (p) return [1, Number(p[1]), ''];
  return [2, item.fm.order ?? 1e9, item.fm.title ?? item.name];
}
const ordered = (n) =>
  [...n.pages, ...n.children].sort((a, b) => {
    const ka = sortKey(a, n.fm.kind), kb = sortKey(b, n.fm.kind);
    for (let i = 0; i < 3; i++) if (ka[i] !== kb[i]) return ka[i] < kb[i] ? -1 : 1;
    return 0;
  });

const root = readNode(SRC, '');
// Extra content roots, as blearning's site shows them: openu-cs is generated from the
// openu repo into site/.generated/openu-content (run `node scripts/openu.mjs` in blearning/site).
for (const extra of cfg.extra || []) {
  const dir = join(SRC, '..', extra);
  if (!existsSync(dir)) { console.warn(`  ! ${extra} not found; its pages are skipped (generate it first)`); continue; }
  root.children.push(...readNode(dir, '', dir).children);
}

// ---------- what is already in the tree (hand-made) ----------
const handIds = new Set();
const generated = []; // paths written by an earlier run
const wasImported = new Set(); // folders it wrote: decided before cleaning removes the marks
// Only what this import wrote is removed: other files (games from quizplay, say)
// may sit inside an imported folder and must survive the next run.
function scan(dir, imported = false) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'plan') continue;
      if (e.name === '_files') { if (imported) generated.push(full); continue; }
      const meta = existsSync(join(full, '_container.json')) ? JSON.parse(readFileSync(join(full, '_container.json'), 'utf8')) : {};
      const mine = String(meta.source || '').startsWith('blearning/');
      if (mine) { generated.push(join(full, '_container.json'), full + sep); wasImported.add(full); } // the folder itself, if left empty
      else handIds.add(meta.id || slugOf(e.name));
      scan(full, mine);
    } else if (/\.(summary|lesson)\.md$/.test(e.name)) {
      const { fm } = frontmatter(readFileSync(full, 'utf8'));
      if (String(fm.source || '').startsWith('blearning/')) generated.push(full);
      else handIds.add(fm.id || slugOf(e.name.replace(/\.(summary|lesson)\.md$/, '')));
    } else if (e.name === '_intro.md' && readFileSync(full, 'utf8').includes('source: blearning/')) generated.push(full);
    else if (e.name.endsWith('.game.json')) handIds.add(JSON.parse(readFileSync(full, 'utf8')).id || slugOf(e.name.replace('.game.json', '')));
  }
}
scan(TREE);

// ---------- ids ----------
// The page's own slug if it is unique; otherwise parent slugs are put in front
// until it is. "math" alone is a route, so it always gets a prefix.
const all = [];
(function collect(n) {
  for (const it of [...n.pages, ...n.children]) { all.push(it); if (!it.page) collect(it); }
})(root);
const segs = (it) => urlId(it.rel).split('/');
const ids = new Map();
for (const it of all) {
  const forced = cfg.ids[urlId(it.rel)];
  if (forced) { ids.set(it, forced); continue; }
  if (!it.page && mappedHand(it)) { ids.set(it, handId(join(TREE, cfg.map[urlId(it.rel)]))); continue; }
  const s = segs(it);
  for (let k = 1; k <= s.length; k++) {
    const cand = s.slice(-k).join('-').toLowerCase();
    const clash = RESERVED.has(cand) || handIds.has(cand) ||
      all.some((o) => o !== it && segs(o).slice(-k).join('-').toLowerCase() === cand);
    if (!clash || k === s.length) { ids.set(it, cand); break; }
  }
}
// A folder mapped onto a hand-made container takes that container's id.
function mappedHand(it) {
  const dest = cfg.map[urlId(it.rel)];
  return dest && existsSync(join(TREE, dest)) && !isGeneratedDir(join(TREE, dest));
}
function handId(dir) {
  const f = join(dir, '_container.json');
  return (existsSync(f) && JSON.parse(readFileSync(f, 'utf8')).id) || slugOf(basename(dir));
}
function isGeneratedDir(dir) {
  if (wasImported.has(dir)) return true;
  const f = join(dir, '_container.json');
  return existsSync(f) && String(JSON.parse(readFileSync(f, 'utf8')).source || '').startsWith('blearning/');
}

// ---------- clean the previous run ----------
// Files first, then folders (deepest first) that are left empty.
for (const p of generated.filter((p) => !p.endsWith(sep))) rmSync(p, { recursive: true, force: true });
for (const d of generated.filter((p) => p.endsWith(sep)).reverse()) {
  try { if (!readdirSync(d).length) rmSync(d, { recursive: true }); } catch { /* gone */ }
}

// ---------- write ----------
const destOf = new Map(); // blearning folder rel → tree folder (absolute)
const idOf = new Map(); // blearning file rel ('x/_index.md' or 'x/page.md') → id
for (const it of all) idOf.set(it.page ? it.rel : `${it.rel}/_index.md`, ids.get(it));
idOf.set('_index.md', 'home');

const redirects = loadRedirects();
const aliasesFor = (it) => {
  const id = urlId(it.rel);
  return [id, ...(redirects.get(id) || [])].filter((a) => a !== ids.get(it));
};

const EMOJI = { area: '📚', group: '📚', unit: '🎓', guide: '📘', section: '🗂️', part: '📚', chapter: '📑' };
const written = { containers: 0, summaries: 0, merged: 0, files: 0 };

function writeNode(n, destDir, hand) {
  destOf.set(n.rel, destDir);
  const src = `blearning/${n.rel}`;
  if (hand) {
    // Add the old URLs to the hand-made container, keep everything else.
    const f = join(destDir, '_container.json');
    const meta = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
    const keep = (meta.aliases || []).filter((a) => !(meta.wikiAliases || []).includes(a));
    const add = aliasesFor(n);
    meta.aliases = [...new Set([...keep, ...add])];
    meta.wikiAliases = add;
    writeFileSync(f, JSON.stringify(meta, null, 2) + '\n');
    written.merged++;
  } else {
    mkdirSync(destDir, { recursive: true });
    const meta = {
      id: ids.get(n), title: n.fm.title || slugOf(n.name),
      emoji: cfg.emoji[slugOf(n.name)] || EMOJI[n.fm.kind] || '📁',
      ...(n.fm.description && { description: n.fm.description }),
      ...(n.fm.lang && n.fm.lang !== 'he' && { lang: n.fm.lang }),
      ...(n.fm.status === 'stub' && { grade: 'בבנייה' }),
      aliases: aliasesFor(n), source: src,
    };
    writeFileSync(join(destDir, '_container.json'), JSON.stringify(meta, null, 2) + '\n');
    written.containers++;
  }
  const intro = convert(n.body, n.rel, `${n.rel}/_index.md`);
  if (intro.trim()) writeFileSync(join(destDir, '_intro.md'), `---\nsource: ${src}/_index.md\n---\n${intro}`);
  if (n.hasFiles) { cpSync(join(n.base, n.rel, '_files'), join(destDir, '_files'), { recursive: true }); written.files++; }

  // Imported items go after the container's own (hand-made) items.
  const start = hand ? 50 : 1;
  ordered(n).forEach((it, i) => {
    const num = pad(start + i);
    if (it.page) {
      const id = ids.get(it);
      const fm = [`id: ${id}`, `title: ${it.fm.title || slugOf(it.name)}`, it.fm.description && `description: ${it.fm.description}`, it.fm.lang && it.fm.lang !== 'he' && `lang: ${it.fm.lang}`,
        cfg.play.some((p) => urlId(it.rel).startsWith(p + '/')) && 'play: true',
        `aliases: ${JSON.stringify(aliasesFor(it))}`, `source: blearning/${it.rel}`].filter(Boolean);
      writeFileSync(join(destDir, `${num}-${slugOf(it.name)}.summary.md`), `---\n${fm.join('\n')}\n---\n${convert(it.body, n.rel, it.rel, it.fm.title || slugOf(it.name))}`);
      written.summaries++;
    } else {
      const mapped = cfg.map[urlId(it.rel)];
      const dir = mapped ? join(TREE, mapped) : join(destDir, `${num}-${slugOf(it.name)}`);
      writeNode(it, dir, !!mapped && existsSync(dir) && !isGeneratedDir(dir));
    }
  });
}

// Markdown body: rewrite links and file paths. A summary starts with "# title";
// a container's intro has none (it sits under the container's own title).
function convert(body, dirRel, fileRel, title) {
  let s = body.replace(/^\s*#\s+.+\r?\n/, '').replace(/^\s+/, '');
  if (title) s = `# ${title}\n\n${s}`;
  // [text](../x/page.md#hash) → [[id|text]]; [text](_files/a.pdf) → path in the tree.
  s = s.replace(/(!?)\[((?:[^[\]]|\[[^\]]*\])*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (all, bang, text, url, title) => {
    if (/^([a-z]+:|#|\/)/i.test(url)) return all;
    const [target] = url.split('#');
    const resolved = posix.normalize(posix.join(dirRel, decodeURI(target)));
    if (target.endsWith('.md')) {
      const id = idOf.get(resolved) || idOf.get(resolved.replace(/\.md$/, '/_index.md'));
      if (!id) { console.warn(`  ! ${fileRel}: link to a missing page: ${url}`); return text; }
      return `[[${id}|${text.replace(/[|\]]/g, ' ')}]]`;
    }
    if (target.endsWith('/') || !target.includes('.')) {
      const id = idOf.get(posix.join(resolved, '_index.md'));
      if (id) return `[[${id}|${text.replace(/[|\]]/g, ' ')}]]`;
    }
    return `${bang}[${text}](${filePath(resolved)}${title || ''})`;
  });
  // <iframe src="/blearning/<dir>/_files/x"> and similar absolute links to attachments.
  s = s.replace(/\/blearning\/([^"')\s]+?)\/_files\/([^"')\s]+)/g, (all, dir, f) => {
    const n = [...destOf.keys()].find((r) => urlId(r) === dir);
    return n === undefined ? all : `${treePath(destOf.get(n))}/_files/${f}`;
  });
  return s;
}
// An attachment path, relative to the site root (index.html).
function filePath(resolved) {
  const dir = dirname(resolved.replace(/\/_files\/.*/, '/x'));
  const dest = destOf.get(dir === '.' ? '' : dir) ?? destOf.get(resolved.split('/_files/')[0]);
  if (!dest) return resolved;
  return `${treePath(dest)}/_files/${resolved.split('/_files/')[1]}`;
}
const treePath = (abs) => 'content/tree/' + abs.slice(TREE.length + 1).split(/[\\/]/).join('/');

// blearning's site/src/redirects.json: old URL → page (anchors dropped).
function loadRedirects() {
  const m = new Map();
  const f = join(SRC, '..', 'site', 'src', 'redirects.json');
  if (!existsSync(f)) return m;
  for (const [from, to] of Object.entries(JSON.parse(readFileSync(f, 'utf8')))) {
    const a = from.replace(/^\/|\/$/g, ''), b = to.split('#')[0].replace(/^\/|\/$/g, '');
    if (a === b) continue;
    m.set(b, [...(m.get(b) || []), a]);
  }
  return m;
}

// Folders must be written in order, so links resolve: first record every destination.
(function plan(n, destDir, hand) {
  destOf.set(n.rel, destDir);
  const start = hand ? 50 : 1;
  ordered(n).forEach((it, i) => {
    if (it.page) return;
    const mapped = cfg.map[urlId(it.rel)];
    plan(it, mapped ? join(TREE, mapped) : join(destDir, `${pad(start + i)}-${slugOf(it.name)}`), !!mapped);
  });
})(root, TREE, true);

// The root's areas: each must be mapped.
for (const area of ordered(root)) {
  if (area.page) { console.warn(`  ! skipping root page ${area.rel}`); continue; }
  const dest = cfg.map[urlId(area.rel)];
  if (!dest) { console.warn(`  ! area ${area.rel} has no place in "map"; skipped`); continue; }
  const dir = join(TREE, dest);
  writeNode(area, dir, existsSync(dir) && !isGeneratedDir(dir));
}
// The <bl-*> animations (plain custom elements), as they are in blearning.
const anim = join(SRC, '..', 'site', 'src', 'animations');
if (existsSync(anim)) {
  rmSync(join(ROOT, 'js', 'bl'), { recursive: true, force: true });
  cpSync(anim, join(ROOT, 'js', 'bl'), { recursive: true });
  writeFileSync(join(ROOT, 'js', 'bl', 'README.md'), 'Copied from blearning (site/src/animations) by tools/import-wiki.mjs. Edit them there until the sites merge.\n');
}
console.log(`✔ blearning → tree: ${written.containers} containers, ${written.summaries} summaries, ${written.merged} merged into hand-made containers, ${written.files} _files folders`);
