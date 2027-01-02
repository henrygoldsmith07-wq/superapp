# CLAUDE.md — accumulated fixes for Dayward (read before editing)

Every fix from the design loop and the animated-apps recipe goes here so the next pass inherits it.

## Design rules that are easy to break

- **Area accents are RGB triples, not hex.** `--ac: 255,149,96` so `rgba(var(--ac), .14)` and `rgb(var(--ac))` both work. Hex in `--ac` silently kills fills, check circles and badges.
- **Charts:** bars are absolutely positioned inside `.bar-track` (percentage height inside a flex track collapses). Never float value labels above bars — put the number in the card meta.
- **Scales are honest:** mood bars 0–10, sleep 0–9h, screen 0–4.5h with a dashed cap line at 3h. No arbitrary widths.
- **Today must fit 390×844:** H1 is one line at 30px, readout one line (min-height 48px), week card bottom < nav top (768px). Check `weekBottom < navTop` after any Today change.
- **Readout copy is short:** 27–34 characters so it stays one line with the route chip (`Move ›` / `Sleep ›`).
- **Excuse check on Today:** input `#excuseInput` + `#excuseSend`, logic in `src/lib/excuse.js` (`DaywardExcuse.check(text, ctx)` / `.tally`), history in `state.excuses` (`{date,text,real}`). Copy is computed from today data, never hard-coded; keep replies to one line (<= 55 chars) so the week card stays above nav (bottom < 768px).
- **Rolling 7 days, Wed 23 – Tue 29 Dec:** today is rightmost; no future days.
- **Moon phase:** dark disc centre = `70 + 84 × frac` where `frac = clamp((hours−240)/300, .08, 1)`. Dial: `cx=160, cy=62, r1=46, r2=56`, labels at `r1−12`.
- **Pulse findings:** `P.compareMetrics()` tests every pair of the 8 day metrics (train by 10:00, screen, supps, light, food kcal, study minutes, sleep, mood — behaviours first, states last, so the earlier metric splits): 28 pairs. The first metric splits days, the second is compared via `compareGroups()`. Ranked by Cohen's d (standardised, `effectSize`) x sample size (`score`); top 3 in `#weekFindings`, each with per-group n and "tends to, not a rule". Pairs with <10 days in either group are dropped; `compareGroups` defaults `minPerGroup` to 10. Below the cards: `.f-caveat` names the sample (363 days, 2026-01-01 → 2026-12-29), the 10-day rule and that d is a gap in SDs; `#allPairsBtn` (aria-expanded + aria-controls, state in `allPairsOpen` so it survives a re-render, click delegated on `document`) toggles `<ol id="allPairs">` — all 28 pairs ranked with aMean vs bMean, d and nA vs nB. `allFindings` is the unfiltered list, `topFindings` slices 3. `DEMO.history` now carries `foodKcal` (1850–2800) and `studyMin`, on their own mulberry32 streams so no existing value shifted, with the last 7 `studyMin` pinned to `DEMO.study.minutes`.
- **No number is hard-coded** if it can be computed from `src/demo-data.js` + `src/lib/*`. Sample-only surfaces (by-app split, blood test) say "sample".
- **Wrapped:** dot-matrix numerals only, 7 slides, final slide has `#wrappedDone`; closing returns to Week (nav hidden) — click `#closeWeek` before a tab in tests.
- **Icons:** every `.ic` needs an explicit size in its context (`.wrap-ic .ic`, `.wrap-arrow`); unsized SVGs blow up.
- **Sunday review:** `src/lib/review.js` `buildReview(history, today)` compares the last 7 days with the 7 before (screen, sleep, move, supps, mood) and returns plain copy. Week shows it above the weave: on a Sunday it opens on its own (`isSunday(TODAY)`), otherwise the `#reviewOpen` row opens it into `state.reviewOpen`. The lead spark uses screen cap 180, sleep cap 450, supps cap 4, mood cap 10, move = daily volume with no cap. Past weeks: `listReviewEnds(history, today, 8)` steps back 7 days at a time; `state.reviewIndex` flips, `state.savedReviews[endISO]` keeps the first-seen snapshot (page reload keeps it), `shareText(rv)` is the clipboard/share-sheet text.

## Motion rules (animated-apps recipe, Henry 29 Dec 2026)

- Springs, not easing: `--spring: cubic-bezier(.34,1.56,.64,1)` for nodes, checks, mood discs, cards, moon, Wrapped dots.
- Object-first: the Dayline is a grooved track with a light traveller running from wake to now; the Moon is draggable (drag horizontally to shift bedtime 15m per 14px, clamped 4–10h, saved on release); Wrapped dots land one by one.
- One thing still moves at rest: the "Now" node pulses and the traveller loops every 7.5s; the moon glow breathes every 5.5s.
- Respect `prefers-reduced-motion` (global 0.001ms rule at the bottom of styles.css).
- Next pass: full de-carding (replace remaining card/pill/gradient surfaces with objects where it clarifies), per the recipe.

## Study (SM-2, ported from revise)

- `src/lib/study.js` is pure UMD: `schedule(card, grade, today)` is SM-2 (again: ease -0.20 floor 1.3, interval 1, reps 0, lapses+1; good: 1d, 6d, then round(interval x ease); easy: ease +0.15, 3d on a new card, then round(interval x ease x 1.3)). Due dates are ISO day strings, never Date objects.
- State lives in `dayward.v1`: `decks` (3 decks, 26 cards) and `reviewLog` (one row per grade: cardId, deckId, grade, at, sec). 18 of the 26 demo cards are due on 2026-12-29 - that is the `18 cards due` station.
- The reviewer is inline on the Study tab: question -> `#studyReveal` (Show answer, also Space when no button is focused) -> `.rv-grade.again` / `.good` / `.easy` with the next interval printed from `S.preview()`. Grading moves the card out of the due queue, so the queue is always recomputed from state, never cached.
- `--study: 255,143,168` is a fifth hue on the Dayline, the nav tab and the review panel only; everything else stays area-coloured.
- Six stations on Today now: station padding is 4px and `.st-card` padding 6px so `weekBottom < navTop` (762 < 768) still holds. Re-check it after any Today change.
- `#doneCount` counts `$$('.station').length` - do not hard-code 5 or 6.
- **Again re-queues in-session.** `studyState.extra` + `S.requeue(extra, id, grade)`: an `again` keeps the card id in the session queue (it comes back after the rest of the cards); a pass clears it. SM-2 still pushes the card's due date to tomorrow, so the due count drops by one - the displayed count is `due + extra`.
- **Rest & recall (Move).** `#moveRest` is a 90s countdown ring (`#restArc` stroke-dashoffset, `#restTime`, `#restCta` Start/End) that serves `studyQueue()[0]` in `#restCard` (Show answer `#restReveal` -> `.rc-grade.again/.good/.easy`). `restState` is session-only, `setInterval` ticks at 250ms, the ring resets to full when idle. Space reveals on Move while resting too.

## Onboarding

- Overlay `#onboard` sits above Wrapped (z-index 50). Opens on first run (`state.onboarded` false) and from Week → `#openOnboard`.
- Steps: welcome, focus, sleep, move, mood, ready. CTA `#obCta` advances; at the last step it calls `finishOb()` which writes `focus`, `movePick`, `mood`, `sleepPlan`, `onboarded:true` and re-renders.
- `state.movePick` (Push / Pull / Legs / Full body / Walk only) only overrides the station + readout when mood is steady or bright; Wired / Flat / Foggy keep the mood plan.
- Welcome SVG gradient needs `gradientUnits="userSpaceOnUse"` (a vertical line has zero-width bbox).
- In Playwright tests, onboarding opens on a fresh profile — either click through `#obCta` five times or pre-seed `localStorage.setItem('dayward.v1', JSON.stringify({version:1, onboarded:true}))` before load.

## Circadian morning light (Sleep)

- Every demo day has lightMin (daylight minutes outside before 10:00; chart scale 0-60m). It comes from its own PRNG stream, mulberry32(20260610), so the rest of the dataset is unchanged. Pinned days carry their own values, today = 24.
- Sleep screen: the Morning light card sits under the area head - big 24m numeral + sun arc (0-60m), the Outside before 10:00 reminder row (toggles state.light), the 7-day light bars with a dashed 20m cap, and the Pulse finding.
- Pulse finding fLight: bedtimeMin on Light before 10:00 days (lightMin >= DEMO.LIGHT_BEFORE10_MIN = 20) vs Darker mornings. Never hard-code 13m earlier - it comes from fLight.effect.
- Light bars below the 20m threshold pass off to renderBars so only met mornings light up; the scale stays honest at 0-60m.

## Year log · mood (mood-history)

- `src/lib/moodlog.js` (UMD, loaded before app.js) owns the five mood bands on the 0–10 score: Foggy < 5.5, Flat < 6.3, Steady < 6.9, Bright < 7.4, Wired ≤ 10. Band colours reuse the Dayward hues (wired = move orange, bright = sun, steady = supps lime, flat = screen cyan, foggy = sleep periwinkle) and each band carries its existing icon (`i-bolt`, `i-sun`, `i-steady`, `i-flat`, `i-fog`).
- The 30-day mood numbers are computed from `HISTORY.slice(-30)`: 30-day average 6.4, year average 6.3 (+0.1), today 7.4 Wired, high 7.7 on 1 Dec, low 4.5 on 19 Dec; counts Wired 5 · Bright 6 · Steady 7 · Flat 6 · Foggy 6. Never hard-code them — the HTML placeholders are only the static fallback.
- The mood card is one object: 30-cell heat-strip (`.ms-cell`, colour = band, today ringed) over a 30-day line chart on an honest 0–10 axis with a dashed average line (`.ml-avg` + `avg 6.4` text top-right), band stripes behind it, and the two extreme days marked with the band glyphs (`<use>` at 13px, stroke set explicitly so the glyph renders).
- Legend = the five mood glyphs as tiny markers with their 30-day counts (`.mk-item` → label + `.mk-n`).
- Week screen has a `.year-card` button (`#openYearlog`) showing the same strip mini and `Mood · 30-day average 6.4 · 5 Wired days`; the Year log screen (`data-screen="yearlog"`) hides the nav like Week and its back button returns to Week.
- Check-in (`#checkin` overlay) ports the emotion-tracker QuickReflection shape: Question 1 of 3 "What happened?" → 2 "What might you be assuming?" (+ optional "Another explanation") → 3 "What will you do next?" → optional last step "What do you think will happen?" with a 0–100 likelihood slider and "check back 3 days later" (`M.checkDate`). Answers persist as typed in `state.checkins[iso]`, so reopening resumes at `M.checkinStep(entry)`; finishing sets `done:true` and the card shows the three answers, the prediction (probability + check-back date) and "Edit check-in".
- `state.checkins` is cleaned by `cleanCheckins` on load (strings capped at 280 chars, probability 0–100, `done` boolean); `defaults()` now includes `checkins: {}`.
- `.app` is overflow:hidden but the hidden nav (translateY 110%) makes it scrollable by 84px; `openCi()` resets `.app.scrollTop` so the overlay never sits 84px high.
- Tests: `node --test tests/logic.test.mjs` → 8/8 (3 new moodlog tests: band thresholds, 30-day strip/summary, check-in resume + check date).

## Themes (Week → Theme)

- `state.theme` is `null` (auto) or `dusk` | `dawn` | `forest`, saved in `dayward.v1`; `applyTheme()` sets `html[data-theme]` plus `<meta name="theme-color">`. Auto picks `paper` when `prefers-color-scheme: light`, else `dusk`.
- A tiny inline script in `index.html` <head> sets `data-theme` from `dayward.v1` before first paint — keep it in sync with `effectiveTheme()`.
- Never hard-code dark surfaces or near-white text in CSS: use the tokens (`--card-top/--card-bot`, `--panel-top/--panel-bot`, `--t-strong/--t-title/--t-body/--t-quiet`, `--w-1..5`, `--stage-1..3`, `--nav-bg`, `--onboard-1..3`, `--glow-rgb`, `--traveller`). Add a token to all four blocks in `styles.css` if a new surface is needed.
- `node scripts/theme-contrast.mjs` parses the token blocks out of `src/styles.css` and fails under AA; `node --test tests/logic.test.mjs` runs it. Keep dusk `--dim` ≥ 4.5:1 on cards (`#7A85A0`, not `#6E7991`).
- The Week picker swatches are mini Daylines. Card head has two auto modes: **System** (`#themeAuto`, follows `prefers-color-scheme`) and **By time** (`#themeAutoTime` → `dawn` before 08:00, `dusk` from 19:00, System in between; logic in `src/lib/theme.js`, `timeTheme`/`pickTheme`). `state.theme = null` + `state.autoTime` drive it; picking a swatch pins that preset and clears `autoTime`. Arrow keys move between radios; a minute timer re-applies by-time.
- The Wrapped takeover uses per-theme tokens (`--wr-lime/forest/black/cream/done-bg/fg`, `--wr-dot-1..3`, `--wr-glow-rgb`) — keep them in all four blocks; `theme-contrast.mjs` checks the slide pairs.

## PWA offline

- manifest.webmanifest at the root, icons in icons/ (SVG + 192 + 512 + maskable 512) drawn from the sunrise mark: ink `#0B0E14` ground, one vivid `#FF6B1A` sun disc with two ink-dot eyes behind a bone `#F7F4EC` horizon bar. Masters: `icon.svg`, `icon-maskable.svg`, `favicon.svg`, `safari-pinned-tab.svg` (mono mask). `assets/icon-only.png`, `icon-foreground.png`, `icon-background.png` are the Capacitor native asset masters (1024). Regenerate everything with `node scripts/make-icons.mjs` (local Chrome over CDP, no npm deps).
- sw.js precaches the whole shell (SHELL) and serves it cache-first; bump VERSION in sw.js whenever any shell file changes, and add any new shell file to SHELL.
- src/install.js registers the worker and drives the topbar install chip (#installChip, inside Today topbar .top-right): it appears on beforeinstallprompt, calls prompt(), hides on appinstalled, and on iOS shows Add to Home with a Share > Add tip. The chip is 34px tall so it lines up with .icon-btn; at <=359px (and on iOS) the decorative date hides while the chip shows.
- tests/pwa-shell.test.mjs runs with no dependencies: sw.js SHELL must cover every local link/script in index.html, every precached file must exist, and manifest icon sizes must match the PNG headers.
- src/offline.js queues log actions made while navigator.onLine is false into dayward.outbox.v1, shows Offline · N / Synced · N in the topbar date slot (#topStatus), flushes the queue into dayward.synced.v1 on online, and asks the SW for a background sync (dayward-sync) that tells clients to flush. app.js save(action) records the action label.
- tests/pwa.test.mjs is the offline check (Playwright, 390x844 @2x): serves the repo on 127.0.0.1, asserts every SHELL entry is in Cache Storage, reloads with context.setOffline(true) and asserts the Dayline, fonts, manifest and 0 console errors, then queues two checks offline and flushes them on reconnect.

## Backup (dayward.v1, schema 2)

- Settings is its own screen (`data-screen="settings"`, opened from Week → `#openSettings`), never a dialog inside a dialog. State lives in `localStorage['dayward.v1']`.
- `src/lib/backup.js` is the single reader/writer: `stringify(state, now)` → `{ format:'dayward.v1', schema:2, exportedAt, state }`; `read(text, defaults(), TODAY)` accepts that envelope or a legacy schema 1 blob (`{version:1,...}`) and migrates it. `loadState()` uses the same reader, so old localStorage blobs upgrade on first load and are saved straight back.
- Schema 2 adds `dayKey` (the date the live checks belong to). On a new day `normalize` keeps the route (mood, movePick, sleepPlan) and resets the checks. `movePick` is limited to the five onboarding picks.
- Export downloads `dayward.v1-YYYY-MM-DD.json` and mirrors the JSON into `#backupJson`; Restore reads that box or `#backupFile`; Clear is a two-tap inline confirm (no `confirm()`).
- Round-trip test: `SHOTS_DIR=shots/export-import node --test tests/roundtrip.mjs` (needs `playwright-core` and Chromium; `CHROME_PATH` overrides `/usr/bin/chromium-browser`).

## Backup (dayward.v1, schema 3)

- Settings is its own screen (`data-screen="settings"`, opened from the Today top bar `#openSettingsTop` or Week → `#openSettings`), never a dialog inside a dialog. State lives in `localStorage['dayward.v1']`.
- `src/lib/backup.js` is the single reader/writer: `stringify(state, now)` → `{ format:'dayward.v1', schema:3, exportedAt, state }`; `read(text, defaults(), TODAY)` accepts schema 3, schema 2 and the legacy bare schema 1 blob (`{version:1,...}`) and migrates them. `loadState()` uses the same reader, so old blobs upgrade on first load and are saved straight back.
- Schema 3 is **complete-state**: the 13 core fields are normalised, then every other own field the state carries is cloned through verbatim (module fields `excuses, notes, checkins, decks, routines, sessions, theme, light` first, then anything else). Extras are written in that canonical order in both `normalize` and `stateCopy`, so restore is lossless and key order is stable. `__proto__` / `constructor` / `prototype` are never carried.
- Schema 2 added `dayKey` (the date the live checks belong to). On a new day `normalize` keeps the route (mood, movePick, sleepPlan) and resets the checks. `movePick` is limited to the five onboarding picks.
- Export downloads `dayward.v1-YYYY-MM-DD.json` and mirrors the JSON into `#backupJson`; Restore reads that box or `#backupFile`; Clear is a two-tap inline confirm (no `confirm()`). The backup card shows `#backupCount` fields and `#backupExtra` ("Also in the file: …") when module fields are present.
- Round-trip tests: `SHOTS_DIR=shots/export-import node --test tests/roundtrip.mjs` (needs `playwright-core` + Chromium; `CHROME_PATH` overrides `/usr/bin/chromium-browser`). They pin `page.clock` to 2026-12-29 so the export filename is deterministic.

## Accessibility + performance fixes

- **Dim text must stay AA.** `--dim` is `#7A859C`, not `#6E7991`: the old token measured 4.42:1 on `--bg`, 4.22:1 on the nav and 4.03:1 on `--surface`; the new one measures 5.21 / 4.97 / 4.75. Keep it at or above this lightness.
- **Never override visible text with a shorter aria-label.** Buttons on Today (readout, stations, week card) are named by their contents; stepper labels start with their visible text. Axe `label-content-name-mismatch` is a serious failure.
- **Dialogs own the keyboard.** Wrapped and onboarding are `role="dialog" aria-modal="true"`. Set `.screens` and `#nav` inert while open, trap Tab inside the dialog, close on Escape and return focus. `#nav` is inert whenever it has `.hidden` (Week).
- **Render only the active screen.** `renderAll()` marks every screen dirty and renders the active one; `setTab()` / `openWeek()` render on first visit. This cuts the initial DOM from 1100 to 701 nodes and load heap by ~5%.
- **Icons-only favicon.** `favicon.svg` prevents a 404 console error; keep console clean because every PR is verified at 0 errors.
- **Onboarding choices keep keyboard focus.** Any choice or stepper that calls `renderOb()` restores focus to the matching `data-ob-*` control via `focusObChoice(...)`; otherwise the re-render drops focus to `body`.

## Year log · round 2 (mood-history)

- 90-day mood line (`.m90card`): `M.strip(HISTORY, 90)` (1 Oct – 29 Dec, avg 6.5) drawn on the same honest 0–10 axis with band stripes, dashed average line, today ringed. `M.moves(HISTORY, 90)` gives the biggest day-over-day up (+2.6 · 14 Oct · 5.1 → 7.7) and down (−2.5 · 6 Oct · 7.1 → 4.6) — marked on the chart with their band glyphs (bolt / fog) + delta text, and repeated in `#m90Notes` as "Biggest up" / "Biggest down" cards.
- `M.checkinMoves(checkins, days, 90)` joins done check-ins to the mood move they followed, sorted by |delta| desc then date: 14 Oct +2.6, 6 Oct −2.5, 30 Nov +2.5, 3 Dec −2.4, 29 Nov −2.2, 10 Dec −2.2, 6 Nov +2.0, 19 Dec −0.8. The "What moved your mood" card lists the top 5 (band colour, date, band · mood, the check-in's `happened`).
- Sample check-ins live in `demo-data.js` (`DEMO.checkins`, 8 days) and seed `defaults()` via `cleanCheckins(DEMO.checkins)`; a fresh check-in on today joins the set (count 8 → 9).
- Round 2 fixed the weakest part of round 1: the check-in was a dead end (stored, never read) and 30 days was not a year view.
- Tests: `node --test tests/logic.test.mjs` → 11/11.

- Round 2: the Morning light card now sits AFTER the Sleep plan (moon) card so Sleep still opens on its anchor (7h 20m, score 81, moon). Moving it back above the score card pushes the moon below the fold.
- Today: lightNudge is a floating reminder above the nav (bottom 86px, inside .app). It fires while the Screen station is in its morning state - screenLogged is false AND state.light is false (screenMorning()). Tapping the nudge sets state.light = true (the Sleep reminder row goes done too); ticking the Screen station check hides it as well. renderNudge() runs from renderAll, setTab and openWeek.
- Today's week-card gets a second insight line (todayLightLine) only when the sun is out: TODAY_DATA.lightMin >= DEMO.LIGHT_BEFORE10_MIN. Text comes from fLight (13m earlier asleep, 363 days). The nudge sub-line carries the same finding (Sun is out · 24m · 13m earlier to sleep) because the toast overlaps the week-card insight lines while it is up.
- Today fits 390x844 again (weekBottom 764 < navTop 768) by trimming: mood top 8, mood-row top 12, readout top 10, sec-head margin 12/6, station padding-bottom 6, week-card margin-top 12, wc-top margin-bottom 10. Re-check weekBottom < navTop after any Today change.
- **Performance budget:** `node scripts/perf-budget.mjs` (dev-only, requires Playwright) checks the median of 5 runs at 390x844: DOM nodes ≤ 750, FCP ≤ 220 ms, DCL ≤ 160 ms, JS heap ≤ 1,800 KB at load and ≤ 3,200 KB after interaction, CLS ≤ 0.01. It exits 1 and prints `PERF BUDGET FAILED` when a ceiling is exceeded; thresholds can be overridden with `PERF_BUDGET_MAX_*` env vars.

## Workflow

- Build + screenshot on openbot-dock (`/home/boxd/OPEN-225/check`, Playwright from `/home/boxd/arise-ui/node_modules/playwright`), 390×844 @2x; device shell wedges on heavy commands.
- Tests: `node --test tests/logic.test.mjs`.
- Push branch `superapp-v1`; PR #1 → `main`. No merge, no deploy.

## Day notes (memory line)

- `state.notes` is a map of ISO date -> one line (max 120 chars, whitespace collapsed) in `dayward.v1`; seeded from `DEMO.notes` (17 sample lines). Pure helpers live in `src/lib/notes.js` (`clean`, `normalise`, `setEntry`, `label`, `list`, `search`, `count`), unit-tested in `tests/logic.test.mjs`.
- Today: `#noteBtn` sits in the route `sec-head` (no added height, week card still ends 764.5 < nav 768); it opens the bottom sheet `#noteSheet` (input `#noteInput`, Save `#noteSave`, Delete `#noteDelete`). With a note saved the button shows the line itself (`.has-note`).
- Week: `Day notes` section sits after `#weekFindings` and before the wrapped card — dated rows (`#noteList`) newest first, filtered live by `#noteSearch` (`N.search` is word-AND over text + "Tue 29 Dec" date). Tally in `#noteTally` ("6 of 18").
- The closed sheet is `visibility:hidden` (not focusable); Escape closes it; Enter in the input saves.


## Object-first pass (29 Dec 2026, animated-apps recipe)

- **Move weekly sets -> plate stack** (#setPlates, WEEK_SETS in app.js). One plate = one set, 16 slots tall; filled = rgb(var(--ac)), ghost = rgba(255,255,255,.07). Stack height is the scale - no bar tracks.
- **Screen by app -> concentric rings** (#appRings, SCREEN_APPS): radius 56 - 11*i, arc length = minutes / total, opacity 1/.82/.64/.46, legend in #appLegend. Sample surface - keep it labelled sample.
- **Sleep stages -> night arc** (#nightArc, SLEEP_STAGES): semicircle from lights-out to wake (ACX 160, ACY 128, R 88); stroke width is depth (awake 5, REM 10, light 15, deep 20); total asleep sits inside the dome; times come from TODAY_DATA via fmtClock.
- **Wrapped slides**: .wrapped-stage.swap replays wSlide .58s var(--spring) (translateX 44px -> 0) on every slide; dots and titles keep their own spring keyframes. prefers-reduced-motion still stops everything (global 0.001ms rule).
- **Card surfaces are flat tints, no linear-gradient**: .card is solid #121A28 with inset 0 1px 0 rgba(255,255,255,.09) as the thin light top edge; bars, fills, CTA and onboarding choices are solid colours too.
- If a new data surface is added: make it an object first (what does the shape show?), fall back to a flat tinted card only when nothing better fits.

## Calendar (2026 year log)

- Date maths live in `src/lib/calendar.js`, ported from solstice-calendar (`js/util.js` + `js/views.js renderMonth`): `monthMatrix(anchor, ws)` returns 7-column weeks from Monday (Dec 2026 = 5 rows, Mar 2026 = 6 rows).
- Entry is the `#openCalendar` year card on Week; Today is already full at 5 stations, so a 6th would push the week card under the nav.
- `renderCalendar()` rebuilds `#calGrid` for `CAL_MONTH`; days after `TODAY` and out-of-month days are disabled; tapping a day opens `#daySheet` via `openDaySheet(iso)`; Escape / scrim / `#sheetClose` call `closeDaySheet()`.
- No `backdrop-filter` on `.sheet-scrim`: it kills headless Chromium screenshot runs on a 2 GB sandbox.
- Tests: `calendar: solstice date maths` and `calendar: month matrix` in `tests/logic.test.mjs`.

## Routine builder

- Two routines live in `state.routines` (`morning`, `evening`), 3-6 steps each, with pure logic in `src/lib/routine.js` (`DaywardRoutine`). Step = `{ id, label, area, min, done }`, area is one of move/screen/sleep/supps.
- Rules: add is refused at 6 steps, remove is refused at 3, labels trim and cap at 32 chars, minutes clamp 0-180 in 5-minute steps. `normalise(routines, DEMO.routines)` repairs saved state on load and falls back to the demo routine.
- Do NOT add two more whole stations to the Dayline: that pushed the week card to y=831 (nav top 768) and broke the Today fit. Instead the routine is a sub-station group under the Move station (morning) and the Sleep station (evening), collapsed by default behind the colour-dot toggle (`.rt-btn`) so Today still fits (weekBottom 764 < navTop 768, scrollH 824). Expanded rows are 27px and the page scrolls while open (scrollH 978).
- Sub-station dots sit on the same x=79px rail as the stations (`.substeps` starts in grid column 2).
- The builder sheet is `#routineSheet` (z-index 55). Close it with Done, the back button or Escape. Clicks are delegated on `#dayline` (`routineAction`) and `#rbStage`; text inputs update state without re-rendering the stage so typing keeps focus.
- The reveal animation only runs when `.substeps` has the transient `.anim` class (added on expand, removed when a step is toggled), so checking a step does not re-animate the list.
- Tests: `node --test tests/logic.test.mjs` (9 tests; routine limits, area validation, reorder/minutes/done, normalise repair).

### Round 2: mood glyphs, on-this-day memory, copy-all export

- **Mood link:** every note row starts with that day's mood glyph (`N.moodKey`: score ≥ 6.8 bright, ≥ 6.0 steady, ≥ 5.2 flat, else foggy; today's row/editor uses the picked `state.mood`, including `wired`). `#onThisDay .mem-glyph` uses the same map.
- **On this day:** `#onThisDay` memory card sits above the Day notes section. `N.onThisDay(state.notes, TODAY)` returns notes on the same day-of-month from earlier months (+ years) nearest first; the card shows the nearest, with `#memAgo` (`N.agoLabel`) and mood glyph. Hidden when there is no hit (`hidden` attribute; `.mem-glyph[hidden]{display:none}`).
- **Copy all:** `#noteCopy` in the Day notes sec-head writes `N.exportText(state.notes, noteQuery)` — one line per note, "Tue 29 Dec — note" — to the clipboard (falls back to a hidden textarea + execCommand). It copies the filtered set when searching (label "Copy 6"), is disabled when nothing matches, and flips to "Copied N" for 1.8s.
- `DEMO.notes` now has 19 sample lines (added 29 Nov and 29 Jun so On this day has a hit for 29 Dec).

- Round 2: Consistency block (#calCons) shows month % logged + current/best run per area via H.currentStreak / H.bestStreak over the dayTicks year log, and today's ticks use state.screenLogged (so the sheet check matches the weave).
- Round 2: the day sheet for TODAY turns its four rows into toggles (.sh-check) wired to toggleTodayArea(area); other days stay read-only. renderDaySheet(iso) can be re-run without stealing focus.
- Round 2: month grid is a roving-tabindex grid - one day has tabindex=0, arrow keys move by a day/week, Home/End to the month edges, PageUp/PageDown switch month (focusCalDay).

- Round 2: the Dayline done-count now includes routine steps: `(5 station done + routine done) of (5 + all routine steps)` via `DaywardRoutine.overall`. Templates (Training day, Rest day, Travel day) live in `DEMO.templates`; `applyTemplate(routines, templates, id)` swaps both routines fresh (done reset) and sets `state.routineTemplate` (cleared on any manual edit). Template chips render in `#rbTpl` between the lead line and the stage.

## Crew loop (see AGENTS.md)
- Continuous review and reiteration: after every job, name the weakest part, fix it, re-check at 390x844 and dark mode, re-run the tests; two passes minimum.
- Set an insane goal each pass (zero overflow, 100+ tests, zero broken icons, zero contrast fails), break it into a 20-minute step, take it. Never end idle.
- Sound hierarchy: light tick for low-stakes taps, weighty multi-note cue for completing actions, never one generic sound, confirm the outcome not the tap, respect mute and prefers-reduced-motion.

## Five judges (Sunday review vignette)
- `src/lib/judges.js` (UMD, pure): `DaywardJudges.verdicts(rv)` maps the review's moved/slipped areas onto five characters — Move (dumbbell, `--move`), Screen (phone, `--screen`), Sleep (moon, `--sleep`), Supps (capsule, `--supps`), Mood (sun, `--sun`). Verdicts: up / down / level, or `rest` when the review has no comparison (empty state).
- `judgesHtml(rv)` in `renderReview()` renders the vignette under the lead numeral (visible caption from `caption(res)`, aria-label from `describe(res)`) (and the rest state in the "Not enough days yet" branch): inline flat SVG, one silhouette + prop + colour role per judge, scorecard glyph (chevron / dash / dashed blank in rest).
- Accessible: the SVG is `role="img"` with `aria-label` from `describe(res)` and a matching visible caption. Reveal is CSS only (`jd-rise`, `jd-card-up`, staggered by `--i`) and is switched off under `prefers-reduced-motion`. No gradients, no glow — flat fills + soft ellipse shadow.
- Tests: `node --test tests/judges.test.mjs`. `src/lib/judges.js` is in the SW SHELL (VERSION v7) and loaded before `app.js`.

## PWA install surface (pass 2, 30 Dec)

- `sw.js` was a syntax error at 7fa0c6f: a missing comma after `./src/lib/medal.js` glued two shell entries into `./src/lib/medal.js./src/food-data.js`, and a bare `,` left a hole in SHELL — so the worker never installed and nothing worked offline. Fixed both, VERSION bumped to `dayward-shell-v7`, and `tests/pwa-shell.test.mjs` now evaluates the SHELL literal with `node:vm` (no holes, no glued entries, no duplicates).
- One canonical manifest: `manifest.webmanifest`. Deleted the duplicate `site.webmanifest` and the unused root `icon-192.png`, `icon-512.png`, `icon-1024.png`; `index.html` had linked both manifests and two apple-touch-icons — it now has exactly one manifest link, and `<html lang="en-GB">` matches the manifest.
- Manifest now declares `lang` en-GB, `dir` ltr, `display_override` [standalone, minimal-ui], `prefer_related_applications` false, all four icons with true sizes, five real `780x1688` `narrow` screenshots from `docs/screenshots/`, and four shortcuts (`#today/#move/#screen/#sleep`) wired to a tiny hash deep-link hook in `src/app.js`.
- Icons are flat per the design language (no gradients): ink `#0B0E14` ground, slate `#34425C` route spine, Move `#FF9560` / Screen `#6CCBFF` / Sleep `#9A97FF` dots. `scripts/make-icons.mjs` now regenerates every file in `icons/` plus the root apple-touch icons and favicon.ico from the three SVG masters; the maskable mark stays inside the 80% safe circle (max radius 0.276 of width, asserted by decoding the PNG in `tests/pwa-shell.test.mjs`).
- Week card contrast: .week-card carried a duplicated rule block that hard-coded background:#131A28 over var(--card-top), so on the light themes the card stayed dark under dark ink (~1.1:1 on paper). Removed the override - the card now follows the theme token (paper: white card, dusk: #131A28 unchanged). Verified in headless Chromium in dusk and paper: weekBottom 747 < navTop 768, 0 console errors.
- **Roadmap (30 Dec 2026, base 7fa0c6f):** docs/ROADMAP.md maps every area to its lib/UI/test and status. Top P0 is app.js/index.html merge drift: no DOM for bill, weather, courses, habits, learn, partner, health import, library, records, what-if, food week/shop; `#openBill` click is a no-op; the `#cook` sheet is copied 3x; `renderWhatIf()` calls `W.simulate` while `W = window.DaywardWater` (app.js:40/6564).

- Tests: `node --test tests/logic.test.mjs` -> 137 pass / 0 fail (+24 edge-case tests appended 30 Dec 2026; was 113), and `docs/TEST-COVERAGE.md` lists coverage per `src/lib/*.js` (25 covered / 16 partial / 0 none at 7fa0c6f).

- Fonts (fallback metrics): the woff2 faces now sit behind metric-matched @font-face fallbacks in `--font` (`Bricolage Fallback`: local Arial/Liberation Sans, size-adjust 105.3%, ascent-override 88.32%, descent-override 25.64%, line-gap 0%) and `--mono` (`DM Mono Fallback`: local Courier New/Liberation Mono, size-adjust 100%, ascent-override 99.2%, descent-override 31%, line-gap 0%), so blocked, slow or cache-missed fonts keep the same line box (Bricolage 1.2em, DM Mono 1.302em) and Today still fits: week card bottom 747 < nav top 768.
- Fonts (measurements): fontTools on the shipped files: Bricolage Grotesque upm 1000, hhea/typo ascent 930 / descent 270 / gap 0, avg ASCII advance 50.35%, cap 660, x-height 528, variable wght 200-800 + opsz 12-96; DM Mono 400/500 upm 1000, ascent 992 / descent 310, advance exactly 0.6em (Courier New is 0.6001em, so its size-adjust stays 100%). A test in tests/logic.test.mjs fails if any @font-face loses font-display or a fallback loses its metric overrides.
## Settings honesty (2 Jan)

- **Never ship a promise whose module is not loaded.** The Account card sat in Settings at eb4d1d6 with Sign up / Sign in / Sync now / OAuth buttons while `src/lib/cloud-ui.js` was never in index.html or the sw SHELL. Dayward has no account, no server and no sync: the card is now a plain "Your day lives on this device" block (what is stored here, no account or server, Export -> Restore, clearing site data wipes the day). `tests/settings-truth.test.mjs` fails if sign in / sync / cloud / AI coach / HealthKit copy returns to Settings, if any `#acct*` id or `.acct` CSS comes back, or if a cloud module returns.
- The BYOK AI key is stored locally and read by nothing; its note says so ("nothing reads it, so no answer changes"). The partner streak is your own streak ("Your streak") - there is no server to share it.
