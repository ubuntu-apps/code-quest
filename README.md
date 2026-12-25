<p align="center">
  <img src="public/og-image.png" alt="CodeQuest: learn Python and SQL free, right in your browser" width="720">
</p>

# CodeQuest

**Learn to code for free, right in your browser.** CodeQuest teaches Python, SQL, R, JavaScript and C through quests: each quest is a series of short stages with hands-on challenges, and each stage ends with a gate, a short quiz that opens the next one. Your code runs on your own device, so there is nothing to install, no account to create and no ads.

### [Start learning now](https://codequest.appfront.cc/)

Open the link on a laptop, a school Chromebook, a tablet or a phone, press **Start your Quest**, and you are writing your first line of Python within a minute.

## Why CodeQuest

- **Free, with no catch.** No ads, no paywall, no sign-up.
- **Nothing to install.** Python, SQL, R, JavaScript and C run inside the browser, so it works on locked-down school and work computers too.
- **Made for phones as well as laptops.** A phone-friendly code editor with extra keys for brackets, quotes and indents.
- **Learn by doing.** Every stage has a live sandbox and challenges that run your code and tell you exactly which characters of the output were different.
- **Keeps you going.** XP and ranks, a daily streak with streak freezes, 23 badges, an optional calendar reminder and a daily review of gate questions you got wrong.
- **Works offline.** Install it like an app and download the quests for a plane, a train or a patchy connection.
- **Certificates.** One for each quest you finish and one for the whole course. Save them as an image or print them.
- **Private.** Your progress stays on your device. CodeQuest only sends anonymous counts (such as "someone cleared the Variables gate"), with no cookies, and you can turn that off on the Settings tab. See the [privacy statement](PRIVACY.md).

## Courses

| Course | What you learn | Size |
| --- | --- | --- |
| **Python** | Fundamentals, decisions and loops, data structures, functions, errors and exceptions, files, modules and packages, classes and objects, data and APIs (JSON, CSV, pandas, SQLite), and a capstone quest | 10 quests, about 125 stages, over 1,000 challenges |
| **SQL** | Querying a table, functions and expressions, summarising data, joins, subqueries and sets, changing data, designing tables, window functions, advanced queries, and a capstone quest | 10 quests, about 120 stages, over 1,000 challenges |
| **JavaScript** | First steps, decisions and loops, arrays and objects, functions, working with lists, errors and debugging, classes, asynchronous JavaScript, text, data and modules, and a capstone quest | 10 quests, about 120 stages, over 1,000 challenges |
| **R** | First steps, vectors, types, text and factors, data frames, summarising data, functions and control flow, cleaning data, statistics, reshaping and combining data, and a capstone quest | 10 quests, about 105 stages, over 950 challenges |
| **C** | First steps, decisions and loops, functions, arrays, text, pointers, structs, memory, bigger programs (header files, modules, testing and debugging), and a capstone quest | 10 quests, about 120 stages, over 1,000 challenges |

No experience is needed. If you already know some of a quest, you can take a skip-ahead gate to jump past it.

## How a quest works

Each course is a path of quests. A quest has about ten stages, then easy, medium and hard side quests (small projects); finishing the easy and medium side quests opens the next quest. Every stage has three steps:

1. **Intro**: a short explanation with examples. Press **Try it** on any example to load it into the sandbox and run it.
2. **Challenges**: write code to solve a small task. **Run** shows what your code prints; **Check** tests it and highlights any difference from the expected output. Hints are there if you get stuck.
3. **Gate**: a few quiz questions, each with a one-line explanation. Clear it (80% or more) to open the next stage.

Finishing quests also raises your rank, from Tinkerer to Builder, Engineer, Architect and Wizard.

## For teachers, clubs and homeschoolers

CodeQuest is free to use with a class. Students need only a browser and the link: no accounts to set up, no software to install, and nothing to manage. Each quest follows a clear order, so it can sit alongside your own lessons or be set as homework.

Progress is stored on each student's device. Students can download a backup from the Settings tab to move to another device.

If you use CodeQuest with learners, I would love to hear how it goes: [send feedback](mailto:goran.stojanov@ctstate.edu?subject=CodeQuest%20in%20class) or [open an issue](https://github.com/ubuntu-apps/code-quest/issues/new).

## Feedback and problems

- Found a wrong answer or a confusing stage? Every challenge and gate has a **Report a problem** link, or [open an issue](https://github.com/ubuntu-apps/code-quest/issues/new).
- Ideas and general feedback: use **Send feedback** on the About tab.

---

## For developers

CodeQuest is an installable web app (PWA) built with React, TypeScript and Vite. In the code and content files, a quest is a **section**, a stage is a **level** (`kind: 'project'` for side quests), and a gate is a level's **test** (its quiz). Python runs with [Pyodide](https://pyodide.org) in a Web Worker, SQL runs on SQLite through Pyodide's `sqlite3`, R runs with [WebR](https://docs.r-wasm.org/webr/), JavaScript runs on the browser's own engine in a Web Worker, and C is compiled by Clang (as WebAssembly) and runs with memory checks on. The Java files in `public/content/java/` are a draft that is not listed in the app; to publish them, add a `java` entry to `public/content/index.json`.

### Getting started

Requires Node 24 (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:5173/
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check, build to `dist/`, and add `404.html` for the old GitHub Pages copy |
| `npm run deploy` | Build and upload to codequest.appfront.cc (needs AWS sign-in; see `infra/README.md`) |
| `npm run check` | Lint, check lesson ids, check the course JSON is up to date, run tests, and build (what CI runs) |
| `npm run check:generated` | Regenerate every course and fail if the JSON in `public/content/` changed (a data file edited without regenerating) |
| `npm run lesson-ids:update` | Add new lessons to `scripts/lesson-ids.json` (see [Keeping learners' progress](#keeping-learners-progress)) |
| `npm run check:content` | Run every lesson's code to check it works (Python and SQL need Python 3, and pandas for the pandas lessons; R needs `npm install --no-save webr@0.4.2`) |
| `npm run check:r` | The same, for the R course only |
| `npm test` | Vitest in watch mode (`npm run test:run` for a single run) |
| `npm run lint` | ESLint |
| `npm run preview` | Serve the production build locally |
| `npm run icons` | Regenerate the PWA icons from `public/favicon.svg` |

### How it works

For diagrams of how the parts fit together (the course kit, language packs, app screens, content checker, and what happens when you press Check), see [ARCHITECTURE.md](ARCHITECTURE.md).

- **Content** lives in `public/content/` as JSON: `index.json` lists the languages, each language folder has its own `index.json` of sections, and each section file holds its levels (intro, challenges, quiz). The app validates every file against the Zod schemas in `src/features/curriculum/content/curriculumSchemas.ts`. Quiz questions carry a one-line `explanation`, written as the last argument of `mc()`, `qShort()` or `qPattern()` in the lesson's data file.
- **Python** runs in `public/pyodide-worker.js`, off the main thread. Runs stop after 10 seconds, the sandbox has a Stop button, and `input()` reads from the sandbox's Input box. The runtime is downloaded from the jsDelivr CDN on first use.
- **Unlocking**: every section can be opened to preview its lessons, but its levels stay locked until the section's prerequisite is met; inside a section, each level unlocks when the previous level's quiz is passed. **Admin mode** unlocks everything for testing: on the About tab, tap the version heading 7 times to show its panel, then enter PIN `2001`. The PIN only prevents accidents; it isn't security. A section that has easy and medium projects (every section before Capstone projects) unlocks the next section once those projects are done. Other sections don't lock the next one yet; set `LOCK_SECTIONS_BY_QUIZZES` in `src/features/curriculum/constants.ts` to `true` to require every quiz in the previous section to be passed.
- **Progress** (completed challenges, saved answers, passed quizzes, streak) is stored in the browser's `localStorage`. Every saved value is declared once in `src/lib/stores.ts`, which also says which ones go in a backup (learner data) and which stay on the device (settings such as theme and sound). Learners can download and restore a backup from the Settings tab. Each challenge's progress remembers a fingerprint of the challenge (its title and checks; see `progress/progressFingerprint.ts`), so when a lesson is rewritten, old marks and drafts for changed challenges are dropped instead of landing on a different challenge. Passed quizzes are always kept.
- **Offline**: the service worker (configured in `vite.config.ts`) precaches the app, fetches lessons network-first with a cached fallback, and keeps the Python and R runtimes cache-first once they've been used. "Download for offline" on the Settings tab fetches everything up front. Runtime versions are pinned in `src/runtimeVersions.ts`; bump them there to update.
- **Old devices**: the build targets Safari 12 so lessons and quizzes work on old iPhones. Running code needs Safari 16.4+ or a recent Chrome or Firefox.

#### Project layout

```
src/
  features/curriculum/   Learn, Settings and About screens, sandboxes, grading
    content/             Loading and validating course JSON, grading answers
    progress/            Saved progress, backups, streak, renamed and moved lessons
    hooks/               useSandbox, useChallenges, useLevelTest, useQuiz, routing, loading
    views/               One component per screen
  features/languages/    One folder per language: language.json, its runtime and editor support (see its README)
  components/            App shell pieces (bottom nav, install banner, share sheet, Sheet pop-ups)
  lib/                   localStore (saved values) and stores.ts (every saved value, in one list)
public/
  content/               Course JSON
  pyodide-worker.js      Python runtime worker
scripts/
  course-kit/            What every course generator shares (builders, generator, typed-in protection)
  python-curriculum/     Python course generator (data/ holds the source)
  sql-curriculum/        SQL course generator
  r-curriculum/          R course generator
  content-check/         Runs every lesson's code to check it (npm run check:content)
```

### Editing content

Course JSON is generated from the data files under `scripts/`:

```bash
node scripts/python-curriculum/generate.mjs
node scripts/sql-curriculum/generate.mjs
node scripts/r-curriculum/generate.mjs
```

Edit the `data/*.mjs` files, then regenerate and commit the JSON with them (`npm run check`, and so CI, fails when the JSON is out of date). The course layout (section order and titles, and which topics go in each section) lives in `data/course.mjs`. Add `--only <sectionId>` to regenerate one section, e.g. `--only data_and_apis`. Challenge IDs come from the topic and the challenge's title (`json_basics-save-and-load-a-file`), and quiz question IDs from the topic and a hash of the prompt, so adding, removing or reordering items keeps learners' progress on the others. Renaming a challenge makes it a new one (`scripts/curriculum-ids.mjs`); progress saved under the older position-based IDs is moved over by the app (`progress/idMigration.ts`).

Write new challenges with the `task()` and `mc()` builders in `scripts/python-curriculum/data/_builders.mjs` (and `typedInput()` for challenges that read `input()`); see `data/fundamentals/`, `data/control-flow/`, `data/data-structures/`, `data/functions/`, `data/error-handling/`, `data/file-handling/`, `data/modules/`, `data/oop/`, `data/data-apis/` and `data/projects/` for examples. Sections listed in `scripts/curriculum-check.json` (every section of the Python course) must pass every check, or CI fails. Then run the content check:

```bash
npm run check:content                                 # summary of every section
node scripts/content-check/check.mjs --section python/data_and_apis --verbose
```

For every challenge it runs the solution (must pass), and the starter code, empty code and the answer typed in as fixed values (must fail), using the same Python helpers and R harness as the app. It also flags missing prompts, hints and solutions, text-matched grading, and quizzes whose answers are always in the same position. Sections listed in `scripts/curriculum-check.json` must be clean or CI fails; add a section there once it has been rewritten.


#### Keeping learners' progress

Progress is saved in each learner's browser under the course id and the lesson id (`codequest:progress:python:first_program`), and challenge and question ids start with the lesson id. Most edits are safe: changing text, hints, starter code and solutions, and adding, removing or reordering challenges, questions, lessons and sections. Two kinds of change need care:

- **Renaming a lesson.** Change its `id` in the data file and add the old id to the lesson's `formerIds`, e.g. `formerIds: ['hello']`. The app then moves learners' progress, drafts, review history and Continue button over to the new id (`src/features/curriculum/progress/levelRenames.ts`). `scripts/lesson-ids.json` lists every lesson id ever published, and `npm run check` (so CI too) fails when one of them is no longer a lesson and isn't in any lesson's `formerIds`. After adding lessons, run `npm run lesson-ids:update` and commit the file. Never remove ids from it. Renaming a course isn't supported.
- **Changing a challenge's checks.** A challenge's saved progress remembers a fingerprint of its title and checks, and a changed fingerprint clears learners' solved mark and draft, because the exercise may now be different. When the change only fixes a check (a typo in an expected value, a test that was too strict), add `keepProgress: true` to the challenge in the data file before regenerating. The generator compares the challenge with the JSON it is replacing and lists the old fingerprint in `acceptedFingerprints`, so learners keep their progress (`scripts/progress-safety.mjs`). Accepted fingerprints are carried forward on every run, so you can remove the flag again afterwards. To make a challenge count as new on purpose, change its title.

#### The R course

The R course teaches base R to data-analysis beginners, with invented data. Its data files work like SQL's: one file per stage under `scripts/r-curriculum/data/`, built with `task()`, `mc()` and the test helpers in `data/_builders.mjs` (`near`, `prints`, `uses`, `isText`…), and permanent ids from `scripts/curriculum-ids.mjs`.

R content is checked with webR, the same runner the app uses: run `npm install --no-save webr@0.4.2` once, then `npm run check:r`. To check it in the browser instead, start `npm run dev`, open the app, and in the browser console run:

```js
const { checkR } = await import('/scripts/r-curriculum/check-in-browser.mjs')
await checkR()   // or checkR('first_steps')
```

It runs every solution (must pass) and starter code (must fail), every sandbox sample (must run, unless a comment says it shows an error), and every gate question with a `check` (must give the output or error it claims).

### Deployment

CodeQuest is served from **https://codequest.appfront.cc** on AWS (S3 and CloudFront). Deploy with `npm run deploy` from a window signed in to AWS; the first-time setup is in [`infra/README.md`](infra/README.md).

The old address, `ubuntu-apps.github.io/code-quest`, still deploys from `main` through `.github/workflows/deploy-pages.yml`, with a banner that sends learners to the new address and helps them take their progress along. Pull requests run the checks in `.github/workflows/ci.yml`, including the AWS stack's tests. Both run every lesson's code in parallel jobs (`.github/workflows/check-lessons.yml`).

## License

CodeQuest, including its lessons, is released under the [MIT License](LICENSE).
