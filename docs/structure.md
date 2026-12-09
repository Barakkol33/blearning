# Content structure: containers, lessons, summaries, games

This site is moving toward one site, **blearning**, that combines three earlier ones:

| Earlier site | Kind of learning | Here it became |
|---|---|---|
| blearning-online (this repo) | From zero, step by step | **Lesson** (🧭) |
| blearning (wiki) | Organizing the material | **Summary** (📖) |
| quizplay | Playing, practicing | **Game** (🎯) |

Instead of three sites, there is one tree of **containers**. Any container can hold lessons, summaries, games and other containers. Every course is built this way, and blearning's wiki pages are brought in as summaries (see "blearning's pages" below).

## The tree

```
content/tree/                          the root container (id "home")
  _container.json
  02-elementary/                       a container (id "elementary")
    _intro.md                          optional text at the top of the container page
    01-math/                           a container inside a container (id "elementary-math")
      01-grade-1/
      01-numbers-to-20/                a container with lessons: a "course"
        _container.json                title, emoji, color, description, outcomes, aliases
        01-count-to-10.lesson.md       a lesson
        02-teens.lesson.md
        numbers-to-20-summary.summary.md
        numbers-to-20-play.game.json   a game
        count-to-10-check.game.json    a game that a lesson embeds
        numbers-to-20-practice.game.json   generated exercises ("type": "exercises")
        plan/                          team handoff files; not content, not loaded
```

- **Every folder is a container.** `_container.json` is optional; without it the title is the folder name. Folders starting with `_` (like `_files/` for images and PDFs) are not containers.
- **The file suffix says the kind:** `.lesson.md`, `.summary.md`, `.game.json`.
- **Order** comes from the file name: a leading number (`01-`) sorts, and is not part of the id.
- **A container with lessons is a course:** its page shows "▶ start / continue", the lesson list with progress, and a feed.

## Ids, not paths

Every node has an **id**: `id` in its frontmatter or JSON, or else the file or folder name without the number and suffix. Ids are unique across the whole site (the build fails otherwise). URLs (`#/<id>`), links, embeds and saved progress all use the id. So:

- **Adding a middle level is cheap.** Make a folder, move items into it, run the build. No link, URL or learner's progress changes.
- **Old links keep working** through `aliases`: a list of old paths (`"c/numbers-to-20/l/count"`) that redirect to the node. Use the same for blearning's links when it moves in.

## The three kinds

**Lesson** (`.lesson.md`): Markdown with frontmatter (`title`, `minutes`, `aliases`), ```` ```scene ```` animations, and embedded games. A lesson is done when every game in it has been played, or, with no games, when the learner presses "done". Prev/next go through the lessons of the same container.

**Summary** (`.summary.md`): the material organized, wiki style: tables, short rules, a scene where it helps. Link to lessons and to other summaries with `[[id]]` or `[[id|text]]`. The page shows "learn it from zero" (the container's lessons), "practice" (its games), and "links here" (backlinks from other containers).

**Game** (`.game.json`): the quizplay format. Every question can carry its own `type`, so one game can mix types:

```json
{
  "title": "משחק המספרים עד 20",
  "emoji": "🐣",
  "lives": 3,
  "questions": [
    { "type": "order", "id": "order-small", "prompt": "סדרו מהקטן לגדול", "items": ["3", "7", "11"] },
    { "type": "match", "id": "m1", "pairs": [["13", "עשר ועוד 3"], ["20", "שתי עשרות"]] }
  ]
}
```

Types: `mcq`, `truefalse`, `multi`, `typein`, `order`, `match`, `categorize`, `cloze`, `flashcards` (see `js/play/games.js`), and `exercises` (the generated exercises page, `sections` like the old `exercises.json`). Settings: `lives` (0 = none; default 3 on a game page, 0 inside a lesson), `timeLimit` (seconds per question), `count`, `shuffle`, `shuffleOptions`. Every question needs an `id`: mistakes are saved by it.

## Combining

- **Embed a game** in a lesson or summary: a fenced block ```` ```game <id> ```` on its own line. The same game can be embedded in many places; its page shows where.
- **Mixed practice** (`#/<container>/mix`): 10 questions from every game under the container: mistakes first, then unseen questions.
- **Feed** (`#/<container>/feed`): every lesson under the container, as swipe cards.

## Tools

| Command | What it does |
|---|---|
| `node tools/build-index.mjs` | Builds `content/index.json` from the tree and checks it: unique ids, known types, question ids, embeds and links that point at real nodes. **Run it after every change to the tree.** |
| `node tools/build-index.mjs --check` | Checks only, and fails if `index.json` is out of date. |
| `node tools/migrate-course.mjs <id> <folder> [old=new ...]` | Moves an old course into the tree: `_container.json`, lessons with frontmatter, each lesson's questions as one embedded check game, exercises as a practice game, aliases for the old links. |
| `dev/games.html` | Plays every question of every game, answering right by clicking. Title "Game check: N ok". |
| `dev/scenes.html` | Every scene in old courses and in the tree. Title "Scene check: ok". |

## Code

| File | Job |
|---|---|
| `js/tree.js` | Loads the index; container, lesson, summary, game, mix and feed pages; Markdown with scenes, games and `[[links]]` |
| `js/play/games.js` | The game types, ported from quizplay |
| `js/play/round.js` | The round player: streak, score, hearts, timer, stars, result screen |
| `js/store.js` | Progress per item id (`items`), mistakes per question (`mistakes`) |

## blearning's pages

`node tools/import-wiki.mjs` brings in blearning's `content/` (the Astro site, `../blearning`), with settings in `tools/wiki-import.json`:

- Each blearning folder becomes a container, its `_index.md` text becomes `_intro.md`, and each page becomes a summary. `_files/` are copied, and links between pages become `[[id|text]]`.
- **Old links:** every page's old URL (`high-school/math/5-units/581/algebra`) and every entry of blearning's `site/src/redirects.json` is an alias. The build writes a small page at each old path that forwards to the page in the simple view, keeping `#anchors` (heading ids are the same). Anything else goes through `404.html` to the app, which also knows the aliases.
- **Where things go:** `map` places blearning's areas in the tree. Where a hand-made container is already there (elementary, middle and high school, and math in each), the pages are added into it, numbered from 50, after its own courses.
- **Ids** are the page's slug, with parent slugs in front when the slug is used twice (`581-calculus`, `582-calculus`) or is a route (`math`). `ids` in the settings can fix one by hand.
- **Re-runnable:** everything the import writes carries `source: blearning/<path>` and is rebuilt on each run, so blearning can stay the place these pages are edited until the sites merge. Files without the mark are never touched. Don't edit imported files here: the next run overwrites them.
- What the pages need: `$…$` math (KaTeX, loaded only on pages that use it), the `<bl-*>` animations (copied to `js/bl/`, loaded only where used), code blocks, `#anchor` links inside a page, and `lang: en` pages laid out left to right.
- `openu-cs` comes from blearning's generated folder (`site/.generated/openu-content`, made by `node scripts/openu.mjs` in blearning/site): run that first. Drafts are not imported.

## quizplay's projects

`node tools/import-quizplay.mjs` (after `import-wiki.mjs`), settings in `tools/quizplay-import.json`. Re-runnable the same way (`source: quizplay/...`).

- A `lesson` game becomes a lesson; every other game becomes a game, with `settings` moved to the top level. Ids get the project's prefix (`devops-docker-quiz`, `java-print-output`).
- **DevOps** goes straight into the matching chapters of the DevOps guide (Linux and networking in Get Started, Docker and Kubernetes in Containers, Delivery), so a chapter holds the guide's pages and its games side by side.
- **Java basics** becomes a container inside the Java guide's basics, one sub-container per subject.
- New game types for them (`js/play/code.js`): `output` ("what does it print?") and `code` (write Java and run it in the browser: CheerpJ from its CDN, the ECJ compiler in `vendor/java/`). Any question can show code with `code`.
- Not imported: `sample-he` (a demo of the game types).
- **Old links:** quizplay's addresses become aliases `qp/...` (`content/tree/_aliases.quizplay.json`). On the day quizplay is replaced, `tools/quizplay-redirect.html` becomes its `index.html`, and sends `/quizplay/#/p/devops/s/docker` to `#/qp/p/devops/s/docker`.

## The simple view

`simple/` is an Astro Starlight site made from the same tree (see the README for running it).

- `scripts/gen.mjs` writes one page per container and summary (`src/content/docs/<id>.md`, at `<base>/<id>/`) and the sidebar (`src/sidebar.json`). Containers list what's inside as cards; lessons and games are cards that open the app (`<base>/app/#/<id>`). `[[id]]` links, `$…$` math and attachments are converted; `` ```scene `` blocks are drawn by the app's own scene code (`app/js/scene.js`, with `app/scene.css` cut from `styles.css`), `` ```game `` blocks become a card, and `<bl-*>` animations load from `app/js/bl/`.
- `src/styles/theme.css` gives Starlight the app's look; `SiteTitle.astro` adds the brand and the switch to the app. In the app, `simpleLink()` (js/app.js) shows the switch back, only when served under `/app/`.
- `scripts/build.mjs`: index, pages, `astro build` (with Pagefind search), the app copied to `app/`, forwarding pages for every alias, and `404.html`. `SITE_BASE` sets the base path (`/blearning-online` now, `/blearning` after the cutover; the workflow uses the repo name).

## Next steps

1. **Cutover** (needs the owner's go-ahead: it changes what shared links show):
   - re-run both imports from fresh sources, then the checks;
   - move this repo's content into the blearning repo (the workflow builds it at `/blearning/`); old blearning paths are forwarding pages;
   - put `tools/quizplay-redirect.html` in quizplay as `index.html` and `404.html`;
   - from then on, edit pages here: blearning's `content/` and quizplay's projects stop being sources, and the `source` marks are dropped.
2. Not carried over: quizplay's 👍/👎 ratings and export, several players per device, loading a project from a link or zip.

**Pages of topics** (a container holding containers, except home): both views list what's inside ("🗂️ מה יש כאן", with counts; a sub-topic that has topics of its own gets a line with its topics under it (three levels)) instead of cards: `overview()` in js/tree.js and in simple/scripts/gen.mjs.
