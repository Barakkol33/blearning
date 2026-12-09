// Game types, ported from quizplay (same JSON format, so its games run here as is).
// A game type is { type, label, icon, prompt(q), answer(q), render(el, q, ctx) }.
// ctx: { done(right, given), onKey(fn), settings }. Call ctx.done once per question.
// Question texts go through fmt: `math` stays left-to-right, **bold** is bold.
import { fmt, fmtOpt, shuffle } from '../util.js';
// Code in questions and the code game types (code.js imports el/rich from here; import it only here).
import { codeBlock, highlight, output, code } from './code.js';
export { codeBlock, highlight };

// el('button', { class: 'x', onclick }, 'text', child) — strings are text, never HTML.
export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
// Formatted content text (`math`, **bold**) as a node.
export const rich = (s, tag = 'span') => {
  const e = document.createElement(tag);
  e.innerHTML = fmt(s);
  return e;
};
const opt = (s) => {
  const e = document.createElement('span');
  e.innerHTML = fmtOpt(s);
  return e;
};
// The question text, plus an optional code block (`code`) as in quizplay.
const question = (text, q) => el('div', { class: 'pq' }, rich(text, 'p'), typeof q?.code === 'string' ? codeBlock(q.code) : null);

// Lowercase, no niqqud or punctuation, one space; "−" and "–" are minus signs.
export const normalize = (s) =>
  String(s)
    .normalize('NFKD')
    .replace(/[֑-ׇ]/g, '')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[−–]/g, '-')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s./+-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

const keyPick = (ctx, n, fn) =>
  ctx.onKey((e) => {
    const k = Number(e.key);
    if (k >= 1 && k <= n) fn(k - 1);
  });

const mcq = {
  type: 'mcq', label: 'שאלה אמריקאית', icon: '🔤',
  prompt: (q) => q.question,
  answer: (q) => q.options[q.answer],
  render(root, q, ctx) {
    const order = ctx.settings.shuffleOptions === false ? q.options.map((text, i) => ({ text, i })) : shuffle(q.options.map((text, i) => ({ text, i })));
    const btns = [];
    const pick = (j) => {
      if (btns[0].disabled) return;
      btns.forEach((b, k) => {
        b.disabled = true;
        if (order[k].i === q.answer) b.classList.add('is-correct');
      });
      const right = order[j].i === q.answer;
      if (!right) btns[j].classList.add('is-wrong');
      ctx.done(right, order[j].text);
    };
    order.forEach((o, j) => btns.push(el('button', { class: 'option', onclick: () => pick(j) }, el('span', { class: 'key' }, j + 1), opt(o.text))));
    keyPick(ctx, btns.length, pick);
    root.append(question(q.question, q), el('div', { class: 'options' }, btns));
  },
};

const truefalse = {
  type: 'truefalse', label: 'נכון או לא נכון', icon: '⚖️',
  prompt: (q) => q.statement,
  answer: (q) => (q.answer ? 'נכון' : 'לא נכון'),
  render(root, q, ctx) {
    const make = (v) => el('button', { class: `option tf tf-${v}`, onclick: () => pick(v) }, v ? '✔ נכון' : '✘ לא נכון');
    const yes = make(true), no = make(false);
    const pick = (v) => {
      if (yes.disabled) return;
      yes.disabled = no.disabled = true;
      (q.answer ? yes : no).classList.add('is-correct');
      if (v !== q.answer) (v ? yes : no).classList.add('is-wrong');
      ctx.done(v === q.answer, v ? 'נכון' : 'לא נכון');
    };
    keyPick(ctx, 2, (i) => pick(i === 0));
    root.answer = pick; // swipe gestures in the feed
    root.append(question(q.statement, q), el('div', { class: 'options two' }, yes, no));
  },
};

const multi = {
  type: 'multi', label: 'בחירה מרובה', icon: '☑️',
  prompt: (q) => q.question,
  answer: (q) => q.answers.map((i) => q.options[i]).join(' · '),
  render(root, q, ctx) {
    const correct = new Set(q.answers);
    const order = shuffle(q.options.map((text, i) => ({ text, i })));
    const chosen = new Set();
    const toggle = (j) => {
      if (check.disabled && chosen.size) return;
      const i = order[j].i;
      chosen.has(i) ? chosen.delete(i) : chosen.add(i);
      btns[j].classList.toggle('selected', chosen.has(i));
      btns[j].firstChild.textContent = chosen.has(i) ? '✔' : '';
      check.disabled = !chosen.size;
    };
    const btns = order.map((o, j) => el('button', { class: 'option', onclick: () => toggle(j) }, el('span', { class: 'key' }, ''), opt(o.text)));
    const check = el('button', {
      class: 'btn', disabled: true,
      onclick: () => {
        check.disabled = true;
        btns.forEach((b, j) => {
          b.disabled = true;
          const i = order[j].i;
          if (correct.has(i)) b.classList.add('is-correct');
          else if (chosen.has(i)) b.classList.add('is-wrong');
        });
        const ok = chosen.size === correct.size && [...chosen].every((i) => correct.has(i));
        ctx.done(ok, order.filter((o) => chosen.has(o.i)).map((o) => o.text).join(' · '));
      },
    }, 'בדיקה');
    keyPick(ctx, btns.length, toggle);
    root.append(question(q.question, q), el('p', { class: 'muted small' }, 'בחרו את כל התשובות הנכונות'), el('div', { class: 'options' }, btns), el('div', { class: 'actions' }, check));
  },
};

const typein = {
  type: 'typein', label: 'כתבו את התשובה', icon: '⌨️',
  prompt: (q) => q.question,
  answer: (q) => q.answers[0],
  render(root, q, ctx) {
    const input = el('input', { class: 'typein', dir: 'auto', placeholder: 'התשובה שלכם', autocomplete: 'off', inputmode: q.numeric ? 'numeric' : null });
    const submit = () => {
      const given = input.value.trim();
      if (input.disabled || !given) return;
      const right = q.answers.map(String).some((a) => normalize(a) === normalize(given));
      input.disabled = btn.disabled = true;
      input.classList.add(right ? 'is-correct' : 'is-wrong');
      ctx.done(right, given);
    };
    const btn = el('button', { class: 'btn', onclick: submit }, 'בדיקה');
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); submit(); }
    });
    root.append(question(q.question, q), el('div', { class: 'typein-row' }, input, btn));
    setTimeout(() => input.focus({ preventScroll: true }), 0);
  },
};

const order = {
  type: 'order', label: 'סידור', icon: '🔢',
  prompt: (q) => q.prompt || q.items.join(', '),
  answer: (q) => q.items.join(' ← '),
  render(root, q, ctx) {
    const items = q.items;
    let cur = shuffle(items);
    for (let i = 0; i < 5 && cur.every((x, j) => x === items[j]); i++) cur = shuffle(items);
    let locked = false;
    const list = el('ol', { class: 'order-list' });
    const move = (i, d) => {
      const j = i + d;
      if (locked || j < 0 || j >= cur.length) return;
      [cur[i], cur[j]] = [cur[j], cur[i]];
      draw();
    };
    const draw = () =>
      list.replaceChildren(...cur.map((t, i) =>
        el('li', { class: 'order-item' + (locked ? (t === items[i] ? ' is-correct' : ' is-wrong') : '') },
          el('span', { class: 'order-text' }, opt(t)),
          el('button', { class: 'icon-btn', 'aria-label': 'למעלה', disabled: locked || i === 0, onclick: () => move(i, -1) }, '▲'),
          el('button', { class: 'icon-btn', 'aria-label': 'למטה', disabled: locked || i === cur.length - 1, onclick: () => move(i, 1) }, '▼'))));
    const check = el('button', {
      class: 'btn',
      onclick: () => {
        if (locked) return;
        locked = true;
        check.disabled = true;
        draw();
        ctx.done(cur.every((x, i) => x === items[i]), cur.join(' ← '));
      },
    }, 'בדיקה');
    draw();
    root.append(question(q.prompt || 'סדרו לפי הסדר הנכון', q), list, el('div', { class: 'actions' }, check));
  },
};

const match = {
  type: 'match', label: 'התאמה', icon: '🔗',
  prompt: (q) => q.prompt || q.pairs.map((p) => p[0]).join(', '),
  answer: (q) => q.pairs.map(([a, b]) => `${a} ↔ ${b}`).join(' · '),
  render(root, q, ctx) {
    const pairs = q.pairs;
    let errors = 0, matched = 0, left = null, right = null;
    const L = new Map(), R = new Map();
    const tryMatch = () => {
      if (left == null || right == null) return;
      const lb = L.get(left), rb = R.get(right);
      if (left === right) {
        lb.disabled = rb.disabled = true;
        lb.classList.replace('selected', 'is-correct');
        rb.classList.replace('selected', 'is-correct');
        matched++;
      } else {
        errors++;
        for (const b of [lb, rb]) {
          b.classList.remove('selected');
          b.classList.add('flash-wrong');
          setTimeout(() => b.classList.remove('flash-wrong'), 450);
        }
      }
      left = right = null;
      if (matched === pairs.length) ctx.done(errors === 0, errors ? `${errors} ✘` : '');
    };
    const select = (side, i) => {
      const map = side ? R : L;
      const prev = side ? right : left;
      if (prev != null) map.get(prev).classList.remove('selected');
      map.get(i).classList.add('selected');
      side ? (right = i) : (left = i);
      tryMatch();
    };
    const col = (side) =>
      el('div', { class: 'match-col' }, shuffle(pairs.map((p, i) => ({ t: p[side], i }))).map(({ t, i }) => {
        const b = el('button', { class: 'option', onclick: () => select(side, i) }, opt(t));
        (side ? R : L).set(i, b);
        return b;
      }));
    root.append(question(q.prompt || 'התאימו כל אחד מימין לבן הזוג שלו משמאל', q), el('div', { class: 'match' }, col(0), col(1)));
  },
};

const categorize = {
  type: 'categorize', label: 'מיון לקבוצות', icon: '🗂️',
  prompt: (q) => q.prompt || q.groups.map((g) => g.name).join(' / '),
  answer: (q) => q.groups.map((g) => `${g.name}: ${g.items.join(', ')}`).join(' · '),
  render(root, q, ctx) {
    const queue = shuffle(q.groups.flatMap((g, gi) => g.items.map((t) => ({ t, gi }))));
    let errors = 0, pos = 0;
    const current = el('div', { class: 'cat-current' });
    const counter = el('span', { class: 'muted small' });
    const buckets = q.groups.map(() => el('div', { class: 'cat-items' }));
    const btns = q.groups.map((g, gi) => el('button', { class: 'option', onclick: () => pick(gi) }, opt(g.name)));
    const show = () => {
      current.replaceChildren(opt(queue[pos].t));
      counter.textContent = `${pos + 1} / ${queue.length}`;
    };
    const pick = (gi) => {
      if (pos >= queue.length) return;
      if (queue[pos].gi === gi) {
        buckets[gi].append(el('span', { class: 'chip' }, opt(queue[pos].t)));
        if (++pos === queue.length) {
          current.textContent = '✔';
          btns.forEach((b) => (b.disabled = true));
          ctx.done(errors === 0, errors ? `${errors} ✘` : '');
        } else show();
      } else {
        errors++;
        btns[gi].classList.add('flash-wrong');
        setTimeout(() => btns[gi].classList.remove('flash-wrong'), 450);
      }
    };
    keyPick(ctx, btns.length, pick);
    root.append(
      question(q.prompt || 'לאיזו קבוצה זה שייך?', q),
      el('div', { class: 'cat-stage' }, counter, current),
      el('div', { class: 'cat-groups' }, q.groups.map((_, gi) => el('div', { class: 'cat-bucket' }, btns[gi], buckets[gi]))),
    );
    show();
  },
};

// "A {{blank}} here" → blanks filled from a word bank.
const parts = (t) => t.split(/\{\{(.+?)\}\}/);
const cloze = {
  type: 'cloze', label: 'השלמת משפט', icon: '🧩',
  prompt: (q) => parts(q.text).map((p, i) => (i % 2 ? '____' : p)).join(''),
  answer: (q) => parts(q.text).join(''),
  render(root, q, ctx) {
    const want = parts(q.text).filter((_, i) => i % 2);
    const filled = want.map(() => null);
    const words = shuffle([...want, ...(q.extra || [])].map((w, i) => ({ w, i })));
    const tiles = new Map();
    const slots = [];
    let locked = false;
    const wordOf = (id) => words.find((x) => x.i === id).w;
    const draw = () => {
      slots.forEach((s, i) => {
        s.textContent = filled[i] == null ? ' ' : wordOf(filled[i]);
        s.classList.toggle('empty', filled[i] == null);
      });
      for (const [id, b] of tiles) b.hidden = filled.includes(id);
      check.disabled = filled.includes(null);
    };
    const sentence = el('p', { class: q.code === true ? 'cloze-text mono' : 'cloze-text', dir: q.code === true ? 'ltr' : null });
    parts(q.text).forEach((p, i) => {
      if (i % 2 === 0) sentence.append(rich(p));
      else {
        const k = slots.length;
        const s = el('button', { class: 'cloze-slot empty', onclick: () => { if (!locked) { filled[k] = null; draw(); } } });
        slots.push(s);
        sentence.append(s);
      }
    });
    const bank = el('div', { class: 'tile-bank' }, words.map(({ w, i }) => {
      const b = el('button', { class: 'tile', onclick: () => { const at = filled.indexOf(null); if (!locked && at >= 0) { filled[at] = i; draw(); } } }, w);
      tiles.set(i, b);
      return b;
    }));
    const check = el('button', {
      class: 'btn', disabled: true,
      onclick: () => {
        locked = true;
        check.disabled = true;
        let ok = true;
        slots.forEach((s, i) => {
          const r = wordOf(filled[i]) === want[i];
          ok &&= r;
          s.classList.add(r ? 'is-correct' : 'is-wrong');
        });
        ctx.done(ok, parts(q.text).map((p, i) => (i % 2 ? wordOf(filled[(i - 1) / 2]) : p)).join(''));
      },
    }, 'בדיקה');
    root.append(q.prompt || typeof q.code === 'string' ? question(q.prompt || '', q) : '', el('p', { class: 'muted small' }, 'לחצו על מילה כדי לשים אותה במקום הריק'), sentence, bank, el('div', { class: 'actions' }, check));
    draw();
  },
};

const flashcards = {
  type: 'flashcards', label: 'כרטיסיות', icon: '🃏',
  prompt: (q) => q.front,
  answer: (q) => q.back,
  render(root, q, ctx) {
    const back = rich(q.back, 'p');
    back.className = 'card-back';
    back.hidden = true;
    const grade = (knew) => {
      yes.disabled = no.disabled = true;
      ctx.done(knew, knew ? 'ידעתי' : 'לא ידעתי');
    };
    const yes = el('button', { class: 'option tf tf-true', onclick: () => grade(true) }, '✔ ידעתי');
    const no = el('button', { class: 'option tf tf-false', onclick: () => grade(false) }, '✘ לא ידעתי');
    const row = el('div', { class: 'options two', hidden: true }, yes, no);
    const flip = () => {
      if (!back.hidden) return;
      back.hidden = row.hidden = false;
      flipBtn.remove();
    };
    const flipBtn = el('button', { class: 'btn', onclick: flip }, 'הפכו את הכרטיס');
    ctx.onKey((e) => {
      if (e.key === ' ' && back.hidden) { e.preventDefault(); flip(); }
      else if (!back.hidden && e.key === '1') grade(true);
      else if (!back.hidden && e.key === '2') grade(false);
    });
    root.append(el('div', { class: 'flashcard' }, rich(q.front, 'p'), back), el('div', { class: 'actions' }, flipBtn), row);
  },
};

export const GAME_TYPES = Object.fromEntries([mcq, truefalse, multi, typein, order, match, categorize, cloze, flashcards, output, code].map((g) => [g.type, g]));

// Every question of a game, with its type filled in (a game may mix types).
export const questionsOf = (game) => (game.questions || []).map((q) => ({ ...q, type: q.type || game.type }));
export const typeOf = (q) => GAME_TYPES[q.type];
