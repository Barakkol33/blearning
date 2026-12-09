// Builds the whole site into simple/dist:
//   /            the simple view (Starlight, one HTML page per container and summary)
//   /app/        the interactive app (the repo root, as is)
//   old paths    blearning's addresses and every other alias → a small page that forwards to
//                the page (keeping #anchors), so links that were shared keep working
//   404.html     anything else goes to the app, which knows the quizplay links (qp/…)
// SITE_BASE sets the base path (default /blearning-online; /blearning at the cutover).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SIMPLE = fileURLToPath(new URL('..', import.meta.url));
const ROOT = path.resolve(SIMPLE, '..');
const DIST = path.join(SIMPLE, 'dist');
const run = (cmd, args, cwd = SIMPLE) => execFileSync(cmd, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });

run('node', ['tools/build-index.mjs'], ROOT);
run('node', ['scripts/gen.mjs']);
run('npx', ['astro', 'build']);

const { BASE, hasPage, pageUrl, appUrl } = await import('./gen.mjs');
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/index.json'), 'utf8'));

// ---------- the app ----------
const APP = path.join(DIST, 'app');
for (const f of ['index.html', 'styles.css', 'js', 'content', 'vendor']) fs.cpSync(path.join(ROOT, f), path.join(APP, f), { recursive: true });

// The parts of the app's CSS that scenes need, for the simple view. Buttons are scoped to the
// scene so they don't touch Starlight.
const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const between = (from, to) => { const a = css.indexOf(from); const b = css.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`styles.css: no "${from}" … "${to}"`); return css.slice(a, b); };
const modern = css.indexOf('Modern look');
const vars = css.slice(0, css.indexOf('* {')) + css.slice(css.indexOf(':root {', modern), css.indexOf('body {', modern));
const btns = [...css.matchAll(/(?:^|\n)(\.btn[^{]*)\{[^}]*\}/g)].map((m) => m[0].trim().replace(m[1], m[1].split(',').map((s) => `.scene-slot ${s.trim()}`).join(', ') + ' '));
fs.writeFileSync(path.join(APP, 'scene.css'), `/* Generated from ../styles.css by simple/scripts/build.mjs */\n${vars}\n${between('.scene-slot {', '/* questions */')}\n${btns.join('\n')}\n`);

// ---------- old addresses ----------
const forward = (to) => `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מעבירים…</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0;url=${to}">
<script>location.replace(${JSON.stringify(to)} + location.hash)</script></head><body><p><a href="${to}">המשך</a></p></body></html>\n`;
let fwd = 0, taken = 0;
for (const [alias, id] of Object.entries(index.aliases)) {
  if (alias.startsWith('qp/')) continue; // quizplay's links were hash routes: the app handles them
  const file = path.join(DIST, ...alias.split('/'), 'index.html');
  if (fs.existsSync(file)) { taken++; continue; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, forward(hasPage(index.nodes[id]) ? pageUrl(id) : appUrl(id)));
  fwd++;
}

fs.writeFileSync(path.join(DIST, '404.html'), `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מעבירים…</title>
<script>
  // A path this site doesn't have: let the app look it up (it knows every alias).
  var base = ${JSON.stringify(BASE + '/')};
  var p = location.pathname;
  var rest = p.indexOf(base) === 0 ? p.slice(base.length) : p.replace(/^\\//, '');
  rest = rest.replace(/^app\\//, '').replace(/\\/$/, '');
  location.replace(base + 'app/' + (rest ? '#/' + rest : '') );
</script></head><body><p>מעבירים…</p></body></html>\n`);
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
console.log(`site: ${BASE}/ → ${DIST}; ${fwd} old addresses forward${taken ? `, ${taken} already pages` : ''}`);
