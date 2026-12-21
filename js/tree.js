// The content tree: containers that hold lessons, summaries, games and other
// containers. content/index.json (built by tools/build-index.mjs) lists every
// node by id. Pages and links use ids only, never paths. See docs/structure.md.
import { Marked } from 'https://cdn.jsdelivr.net/npm/marked@12.0.2/lib/marked.esm.js';
import { h, esc, fmt, shuffle } from './util.js';
import { getJSON, getText, parseScene } from './content.js';
import { sceneWidget, sceneFrames } from './scene.js';
import { store } from './store.js';
import { award, celebrate } from './game.js';
import { stuckButton } from './help.js';
import { feedView } from './feed.js';
import { exercisesPage } from './exercises.js';
import { el, questionsOf, GAME_TYPES, highlight } from './play/games.js';
import { playRound, resultView, sound } from './play/round.js';

// ---------- the index ----------
let IDX;
export async function tree() {
  IDX ??= await getJSON('content/index.json');
  return IDX;
}
export const node = (id) => IDX.nodes[id];
export const resolveAlias = (path) => IDX?.aliases[path];
const kids = (n) => (n.children || []).map(node);
const ancestors = (n) => {
  const out = [];
  for (let p = n.parent && node(n.parent); p; p = p.parent && node(p.parent)) out.unshift(p);
  return out;
};
// Every item under a container, in tree order.
const itemsUnder = (n) => kids(n).flatMap((k) => (k.kind === 'container' ? itemsUnder(k) : [k]));
const lessonsUnder = (n) => itemsUnder(n).filter((k) => k.kind === 'lesson');
// A summary with `play: true` is a page that is itself a game (blearning's kindergarten games).
const isPlay = (k) => k.kind === 'game' || (k.kind === 'summary' && k.play);
const gamesUnder = (n) => itemsUnder(n).filter((k) => k.kind === 'game');
const isDone = (n) => !!store.item(n.id).done;
const ICON = { lesson: '🧭', summary: '📖', game: '🎯', container: '📁' };
const gameIcon = (g) => g.emoji || (g.play && '🎲') || (g.types.length === 1 ? (g.types[0] === 'exercises' ? '✏️' : GAME_TYPES[g.types[0]]?.icon) : '🎲') || '🎯';
// Games first, then practice pages, then the checks that live inside lessons.
const gameRank = (g) => (g.play ? 0 : g.types.includes('exercises') ? 1 : g.usedIn?.some((id) => node(id).kind === 'lesson') ? 2 : 0);
// Pages in another language (blearning's DevOps guide is in English) read left to right.
const langAttr = (n) => (n.lang && n.lang !== 'he' ? ` lang="${n.lang}" dir="ltr"` : '');
// "1 סיכומים" reads wrong: one of a kind gets its own word.
const many = (k, one, several) => (k === 1 ? one : `${k} ${several}`);
const starsText = (s) => '★'.repeat(s) + '☆'.repeat(3 - s);

function crumbs(n, tail) {
  const parts = ancestors(n).map((a) => `<a href="#/${a.id === IDX.root ? '' : a.id}">${a.id === IDX.root ? 'ראשי' : esc(a.title)}</a>`);
  if (tail) parts.push(`<a href="#/${n.id}">${esc(n.title)}</a>`);
  return `<nav class="crumbs">${parts.join(' › ')} ›</nav>`;
}

// Code blocks get the games' highlighter (as HTML, since marked returns a string).
const highlightHTML = (text, lang) => {
  if (!lang || /^(text|txt|plain|output|console)$/.test(lang)) return esc(text);
  const box = document.createElement('code');
  box.append(...highlight(text, lang || 'text'));
  return box.innerHTML;
};
// ---------- Markdown: scenes, embedded games, [[wiki links]], $math$ ----------
// Heading ids as blearning's pages had them (GitHub style), so #anchors keep working.
const slug = (t) => t.toLowerCase().replace(/<[^>]+>/g, '').trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
// $…$ and $$…$$ are kept away from Markdown and drawn with KaTeX after parsing.
const mathExt = {
  extensions: [
    {
      name: 'mathBlock', level: 'block',
      start: (src) => src.match(/^\s*\$\$/m)?.index,
      tokenizer(src) {
        const m = src.match(/^\s*\$\$([\s\S]+?)\$\$[^\n]*(?:\n|$)/);
        if (m) return { type: 'mathBlock', raw: m[0], text: m[1] };
      },
      renderer: (t) => `<div class="math" data-tex="${encodeURIComponent(t.text)}" data-display="1"></div>`,
    },
    {
      name: 'mathInline', level: 'inline',
      start: (src) => src.indexOf('$'),
      tokenizer(src) {
        // $`…`$ is GitLab's math syntax (the openu notes use it, sometimes over several lines).
        const g = src.match(/^\$`([\s\S]+?)`\$/);
        if (g) return { type: 'mathInline', raw: g[0], text: g[1], display: false };
        const m = src.match(/^\$\$([^$]+?)\$\$/) || src.match(/^\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$(?!\d)/);
        if (m) return { type: 'mathInline', raw: m[0], text: m[1], display: m[0].startsWith('$$') };
      },
      renderer: (t) => `<span class="math" data-tex="${encodeURIComponent(t.text)}"${t.display ? ' data-display="1"' : ''}></span>`,
    },
  ],
};
const md = new Marked(mathExt, {
  renderer: {
    code(code, info) {
      const text = typeof code === 'object' ? code.text : code;
      const lang = (typeof code === 'object' ? code.lang : info) || '';
      if (lang === 'scene') return `<div class="scene-slot" data-src="${encodeURIComponent(text)}"></div>`;
      const g = lang.match(/^game\s+([\w-]+)/);
      if (g) return `<div class="game-slot" data-id="${g[1]}"></div>`;
      // ```prompt → text to paste into an AI agent: right-to-left, wrapped, with a copy button.
      if (lang === 'prompt') return `<div class="prompt-box"><button type="button" class="btn small prompt-copy" onclick="navigator.clipboard?.writeText(this.parentElement.querySelector('pre').innerText).then(()=>{this.textContent='✔ הועתק'})">📋 העתקה</button><pre dir="auto">${esc(text)}</pre></div>`;
      return `<pre class="code" dir="ltr"><code${lang ? ` data-lang="${esc(lang)}"` : ''}>${highlightHTML(text, lang)}</code></pre>`;
    },
    heading(text, level) {
      const t = typeof text === 'object' ? this.parser.parseInline(text.tokens) : text;
      const d = typeof text === 'object' ? text.depth : level;
      return `<h${d} id="${esc(slug(t))}">${t}</h${d}>
`;
    },
  },
});
// [[id]] and [[id|text]] become links with the target's title.
const wiki = (src) =>
  src.replace(/\[\[([\w-]+)(?:\|([^\]]*))?\]\]/g, (_, id, text) => {
    const t = node(id);
    return `[${text || t?.title || id}](#/${id})`;
  });
const stripFrontmatter = (s) => s.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
const render = (src) => md.parse(wiki(stripFrontmatter(src)));

// Turns the slots in rendered Markdown into scenes and inline games.
// onGameDone(id, result) is called when an embedded game round ends.
// Things a page still waits for (KaTeX, animations, embedded games). The router shows
// the page only when they are done, so it appears at once instead of in pieces.
const pending = [];
const wait = (p) => (pending.push(p), p);
export async function settled(maxMs = 2500) {
  const all = pending.splice(0);
  await Promise.race([Promise.allSettled(all), new Promise((r) => setTimeout(r, maxMs))]);
}
// KaTeX and blearning's <bl-*> animations load only on pages that use them.
const KATEX = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/';
let katexReady = null;
function drawMath(root) {
  const els = root.querySelectorAll('.math[data-tex]');
  if (!els.length) return;
  katexReady ??= (() => {
    const css = new Promise((res) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: KATEX + 'katex.min.css', onload: res, onerror: res })));
    return Promise.all([import(KATEX + 'katex.mjs'), css]).then(([m]) => m.default);
  })();
  wait(katexReady.then((katex) => {
    for (const e of els) {
      try { katex.render(decodeURIComponent(e.dataset.tex), e, { displayMode: !!e.dataset.display, throwOnError: false }); }
      catch { e.textContent = decodeURIComponent(e.dataset.tex); }
    }
  }));
}
// #anchor links scroll inside the page; the address bar belongs to the router.
function anchors(root) {
  root.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').startsWith('#/')) return;
    e.preventDefault();
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
function hydrate(root, n, onGameDone) {
  drawMath(root);
  anchors(root);
  if (root.querySelector('*') && /<bl-/.test(root.innerHTML)) wait(import('./bl/index.js'));
  const stuckCtx = (where, text) => ({ course: n.parent, lesson: n.id, lessonTitle: n.title, where, text });
  for (const slot of root.querySelectorAll('.scene-slot')) {
    try {
      const spec = parseScene(decodeURIComponent(slot.dataset.src));
      slot.append(sceneWidget(spec), sceneFrames(spec), stuckButton(stuckCtx('ההסבר המונפש', spec.steps?.[0]?.text || '')));
    } catch (e) {
      slot.append(h('div', 'notice', `שגיאה בסצנה: ${esc(e.message)}`));
    }
  }
  const slots = [...root.querySelectorAll('.game-slot')];
  for (const slot of slots) wait(inlineGame(slot, node(slot.dataset.id), (r) => onGameDone?.(slot.dataset.id, r)));
  return slots.map((s) => s.dataset.id);
}

const loadGame = (g) => getJSON(g.path);

// A game inside a lesson or summary: a start card, then the round in place.
async function inlineGame(slot, g, onDone) {
  if (!g) return;
  const data = await loadGame(g);
  slot.classList.add('panel');
  const start = () => {
    const items = shuffle(questionsOf(data)).map((q) => ({ gid: g.id, q }));
    playRound(slot, items, {
      title: data.title || g.title, lives: data.lives ?? 0, timeLimit: data.timeLimit, inline: true, settings: data,
      onFinish: (r) => {
        saveGame(g, r);
        slot.replaceChildren(resultView(r, [el('button', { class: 'btn ghost', onclick: start }, '↺ שוב')]));
        if (r.wrong.length) {
          for (const w of r.wrong) slot.append(stuckButton({ course: g.parent, lesson: g.id, lessonTitle: g.title, where: 'שאלה', text: GAME_TYPES[w.q.type]?.prompt(w.q) || '' }));
        }
        onDone?.(r);
      },
    });
  };
  const best = store.item(g.id).stars;
  slot.replaceChildren(el('div', { class: 'game-start' },
    el('span', { class: 'big' }, gameIcon(g)),
    el('div', {}, el('b', {}, data.title || g.title), el('br'), el('span', { class: 'muted small' }, `${data.questions.length} שאלות`, best != null ? ` · ${starsText(best)}` : '')),
    el('button', { class: 'btn', onclick: start }, '▶ התחילו')));
}

function saveGame(g, r) {
  const p = store.item(g.id);
  store.setItem(g.id, { done: true, plays: (p.plays || 0) + 1, stars: Math.max(r.stars, p.stars || 0), best: Math.max(r.correct / (r.total || 1), p.best || 0) });
  award('game', { first: !p.done, stars: r.stars, prevStars: p.stars || 0 });
  if (r.stars === 3) { sound('win'); celebrate(); }
}

// ---------- container ----------
export async function containerPage(app, n) {
  const intro = n.intro ? getText(n.intro) : null; // fetched alongside, drawn with the page
  const subs = kids(n).filter((k) => k.kind === 'container');
  const lessons = kids(n).filter((k) => k.kind === 'lesson');
  const summaries = kids(n).filter((k) => k.kind === 'summary' && !k.play);
  const games = kids(n).filter(isPlay).sort((a, b) => gameRank(a) - gameRank(b));
  const allLessons = lessonsUnder(n);
  const playable = gamesUnder(n).some((g) => !g.types.includes('exercises'));
  const next = lessons.find((l) => !isDone(l)) || lessons[0];
  const started = lessons.some(isDone);
  const isRoot = n.id === IDX.root;

  app.innerHTML = `
    ${isRoot ? '' : crumbs(n)}
    <section class="${isRoot ? 'hero' : 'course-hero'}" style="--c:${n.color || 'var(--accent)'}">
      ${isRoot ? '' : `<div class="big">${n.emoji || '📁'}</div>`}
      <div>
        ${n.grade ? `<p class="meta">${esc(n.grade)}</p>` : ''}
        <h1>${isRoot ? 'לומדים, בקצב שלכם' : esc(n.title)}</h1>
        ${n.description ? `<p>${esc(n.description)}</p>` : ''}
        <div class="row">
          ${next ? `<a class="btn" href="#/${next.id}">${started ? '▶ המשיכו' : '▶ התחילו'}</a>` : ''}
          ${playable ? `<a class="btn ghost" href="#/${n.id}/mix">🎲 תרגול מעורב</a>` : ''}
          ${allLessons.length && !isRoot ? `<a class="btn ghost" href="#/${n.id}/feed">📱 מצב פיד</a>` : ''}
        </div>
      </div>
    </section>
    ${n.intro ? `<article class="lesson summary intro"${langAttr(n)}></article>` : ''}
    ${n.outcomes ? `<section class="panel"><h2>מה תלמדו</h2><ul class="outcomes">${n.outcomes.map((o) => `<li>${fmt(o)}</li>`).join('')}</ul></section>` : ''}
    ${subs.length ? (isRoot ? `<section class="grid tree-grid">${subs.map(subCard).join('')}</section>` : overview(subs)) : ''}
    ${lessons.length ? `<section class="panel"><h2>🧭 שיעורים <span class="muted small">· לומדים מאפס, לפי הסדר</span></h2>
      <ol class="lessons">${lessons.map((l, i) => `<li><a href="#/${l.id}">
        <span class="num ${isDone(l) ? 'done' : ''}">${isDone(l) ? '✔' : i + 1}</span>
        <span class="lt">${esc(l.title)}</span><span class="muted">${l.minutes ? `${l.minutes} דק׳` : ''}</span></a></li>`).join('')}</ol></section>` : ''}
    ${summaries.length ? `<section class="panel"><h2>📖 סיכומים <span class="muted small">· כל החומר, מסודר</span></h2>
      <ul class="items">${summaries.map((s) => `<li><a href="#/${s.id}">📖 ${esc(s.title)}</a>${s.description ? ` <span class="muted small">${esc(s.description)}</span>` : ''}</li>`).join('')}</ul></section>` : ''}
    ${games.length ? `<section class="panel"><h2>🎯 משחקים ותרגול</h2>
      <div class="game-tiles">${games.map(gameTile).join('')}</div></section>` : ''}
    ${n.author ? `<p class="muted small">נכתב על ידי ${esc(n.author)} · רישיון ${esc(n.license || '?')}</p>` : ''}`;
  if (n.intro) {
    const box = app.querySelector('.intro');
    box.innerHTML = render(await intro);
    hydrate(box, n);
  }
}

// "6 שיעורים · 2 סיכומים · 10 משחקים" for everything under a container.
function countsLine(c) {
  const ls = lessonsUnder(c);
  const gs = itemsUnder(c).filter(isPlay);
  const ss = itemsUnder(c).filter((k) => k.kind === 'summary' && !k.play);
  return [ls.length && many(ls.length, 'שיעור אחד', 'שיעורים'), ss.length && many(ss.length, 'סיכום אחד', 'סיכומים'), gs.length && many(gs.length, 'משחק אחד', 'משחקים')].filter(Boolean).join(' · ');
}

// A page of topics (a container holding containers): a list of what's inside, one level deep,
// instead of cards. Lessons and games are counted, and listed on the topic's own page.
const OV_MAX = 12;
const ovInner = (c) => kids(c).filter((k) => k.kind === 'container' || (k.kind === 'summary' && !k.play));
// Links to what's inside c, as chips, up to OV_MAX.
const ovChips = (c, list) => list.length ? `<ul class="ov-sub">${list.slice(0, OV_MAX).map((k) => `<li><a href="#/${k.id}">${k.kind === 'container' ? k.emoji || '📁' : '📖'} ${esc(k.title)}</a></li>`).join('')}${list.length > OV_MAX ? `<li><a class="ov-more" href="#/${c.id}">ועוד ${list.length - OV_MAX}…</a></li>` : ''}</ul>` : '';
function overview(subs) {
  const row = (c) => {
    const ls = lessonsUnder(c);
    const done = ls.filter(isDone).length;
    const inner = ovInner(c);
    // Sub-topics that have topics of their own get a line each (a third level); the rest are chips.
    const groups = inner.filter((k) => k.kind === 'container' && ovInner(k).length);
    const leaves = inner.filter((k) => !groups.includes(k));
    const counts = countsLine(c);
    return `<li class="ov-item" style="--c:${c.color || 'var(--accent)'}">
      <a class="ov-head" href="#/${c.id}"><span class="ov-ic">${c.emoji || '📁'}</span><b>${esc(c.title)}</b></a>
      ${c.description ? `<p class="ov-desc">${esc(c.description)}</p>` : ''}
      ${counts || done ? `<p class="ov-count">${counts}${done ? ` · ${done}/${ls.length} ✔` : ''}</p>` : ''}
      ${groups.length ? `<ul class="ov-groups">${groups.map((g) => `<li><a class="ov-group" href="#/${g.id}">${g.emoji || '📁'} ${esc(g.title)}</a>${ovChips(g, ovInner(g))}</li>`).join('')}</ul>` : ''}
      ${ovChips(c, leaves)}
    </li>`;
  };
  return `<section class="panel overview"><h2>🗂️ מה יש כאן</h2><ul class="ov-list">${subs.map(row).join('')}</ul></section>`;
}

function subCard(c) {
  const ls = lessonsUnder(c);
  const done = ls.filter(isDone).length;
  const counts = countsLine(c);
  return `<a class="card" href="#/${c.id}" style="--c:${c.color || 'var(--accent)'}">
    <div class="cover"><span>${c.emoji || '📁'}</span></div>
    <div class="card-body">
      ${c.grade ? `<div class="meta">${esc(c.grade)}</div>` : ''}
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.description || '')}</p>
      <div class="card-foot"><span>${counts}</span>${done ? `<span>${done}/${ls.length} ✔</span>` : ''}</div>
      ${ls.length ? `<div class="meter"><i style="width:${(done / ls.length) * 100}%"></i></div>` : ''}
    </div></a>`;
}

function gameTile(g) {
  const p = store.item(g.id);
  const sub = g.play ? (g.description || 'משחק') : g.types.includes('exercises') ? (p.best ? `${p.best} ✔` : 'תרגילים') : `${g.count} שאלות`;
  return `<a class="game-tile" href="#/${g.id}"><span class="big">${gameIcon(g)}</span>
    <b>${esc(g.title)}</b><span class="muted small">${sub}${p.stars != null ? ` · <span class="g-light">${starsText(p.stars)}</span>` : ''}</span></a>`;
}

// ---------- lesson ----------
export async function lessonPage(app, n) {
  const src = await getText(n.path);
  const parent = node(n.parent);
  const siblings = kids(parent).filter((k) => k.kind === 'lesson');
  const i = siblings.indexOf(n);
  const prev = siblings[i - 1], next = siblings[i + 1];
  const practice = kids(parent).find((k) => k.kind === 'game' && k.types.includes('exercises'));
  const summary = kids(parent).find((k) => k.kind === 'summary');

  app.innerHTML = `
    ${crumbs(n)}
    <div class="toolbar">
      <span class="muted small">🧭 שיעור ${i + 1} מתוך ${siblings.length}</span>
      <button class="btn ghost small" data-act="static">📄 תצוגה סטטית</button>
      <button class="btn ghost small" data-act="print">🖨 הדפסה</button>
      <a class="btn ghost small" href="${n.path}" target="_blank" rel="noopener">📝 קובץ המקור</a>
      ${summary ? `<a class="btn ghost small" href="#/${summary.id}">📖 לסיכום</a>` : ''}
    </div>
    <article class="lesson">${render(src)}</article>
    <div class="lesson-stuck"></div>
    <div class="lesson-done"></div>
    <nav class="lesson-nav">
      ${prev ? `<a class="btn ghost" href="#/${prev.id}">→ ${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="btn" href="#/${next.id}">${esc(next.title)} ←</a>` : practice ? `<a class="btn" href="#/${practice.id}">✏️ לתרגול ←</a>` : `<a class="btn" href="#/${parent.id}">סיום 🎉</a>`}
    </nav>`;

  app.querySelector('.toolbar').onclick = (e) => {
    const act = e.target.dataset.act;
    if (act === 'static') {
      const on = document.body.classList.toggle('static');
      e.target.textContent = on ? '🎬 תצוגה מונפשת' : '📄 תצוגה סטטית';
    } else if (act === 'print') window.print();
  };
  app.querySelector('.lesson-stuck').append(stuckButton({ course: parent.id, lesson: n.id, lessonTitle: n.title, where: 'השיעור כולו', text: '' }));

  // The lesson is done when every game in it has been played, or, with no
  // games, when the learner says so.
  const finished = new Map();
  const markDone = () => {
    const p = store.item(n.id);
    const scores = [...finished.values()];
    const perfect = scores.length > 0 && scores.every((r) => r.correct === r.total);
    store.setItem(n.id, { done: true, perfect: p.perfect || perfect });
    const courseDone = !p.done && siblings.every((s) => s === n || isDone(s));
    award('lesson', { first: !p.done, perfect: perfect && !p.perfect, courseDone });
    if (courseDone) celebrate();
  };
  const embeds = hydrate(app.querySelector('.lesson'), n, (id, r) => {
    finished.set(id, r);
    if (finished.size === new Set(embeds).size) markDone();
  });
  if (!embeds.length) {
    const box = app.querySelector('.lesson-done');
    const btn = h('button', 'btn ghost', isDone(n) ? '✔ סיימתם את השיעור' : '✔ סיימתי את השיעור');
    btn.disabled = isDone(n);
    btn.onclick = () => { markDone(); btn.disabled = true; btn.textContent = '✔ סיימתם את השיעור'; };
    box.append(btn);
  }
}

// ---------- summary (wiki) ----------
export async function summaryPage(app, n) {
  const src = await getText(n.path);
  const parent = node(n.parent);
  const lessons = kids(parent).filter((k) => k.kind === 'lesson');
  // Practice not already on this page, and not the checks inside lessons.
  const games = kids(parent).filter((k) => k.kind === 'game' && gameRank(k) < 2 && !(n.embeds || []).includes(k.id)).sort((a, b) => gameRank(a) - gameRank(b));
  const refs = (n.backlinks || []).map(node).filter((b) => b.parent !== n.parent);
  store.setItem(n.id, { done: true });

  app.innerHTML = `
    ${crumbs(n)}
    <div class="toolbar">
      <span class="muted small">${n.play ? '🎯 משחק' : '📖 סיכום'}</span>
      <button class="btn ghost small" data-act="print">🖨 הדפסה</button>
      <a class="btn ghost small" href="${n.path}" target="_blank" rel="noopener">📝 קובץ המקור</a>
    </div>
    <article class="lesson summary"${langAttr(n)}>${render(src)}</article>
    <aside class="panel see-also">
      ${lessons.length ? `<h3>🧭 ללמוד את זה מאפס</h3><ol>${lessons.map((l) => `<li><a href="#/${l.id}">${esc(l.title)}</a>${isDone(l) ? ' ✔' : ''}</li>`).join('')}</ol>` : ''}
      ${games.length ? `<h3>🎯 לתרגל</h3><div class="game-tiles">${games.map(gameTile).join('')}</div>` : ''}
      ${refs.length ? `<h3>🔗 מקשרים לכאן</h3><ul>${refs.map((r) => `<li>${ICON[r.kind]} <a href="#/${r.id}">${esc(r.title)}</a></li>`).join('')}</ul>` : ''}
    </aside>`;
  app.querySelector('.toolbar').onclick = (e) => e.target.dataset.act === 'print' && window.print();
  hydrate(app.querySelector('.lesson'), n);
}

// ---------- game ----------
let stopRound = null;
export async function gamePage(app, n, seed) {
  const data = await loadGame(n);
  if (data.type === 'exercises') {
    const parent = node(n.parent);
    return exercisesPage(app, { id: n.id, title: parent.title, base: '', exercises: n.path }, seed, {
      crumbs: crumbs(n),
      href: (s) => `#/${n.id}?s=${s}`,
      progress: { get: () => store.item(n.id), set: (p) => store.setItem(n.id, p) },
    });
  }
  const qs = questionsOf(data);
  const types = [...new Set(qs.map((q) => q.type))];
  const intro = () => {
    const p = store.item(n.id);
    app.innerHTML = `
      ${crumbs(n)}
      <section class="game-intro panel">
        <div class="big">${gameIcon(n)}</div>
        <h1>${esc(data.title || n.title)}</h1>
        ${data.instructions || data.description ? `<p>${fmt(data.instructions || data.description)}</p>` : ''}
        <p class="muted">${qs.length} שאלות · ${types.map((t) => `${GAME_TYPES[t]?.icon || ''} ${GAME_TYPES[t]?.label || t}`).join(' · ')}
          ${data.lives ? ` · ${'❤️'.repeat(data.lives)}` : ''}${data.timeLimit ? ` · ⏱ ${data.timeLimit} שנ׳ לשאלה` : ''}</p>
        ${p.stars != null ? `<p class="g-light stars">${starsText(p.stars)}</p>` : ''}
        <div class="row center"><button class="btn big-btn" data-act="play">▶ שחקו</button></div>
        ${(n.usedIn || []).length ? `<p class="muted small">המשחק הזה מופיע גם ב: ${n.usedIn.map((id) => `<a href="#/${id}">${esc(node(id).title)}</a>`).join(', ')}</p>` : ''}
      </section>`;
    app.querySelector('[data-act=play]').onclick = () => play(qs);
  };
  const play = (list) => {
    const items = (data.shuffle === false ? list : shuffle(list)).slice(0, data.count || list.length).map((q) => ({ gid: n.id, q }));
    stopRound = playRound(app, items, {
      title: data.title || n.title, lives: data.lives ?? 3, timeLimit: data.timeLimit, settings: data,
      onFinish: (r) => {
        saveGame(n, r);
        const again = el('button', { class: 'btn', onclick: () => play(qs) }, '↺ שוב');
        const fix = r.wrong.length ? el('button', { class: 'btn ghost', onclick: () => play(r.wrong.map((w) => w.q)) }, `🔁 רק הטעויות (${r.wrong.length})`) : null;
        const back = el('a', { class: 'btn ghost', href: `#/${n.parent}` }, `→ ${node(n.parent).title}`);
        app.replaceChildren(h('div', '', crumbs(n)), resultView(r, [again, fix, back]));
      },
    });
  };
  intro();
  return () => stopRound?.();
}

// ---------- mixed practice over a whole container ----------
// Mistakes first, then questions not seen yet, then the rest: up to 10.
export async function mixPage(app, n) {
  const games = gamesUnder(n).filter((g) => !g.types.includes('exercises'));
  const all = (await Promise.all(games.map(async (g) => questionsOf(await loadGame(g)).map((q) => ({ gid: g.id, q }))))).flat();
  const mistakes = store.mistakes();
  const rank = (it) => (mistakes[`${it.gid}/${it.q.id}`] ? 0 : store.seen(`${it.gid}/${it.q.id}`) ? 2 : 1);
  const pick = () => shuffle(all).sort((a, b) => rank(a) - rank(b)).slice(0, 10);
  const nMist = all.filter((it) => rank(it) === 0).length;
  const go = () => {
    stopRound = playRound(app, pick(), {
      title: `🎲 תרגול מעורב: ${n.id === IDX.root ? 'הכול' : n.title}`, lives: 0,
      onFinish: (r) => {
        award('game', { first: false, stars: 0, prevStars: 0 });
        app.replaceChildren(h('div', '', crumbs(n, true)), resultView(r, [
          el('button', { class: 'btn', onclick: go }, '↺ עוד סבב'),
          el('a', { class: 'btn ghost', href: `#/${n.id === IDX.root ? '' : n.id}` }, `→ ${n.id === IDX.root ? 'ראשי' : n.title}`),
        ]));
      },
    });
  };
  app.innerHTML = `${crumbs(n, true)}
    <section class="game-intro panel"><div class="big">🎲</div><h1>תרגול מעורב</h1>
      <p>10 שאלות מכל המשחקים ב"${esc(n.id === IDX.root ? 'לומדים' : n.title)}". קודם שאלות שטעיתם בהן, אחר כך שאלות שעוד לא ראיתם.</p>
      <p class="muted">${all.length} שאלות ב־${games.length} משחקים${nMist ? ` · ${nMist} טעויות לתקן` : ''}</p>
      <div class="row center"><button class="btn big-btn">▶ התחילו</button></div></section>`;
  app.querySelector('.big-btn').onclick = go;
  return () => stopRound?.();
}

// ---------- feed over a container ----------
export async function treeFeed(app, n) {
  const lessons = lessonsUnder(n);
  return feedView(app, {
    id: n.id, title: n.title, emoji: n.emoji, back: `#/${n.id}`,
    lessons: lessons.map((L) => ({
      id: L.id, title: L.title,
      load: async () => {
        const src = await getText(L.path);
        const qs = (await Promise.all((L.embeds || []).map((id) => loadGame(node(id))))).flatMap(questionsOf);
        return { md: src, questions: qs };
      },
    })),
  });
}

export async function nodePage(app, id, seed) {
  const n = node(id);
  if (n.kind === 'container') return containerPage(app, n);
  if (n.kind === 'lesson') return lessonPage(app, n);
  if (n.kind === 'summary') return summaryPage(app, n);
  return gamePage(app, n, seed);
}
