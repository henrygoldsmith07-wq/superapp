# Bugs — Dayward numbers-report pass (1 Jan 2027)

Measured against `superapp-v1` at b4f3c5e. Every entry below was reproduced from the source at
that sha, fixed on this branch, and the gates re-run after each fix: `node --test tests/*.test.mjs`
(515 pass, 5 skipped, 0 fail) and `node scripts/check.mjs` (all checks pass).

## Fixed — a user could hit these (2)

1. **Tapping “Log set” logged the same set three times.**
   `app.js` carried three copies of the Move session runner (merge pollution). Only the last
   `renderRunner` declaration ever rendered, but all three copies ran their top-level
   `$('#runner').addEventListener('click', …)` at load, so `onRunnerLog()` fired three times per
   tap and pushed three entries into `runner.logged[cur.i]`. Same for `#srClose`, `#srSkip`,
   `#srEarly` and the Escape handler.
   *Fix:* deleted the two older runner sections, keeping the newest (with PR tracking and warm-up sets). One listener now.

2. **Export, Restore, Clear, Settings and the Medal screen fired two to four handlers per click.**
   The settings sheet and the medal screen were also duplicated: `#exportBtn`, `#importBtn`,
   `#clearBtn`, `#backupFile`, `#pickFile`, `#closeSettings`, `#medalScreen`, `#medalStrip` were
   each bound 3 times, `#openSettings` 4 times. Clicking Export ran the download three times and
   wrote the JSON box three times; Clear's two-tap confirm was driven by three handlers.
   *Fix:* deleted the two older medal+settings sections, keeping the newest (with `applyTheme()` after restore). Also dropped 11 earlier declarations (`esc`, `openSettings`, the theme helpers, `renderWater`/`logWater`) that a later declaration of the same name in the same scope already overrode.

## Fixed — nobody could see these (4)

3. `renderWeather` set `#wxHourly`, `#wxDays`, `#wxWeekLine` and `#wxEntryArt` twice in a row with identical values. Removed the duplicated block.
4. `index.html` loaded `src/lib/why.js` four times (three of them render-blocking, non-deferred) and `src/lib/envelopes.js` twice. Both are pure UMD factories, so re-running them changed nothing but the parse budget. Now once each.
5. `src/styles.css` held 679 exact-duplicate rules (67 KB) — same selector list, same declarations, later copy always wins. Removed the earlier copy only.
6. `src/app.js` carried ~2,300 lines of dead duplicate code (two older runner blocks, two older medal/settings blocks, 11 shadowed function declarations). Those declarations could never run because a later one of the same name wins. Deleted.

## Left open

- **`#moveCta` has two click handlers** (`app.js:6255` toggles every exercise off/on and saves, `app.js:6279` calls `openRunner()`). Clicking the Move call-to-action flips all of today's exercise ticks before opening the session. Not fixed here: it is not obvious which of the two was intended, and changing it would change behaviour.
- ~~**`$('#openSettings')` still has two identical click listeners**~~ — fixed 2 Jan (guardrail pass): one binding removed.
- ~~**`#excuseForm` submit is bound inside two render functions**~~ — fixed 2 Jan: the block inside `setTab` (which re-bound the excuse list, tally, input and form on every tab switch) was removed; the init block now owns all four handlers once.
- **Still tangled (23 functions over 20 branches).** Worst: `digestModel` (`src/lib/digest.js`) and `buildModel` (`src/lib/goalvideo.js`) at 29, `buildData` (`src/lib/aicontext.js`) at 28, `parseHealthCsv` (26), `renderScreen` (25), `parseQuickAdd` (25), `check` (`src/lib/excuse.js`) at 24. The bilingual copy strings in digest/goalvideo make them the next target.
- **Boot payload is still 2.97 MB.** 139 files load before the menu: `app.js` 662.9 KB, `styles.css` 524.8 KB, Chart.js 201.1 KB. Deferring the ~500 KB of `src/data/canon-*.js` until Learn/Teacher open is the next real win; it was not tried here because it changes when those globals exist for the tests.
