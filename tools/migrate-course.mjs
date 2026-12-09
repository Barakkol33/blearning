#!/usr/bin/env node
// Moves an old-format course (content/courses/<id>/) into the content tree.
//
//   node tools/migrate-course.mjs <course-id> <container-folder> [old=new ...]
//   e.g. node tools/migrate-course.mjs numbers-to-20 content/tree/yesodi/grade-1/01-numbers-to-20 count=count-to-10
//
// What it makes:
//   _container.json                  from course.json (old links kept as aliases)
//   NN-<lesson>.lesson.md            the lesson, with frontmatter, ending with its check game
//   <lesson>-check.game.json         the lesson's mcq + truefalse files, as one mixed game
//   <course>-practice.game.json      exercises.json, as an "exercises" game
// Lesson ids must be unique across the whole site: rename with old=new.
// Defaults to <course>-<lesson>. Afterwards remove the old folder and its
// catalog.json entry, and run tools/build-index.mjs.
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const [id, dest, ...pairs] = process.argv.slice(2);
if (!id || !dest) {
  console.error('usage: node tools/migrate-course.mjs <course-id> <container-folder> [old=new ...]');
  process.exit(1);
}
const rename = Object.fromEntries(pairs.map((p) => p.split('=')));
const src = join(ROOT, 'content', 'courses', id);
const out = join(ROOT, dest);
const read = (f) => readFileSync(join(src, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const write = (f, s) => writeFileSync(join(out, f), typeof s === 'string' ? s : JSON.stringify(s, null, 2) + '\n');
mkdirSync(out, { recursive: true });

const c = json('course.json');
const { lessons, exercises, ...meta } = c;
write('_container.json', { id, ...meta, aliases: [`c/${id}`] });

lessons.forEach((L, i) => {
  const lid = rename[L.id] || `${id}-${L.id}`;
  const gid = `${lid}-check`;
  const qs = [];
  const seen = new Set();
  for (const f of L.questions || []) {
    const set = json(f);
    for (const q of set.questions) {
      let qid = q.id;
      while (seen.has(qid)) qid += '-' + (set.type === 'truefalse' ? 'tf' : set.type);
      seen.add(qid);
      qs.push({ type: set.type, ...q, id: qid });
    }
  }
  let md = read(L.file).replace(/\s+$/, '');
  if (qs.length) {
    write(`${gid}.game.json`, { title: `בדקו את עצמכם: ${L.title}`, lives: 0, questions: qs });
    md += `\n\n## בדקו את עצמכם\n\n\`\`\`game ${gid}\n\`\`\`\n`;
  }
  const fm = [`id: ${lid}`, `title: ${L.title}`, L.minutes && `minutes: ${L.minutes}`, `aliases: ${JSON.stringify([`c/${id}/l/${L.id}`])}`]
    .filter(Boolean)
    .join('\n');
  write(`${String(i + 1).padStart(2, '0')}-${lid}.lesson.md`, `---\n${fm}\n---\n${md.endsWith('\n') ? md : md + '\n'}`);
});

if (exercises) {
  const ex = json(exercises);
  write(`${id}-practice.game.json`, { type: 'exercises', emoji: '✏️', aliases: [`c/${id}/ex`], ...ex });
}
if (existsSync(join(src, 'plan'))) cpSync(join(src, 'plan'), join(out, 'plan'), { recursive: true });
console.log(`✔ ${id} → ${dest} (${lessons.length} lessons${exercises ? ', practice' : ''})`);
