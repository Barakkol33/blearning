#!/usr/bin/env node
// Builds content/index.json from the content tree, and checks it.
//
//   node tools/build-index.mjs          build, then check (exit 1 on errors)
//   node tools/build-index.mjs --check  check only, don't write
//
// The tree (see docs/structure.md):
//   content/tree/                 the root container
//     <folder>/                   every folder is a container
//       _container.json           optional: title, emoji, description, ...
//       _intro.md                 optional: text shown at the top of the container page
//       _files/                   attachments (images, PDFs), linked from the pages
//       01-name.lesson.md         a lesson   (learning from zero)
//       name.summary.md           a summary  (the material, organized)
//       name.game.json            a game     (practice and play)
//
// Every container and item has an id: `id` in its metadata, or else its file or
// folder name without the leading number and the type suffix. Ids are global and
// unique, and every link, embed, URL and saved progress uses the id, never the
// path. So moving a file or adding a middle container breaks nothing.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TREE = join(ROOT, 'content', 'tree');
const OUT = join(ROOT, 'content', 'index.json');
const checkOnly = process.argv.includes('--check');

// Routes the app already uses: no id may take them.
const RESERVED = new Set(['me', 'math', 'content', 'dev', 'js', 'c', 'courses', 'feed', 'mix', 'mistakes']);
const KINDS = { '.lesson.md': 'lesson', '.summary.md': 'summary', '.game.json': 'game' };
const GAME_TYPES = new Set(['mcq', 'multi', 'truefalse', 'typein', 'cloze', 'match', 'categorize', 'order', 'flashcards', 'exercises', 'output', 'code']);

const errors = [];
const nodes = {};
const aliases = {};
const rel = (p) => relative(ROOT, p).split(sep).join('/');
const stem = (name) => name.replace(/^\d+[-_.]\s*/, '');

// Frontmatter: `key: value` lines between --- fences. A value that parses as
// JSON (a number, true, ["a", "b"]) is taken as JSON, anything else as text.
function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    try { v = JSON.parse(v); } catch { /* plain text */ }
    meta[kv[1]] = v;
  }
  return { meta, body: text.slice(m[0].length) };
}

function add(node, file) {
  if (RESERVED.has(node.id)) errors.push(`${file}: the id "${node.id}" is reserved for a route`);
  else if (!/^[a-z0-9][a-z0-9-]*$/.test(node.id)) errors.push(`${file}: bad id "${node.id}" (use a-z, 0-9 and -)`);
  if (nodes[node.id]) errors.push(`${file}: the id "${node.id}" is already used by ${nodes[node.id].path}. Rename the file or set "id".`);
  nodes[node.id] = node;
  for (const a of [].concat(node.aliases || [])) {
    if (aliases[a]) errors.push(`${file}: the alias "${a}" is already used by ${aliases[a]}`);
    aliases[a] = node.id;
  }
  delete node.aliases;
}

function walk(dir, parent) {
  const metaFile = join(dir, '_container.json');
  let meta = {};
  try { meta = JSON.parse(readFileSync(metaFile, 'utf8')); } catch (e) {
    if (e.code !== 'ENOENT') errors.push(`${rel(metaFile)}: ${e.message}`);
  }
  const folder = dir.split(sep).pop();
  const id = parent ? meta.id || stem(folder) : 'home';
  const node = { ...meta, id, kind: 'container', title: meta.title || stem(folder), parent, path: rel(dir) + '/', children: [] };
  add(node, rel(dir));

  for (const name of readdirSync(dir).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === 'plan' || name.startsWith('_')) continue; // team handoff files (docs/team); _files attachments
      node.children.push(walk(full, id));
      continue;
    }
    if (name === '_intro.md') {
      const { body } = frontmatter(readFileSync(full, 'utf8'));
      node.intro = rel(full);
      node.links = refs(body);
      continue;
    }
    if (name === '_container.json' || name.startsWith('.') || name.startsWith('_aliases.')) continue;
    const ext = Object.keys(KINDS).find((k) => name.endsWith(k));
    if (!ext) {
      errors.push(`${rel(full)}: unknown file type (expected .lesson.md, .summary.md or .game.json)`);
      continue;
    }
    const item = readItem(full, KINDS[ext], stem(name.slice(0, -ext.length)), id);
    if (item) {
      add(item, rel(full));
      node.children.push(item.id);
    }
  }
  return id;
}

function readItem(file, kind, defaultId, parent) {
  const text = readFileSync(file, 'utf8');
  if (kind === 'game') {
    let g;
    try { g = JSON.parse(text); } catch (e) {
      errors.push(`${rel(file)}: ${e.message}`);
      return null;
    }
    const types = g.type === 'exercises' ? ['exercises'] : [...new Set((g.questions || []).map((q) => q.type || g.type))];
    for (const t of types) if (!GAME_TYPES.has(t)) errors.push(`${rel(file)}: unknown game type "${t}"`);
    if (g.type !== 'exercises' && !(g.questions || []).length) errors.push(`${rel(file)}: no questions`);
    const ids = (g.questions || []).map((q) => q.id);
    const dup = ids.find((x, i) => x && ids.indexOf(x) !== i);
    if (dup) errors.push(`${rel(file)}: question id "${dup}" appears twice`);
    if (ids.some((x) => !x)) errors.push(`${rel(file)}: every question needs an "id" (mistakes are saved by it)`);
    return {
      id: g.id || defaultId, kind, parent, path: rel(file), title: g.title || defaultId,
      types, count: g.type === 'exercises' ? null : g.questions.length,
      ...(g.emoji && { emoji: g.emoji }), ...(g.description && { description: g.description }),
      ...(g.aliases && { aliases: g.aliases }),
    };
  }
  const { meta, body } = frontmatter(text);
  const title = meta.title || body.match(/^#\s+(.+)$/m)?.[1]?.trim() || defaultId;
  return {
    ...meta, id: meta.id || defaultId, kind, parent, path: rel(file), title,
    embeds: [...body.matchAll(/^```game[ \t]+([\w-]+)[ \t]*$/gm)].map((m) => m[1]),
    links: refs(body),
  };
}
const refs = (body) => [...new Set([...body.matchAll(/\[\[([\w-]+)(?:\|[^\]]*)?\]\]/g)].map((m) => m[1]))];

walk(TREE, null);
// Extra aliases written by the importers: content/tree/_aliases.<name>.json → { aliases: { old: id } }.
for (const f of readdirSync(TREE).filter((f) => /^_aliases\..+\.json$/.test(f))) {
  for (const [a, id] of Object.entries(JSON.parse(readFileSync(join(TREE, f), 'utf8')).aliases || {})) {
    if (!nodes[id]) errors.push(`content/tree/${f}: alias "${a}" points to "${id}", which doesn't exist`);
    else if (aliases[a] && aliases[a] !== id) errors.push(`content/tree/${f}: the alias "${a}" is already used by ${aliases[a]}`);
    else aliases[a] = id;
  }
}

// References must point at real ids; record backlinks for the wiki view.
for (const n of Object.values(nodes)) {
  for (const id of n.embeds || []) {
    if (nodes[id]?.kind !== 'game') errors.push(`${n.path}: embeds "${id}", which is not a game`);
  }
  for (const id of n.links || []) {
    if (!nodes[id]) errors.push(`${n.path}: links to "${id}", which doesn't exist`);
    else (nodes[id].backlinks ??= []).push(n.id);
  }
  for (const id of n.embeds || []) if (nodes[id]) (nodes[id].usedIn ??= []).push(n.id);
}
for (const [a, id] of Object.entries(aliases)) if (nodes[a]) errors.push(`alias "${a}" (of ${id}) is also a real id`);

if (errors.length) {
  console.error(`✘ ${errors.length} problem(s):\n  ` + errors.join('\n  '));
  process.exit(1);
}
const json = JSON.stringify({ _note: 'Generated by tools/build-index.mjs. Do not edit.', root: 'home', nodes, aliases }, null, 1) + '\n';
if (checkOnly) {
  let old = '';
  try { old = readFileSync(OUT, 'utf8'); } catch { /* missing */ }
  if (old.replace(/\r\n/g, '\n') !== json) { // a Windows checkout may add CR
    console.error('✘ content/index.json is out of date: run node tools/build-index.mjs');
    process.exit(1);
  }
} else writeFileSync(OUT, json);
const count = (k) => Object.values(nodes).filter((n) => n.kind === k).length;
console.log(`✔ ${count('container')} containers, ${count('lesson')} lessons, ${count('summary')} summaries, ${count('game')} games`);
