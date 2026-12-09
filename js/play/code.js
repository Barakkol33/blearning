// Code in games, ported from quizplay (src/games/code.ts, output.ts, codeRun.ts, java/runner.ts):
//   codeBlock(src)  a read-only, highlighted code block (also for `code` on any question)
//   output          "What does it print?": type the exact output, or pick it from `options`
//   code            write a Java program and run it in the browser (CheerpJ + ECJ)
import { el, rich } from './games.js';

const TOKENS =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(\d+(?:\.\d+)?[fFdDlL]?)\b|\b(public|private|protected|class|static|final|void|int|double|float|long|short|byte|char|boolean|new|return|if|else|for|while|do|import|true|false|null|break|continue|switch|case|default|this|var|def|function|const|let|fi|then|elif|done|in|from|as)\b|\b(String|System|Math|Random|Scanner|Integer|Double|Character)\b/g;

// Syntax highlighting as DOM nodes (never innerHTML). `#` comments only outside Java.
export function highlight(code, lang = 'java') {
  const out = [];
  let last = 0;
  TOKENS.lastIndex = 0;
  for (let m; (m = TOKENS.exec(code)); ) {
    if (m[1]?.startsWith('#') && lang === 'java') continue;
    if (m.index > last) out.push(code.slice(last, m.index));
    const cls = m[1] ? 'tk-com' : m[2] ? 'tk-str' : m[3] ? 'tk-num' : m[4] ? 'tk-kw' : 'tk-type';
    out.push(el('span', { class: cls }, m[0]));
    last = TOKENS.lastIndex;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export const codeBlock = (src, lang) =>
  el('pre', { class: 'code', dir: 'ltr', lang: 'en', translate: 'no' }, el('code', {}, ...highlight(String(src).replace(/\s+$/, ''), lang)));

// Compare program output ignoring line endings and trailing spaces.
export const normalizeOutput = (s) =>
  String(s).replace(/\r\n?/g, '\n').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/^\n+|\n+$/g, '');

// A multi-line answer (output, a program) is shown as a block in feedback and mistakes.
const answerView = (text, isCode) => (!String(text).includes('\n') ? rich(text) : isCode ? codeBlock(text) : el('pre', { class: 'out block', dir: 'ltr' }, text));

export const output = {
  type: 'output', label: 'מה יודפס?', icon: '🖨️',
  prompt: (q) => (q.question ? q.question + '\n' : '') + q.code,
  answer: (q) => q.output,
  answerView: (q) => answerView(q.output),
  render(root, q, ctx) {
    const want = normalizeOutput(q.output);
    root.append(el('div', { class: 'pq' }, el('p', {}, q.question || 'מה התוכנית תדפיס?'), codeBlock(q.code),
      typeof q.input === 'string' ? el('div', { class: 'stdin-box' }, el('span', { class: 'muted small' }, '⌨️ המשתמש מקליד:'), el('pre', { class: 'out block', dir: 'ltr' }, q.input)) : null));
    if (Array.isArray(q.options)) {
      // The first option is the right one; they are shuffled.
      const opts = q.options.map((text, i) => ({ text, i })).sort(() => Math.random() - 0.5);
      const btns = [];
      const pick = (j) => {
        if (btns[0].disabled) return;
        btns.forEach((b, k) => { b.disabled = true; if (opts[k].i === 0) b.classList.add('is-correct'); });
        if (opts[j].i !== 0) btns[j].classList.add('is-wrong');
        ctx.done(opts[j].i === 0, opts[j].text);
      };
      opts.forEach((o, j) => btns.push(el('button', { class: 'option mono-opt', onclick: () => pick(j) }, el('span', { class: 'key' }, j + 1), el('pre', { class: 'out', dir: 'ltr' }, o.text))));
      ctx.onKey((e) => { const n = Number(e.key); if (n >= 1 && n <= btns.length) pick(n - 1); });
      root.append(el('div', { class: 'options' }, btns));
      return;
    }
    const lines = Math.max(1, want.split('\n').length);
    const area = el('textarea', { class: 'output-input', dir: 'ltr', rows: Math.min(8, lines + 1), spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', placeholder: 'הקלידו את הפלט בדיוק' });
    const submit = () => {
      if (area.disabled) return;
      const given = normalizeOutput(area.value);
      const right = given === want;
      area.disabled = btn.disabled = true;
      area.classList.add(right ? 'is-correct' : 'is-wrong');
      ctx.done(right, given || '∅');
    };
    const btn = el('button', { class: 'btn', onclick: submit }, 'בדיקה');
    area.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); }
      e.stopPropagation();
    });
    root.append(el('p', { class: 'muted small' }, lines > 1 ? `הפלט הוא ${lines} שורות. Ctrl+Enter לבדיקה.` : 'Ctrl+Enter לבדיקה.'), area, el('div', { class: 'actions' }, btn));
    setTimeout(() => area.focus({ preventScroll: true }), 0);
  },
};

// ---------- Java in the browser ----------
// JVM: CheerpJ (WebAssembly) from its CDN, free for educational use. Compiler: ECJ 3.26
// (EPL-2.0), the last that runs on Java 8, in vendor/java/ecj.jar. A small wrapper class
// sends System.out/err to a file we read back; System.in comes from a file too.
const LOADER = 'https://cjrtnc.leaningtech.com/4.2/loader.js';
const WRAPPER = `import java.io.*;
public class QuizplayRunner {
  public static void main(String[] a) throws Exception {
    PrintStream ps = new PrintStream(new FileOutputStream(a[1]), true, "UTF-8");
    System.setOut(ps);
    System.setErr(ps);
    if (a.length > 2) System.setIn(new FileInputStream(a[2]));
    try {
      Class.forName(a[0]).getMethod("main", String[].class).invoke(null, (Object) new String[0]);
    } catch (NoSuchMethodException e) {
      System.out.println("Error: class " + a[0] + " has no main method");
    } catch (Throwable e) {
      Throwable c = (e instanceof java.lang.reflect.InvocationTargetException && e.getCause() != null) ? e.getCause() : e;
      System.out.flush();
      System.err.println("Exception in thread \\"main\\" " + c);
      for (StackTraceElement s : c.getStackTrace()) {
        if (s.getClassName().startsWith("QuizplayRunner") || s.getClassName().startsWith("java.") || s.getClassName().startsWith("sun.") || s.getClassName().startsWith("jdk.")) continue;
        System.err.println("\\tat " + s);
      }
    } finally {
      ps.flush();
      ps.close();
    }
  }
}
`;
let ready = null;
let queue = Promise.resolve();
let runId = 0;

export function initJava() {
  ready ??= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = LOADER;
    s.onload = res;
    s.onerror = () => rej(new Error('לא הצלחנו לטעון את Java. בדקו את החיבור לאינטרנט.'));
    document.head.append(s);
  }).then(() => window.cheerpjInit({ version: 8, status: 'none' })).catch((e) => { ready = null; throw e; });
  return ready;
}
const mainClass = (src) => /public\s+(?:final\s+)?class\s+([A-Za-z_]\w*)/.exec(src)?.[1] ?? /class\s+([A-Za-z_]\w*)/.exec(src)?.[1] ?? 'Main';
const readText = async (p) => { try { return await (await window.cjFileBlob(p)).text(); } catch { return ''; } };
const ecjPath = () => '/app' + new URL('vendor/java/ecj.jar', location.href).pathname;

async function compileAndRun(src, input) {
  await initJava();
  const stamp = `${Date.now()}-${++runId}`;
  const cls = mainClass(src);
  const out = `/files/qp-${stamp}`;
  const log = `/files/qp-${stamp}-compile.log`;
  window.cheerpOSAddStringFile(`/str/${cls}.java`, src);
  window.cheerpOSAddStringFile('/str/QuizplayRunner.java', WRAPPER);
  const code = await window.cheerpjRunMain('org.eclipse.jdt.internal.compiler.batch.Main', ecjPath(),
    '-1.8', '-encoding', 'UTF-8', '-nowarn', '-d', out, '-log', log, `/str/${cls}.java`, '/str/QuizplayRunner.java');
  const logText = await readText(log);
  if (code !== 0 || /\bERROR in\b/.test(logText)) {
    const clean = logText.split('\n').filter((l) => !l.startsWith('#')).join('\n').split('/str/').join('').trim();
    return { compiled: false, compileOutput: clean || `The compiler stopped (exit code ${code}).`, output: '' };
  }
  const outFile = `/files/qp-${stamp}-out.txt`;
  const args = [cls, outFile];
  if (input != null) {
    window.cheerpOSAddStringFile('/str/qp-input.txt', input.endsWith('\n') ? input : input + '\n');
    args.push('/str/qp-input.txt');
  }
  await window.cheerpjRunMain('QuizplayRunner', out, ...args);
  return { compiled: true, compileOutput: '', output: await readText(outFile) };
}
export function runJava(src, input) {
  const p = queue.then(() => compileAndRun(src, input));
  queue = p.catch(() => undefined);
  return p;
}

const STARTER = `public class Main {
    public static void main(String[] args) {
        // write your code here
    }
}
`;

// Passes when the output equals `expected`, or matches the regular expression `pattern`
// (for programs with random numbers). With neither (a sandbox), any run passes.
export const code = {
  type: 'code', label: 'כתיבת קוד והרצה', icon: '💻',
  prompt: (q) => q.prompt,
  answer: (q) => q.solution || q.expected || '',
  answerView: (q) => answerView(q.solution || q.expected || '', !!q.solution),
  render(root, q, ctx) {
    const starter = typeof q.starter === 'string' ? q.starter : STARTER;
    const editor = el('textarea', { class: 'code-editor', dir: 'ltr', lang: 'en', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', rows: Math.max(8, starter.split('\n').length + 2) });
    editor.value = starter;
    const status = el('p', { class: 'run-status muted small', 'aria-live': 'polite' });
    const outBox = el('pre', { class: 'run-output', dir: 'ltr', hidden: true });
    const expectBox = el('div', { class: 'run-expect', hidden: true });
    let finished = false;

    // Tab indents, Enter keeps the indentation, Ctrl+Enter runs.
    editor.addEventListener('keydown', (e) => {
      const { selectionStart: s, selectionEnd: t, value } = editor;
      if (e.key === 'Tab') { e.preventDefault(); editor.setRangeText('    ', s, t, 'end'); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
      else if (e.key === 'Enter') {
        const lineStart = value.lastIndexOf('\n', s - 1) + 1;
        const indent = /^[ \t]*/.exec(value.slice(lineStart, s))[0] + (value[s - 1] === '{' ? '    ' : '');
        e.preventDefault();
        editor.setRangeText('\n' + indent, s, t, 'end');
      }
      e.stopPropagation();
    });

    const givenInput = typeof q.input === 'string' ? q.input : null;
    const inputArea = givenInput != null || q.askInput === true ? el('textarea', { class: 'output-input stdin', dir: 'ltr', rows: Math.max(2, (givenInput ?? '').split('\n').length), spellcheck: 'false' }) : null;
    if (inputArea) { inputArea.value = givenInput ?? ''; inputArea.addEventListener('keydown', (e) => e.stopPropagation()); }

    const judge = (out) => {
      if (inputArea && givenInput != null && normalizeOutput(inputArea.value) !== normalizeOutput(givenInput)) return null;
      const got = normalizeOutput(out);
      if (typeof q.expected === 'string') return got === normalizeOutput(q.expected);
      if (typeof q.pattern === 'string') return new RegExp(q.pattern).test(got);
      return null;
    };
    const runBtn = el('button', { class: 'btn', onclick: () => run() }, '▶ הרצה');
    const solutionBtn = el('button', { class: 'btn ghost', onclick: () => giveUp() }, 'הצגת פתרון');
    const resetBtn = el('button', { class: 'btn ghost small', onclick: () => (editor.value = starter) }, '↺ מההתחלה');

    const run = async () => {
      if (finished || runBtn.disabled) return;
      runBtn.disabled = true;
      outBox.hidden = expectBox.hidden = true;
      status.textContent = 'מקמפלים ומריצים…';
      const slow = setTimeout(() => (status.textContent = 'טוענים את Java בפעם הראשונה, זה לוקח כמה שניות…'), 2500);
      try {
        const r = await runJava(editor.value, inputArea ? inputArea.value : undefined);
        clearTimeout(slow);
        outBox.hidden = false;
        if (!r.compiled) {
          outBox.className = 'run-output is-error';
          outBox.textContent = r.compileOutput;
          status.textContent = '✗ שגיאת קומפילציה';
          return;
        }
        outBox.className = 'run-output';
        outBox.textContent = r.output || ' ';
        const crashed = r.output.includes('Exception in thread "main"');
        const verdict = crashed ? false : judge(r.output);
        if (crashed) { outBox.classList.add('is-error'); status.textContent = '✗ התוכנית קרסה בזמן ריצה'; }
        else if (verdict === false) {
          outBox.classList.add('is-wrong');
          status.textContent = '✗ עוד לא. השוו לפלט הצפוי ונסו שוב.';
          if (typeof q.expected === 'string') {
            expectBox.hidden = false;
            expectBox.replaceChildren(el('span', { class: 'muted small' }, 'הפלט הצפוי:'), el('pre', { class: 'run-output', dir: 'ltr' }, q.expected));
          }
        } else if (verdict === null && (q.expected != null || q.pattern != null)) status.textContent = 'רץ עם קלט אחר: נבדק רק עם הקלט המקורי.';
        else {
          outBox.classList.add('is-correct');
          status.textContent = '✓ עובד!';
          finished = true;
          editor.readOnly = true;
          solutionBtn.disabled = true;
          ctx.done(true, editor.value);
        }
      } catch (e) {
        clearTimeout(slow);
        status.textContent = `שגיאה: ${e.message}`;
      } finally {
        if (!finished) runBtn.disabled = false;
      }
    };
    const giveUp = () => {
      if (finished) return;
      finished = true;
      runBtn.disabled = solutionBtn.disabled = true;
      editor.readOnly = true;
      ctx.done(false, editor.value);
    };

    root.append(
      el('div', { class: 'pq code-task' }, rich(q.prompt, 'p')),
      typeof q.expected === 'string' && q.showExpected !== false ? el('details', { class: 'expected-peek' }, el('summary', {}, 'הפלט הצפוי'), el('pre', { class: 'run-output', dir: 'ltr' }, q.expected)) : null,
      el('div', { class: 'editor-head', dir: 'ltr' }, el('span', { class: 'muted small' }, 'Main.java'), resetBtn),
      editor,
      inputArea ? el('div', { class: 'stdin-box' }, el('label', { class: 'muted small' }, '⌨️ הקלט מהמקלדת (Scanner):'), inputArea) : null,
      el('div', { class: 'actions' }, runBtn, solutionBtn, el('span', { class: 'muted small' }, 'Ctrl+Enter')),
      status, outBox, expectBox,
      typeof q.hint === 'string' ? el('details', { class: 'hint' }, el('summary', {}, '💡 רמז'), rich(q.hint, 'p')) : null,
    );
    // Start downloading Java while the learner reads.
    initJava().catch(() => undefined);
  },
};
