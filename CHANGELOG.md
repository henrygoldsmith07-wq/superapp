# Changelog

All notable changes to **Dayward** (the super app) are recorded here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning: [SemVer](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

- **Settings: the dead Account card is gone, replaced by the truth (2 Jan).** The Account section shipped Sign up / Sign in / Sync now / Google / Apple / GitHub markup at eb4d1d6, but `src/lib/cloud-ui.js` was never loaded, so the card promised "Sign in to sync your day" and did nothing. Replaced it with a plain block: what is stored on this device, that there is no account and no server, how to back up or move the day (Export dayward.v1.json -> Restore a backup), and that clearing site data wipes the day. Removed the orphaned `.acct` CSS and the unloaded `src/lib/cloud.js`, `src/lib/cloud-ui.js`, `src/config.js` and `tests/cloud.test.mjs`; the AI key note no longer promises "fuller answers later" (nothing reads it) and the partner card says "Your streak" (no server, so it counts your own days). New `tests/settings-truth.test.mjs` fails if a sign in / sync / cloud / AI coach / HealthKit promise returns to Settings. `sw.js` VERSION `dayward-shell-v23`; station snapshot refreshed; 832/832 ids mounted.

- **Guardrails for the past breakages + the implicit state machines (2 Jan).** `scripts/check.mjs` grew from 8 to 19 checks (scanners in `scripts/guards.mjs`): duplicate listener bindings, listeners re-bound inside render/`setTab` on static markup, duplicate top-level declarations, the single DIRTY map covering every tab, a ratchet on duplicate CSS rules, `.screen.<name>` display rules overriding the hidden state, duplicate script tags, HTML structural balance, shell files that exist, every script in the `sw.js` SHELL, and the station snapshot. `docs/GUARDRAILS.md` lists 28 past breakages → the check that catches each → 26/28 (93%) covered. `docs/STATE-MACHINES.md` + `src/lib/machines.js` + `tests/machines.test.mjs` model the screen router, overlays, toast, rest ring, breath timer, Move runner, onboarding and check-in. Fixed while adding the checks: `#excuseForm` / `#excuseList` / `#excuseTally` / `#excuseInput` re-bound on every tab switch, a duplicate `#openSettings` listener, `.screen.breath{display:flex}` overriding `display:none`, a premature `</section>` in the Study screen, and seven dead duplicate declarations. `sw.js` VERSION `dayward-shell-v22`.
- **Launcher icon redesign (sunrise mark).** Replaces the three route dots on ink with one bold silhouette that survives the 40 px squint test: a vivid `#FF6B1A` sun disc with two ink-dot eyes rising behind a bone `#F7F4EC` horizon bar on the ink `#0B0E14` ground — the "go against the grid" contrast move (dark ground + one saturated colour) plus a hint of a face. New masters `icon.svg`, `icon-maskable.svg`, `favicon.svg`, `safari-pinned-tab.svg` (mono mask linked as `mask-icon`); regenerated `favicon.ico`, 192/512/maskable-512, apple-touch icons (180/120), and added Capacitor asset masters `assets/icon-only.png`, `icon-foreground.png`, `icon-background.png`. `scripts/make-icons.mjs` is now zero-dependency (local Chrome over CDP). Sheet `docs/icon-sheet.png`, 24-icon before/after grid `docs/icon-grid-before-after.png`; tests strengthened in `tests/pwa-shell.test.mjs`; `sw.js` VERSION bumped to `dayward-shell-v21`.
- `AGENTS.md`: the crew loop (continuous review, insane goals, swarm) and the sound-hierarchy rule (7fa0c6f).

## [2.0.0] — 2026-12-30 — v2 merge (PR #1)

The v2 merge lands the whole Dayward super app on `superapp-v1` (PR [#1](https://github.com/henrygoldsmith07-wq/superapp/pull/1), head `fbf3f66`). Compare: [`136211a...fbf3f66`](https://github.com/henrygoldsmith07-wq/superapp/compare/136211a...fbf3f66). The v2 commit on its own touches 102 files, +31,116 / −666 lines.

### Added

- **Study (SM-2)** — decks, due queue, inline review (Again / Good / Easy with next-interval preview), 7-day study minutes, recall %, and rest-and-recall cards between sets (`src/lib/study.js`, `src/lib/session.js`).
- **Food** — week plan, shopping list, recipes, scaling and filters, plus protein, water and caffeine helpers (`src/lib/food.js`, `protein.js`, `water.js`, `caffeine.js`).
- **Money & bills** — bills check and spend categories (`src/lib/bill.js`, `money.js`).
- **Weather** — station temperature, weather data and glyph set (`src/lib/weather.js`, `station-temp.js`, `src/weather-data.js`).
- **Habits** — schedules, 7-day dot grids and weekly streaks (`src/lib/habits.js`, `habit.js`).
- **Courses & learning** — courses with 3-option quizzes, learning canon and ideoglyph data (`src/lib/courses.js`, `learn.js`, `src/data/`).
- **Medals & miles** — medals, miles and energy trackers (`src/lib/medal.js`, `miles.js`, `energy.js`).
- **Coach & ask** — coach, ask, arise coach / library / records (`src/lib/coach.js`, `ask.js`, `arise*.js`).
- **Themes** — light / dark theme handling (`src/lib/theme.js`).
- **PWA** — manifest, service worker (`sw.js`), offline outbox (`src/offline.js`) and the Install chip (`src/install.js`).
- **Export / import & backup** — backup, health import and a round-trip check (`src/lib/backup.js`, `healthimport.js`, `tests/roundtrip.mjs`).
- **Accessibility & unslop pass** — contrast, focus and colour audit across the merged screens.
- **Icon glyphs** — the 6 missing glyphs (bill, medal, ask, weather set) and an icon test (fbf3f66).
- **Tests** — `tests/logic.test.mjs` (113 tests), `tests/icons.test.mjs`, `tests/aicontext.test.mjs`, `tests/healthimport.test.mjs`, `tests/pwa.test.mjs`, `tests/pwa-shell.test.mjs`.

### Changed

- Kept Dayward's own design language through the merge: no gradients, one accent colour per screen, one anchor per screen.
- Motion pass: springs instead of easing, Dayline light traveller, draggable moon, Wrapped dot stagger (c96758c).
- Onboarding is now 6 steps (welcome → areas → sleep plan → train pick → mood → route ready); skip is hidden on the first and last step (eaa3536, df35398).
- `CLAUDE.md` now carries the accumulated fixes from the design loop.

### Fixed

- Dropped a stray transfer payload from the onboarding flow (df35398).
- Hide the onboarding skip control on the first and last steps (df35398).

### Maintenance

- `vendor/SOURCES.md` + `vendor/SOURCES.json` + `scripts/vendor.sh` manifest the 33 `henrygoldsmith07-wq` repos and 8 open-source apps with pinned SHAs, licences and roles.
- No backend, no build step: static, auth-free, localStorage-only, no runtime network requests.

## [1.0.0] — 2026-12-29 — first release

- Dayward super app first release (136211a): 5 working modules — Today, Move, Screen, Sleep, Supps — plus Last 7 days findings, 2026 Wrapped, its own visual identity, the vendored source manifest, docs and 17 phone-size screenshots.
