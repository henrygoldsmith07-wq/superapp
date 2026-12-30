# Dayward — super app

One place for your whole day: **Move, Screen, Sleep, Supps** and a **"What do you feel like?"** entry that re-routes the day. Static, auth-free, localStorage-only. No build step, no backend, no external requests at runtime.

![Today](docs/screenshots/01-today.png)

## Run it

```bash
# any static server, or just open index.html in a browser
python3 -m http.server 5173
# http://localhost:5173
```

It is also an installable offline PWA: manifest.webmanifest + sw.js precache the shell, an Install chip appears in the Today top bar when the browser offers installation, and after the first load a reload works with no network. Checks made while offline queue in the outbox and flush when the connection returns.

The app works from `file://` too (classic scripts, relative fonts). `dist/dayward.html` is the earlier single-file prototype kept for sharing.

```bash
node --test tests/logic.test.mjs   # 8 tests: ported logic, SM-2 + demo-data consistency
```

## Onboarding

First run opens a 6-step onboarding (welcome → areas → sleep plan → train pick → mood → "your route is ready"): one question per screen, progress bar, sticky pill CTA. It writes `focus`, `movePick`, `mood` and `sleepPlan` into state (localStorage `dayward.v1`). Re-open it from Week → **Set up my route**.

## What shipped in the first cut

| Module | What it does | Real logic reused | Where it came from |
|---|---|---|---|
| **Today** | "What do you feel like?" (5 moods) re-routes the day; today's route as one line with six stations; last-7-days weave | Mood→plan routing, Dayline | New shell |
| **Move** | Push day, weekly volume, weekly sets, session logging, next bench load | `e1rm`, `parseReps`, `epleyToLoad`, `nearestAchievableLoad` / plate stacks | `arise` (`src/lib/trainingMath.js`, `src/lib/plates.js`) |
| **Screen** | 2h 18m today vs mood cap, by-app split, curfew, ±15m logging, 7-day bars with cap line | Self-logged module (no Henry app exists for screen time) | New |
| **Sleep** | Last night 7h 20m, sleep score 0–100, **moon-fill sleep plan dial** (bedtime/wake steppers), stages, wind-down, 7-night bars | Sleep score formula + moon phase | New (sleep UI references: @SujinBuilds moon dial, @Ansenilayda sleep concept) |
| **Supps** | Stack with tap-to-log, weekly target + streak, "the number behind each pick", blood-test card, 7-day adherence | `weeklyStreak`, `weekCounts`, `targetForWeek`, `scheduleOf` | `habit-tracker` (`src/lib/targets.ts`, `src/lib/streaks.ts`) |
| **Study** | 18 cards due from 3 decks; inline review (question -> reveal -> Again / Good / Easy with next-interval preview), 7-day study-minutes bars, recall %, deck list. State in `dayward.v1` as `decks` + `reviewLog` | `schedule`, `preview`, `dueQueue`, `gradeCard`, `logEntry`, `weekMinutes`, `retention` | `revise` (`src/domain/scheduling.ts`, `types-cards.ts`), SM-2 arithmetic |
| **Rest & recall** (on Move) | 90s rest ring between sets: the next due study card appears when the rest starts, Show answer -> Again / Good / Easy, then the next card; an `again` card comes back at the end of the session queue | `requeue`, `preview`, `gradeCard` | `revise` + SM-2 |
| **Last 7 days** (header icon) | The weave, evidence-backed findings with sample sizes, "not enough days yet", Wrapped entry | `compareGroups` + `validateFinding` (Finding contract, causal-language guard) | `pulse` (`src/discovery/finding.ts`) |
| **2026 Wrapped** | 7 full-bleed slides (lime / forest / black / cream), dot-matrix numerals, tap-to-advance; every number computed from the local year log | Dot-matrix renderer, Wrapped stats | New (reference: @dovudhusanov "habitz wrapped") |

Full module map, reuse details and the plan for Study / Food / Calendar / remaining apps: [`docs/MODULES.md`](docs/MODULES.md).
Design system, palette, type, icons and signature move: [`docs/DESIGN.md`](docs/DESIGN.md).
Style directions considered and why Dayward won: [`docs/STYLE-DIRECTIONS.md`](docs/STYLE-DIRECTIONS.md).
Ten-pass design loop with measurements: [`docs/ITERATIONS.md`](docs/ITERATIONS.md).

## Vendored source — all Henry apps + open-source apps

All **33 public repos** on `henrygoldsmith07-wq` and **8 open-source apps** (wger, free-trainer, Loop Habit Tracker, Dose, Neo-Wellbeing, Plees Tracker, MyMood, Jotsy) were shallow-cloned, `.git` stripped, SHAs recorded:

- `vendor/sources/henry/<repo>` — 33 repos, 206.7 MB
- `vendor/sources/open-source/<app>` — 8 repos, 136.4 MB, each keeps its LICENSE
- `vendor/SOURCES.md` / `vendor/SOURCES.json` — repo, URL, pinned SHA, licence, size, area, role
- `scripts/vendor.sh` — re-clones all 41 at the pinned SHAs into `vendor/sources/` (git-ignored so the repo stays light)

Licence notes: GPL/AGPL sources (wger, uhabits, Neo-Wellbeing, jotsy) are vendored as reference and keep their licences; `genneel/free-trainer` declares no licence (reference only). The app itself reuses only small pure-logic ports, attributed in each `src/lib/*.js` header.

## Data

Everything in the demo is a **deterministic sample dataset** (`src/demo-data.js`, seed `20261229`): 363 days (1 Jan – 29 Dec 2026) driving Today, all 7-day charts, Pulse findings, Supps streaks and Wrapped. No number on screen is hard-coded apart from the by-app screen split and the blood-test card, which are both labelled sample. "Reset sample data" on the Last 7 days screen restores the seed state.

## Layout

```
index.html            shell markup + custom icon sprite
favicon.svg / .ico    brand mark tile: SVG, 16/32/48 ICO
icon.svg, icon-maskable.svg  app-icon masters: 192/512 rounded tile, 1024 maskable
apple-touch-icon.png / -120.png  iOS 180 + 120 (full-bleed)
site.webmanifest     name, theme colour, 192/512 any + 1024 maskable
scripts/make-icons.mjs  rebuilds the raster icon set from the SVG masters (Playwright canvas)
src/styles.css        design tokens, components, embedded @font-face
src/app.js            state, localStorage, routing, renderers, Wrapped
src/lib/arise.js      ported from arise (trainingMath + plates)
src/lib/habit.js      ported from habit-tracker (targets + streaks)
src/lib/pulse.js      ported from pulse (Finding contract + compareGroups)
src/demo-data.js      deterministic 2026 sample dataset
src/fonts/            Bricolage Grotesque (variable) + DM Mono 400/500 (OFL)
tests/logic.test.mjs  node:test
docs/                 design, modules, iterations, style directions, screenshots
vendor/               SOURCES.json/md + sources/ (on disk, git-ignored)
scripts/vendor.sh     re-clone all 41 repos at pinned SHAs
```

## Next modules (cloned and ready)

- **Food** — `food-shopping-os` / `eatup-pro` (recipes, shopping list, pantry)
- **Habits / Calendar** — `habit-tracker` (already powers Supps weekly targets) + `solstice-calendar`
- **Mood / reflection** — `emotion-tracker`
- **Cross-app insight connectors** — `pulse` connectors for arise, revise, habit, reflect

No merge, no deploy — branch + PR only.
