// Turns the content tree (content/index.json + the Markdown it points to) into Starlight pages:
//   containers and summaries → src/content/docs/<id>.md   (the "simple view": text only)
//   lessons and games        → cards that open them in the app (<base>/app/#/<id>)
// and writes src/sidebar.json (the tree, containers and summaries only).
// Run from anywhere: node simple/scripts/gen.mjs. SITE_BASE sets the site's base path.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SIMPLE = fileURLToPath(new URL('..', import.meta.url));
const ROOT = path.resolve(SIMPLE, '..');
export const BASE = (process.env.SITE_BASE ?? '/blearning').replace(/\/$/, '');
const OUT = path.join(SIMPLE, 'src/content/docs');

const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/index.json'), 'utf8'));
const N = index.nodes;
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// ---------- what gets a page ----------
export const hasPage = (n) => n && (n.kind === 'container' || n.kind === 'summary');
const isPlay = (n) => n.kind === 'game' || (n.kind === 'summary' && n.play);
export const pageUrl = (id) => (id === index.root || id === 'home' ? `${BASE}/` : `${BASE}/${id}/`);
export const appUrl = (id) => `${BASE}/app/#/${id === 'home' ? '' : id}`;
const href = (id) => (hasPage(N[id]) ? pageUrl(id) : appUrl(id));
const kids = (n) => (n.children || []).map((c) => N[c]).filter(Boolean);
// Titles show as plain text (sidebar, tab, search, cards): "$F^{n}$" → "F^n".
const plain = (s) => String(s ?? '').replace(/\$([^$]+)\$/g, (_, x) => x.replace(/[{}]/g, ''));

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const many = (n, one, few) => (n === 1 ? one : `${n} ${few}`);

// Counts of everything under a container, for the card footers.
const countCache = new Map();
function counts(n) {
  if (countCache.has(n.id)) return countCache.get(n.id);
  const c = { summary: 0, lesson: 0, game: 0 };
  for (const k of kids(n)) {
    if (k.kind === 'container') { const s = counts(k); c.summary += s.summary; c.lesson += s.lesson; c.game += s.game; }
    else if (isPlay(k)) c.game++;
    else if (c[k.kind] !== undefined) c[k.kind]++;
  }
  countCache.set(n.id, c);
  return c;
}
const countLine = (c) => [c.summary && many(c.summary, 'סיכום אחד', 'סיכומים'), c.lesson && many(c.lesson, 'שיעור אחד', 'שיעורים'), c.game && many(c.game, 'משחק אחד', 'משחקים')].filter(Boolean).join(' · ');

const ICON = { summary: '📄', lesson: '🎓', game: '🎯' };
const KIND = { summary: 'סיכום', lesson: 'שיעור', game: 'משחק' };

function card(n) {
  const app = !hasPage(n);
  const kind = n.kind === 'container' ? '' : isPlay(n) ? 'game' : n.kind;
  const icon = n.emoji || ICON[kind] || '📁';
  const foot = n.kind === 'container' ? countLine(counts(n)) : `${KIND[kind]}${app ? ' · נפתח באפליקציה ↗' : ''}`;
  const color = n.color ? ` style="--c:${esc(n.color)}"` : '';
  return `<a class="bl-card${app ? ' app' : ''}" href="${href(n.id)}"${color}><span class="ic">${icon}</span><span class="tx"><b>${esc(plain(n.title))}</b>${n.description ? `<small>${esc(n.description)}</small>` : ''}${foot ? `<em>${esc(foot)}</em>` : ''}</span></a>`;
}
const cards = (list) => `<div class="bl-cards">\n${list.map(card).join('\n')}\n</div>`;

// ---------- Markdown conversion ----------
// [[id|text]] links, $`…`$ math, attachment paths, #/ app links, and the app's own fences:
// ```scene → a slot the scene script fills in; ```game id → a card that opens the game;
// ```prompt → text for an AI agent, with a copy button.
function inline(text) {
  return text
    .replace(/\[\[([\w-]+)(?:\|([^\]]*))?\]\]/g, (_, id, t) => `[${t || N[id]?.title || id}](${href(id)})`)
    .replace(/\$`([\s\S]+?)`\$/g, (_, tex) => `$${tex.replace(/\s*\n\s*/g, ' ')}$`)
    .replace(/(\]\(|src="|href=")content\/tree\//g, `$1${BASE}/app/content/tree/`)
    .replace(/(\]\(|href=")#\/([\w\/-]*)/g, (_, pre, id) => `${pre}${N[id] ? href(id) : appUrl(id)}`);
}
function convert(src) {
  const lines = src.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').split(/\r?\n/);
  // Starlight prints the title itself.
  const first = lines.findIndex((l) => l.trim());
  if (first >= 0 && /^#\s/.test(lines[first])) lines.splice(first, 1);
  const out = [];
  let text = [];
  const flush = () => { if (text.length) out.push(inline(text.join('\n'))); text = []; };
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\s*)(`{3,}|~{3,})\s*([^\s`]*)\s*(.*)$/);
    if (!m) { text.push(lines[i]); continue; }
    const [, indent, fence, lang, rest] = m;
    const body = [];
    let j = i + 1;
    while (j < lines.length && !(lines[j].trim().startsWith(fence) && lines[j].trim().replace(/[`~]/g, '') === '')) body.push(lines[j++].slice(indent.length));
    flush();
    if (lang === 'scene') {
      out.push(`${indent}<div class="scene-slot" data-src="${encodeURIComponent(body.join('\n'))}"></div>`);
    } else if (lang === 'prompt') {
      // One line of HTML (newlines as &#10;) so Markdown keeps it as a single block.
      out.push(`${indent}<div class="bl-prompt"><button type="button" class="bl-prompt-copy" onclick="navigator.clipboard?.writeText(this.parentElement.querySelector('pre').innerText).then(()=>{this.textContent='✔ הועתק'})">📋 העתקה</button><pre dir="auto">${esc(body.join('\n')).replace(/\n/g, '&#10;')}</pre></div>`);
    } else if (lang === 'game') {
      const g = N[rest.trim()];
      out.push(g ? `${indent}<a class="bl-play" href="${appUrl(g.id)}"><span>🎯</span><b>${esc(plain(g.title))}</b><em>תרגול באפליקציה ↗</em></a>` : '');
    } else {
      out.push(lines.slice(i, Math.min(j + 1, lines.length)).join('\n'));
    }
    i = j;
  }
  flush();
  return out.join('\n');
}

const yaml = (o) => `---\n${Object.entries(o).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n')}\n---\n`;
const ltr = (n) => (n.lang && !['he', 'ar'].includes(n.lang) ? n.lang : undefined);

function containerPage(n) {
  const list = kids(n);
  const pages = list.filter(hasPage);
  const app = list.filter((k) => !hasPage(k));
  const parts = [];
  if (n.intro) parts.push(convert(read(n.intro)));
  if (n.outcomes?.length) parts.push(`## מה לומדים כאן\n\n${n.outcomes.map((o) => `- ${o}`).join('\n')}`);
  const isHome = n === (N[index.root] || N.home);
  if (!isHome && list.some((k) => k.kind === 'container')) parts.push(`## 🗂️ מה יש כאן\n\n${overview(pages)}`);
  else if (pages.length) parts.push(cards(pages));
  if (app.length) {
    const lessons = app.filter((k) => k.kind === 'lesson');
    const games = app.filter((k) => k.kind !== 'lesson');
    parts.push('## 🎓 שיעורים ומשחקים\n\n<p class="bl-note">השיעורים והמשחקים נפתחים בתצוגה האינטראקטיבית.</p>');
    if (lessons.length) parts.push(cards(lessons));
    if (games.length) parts.push(cards(games));
  }
  return parts.join('\n\n');
}

// A page of topics (a container holding containers): what's inside as a list, one level deep,
// like the app's overview() in js/tree.js. Lessons and games are counted, not listed.
const OV_MAX = 12;
const chips = (c, list) => list.length ? `<ul class="ov-sub">${list.slice(0, OV_MAX).map((k) => `<li><a href="${href(k.id)}">${k.kind === 'container' ? k.emoji || '📁' : isPlay(k) ? '🎯' : '📖'} ${esc(plain(k.title))}</a></li>`).join('')}${list.length > OV_MAX ? `<li><a class="ov-more" href="${href(c.id)}">ועוד ${list.length - OV_MAX}…</a></li>` : ''}</ul>` : '';
function overview(list) {
  const row = (c) => {
    if (c.kind !== 'container') return `<li class="ov-item ov-page"><a class="ov-head" href="${href(c.id)}"><span class="ov-ic">${isPlay(c) ? '🎯' : '📖'}</span><b>${esc(plain(c.title))}</b></a>${c.description ? `<p class="ov-desc">${esc(c.description)}</p>` : ''}</li>`;
    const inner = kids(c).filter(hasPage);
    // Sub-topics with topics of their own get a line each (a third level); the rest are chips.
    const groups = inner.filter((k) => k.kind === 'container' && kids(k).some(hasPage));
    const leaves = inner.filter((k) => !groups.includes(k));
    const count = countLine(counts(c));
    return `<li class="ov-item"${c.color ? ` style="--c:${esc(c.color)}"` : ''}><a class="ov-head" href="${href(c.id)}"><span class="ov-ic">${c.emoji || '📁'}</span><b>${esc(plain(c.title))}</b></a>`
      + (c.description ? `<p class="ov-desc">${esc(c.description)}</p>` : '')
      + (count ? `<p class="ov-count">${esc(count)}</p>` : '')
      + (groups.length ? `<ul class="ov-groups">${groups.map((g) => `<li><a class="ov-group" href="${href(g.id)}">${g.emoji || '📁'} ${esc(plain(g.title))}</a>${chips(g, kids(g).filter(hasPage))}</li>`).join('')}</ul>` : '')
      + chips(c, leaves) + '</li>';
  };
  return `<ul class="ov-list">\n${list.map(row).join('\n')}\n</ul>`;
}

function summaryPage(n) {
  let body = convert(read(n.path));
  // Lessons and games next to this summary: a way to keep going after reading.
  const near = n.parent ? kids(N[n.parent]).filter((k) => !hasPage(k)) : [];
  if (near.length) body += `\n\n## 🎓 לתרגל את זה\n\n${cards(near)}`;
  return body;
}

// ---------- sidebar ----------
const label = (n, top) => (top && n.emoji ? `${n.emoji} ${plain(n.title)}` : plain(n.title));
function sidebarOf(n, top = false) {
  if (n.kind === 'summary') return { label: label(n), slug: n.id };
  const items = kids(n).filter(hasPage).map((k) => sidebarOf(k));
  if (!items.length) return { label: label(n, top), slug: n.id };
  return { label: label(n, top), collapsed: true, items: [{ label: 'סקירה', slug: n.id }, ...items] };
}

// ---------- write (only when run, not when build.mjs imports the helpers) ----------
if (import.meta.url === pathToFileURL(process.argv[1]).href) write();
function write() {
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const home = N[index.root] || N.home;
let written = 0;
for (const n of Object.values(N)) {
  if (!hasPage(n)) continue;
  const isHome = n === home;
  const fm = { title: plain(n.title), description: n.description, lang: ltr(n), appId: n.id };
  if (isHome) {
    Object.assign(fm, { title: 'לומדים, בקצב שלכם', template: 'splash' });
  }
  const body = n.kind === 'summary' ? summaryPage(n) : containerPage(n);
  const file = path.join(OUT, `${isHome ? 'index' : n.id}.md`);
  let head = yaml(fm);
  if (isHome) {
    head = head.replace(/\n---\n$/, `\nhero:\n  tagline: ${JSON.stringify(n.description || '')}\n  actions:\n    - text: "🎯 לשיעורים ולמשחקים"\n      link: ${JSON.stringify(appUrl('home'))}\n      variant: primary\n---\n`);
  }
  fs.writeFileSync(file, head + '\n' + body + '\n');
  written++;
}
const sidebar = kids(home).filter(hasPage).map((k) => sidebarOf(k, true));
fs.writeFileSync(path.join(SIMPLE, 'src/sidebar.json'), JSON.stringify(sidebar, null, 1));
console.log(`simple view: ${written} pages, base ${BASE}`);
}
