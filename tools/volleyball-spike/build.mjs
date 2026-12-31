// Bundles three.js + main.js + template.html into one file, the misc page's attachment.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const OUT = '../../content/tree/99-misc/_files/volleyball-spike.html';
const r = await build({ entryPoints: ['main.js'], bundle: true, minify: true, format: 'esm', write: false, charset: 'utf8', legalComments: 'eof' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
const vids = JSON.parse(readFileSync('videos.json', 'utf8')).map(([id, t, by, why]) =>
  `<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="" loading="lazy"><b><bdi>${t}</bdi></b>${why}<small><bdi>${by}</bdi></small></a>`).join('\n');
const i18n = readFileSync('i18n.js', 'utf8').replace('/*EN*/{}', () => JSON.stringify(JSON.parse(readFileSync('en.json', 'utf8'))));
mkdirSync('../../content/tree/99-misc/_files', { recursive: true });
writeFileSync(OUT, readFileSync('template.html', 'utf8').replace('<!--VIDEOS-->', () => vids).replace('/*I18N*/', () => i18n).replace('/*BUNDLE*/', () => js));
console.log(OUT + ' written');
