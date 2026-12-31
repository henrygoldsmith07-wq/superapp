# Dayward — roadmap

**Dated 30 December 2026 · base commit `7fa0c6f` on `superapp-v1` (PR #1 → `main`)**

Dayward is a static, auth-free, localStorage-only PWA: no build step, no backend, no runtime network calls. At `7fa0c6f` the repo contains `src/app.js` (7,676 lines), `index.html` (1,461 lines), 41 UMD modules under `src/lib/` (6,522 lines), 17 data files under `src/data/`, 11 `.screen[data-screen]` sections, 7 nav tabs, 6 Dayline stations and 113 passing logic tests.

The single most important fact for planning: **the v2 merge (`77adaca`) landed more logic than UI.** `src/app.js` looks up 445 `$('#id')` anchors; 132 of them are absent from the static `index.html` (some are created later by `innerHTML`, so the verified orphans are the ones in the table). Several modules that pass their unit tests (bill, weather, courses, habits, health import, partner, what-if, learn, food week/shop, library) have no screen or no working entry point at this commit. §3 P0 is about closing that gap.

## 1 · What exists

### 1.1 Screens in `index.html` (11 sections, 7 nav tabs)

| `data-screen` | Anchor (index.html line) | Notes |
|---|---|---|
| `today` | 235 | Mood row, readout, energy bank (288), Dayline with 6 stations (316), week card (390), excuse check (407), water (420), food card (446), bill teaser (477), day note + flow (487). |
| `move` | 497 | Tuesday volume, sets/charts, test log, routine sub-station. |
| `screen` | 609 | Cap bar, by-app rings (sample), 7-day bars. |
| `sleep` | 663 | Score, moon plan, night arc (sample stages), morning light, wind-down. |
| `supps` | 804 | Stack rows, capsules, blood-test card (sample), 7-day grid. |
| `study` | 856 | `18 cards due`, inline SM-2 reviewer, decks, 7-day bars. |
| `week` | 895 | Weave, top Pulse findings (`#weekFindings`), `#weekReview`, notes list, wrapped + year cards. |
| `yearlog` | 985 | 30/90-day mood objects and check-in card. |
| `calendar` | 1031 | 2026 month grid, day sheet. |
| `settings` | 1058 | Export / import / settings-only export / clear, optional AI key (`#aiKeyInput`). |
| `money` | 1101 | December spend, categories, budget, merchants, add spend; nav tab 7. |

Overlays outside `.screens`: `#noteSheet` (1268), `#runner` (1284), `#daySheet` (1287), `#routineSheet` (1300), `#lightNudge` (1319), `#medalScreen` (1329), `#wrapped` (1334), `#ask` (1181), `#onboard` (1365), `#checkin` (1376), `#cook` (1154, duplicated at 1205 and 1231), `#askSheet` (1346, duplicate of `#ask`).

### 1.2 Areas, modules, UI and tests

Status key: **shipped** = module + live UI + tests; **partial** = some pieces present; **orphaned** = module and/or tests exist but there is no reachable UI or DOM anchor at `7fa0c6f`; **sample-only** = UI uses fixed sample values.

| Area | Module(s) under `src/lib/` | UI entry | Tests (`tests/`) | Status |
|---|---|---|---|---|
| Today / Dayline | none (all in `app.js`), `src/demo-data.js` | `data-screen=today` (235); 6 stations | logic: demo data, pulse | shipped |
| Move | `arise.js` (Epley 1RM, plate loads), `arise-library.js` (928 lines), `arise-records.js`, `arise-coach.js`, `session.js` | `data-screen=move` (497), `#runner` (1284), `#medalScreen` (1329) | arise, session, library, records, coach | shipped (exercise library + records-wall lists have no DOM: `#libList`, `#recordsWall` absent) |
| Screen | none (cap + weave in `app.js`) | `data-screen=screen` (609) | pulse, demo | shipped; by-app split is sample-only |
| Sleep | `caffeine.js`; `sleepdebt.js` (no call sites); `station-temp.js` (accent by hour) | `data-screen=sleep` (663) | circadian, demo, caffeine cutoff, station accents | shipped; stage band and score formula are sample-only |
| Supps | `habit.js` (weekly targets, streaks) | `data-screen=supps` (804) | habit targets, habit rest days | shipped; blood-test card sample-only |
| Study · SM-2 | `study.js` (cards, schedule, preview, requeue, forecast, leeches, undo) | `data-screen=study` (856), Today station | study | shipped; `learn.js` (daily lesson) and `courses.js` have no DOM |
| Food | `food.js`, `src/food-data.js` | Today food card (446-473): plan toggle, kcal, protein, meals, fridge, order list | food, protein | partial: Today card live; full Food screen ids (`#foodList`, `#fpane-week`, `#fpane-shop`) absent from `index.html` |
| Money | `money.js` | `data-screen=money` (1101), nav tab | money | shipped |
| Weather | `weather.js`, `src/weather-data.js` | none — `openWeather()` (app.js:7271) targets `.screen[data-screen=weather]` which does not exist | weather | orphaned |
| Habits | `habits.js` | none — `#habitList` etc. absent | habits | orphaned |
| Courses / Learning Canon | `courses.js`, 17 files in `src/data/` | none — `#coursesBody` absent | courses, ideoglyph | orphaned |
| Medals | `medal.js` | `#medalScreen` (1329), `#medalStrip` (521), Move test log | medal (in aicontext/logic suites) | shipped |
| Pulse findings | `pulse.js` | `#weekFindings` in Week (895) | pulse | shipped |
| Coach | `coach.js`, `arise-coach.js` | Today `coachLine` (app.js:1123); Ask sheet | coach | shipped |
| Calendar | `calendar.js` | `data-screen=calendar` (1031), `#daySheet` (1287) | calendar | shipped |
| Routine builder | `routine.js` | `#routineSheet` (1300), Dayline sub-station toggles | routine | shipped |
| Notes | `notes.js` | `#noteSheet` (1268), Week notes + `#onThisDay` | notes | shipped |
| Mood log / Year log / Check-in | `moodlog.js` | `data-screen=yearlog` (985), `#checkin` (1376) | moodlog | shipped |
| Wrapped 2026 | `sound.js` (audio helpers) | `#wrapped` (1334) | sound | shipped |
| Onboarding | none (in `app.js`) | `#onboard` (1365) | demo/onboarding flows | shipped |
| Themes | `theme.js` | Week theme picker; `scripts/theme-contrast.mjs` | theme contrast, auto-time (in backup tests) | shipped (4 presets: dusk, dawn, forest, paper) |
| PWA offline / install | `sw.js` (`VERSION = dayward-shell-v6`, SHELL = 84 entries), `manifest.webmanifest`, `icons/`, `src/install.js`, `src/offline.js` | `#installChip` (248), `#topStatus` (257) | pwa-shell, pwa (needs Playwright) | shipped |
| Backup / export-import | `backup.js` (schema 3, lossless extras) | `data-screen=settings` (1058) | backup, roundtrip | shipped |
| AI context | `aicontext.js` | `DaywardContext.buildContext` called at app.js:6213; `#aiKeyInput` in Settings; `#ctxPreview`, `#ctxCopy`, `#ctxDownload`, `#ctxStatus` absent | aicontext | partial: logic + settings key field only |
| Health import | `healthimport.js` | none — `#healthDrop`, `#healthFile`, `#healthSummary` absent | healthimport | orphaned |
| Ask | `ask.js` | `#ask` sheet (1181); duplicate `#askSheet` (1346) | ask | shipped |
| Excuse | `excuse.js` | Today `#excuseForm` / `#excuseInput` (407-416) | excuse | shipped |
| Session runner | `session.js` | `#runner` (1284) | session | shipped |
| What-if | `whatif.js` | `renderWhatIf()` app.js:6558-6564 calls `W.simulate(...)`, but `W = window.DaywardWater` (app.js:40) and `DaywardWhatIf` is never referenced — `#whatIf` / `#wiSleep` absent from `index.html` | whatif | orphaned + latent TypeError |
| Water | `water.js` | `#waterCard` (420) on Today | water | shipped |
| Miles | `miles.js` | Today week card `#todayMiles` (393); reward UI ids (`#milesClaim`, `#milesTotal`, `#milesWeek`, `#milesRewardBar`) absent | miles (in aicontext/logic) | partial |
| Caffeine | `caffeine.js` | Today `#briefCoffee` (285) | caffeine cutoff | shipped |
| Protein | `protein.js` | none (`#foodProtein` is `food.js` output) | protein | orphaned |
| Energy | `energy.js` | Today `#energyBank` (288) | energy (aicontext) | shipped |
| Partner | `partner.js` | none — `#partnerCode`, `#partnerStreak`, `#partnerLinkRow` absent | partner | orphaned |
| Sound | `sound.js` | Wrapped only (`#wrappedMute` 1337; app.js:3116-3231) | sound | partial — see sound hierarchy below |
| Bill check | `bill.js` | Today `#openBill` (477); `openBill()` (app.js:7186) toggles `.screen[data-screen=bill]` which does not exist | bill | orphaned; button click is a no-op (DOM click measured 30 Dec 2026) |
| Flow (voice/text commands) | `flow.js` | Today `#openFlow` (489); `#flowHud`, `#flowOn`, `#flowMic`, `#flowOut` absent | flow | orphaned; button click is a no-op |
| Sleep debt tank | `sleepdebt.js` | no call site in `src/app.js` | sleep debt tank | orphaned |
| Review share image | `review-image.js` | no call site in `src/app.js` | review image | orphaned |
| Sunday / past-week review | `review.js` | `#weekReview` (905) in Week | review | shipped |
| Workspace store | `store.js` | used by `app.js:242` | store | shipped |
| Flow of time accents | `station-temp.js` | `ST` alias (app.js:39) | station accents | shipped |

**Test suites at base:** `tests/logic.test.mjs` 113 tests (all pass); `aicontext` 5, `healthimport` 5, `icons` 1, `pwa-shell` 4, `pwa` 3, `roundtrip` 2. In the sandbox run of `icons + pwa-shell + aicontext + healthimport`: 15 tests, 13 pass, 2 skipped, 0 fail. Per-lib test coverage lives in the sibling deliverable `docs/TEST-COVERAGE.md` — not duplicated here.

### 1.3 Measured baseline (headless Chromium, 390×844 @2x, 29 Dec 2026 15:10 UTC)

- Today, onboarding skipped: **0 console errors**; `weekBottom` 747 px < `navTop` 768 px; 6 `.station` nodes; 11 `.screen` sections; 7 nav tabs; `.app` scrollHeight 1024 px (the page scrolls below the fold as designed).
- Switching all 7 tabs + `openWeek` via real clicks: **0 console errors**; `#weekFindings` renders; active screen follows the tap.
- `node --test tests/logic.test.mjs`: **113 pass / 0 fail** (duration ~0.35 s).
- Source counts: `ls src/lib | wc -l` → 41; `grep -c 'data-screen=' index.html` → 11; `grep -c 'class="station' index.html` → 6; `docs/screenshots` 24 PNGs, all **780×1688** (2× only).

## 2 · In flight (30 Dec 2026)

- **PR #1** — `superapp-v1` → `main`, head `7fa0c6f` (30 Dec 2026 21:31 UTC). Open, not merged, not deployed.
- **Commit trail on this branch:** `136211a` Dayward v1 (5 modules + Wrapped) → `c96758c` motion pass → `eaa3536` onboarding + CLAUDE.md → `df35398` onboarding screenshots → `77adaca` *Dayward v2: 20 modules merged* → `fbf3f66` 6 new icons + icon test → `7fa0c6f` AGENTS.md (crew loop + sound hierarchy rule).
- **29–30 Dec parallel threads.** The Captain artifact reports directory (`~/.capy/artifacts/captain-the-one/reports/`) was grepped for `dayward|superapp`: the only hit is `OPEN-225.md` (original super-app build: PR #1 opened, 17 phone PNGs, vendored sources, 5-module first cut). No report for the 30 Dec swarm jobs (font-metrics, pwa-polish, roadmap, tests-coverage) existed at the time of writing — those are **unverified** until their reports land.
- **Known nits carried in `docs/ITERATIONS.md` (lines 22-27):** by-app screen split and blood-test card are fixed sample values; sleep stage band is a fixed sample night; Wrapped 'perfect days' slide has negative space; `docs/screenshots/` are 2× only.
- **`CLAUDE.md` next pass (line 27):** full de-carding — replace remaining card/pill/gradient surfaces with objects where that clarifies.
- **Merge-drift risk (new, found while writing this file):** the v2 merge left `src/app.js` ahead of `index.html`. 132 of 445 `$('#id')` lookups have no target in `index.html`; the `#cook` sheet is copy-pasted 3× (its 11 ids duplicated) and there are two Ask sheets (`#ask` live at 1181, `#askSheet` unused at 1346); and `docs/widget-spec.md` still describes a 7-station route with Study and Food stations, while the real Dayline has 6 stations and Food is a Today card. Fixing this is the top P0.

## 3 · What's next — ranked backlog

### P0 — broken or missing at `7fa0c6f`

| # | Gap | Evidence | Effort | Verified at 390×844 by | Why it matters |
|---|---|---|---|---|---|
| P0-1 | Restore the missing UI for the orphaned v2 modules, or retire the code paths | `index.html` has 11 screens; no DOM for bill, weather, courses, habits, learn, partner, health import, food week/shop, library, records, AI-context export, partner, what-if, miles rewards; verified by id grep + runtime DOM click | L (one module per patch) | Click each module's entry button/screen; 0 console errors; Today `weekBottom` < `navTop` 768 | Half of the v2 merge is unreachable; README/PR claims do not match the built app |
| P0-2 | Remove duplicate DOM blocks | `index.html`: the `#cook` sheet and its 11 ids are copy-pasted 3× at 1154, 1205, 1231; two Ask sheets (`#ask` 1181 live, `#askSheet` 1346 unused) | S | `document.querySelectorAll('[id]').filter(dupes)` → 0; fresh load 0 console errors; tests still 113 | Duplicate ids make form state and dialog focus unpredictable |
| P0-3 | Wire or drop What-if | `renderWhatIf()` (app.js:6558) calls `W.simulate` where `W = window.DaywardWater` (app.js:40); `DaywardWhatIf` never referenced; no `#whatIf` DOM | S | Open the What-if panel at 390×844, move the three levers, see the three outputs; tests 113 | A tested engine that throws the moment it is mounted |
| P0-4 | Bill entry is a dead button | `#openBill` (index.html:477) → `openBill()` (app.js:7186) toggles `.screen[data-screen=bill]`; no such section exists; DOM click leaves Today active (measured) | M | Tap Bill check → bill screen opens, `#billResult` renders and Back returns to Today | It is visible on Today and explicitly invites a tap |
| P0-5 | Keep the suite green | 113/0 at base; any patch must re-run `node --test tests/logic.test.mjs` | — | 113 pass / 0 fail | The one gate the branch has |

### P1 — the quality goals (AGENTS.md insane goals) and the recipe

| # | Gap | Evidence | Effort | How to verify at 390×844 | Why |
|---|---|---|---|---|---|
| P1-1 | Sound hierarchy rule is unimplemented outside Wrapped | Only sound call sites: `src/app.js:3116-3231` (pad, chime, tick, mute) and `#wrappedMute` (3589); `sound.js` exports only Wrapped helpers; no cue on habit tick, water add, study grade, session save or day close; the only reduced-motion check (app.js:3119/3247) skips the count-up, not audio | M | Hook WebAudio in Playwright: station tick plays a short tick; finishing a session plays the completion cue; muting stops all cues; reduced-motion still respects the rule | AGENTS.md lines 19-27 make it a design rule, not a suggestion |
| P1-2 | Zero overflow is only proven for Today | Today 747 < 768 measured; `.app` scrollHeight 1024; other 10 screens never measured in this pass | S | Loop all 11 screens: for each, no element `getBoundingClientRect().right` > 390 and no horizontal scroll; record the per-screen numbers in this file | Goal 1 in AGENTS.md |
| P1-3 | 'Why this number' helper on every anchor | Only `#screenBig` and `#sleepBig` carry `class=why-hit` | M | Open the helper on Move, Supps, Study and Money anchors; it explains the computed number | Goal 6 in AGENTS.md |
| P1-4 | Empty states for every list | Not audited; new lists (notes search, excuses, deck queue, order list) have no tested empty state | M | Seed empty state per list at 390×844 and assert the empty copy is visible and the layout holds | Goal 5 in AGENTS.md |
| P1-5 | De-carding next pass | CLAUDE.md:27 — remaining card/pill surfaces to replace with objects | L | Before/after screenshots per screen, contrast script still passes | Animated-apps recipe |
| P1-6 | Replace sample-only surfaces | by-app split (`#appRings`), blood-test card, sleep stage band (`#nightArc`) are labelled sample; ITERATIONS.md 22-27 | M | Edit / derive each surface and confirm the label disappears and numbers change from the data | Trust: sample numbers look like real ones |
| P1-7 | `docs/widget-spec.md` drifted | Spec route = 7 stations incl. Study + Food and six hues; Today Dayline = 6 stations, no Food station; `docs/widgets.html` is a static preview not bound to the app | S | Build a 390×844 harness: the widget harness reads the same 6 stations as `index.html` dayline; or explicitly mark the spec as concept-only | Docs are read as truth |
| P1-8 | 1× screenshots for README | `docs/screenshots` = 24 PNGs, all 780×1688; ITERATIONS.md:27 | S | Add 390×844 set; README loads them | Page weight / legibility |
| P1-9 | Orphaned-module smoke tests | Modules with logic tests but no way to reach them from the app: bill, weather, courses, habits, health import, partner, what-if, learn, sleepdebt, review-image | M | After P0-1, add one Playwright smoke per restored screen (0 console errors, visible anchor) | Unit-green + screen-dead is the failure mode that just bit us |

### P2 — later / deeper

| # | Item | Evidence | Effort | Why |
|---|---|---|---|---|
| P2-1 | Wrapped 'perfect days' slide texture | ITERATIONS.md:26 | S | Negative space by design; a stipple spiral would lift it |
| P2-2 | Wrapped 2027 live year log + shareable image | `docs/MODULES.md` plan item 6; `review-image.js` exists with a test but no call site | L | Turns 2026 sample into a living yearly artifact |
| P2-3 | Pulse real connectors | `docs/MODULES.md` plan item 5 — history is deterministic demo data | L | Findings are only as good as the data |
| P2-4 | `dist/dayward.html` (77 KB snapshot) | No build script in the repo; decide to keep regenerating or delete | S | Avoid a second source of truth |
| P2-5 | Persist the per-screen layout numbers in this file after P1-2 | — | S | Next pass starts from numbers, not memory |

### Insane-goal scorecard (AGENTS.md line 35)

| Goal | State at `7fa0c6f` | Evidence |
|---|---|---|
| Zero overflow at 390×844 | Not proven — Today only | Today weekBottom 747 < navTop 768; `.app` scrollHeight 1024; other screens unmeasured |
| 100+ passing tests | **Met** | `node --test tests/logic.test.mjs` → 113 pass / 0 fail |
| Zero broken icon refs | **Met** | `tests/icons.test.mjs` passes (in the 13-pass group) |
| Zero contrast fails | **Met** | `scripts/theme-contrast.mjs` runs inside logic tests; 27 pairings × 4 themes pass |
| Every list has an empty state | Open | Not audited (P1-4) |
| Every anchor has a 'why this number' helper | Open — 2 of 11 screens | `why-hit` only on `#screenBig`, `#sleepBig` (P1-3) |

### Sound hierarchy — current state (AGENTS.md lines 19-27)

- `src/lib/sound.js` (57 lines) exports `padChord`, `chimeFreq`, `tickFreq`, `tickPlan`, `springEase`; 7 pad roots, 7 chime roots, `TICK_MAX = 26`.
- The only consumer is Wrapped: `src/app.js:3116-3231` builds the WebAudio bed; slide start → pad + chime (for matrix/dot slides) + thinned day-dot ticks; `#wrappedMute` toggles `state.sound` (persisted in `dayward.v1`) and the mute button is the only sound control.
- **Missing tiers:** no quiet tick for tiny actions (habit/stations check, water add, filter change), and no weighty completion cue (session saved, day logged, personal best, week closed). Nothing else in the app plays sound at all — verified by grepping `DaywardSound` / `AudioContext` call sites in `src/app.js` and `src/install.js` / `src/offline.js`.
- **Missing guard:** no global mute outside Wrapped; no shared `playCue(tier)` so the rule (outcome, not tap) can be enforced in one place. The reduced-motion media query in the Wrapped block (`app.js:3119`) is used only to skip the count-up (`app.js:3247`), not to gate audio.

## 4 · How to update this file

1. Confirm the base: `git rev-parse --short HEAD`; update the dated header (day, month, year, hash) in the same commit that changes the app.
2. Re-measure, never copy: `ls src/lib | wc -l`; `grep -c 'data-screen=' index.html`; `node --test tests/logic.test.mjs`; headless 390×844 (`weekBottom` vs `navTop`, console errors, 11 screens).
3. Check a claim before writing it — grep the file:line, or run the DOM check. If you cannot verify it, mark it **unverified** in the row rather than guessing.
4. Keep the status word to one of four: `shipped`, `partial`, `orphaned`, `sample-only`. Move a P0 row to 'In flight' when work starts, and delete it once the verification line passes.
5. Per-lib test mapping lives in `docs/TEST-COVERAGE.md` (sibling deliverable from the tests-coverage thread); link, do not duplicate. Do not edit `AGENTS.md` or `docs/ITERATIONS.md` from this file's updates — they own their own rules.
