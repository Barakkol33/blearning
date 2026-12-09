// Plays a round: questions of any game types, one at a time, with streak,
// score, optional hearts and timer, then stars. Ported from quizplay's engine.
// The same player runs full-page (a game item) and inline (a game in a lesson).
// What it shows follows the game mode: streak from "light", score and sounds in "full".
import { el, rich, typeOf } from './games.js';
import { store } from '../store.js';
import { mode } from '../game.js';

export const starsFor = (correct, total, gameOver) => {
  if (gameOver || !total) return 0;
  const a = correct / total;
  return a >= 0.9 ? 3 : a >= 0.7 ? 2 : a >= 0.5 ? 1 : 0;
};

let audio;
function tone(f, start, dur, type = 'sine', gain = 0.1) {
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(gain, audio.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + dur);
  o.connect(g).connect(audio.destination);
  o.start(audio.currentTime + start);
  o.stop(audio.currentTime + start + dur);
}
export function sound(kind) {
  if (mode() !== 'full') return;
  try {
    audio ??= new AudioContext();
    if (kind === 'right') { tone(660, 0, 0.12); tone(990, 0.08, 0.18); }
    else if (kind === 'wrong') tone(220, 0, 0.25, 'square', 0.04);
    else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25));
  } catch { /* no audio */ }
}

// items: [{ gid, q }]   opts: { title, lives, timeLimit, inline, onFinish(result) }
// Returns a cleanup function (removes the key listener and the timer).
export function playRound(root, items, opts) {
  let idx = 0, score = 0, streak = 0, correct = 0, lives = opts.lives || 0;
  const wrong = [];
  let keyHandler = null, timer;
  const onKey = (e) => {
    if (e.target instanceof HTMLInputElement) return;
    if (opts.inline && !root.contains(document.activeElement)) return;
    keyHandler?.(e);
  };
  document.addEventListener('keydown', onKey);
  const stopTimer = () => { clearInterval(timer); timer = undefined; };
  const cleanup = () => { document.removeEventListener('keydown', onKey); stopTimer(); };

  const hearts = el('span', { class: 'hearts' });
  const streakEl = el('span', { class: 'stat g-light' });
  const scoreEl = el('span', { class: 'stat g-full' });
  const bar = el('div', { class: 'pbar' }, el('i'));
  const timeBar = el('div', { class: 'pbar time', hidden: !opts.timeLimit }, el('i'));
  // Content in another language (the DevOps games are in English) reads left to right.
  const lang = opts.settings?.lang;
  const body = el('div', { class: 'play-body', ...(lang && lang !== 'he' && { lang, dir: 'ltr' }) });
  const feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
  const hud = () => {
    hearts.textContent = opts.lives ? '❤️'.repeat(lives) + '🤍'.repeat(opts.lives - lives) : '';
    streakEl.textContent = streak >= 2 ? `🔥 ${streak}` : '';
    scoreEl.textContent = `⭐ ${score}`;
    bar.firstChild.style.width = `${(idx / items.length) * 100}%`;
    count.textContent = `${Math.min(idx + 1, items.length)} / ${items.length}`;
  };
  const count = el('span', { class: 'muted small' });
  root.replaceChildren(el('div', { class: 'play' + (opts.inline ? ' inline' : '') },
    el('div', { class: 'hud' }, el('b', { class: 'hud-title' }, opts.title || ''), count, hearts, streakEl, scoreEl),
    bar, timeBar, body, feedback));

  const finish = (gameOver) => {
    cleanup();
    opts.onFinish({ score, correct, total: items.length, gameOver, wrong, stars: starsFor(correct, items.length, gameOver) });
  };

  const show = () => {
    hud();
    body.replaceChildren();
    feedback.replaceChildren();
    body.classList.remove('locked');
    keyHandler = null;
    const { gid, q } = items[idx];
    const type = typeOf(q);
    let answered = false;
    const done = (right, given) => {
      if (answered) return;
      answered = true;
      stopTimer();
      keyHandler = null;
      body.classList.add('locked');
      store.recordAnswer(gid, q.id, right, given);
      if (right) {
        score += 10 * Math.min(4, 1 + Math.floor(streak / 3));
        streak++;
        correct++;
        sound('right');
      } else {
        streak = 0;
        if (opts.lives) lives--;
        wrong.push({ gid, q, given });
        sound('wrong');
      }
      idx++;
      hud();
      const out = opts.lives && lives <= 0;
      const last = idx >= items.length;
      const next = el('button', { class: 'btn', onclick: () => (out || last ? finish(!!out) : show()) }, last || out ? 'לתוצאות' : 'הבא ←');
      const ans = !right && type.answer(q);
      feedback.append(el('div', { class: 'feedback-box ' + (right ? 'ok' : 'bad') },
        el('b', {}, right ? '✔ נכון!' : given === '⏱' ? '⏱ נגמר הזמן' : '✘ לא בדיוק'),
        ans ? el('div', { class: 'answer' }, el('span', { class: 'muted' }, 'התשובה: '), type.answerView ? type.answerView(q) : rich(ans)) : null,
        q.explanation ? rich(q.explanation, 'p') : null,
        el('div', { class: 'actions' }, next)));
      next.focus({ preventScroll: opts.inline });
    };
    if (!type) {
      body.append(el('p', { class: 'notice' }, `סוג שאלה לא מוכר: ${q.type}`));
      done(true, '');
      return;
    }
    type.render(body, q, { done, onKey: (fn) => (keyHandler = fn), settings: opts.settings || {} });
    if (opts.timeLimit) {
      const start = performance.now();
      timer = setInterval(() => {
        const left = 1 - (performance.now() - start) / (opts.timeLimit * 1000);
        timeBar.firstChild.style.width = `${Math.max(0, left) * 100}%`;
        if (left <= 0) done(false, '⏱');
      }, 100);
    }
  };

  if (!items.length) finish(false);
  else show();
  return cleanup;
}

// The end screen: stars, score, mistakes, and buttons the caller passes in.
export function resultView(r, buttons) {
  const m = mode();
  const msg = r.gameOver ? 'נגמרו הלבבות. זה בסדר, מנסים שוב!' : r.stars === 3 ? 'מושלם!' : r.stars === 2 ? 'כל הכבוד!' : r.stars === 1 ? 'יפה, ואפשר עוד.' : 'כדאי לחזור על החומר ולנסות שוב.';
  return el('div', { class: 'result' },
    m !== 'off' ? el('div', { class: 'stars' }, '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars)) : null,
    el('h2', {}, msg),
    el('p', {}, `ענית נכון על ${r.correct} מתוך ${r.total}.`, m === 'full' ? ` ⭐ ${r.score} נקודות.` : ''),
    r.wrong.length ? el('details', { class: 'mistakes' }, el('summary', {}, `הטעויות (${r.wrong.length})`),
      el('ul', {}, r.wrong.map((w) => el('li', {}, rich(typeOf(w.q)?.prompt(w.q) || ''), el('br'), el('span', { class: 'muted small' }, 'התשובה: '), rich(typeOf(w.q)?.answer(w.q) || ''))))) : null,
    el('div', { class: 'row' }, buttons));
}
