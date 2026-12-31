# Volleyball spike lab

Source of [content/tree/99-misc/_files/volleyball-spike.html](../../content/tree/99-misc/_files/volleyball-spike.html), one self-contained page (three.js bundled in): a 3D spike simulation, a timing game, drills and videos. The page `volleyball-spike` in the misc container links to it.

- `model.js`: body pose and ball flight. The flight is real physics (gravity, drag, topspin); the link from arm to launch angle and speed (`strike`) is an estimate.
- `main.js`: graphics, controls, game. `template.html`: the texts. `videos.json`: the videos.
- Two languages: the source text is Hebrew, `en.json` maps each Hebrew text of the template and the videos to English, and `i18n.js` is the switch (`?lang=en` opens in English). Texts that change while running are `L(hebrew, english)` in `main.js`. A text without a translation fails `npm test`.
- After a change: `npm ci`, `npm test`, `npm run build`. Never edit the built file by hand.
