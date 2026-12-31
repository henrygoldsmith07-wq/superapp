# Dayward — your whole day, one route

One place for your whole day: **Move, Screen, Sleep, Supps, Study, Food, Money, Habits and Courses**, plus a **"What do you feel like?"** check that re-routes the day. Static, auth-free, localStorage-only PWA — no build step, no backend, no network calls at runtime.

![Today](docs/screenshots/01-today.png)

Docs last verified against 7fa0c6f on 2026-12-30.

## Run it

```bash
# any static server, or just open index.html in a browser
python3 -m http.server 5173
# http://localhost:5173
```

It is also an installable offline PWA: `manifest.webmanifest` and `sw.js` (`VERSION = 'dayward-shell-v6'`) precache the whole shell; `src/install.js` runs the install chip in the Today top bar; `src/offline.js` queues log actions made offline in `dayward.outbox.v1` and flushes them into `dayward.synced.v1` when the connection returns.

The app works from `file://` too (classic scripts, relative fonts). `dist/dayward.html` is the earlier single-file prototype kept for sharing.

Themes: `dusk` (default), `dawn`, `forest` and `paper` (light), picked in Week → Theme and saved as `state.theme` in `dayward.v1`. Auto follows the system (`paper` on light); Auto by time picks `dawn` before 08:00 and `dusk` from 19:00 (`src/lib/theme.js`).

## Test it

```bash
node --test tests/logic.test.mjs
# 212 tests, 212 pass (node 24.19.0, 2026-12-31) — pure logic, demo data, WCAG AA tokens, icons

node --test tests/icons.test.mjs tests/pwa.test.mjs tests/aicontext.test.mjs tests/healthimport.test.mjs
# 14 tests: 9 pass, 5 skipped without Playwright

node --test tests/pwa-shell.test.mjs
# 4 tests, 4 pass — sw.js SHELL vs index.html, manifest icon headers
```

The five skipped tests are the browser ones (3 in `tests/pwa.test.mjs`, 1 in `tests/aicontext.test.mjs`, 1 in `tests/healthimport.test.mjs`); each reports "playwright is not installed" until you run `npm i playwright && npx playwright install chromium`. `scripts/theme-contrast.mjs` runs inside `tests/logic.test.mjs` (27 pairings × 4 themes) and alone as `node scripts/theme-contrast.mjs`. `tests/roundtrip.mjs` is the Playwright export/import flow (`SHOTS_DIR=shots/export-import node --test tests/roundtrip.mjs`).

## Features by module

| Area | What it does | Logic modules |
|---|---|---|
| **Today** | Mood check ("What do you feel like?") that re-routes the day; the Dayline route with stations for Move, Supps, Screen, Study and Sleep; routine sub-stations and the routine builder; the water glass; the Energy bank; the food card; Bill check and excuse check entries; a day note; the coach strip and Ask Dayward; the week card | `coach.js`, `energy.js`, `water.js`, `station-temp.js`, `routine.js`, `flow.js`, `ask.js`, `excuse.js`, `notes.js` |
| **Move** | Session runner (sets, rest timer, PR flags, saved sessions), weekly volume and sets, next loads from e1RM, records wall, exercise library, medals, rest & recall (serves the next due study card), warm-up and rest suggestions, sleep-debt tank, miles ledger | `arise.js`, `session.js`, `arise-library.js`, `arise-records.js`, `arise-coach.js`, `medal.js`, `sleepdebt.js`, `miles.js` |
| **Screen** | Today vs the mood cap, ±15m logging, by-app split (sample), curfew toggle, 7-day bars with the cap line | — |
| **Sleep** | Last night, sleep score 0–100, moon-fill sleep plan dial, stages, wind-down, 7-night bars, morning light (minutes outside before 10:00), caffeine cutoff | `caffeine.js` |
| **Supps** | Stack tap-to-log, weekly target + streak, blood-test card (sample), 7-day adherence, protein pacing (three 40 g checkpoints) | `habit.js`, `protein.js` |
| **Study** | SM-2 review (Again / Good / Easy with next-interval preview; Again re-queues in-session), decks and review log, 18 cards due on the demo day, word of the day, 7-day study minutes, retention, forecast, leeches, undo | `study.js` |
| **Food** | Today's three meals and macros, cook sheet with 13 recipes, fridge filter, 4-item order list, weekly plan, pantry-aware shopping list, recipe filters and scaling | `food.js`, `src/food-data.js` |
| **Money** | Month total, category split, top merchants, days left, quick add (pence arithmetic) | `money.js` |
| **Habits** | Seeded habits with schedules and weekly streaks; rest days pause a streak instead of breaking it | `habits.js`, `habit.js` |
| **Courses** | The Learning Canon: 18 data files under `src/data/` (`window.CANON`) plus the Ideoglyph concept list; per-strand progress, read marks, 3-option quizzes | `courses.js`, `src/data/*.js` |
| **Week** | Weave, Pulse findings (28 metric pairs, top 3 ranked, all pairs on demand, sample-size caveat), Sunday review and share-as-image, day notes, year card, Wrapped entry, theme picker, onboarding re-open, settings entry | `pulse.js`, `review.js`, `review-image.js`, `notes.js` |
| **Year log** | 30-day mood heat-strip and 90-day line on a 0–10 axis, five mood bands, check-in flow (QuickReflection port), biggest mood moves | `moodlog.js` |
| **Calendar** | Events tab (month grid + week agenda, all-day events, quick add, recurring events) and the Year log tab (2026 month grid with a four-tick weave per day, month strip, day detail sheet) | `calendar.js`, `calviews.js` |
| **Weather** | Hourly temperature and rain strip, 5-day forecast, UV, the one-line Dayward weather line (seeded sample) | `weather.js`, `src/weather-data.js` |
| **Bill check** | Parses an itemised bill and flags duplicate lines, qty > 1 on one-off procedures, same-day repeats and unknown/round codes; one-line disputes, a copyable letter, a saved-this-year counter | `bill.js` |
| **What-if** | Effect estimates from the 363-day history — sleep, screen and morning levers; monotonic, observational | `whatif.js` |
| **Learn** | 16 bite-size lessons over 8 sectors, one per day, with a streak | `learn.js` |
| **Coach · Ask** | One pure sentence per domain (move, food, study, sleep, screen, money, mood, weather, hydration, energy) and a local keyword router — no model, no network | `coach.js`, `ask.js` |
| **Settings** | Export / import / clear `dayward.v1` (schema 3, lossless extras), settings-only export, AI context preview / copy / download, health CSV import, sound toggle | `backup.js`, `store.js`, `healthimport.js`, `aicontext.js` |

## Repo map

```
index.html            shell markup, 28-glyph SVG sprite, inline theme bootstrap
src/app.js            state, localStorage, routing, renderers, Wrapped (7,676 lines)
src/styles.css        tokens, four themes, components, @font-face (5,790 lines)
src/demo-data.js      363-day deterministic sample dataset (seed 20261229)
src/food-data.js      meals, recipes and pantry seed for Food
src/weather-data.js   24 h temps + rain, 5-day forecast, UV (seeded sample)
src/install.js        service worker registration + install chip
src/offline.js        offline outbox queue (dayward.outbox.v1 → dayward.synced.v1)
src/lib/*.js          82 pure UMD modules, one per feature (see docs/MODULES.md)
src/lib/*.js          77 pure UMD modules, one per feature (see docs/MODULES.md)
src/lib/*.js          61 pure UMD modules, one per feature (see docs/MODULES.md)
src/lib/*.js          61 pure UMD modules, one per feature (see docs/MODULES.md)
src/lib/*.js          61 pure UMD modules, one per feature (see docs/MODULES.md)
src/lib/*.js          62 pure UMD modules, one per feature (see docs/MODULES.md)
src/lib/*.js          61 pure UMD modules, one per feature (see docs/MODULES.md)
src/lib/*.js          62 pure UMD modules, one per feature (see docs/MODULES.md)
src/lib/*.js          59 pure UMD modules, one per feature (see docs/MODULES.md)
src/lib/*.js          62 pure UMD modules, one per feature (see docs/MODULES.md)
src/data/*.js         18 Learning Canon data files (window.CANON) + ideoglyph concept list
src/fonts/            bricolage.woff2, dmmono-400.woff2, dmmono-500.woff2 (OFL)
src/lib/*.js          67 pure UMD modules, one per feature (see docs/MODULES.md)
src/data/*.js         18 Learning Canon data files (window.CANON) + ideoglyph concept listsrc/fonts/            bricolage.woff2, dmmono-400.woff2, dmmono-500.woff2 (OFL)
icons/                icon-192.png, icon-512.png, icon-maskable-512.png, icon.svg
favicon.svg / .ico, icon.svg, icon-1024.png, icon-192.png, icon-512.png, apple-touch-icon.png, apple-touch-icon-120.png
>>>>>>> 96382d5 (Study: Reading screen ported from openreads (shelves, progress by page, ratings, notes, yearly goal))
manifest.webmanifest  PWA manifest (name, theme #0B0E14, 4 icons)
site.webmanifest      earlier manifest kept for reference
sw.js                 service worker: precaches SHELL, serves cache-first (VERSION dayward-shell-v6)
scripts/              make-icons.mjs, perf-budget.mjs, shell-rev.mjs, theme-contrast.mjs, vendor.sh
tests/                6 node:test files + roundtrip.mjs (Playwright export/import flow)
docs/                 MODULES.md, DESIGN.md, AI-CONTEXT.md, ITERATIONS.md, STYLE-DIRECTIONS.md, REVISE-PORT.md, widget-spec.md, screenshots/, icon-sheet.png
vendor/               marked.min.js, purify.min.js, Sortable.min.js + licenses/; SOURCES.json, SOURCES.md; sources/ is git-ignored (scripts/vendor.sh)
dist/dayward.html     earlier single-file prototype
AGENTS.md, CLAUDE.md  crew rules + accumulated design fixes
```

## Docs

- [`docs/MODULES.md`](docs/MODULES.md) — one row per module: file, responsibility, key exports, where its state lives, the tests that cover it.
- [`docs/DESIGN.md`](docs/DESIGN.md) — tokens, the four themes, type scale, motion, sound hierarchy, a11y and unslop outcomes.
- [`docs/AI-CONTEXT.md`](docs/AI-CONTEXT.md) — the compact AI context builder (≤ 1200 bytes, deterministic, no secrets).
- [`docs/STYLE-DIRECTIONS.md`](docs/STYLE-DIRECTIONS.md) — style directions considered and why Dayward won.
- [`docs/ITERATIONS.md`](docs/ITERATIONS.md) — the design loop with measurements.
- [`docs/THIRD-PARTY.md`](docs/THIRD-PARTY.md) — vendored marked, DOMPurify and Sortable: versions, hashes, licences and wiring.

## Data

Everything in the demo is a **deterministic sample dataset** (`src/demo-data.js`, seed `20261229`): 363 days (1 Jan – 29 Dec 2026) driving Today, all 7-day charts, Pulse findings, Supps streaks and Wrapped. No number on screen is hard-coded apart from the by-app screen split and the blood-test card, which are both labelled sample. "Reset sample data" on the Last 7 days screen restores the seed state.

## Limits

- **Local only.** No account, no backend, no sync: state lives in `localStorage['dayward.v1']` on this device. Clearing site data loses it — export from Settings to keep a copy.
- **Sample data.** The demo runs on the seeded 2026 dataset; weather is seeded (`src/weather-data.js`) and never fetched; the by-app screen split and the blood-test card are labelled sample.
- **Local coach.** Coach sentences and Ask Dayward are pure keyword/rule functions — no model, no network, no key.
- **Observational.** Pulse and What-if report correlations from your own sample days ("tends to, not a rule"), not causal claims.
- **Offline is best-effort.** The outbox queues while `navigator.onLine` is false and flushes on reconnect. After changing any shell file, bump `VERSION` in `sw.js`, add new shell files to `SHELL`, and run `node scripts/shell-rev.mjs --write`.
- **Dev tooling is optional.** Browser tests, `scripts/make-icons.mjs` and `scripts/perf-budget.mjs` need Playwright; nothing in the app depends on it.
- **`dist/dayward.html`** is an older single-file prototype, not the current build.
- Not a medical device and not financial advice.

## Vendored source

41 public repos (33 Henry apps + 8 open-source apps) are pinned in `vendor/SOURCES.json` / `vendor/SOURCES.md` (SHA, licence, size, area, role); `scripts/vendor.sh` re-clones them at the pinned SHAs into `vendor/sources/` (git-ignored so the repo stays light). Licences are kept per repo: GPL/AGPL sources are reference only, and `genneel/free-trainer` declares no licence.

Runtime libraries loaded directly by the app: marked 15.0.12 (MIT, `vendor/marked.min.js`), DOMPurify 3.5.3 (Apache-2.0, `vendor/purify.min.js`) and Sortable 1.15.7 (MIT, `vendor/Sortable.min.js`), with their licence texts in `vendor/licenses/`. Versions, hashes and what each powers are in [`docs/THIRD-PARTY.md`](docs/THIRD-PARTY.md); `scripts/vendor.sh` refetches them if missing.
