# Module map — files, exports, state and tests

Docs last verified against 7fa0c6f on 2026-12-30.

Every `src/lib/*.js` is a pure UMD module: `module.exports` in Node, one global (`window.Dayward…`) in the browser, loaded as a classic `<script>` in `index.html` before `src/app.js`. There are **105** modules. State lives in `localStorage['dayward.v1']` under the fields named below; "—" means the module is stateless (it computes from `DEMO` and the live state passed in). Test numbers are the tests in `tests/logic.test.mjs` (245 total) unless a test file is named.
Every `src/lib/*.js` is a pure UMD module: `module.exports` in Node, one global (`window.Dayward…`) in the browser, loaded as a classic `<script>` in `index.html` before `src/app.js`. There are **100** modules. State lives in `localStorage['dayward.v1']` under the fields named below; "—" means the module is stateless (it computes from `DEMO` and the live state passed in). Test numbers are the tests in `tests/logic.test.mjs` (245 total) unless a test file is named.
Every `src/lib/*.js` is a pure UMD module: `module.exports` in Node, one global (`window.Dayward…`) in the browser, loaded as a classic `<script>` in `index.html` before `src/app.js`. There are **92** modules. State lives in `localStorage['dayward.v1']` under the fields named below; "—" means the module is stateless (it computes from `DEMO` and the live state passed in). Test numbers are the tests in `tests/logic.test.mjs` (245 total) unless a test file is named.
Every `src/lib/*.js` is a pure UMD module: `module.exports` in Node, one global (`window.Dayward…`) in the browser, loaded as a classic `<script>` in `index.html` before `src/app.js`. There are **92** modules. State lives in `localStorage['dayward.v1']` under the fields named below; "—" means the module is stateless (it computes from `DEMO` and the live state passed in). Test numbers are the tests in `tests/logic.test.mjs` (245 total) unless a test file is named.

## Library modules

| Module | File | Responsibility | Key exports | Stored in `dayward.v1` | Tests |
|---|---|---|---|---|---|
| Achievements | `src/lib/achievements.js` | 24 milestones across Move, Sleep, Screen, Supps, Study and Life, three tiers each (bronze/silver/gold), computed from year history + state | `ACHIEVEMENTS`, `TIER_KEYS`, `AREAS`, `tierFor`, `progress`, `evaluate`, `summary`, `group` | — | `tests/logic.test.mjs` |
| AI context | `src/lib/aicontext.js` | One compact, deterministic summary of state + DEMO for an AI (JSON + text ≤ 1200 bytes, secrets dropped) | `buildContext`, `MAX_TEXT_BYTES` | — | `tests/aicontext.test.mjs` (5) |
| AI plan | `src/lib/aiplan.js` | Turns a plain goal sentence into a Dayward setup via the keyless pollinations.ai text endpoint (8 s timeout, JSON-only prompt, fenced-JSON tolerant) with a deterministic keyword fallback | `ENDPOINT`, `TIMEOUT_MS`, `MAX_CHARS`, `FOCUS`, `MOVE_PICKS`, `AI_NOTE`, `buildPrompt`, `parseResponse`, `fallback`, `requestPlan` | — | `tests/logic.test.mjs` |
| Arise (core) | `src/lib/arise.js` | Ported e1RM and plate maths: Epley capped at 12 reps, nearest achievable barbell / dumbbell load | `parseReps`, `e1rm`, `epleyToLoad`, `nearestAchievableLoad`, `nearestLoadToPlates`, `nearestDumbbellLoad`, `EPLEY_CAP_REPS` | — | #1, #2 |
| Arise library | `src/lib/arise-library.js` | Ported exercise library with muscle + equipment taxonomy, alias lookup, filters | `EXERCISES`, `MUSCLES`, `ALIAS`, `exerciseById`, `muscleFor`, `filterExercises` | — | #95 |
| Arise records | `src/lib/arise-records.js` | Rep-band PR events, session PRs, the records wall | `REP_BANDS`, `MIN_STEP_KG`, `RECENT_DAYS`, `prEvents`, `sessionPrs`, `recordsWall`, `recentPrCount`, `bandLabel`, `daysBetween` | `sessions` | #96 |
| Arise coach | `src/lib/arise-coach.js` | Ported warm-up ramp, rest suggestion, weekly muscle volume | `warmupSets`, `snapWarmup`, `recommendedRest`, `weeklyMuscleVolume`, `mondayKeyISO`, `MIN_HARD_RPE` | — | #97 |
| Ask Dayward | `src/lib/ask.js` | Local keyword router: question in, a plain sentence from the app's own numbers out | `answer`, `suggestions`, `normalise`, `fmtMin` | — | #85 |
| Focus trap | `src/lib/focus.js` | Overlay focus trap and z-layer registry: Tab wrap, initial focus, Esc, focus return, background inert | `tabTarget`, `create`, `install`, `TIERS`, `OVERLAYS`, `isOpen`, `buried` | — | `tests/logic.test.mjs` |
| Backup | `src/lib/backup.js` | Export / import format: schema 3 is complete-state and lossless, migrates schema 1 and 2, drops `__proto__` | `FORMAT`, `SCHEMA`, `normalize`, `stringify`, `read`, `diff`, `settingsOf`, `mergeSettings`, `fileName`, `adopt` | `dayward.v1` (writes the whole blob) | #38–#41, #69, #70 |
| Bill check | `src/lib/bill.js` | Parses an itemised bill and flags duplicates, qty > 1 on one-off procedures, same-day repeats, unknown/round codes; builds the dispute letter | `parseBill`, `parseLine`, `audit`, `letter`, `money`, `ONE_OFF`, `SAMPLE_BILL` | `billSaved` | #76–#80 |
| Breath | `src/lib/breath.js` | Breathing session model ported from meditohq/medito-app (AGPL-3.0): box 4-4-4-4, 4-7-8 and calm patterns, whole-cycle timing, preset lengths, minutes and streak log | `PATTERNS`, `LENGTHS`, `pattern`, `cycleSeconds`, `plan`, `phaseAt`, `summarise` | — | `tests/logic.test.mjs` |
| Caffeine | `src/lib/caffeine.js` | Half-life model (5.5 h): last coffee 9 h 30 m before lights-out | `cutoffMin`, `fractionAtBed`, `fractionAt`, `label`, `HALF_LIFE_MIN`, `CUTOFF_LEAD_MIN` | — | #104 |
| Calendar | `src/lib/calendar.js` | Ported Solstice date maths and the month grid (Monday week start) | `fromYMD`, `addDays`, `diffDays`, `dowOf`, `addMonths`, `startOfWeek`, `monthMatrix`, `monthName`, `fmtDayLong` | — | #32, #33, #44 |
| Calendar views | `src/lib/calviews.js` | Ported from Nextcloud Calendar + Fossify Calendar: month/week agenda, all-day events, quick add, RRULE subset (DAILY/WEEKLY/MONTHLY, INTERVAL, COUNT, UNTIL, BYDAY, BYMONTHDAY) with EXDATEs | `parseRRule`, `rruleString`, `repeatRule`, `repeatLabel`, `expandEvent`, `occurrences`, `agenda`, `dayAgenda`, `weekAgenda`, `monthDots`, `parseQuickAdd`, `makeEvent`, `normaliseEvents`, `addEvent`, `monthMatrix`, `weekDates` | `events` | `tests/logic.test.mjs` |
| Cloud adapter | `src/lib/cloud.js` | Supabase auth + one JSON blob per user over plain fetch, session in `dayward.cloud.session` | `configure`, `signUp`, `signIn`, `signOut`, `loadSession`, `upload`, `download` | — | `tests/cloud.test.mjs` |
| Cloud UI | `src/lib/cloud-ui.js` | Account section in Settings: email + password, OAuth redirect, magic link, sync now | DOM wiring for `#acct*` | — | `tests/cloud.test.mjs` |
| Challenge | `src/lib/challenge.js` | 30-day challenge: one pick, one check a day, 30 concrete daily goals, pause/resume shifts the window | `DAYS`, `LIST`, `byId`, `start`, `restart`, `normalise`, `isPaused`, `openPause`, `cells`, `progress`, `goalFor`, `canCheck`, `checkIn`, `pause`, `resume` | `challenge` | `tests/logic.test.mjs` |
| Sources (Connections) | `src/lib/sources.js` | Honest capability matrix for Apple Health, Google Health Connect, Android Screen Time, Fitbit and Garmin: what each can read, which permission and plugin it needs, when it falls back to file import | `LIST`, `LABELS`, `ACCEPT`, `byId`, `capability`, `label`, `afterRequest`, `stamp`, `detectImport`, `normalise`, `connectedCount` | `connections` | `tests/logic.test.mjs` |
| Sources parse | `src/lib/sources-parse.js` | Reads a chosen export into real day rows: Apple Health export.xml (steps, sleep, workouts) and Fitbit/Garmin CSV (date + steps/sleep), with a summary headline, merge and normalise | `parseExportXml`, `parseCsv`, `parseFile`, `summarise`, `headline`, `merge`, `normalise` | `sourceDays` | `tests/logic.test.mjs` |
| Devices | `src/lib/devices.js` | Device-sync model ported from Gadgetbridge (AGPL-3.0): sleep-kind bit flags, battery states, daily totals from minute samples (steps, heart rate, sleep, SpO2, battery) | `KIND`, `sleepStage`, `isSleep`, `batteryState`, `batteryText`, `summarise`, `fromHealth`, `FAMILIES` | — | `tests/logic.test.mjs` |
| Coach | `src/lib/coach.js` | One pure sentence + tone per domain (move, food, study, sleep, screen, money, mood, weather, hydration, energy) | `moveCoach`, `foodCoach`, `studyCoach`, `sleepCoach`, `screenCoach`, `moneyCoach`, `moodCoach`, `weatherCoach`, `hydraCoach`, `energyScore`, `topicFor`, `route` | — | #57, #58 |
| Courses | `src/lib/courses.js` | Reads the Learning Canon and tracks which courses are read per strand | `isRead`, `markRead`, `strandProgress`, `totals`, `findStrand`, `findCourse`, `validate` | `courses` | #92 |
| Energy bank | `src/lib/energy.js` | One 0–100 score from sleep, strain, screen and supps | `parts`, `bank`, `WEIGHTS`, `TARGET_SLEEP_MIN` | — | #60 |
| Exercise data | `src/lib/exercisedata.js` | MoveKit dataset helpers (849 lifts, CC BY 4.0, attribution): muscle and equipment lists, search filter, id lookup | `ATTRIBUTION`, `SOURCE`, `muscles`, `equipment`, `filter`, `byId` | — | `tests/logic.test.mjs` |
| Excuse check | `src/lib/excuse.js` | Fact-checks an excuse against today's log (26 patterns), coach lines only | `check`, `tally`, `fmtMin` | `excuses` | #5, #6, #61–#63 |
| Flow | `src/lib/flow.js` | Dictation cleanup (strictness, fillers, spoken numbers) and voice-command routing | `clean`, `parseCommand`, `moodFromScore`, `wordsToNumbers`, `FILLERS_LIGHT`, `FILLERS_FULL` | `flow`, `tasks` | #86–#88 |
| Food | `src/lib/food.js` | Today's three meals, 33-recipe library (13 from food-shopping-os + 20 new dishes), fridge / pantry, 4-item order list, week plan, shopping list, scaling, filters | `planFor`, `totals`, `shoppingList`, `orderFour`, `missingFor`, `planWeek`, `weekShopping`, `filterRecipes`, `scaledIngredients`, `sampleCooked`, `topCooked`, `bumpCooked` | `foodVariant`, `foodFridge`, `foodCooked`, `foodWeekShift`, `foodBought`, `foodPantry`, `foodQuery`, `foodSlot`, `foodCanMake` | #19, #52, #68, #110 |
| Kitchen | `src/lib/kitchen.js` | Pantry with use-by dates, plan-minus-pantry shopping list, receipt parser, week spend vs budget, waste log and summary, targets from real logs | `normalisePantry`, `addPantry`, `removePantry`, `usePantry`, `freshState`, `expiring`, `expired`, `shoppingFromPlan`, `parseReceipt`, `weekSpend`, `budgetState`, `addWaste`, `wasteSummary`, `wasteLine`, `normaliseTargets`, `progress` | `pantry`, `receipts`, `waste`, `targets` | `tests/logic.test.mjs` |
| Nutrition | `src/lib/nutrition.js` | Local food table (46 foods per 100 g), EAN-13 check digit + offline barcode lookup, portion maths in g/oz/serving, quick log, supplements with streak, weight trend, totals vs targets | `FOODS`, `validEan`, `lookupBarcode`, `gramsOf`, `portion`, `addLog`, `totals`, `vsTargets`, `addSupplement`, `suppStreak`, `addWeight`, `weightTrend` | `ntLog`, `suppLog`, `weights` | `tests/logic.test.mjs` |
| Storage (IndexedDB) | `src/lib/dbstore.js` | IndexedDB canonical copy with localStorage fallback, BroadcastChannel between tabs, recovery notice for unreadable saved data | `create`, `recoveryNotice`, `memoryBackend` | — | `tests/logic.test.mjs` |
| Meal plan | `src/lib/mealplan.js` | Ingredient lines parsed into qty/unit/food, named step sections, derived tags, Monday-first week calendar, merged shopping list (Mealie-style) | `parseIngredient`, `parseIngredients`, `toSections`, `tagsOf`, `weekCalendar`, `shoppingList` | — | `tests/logic.test.mjs` |
| Entities | `src/lib/entities.js` | Every metric as an entity: id, domain, name, unit, value, lastUpdated, availability (Home Assistant sensor shape) | `entity`, `fromMap`, `unavailable`, `byDomain`, `format`, `summary` | — | `tests/logic.test.mjs` |
| FSRS | `src/lib/fsrs.js` | FSRS-4.5 scheduler ported from open-spaced-repetition/fsrs.js (MIT): state machine, retrievability, stability, difficulty, next interval, SM-2 migration | `State`, `Rating`, `DEFAULT_W`, `defaults`, `newCard`, `repeat`, `retrievability`, `nextInterval`, `dueCount`, `fromSm2` | — | `tests/fsrs.test.mjs` (7) |
| Kitchen loop | `src/lib/foodloop.js` | Pantry inventory with expiry, pantry-aware shopping list from the week plan, receipts and weekly spend vs budget, cook-log with leftovers, waste tracking, targets, local-first store with localStorage/IDB/BroadcastChannel fallback (ported from henrygoldsmith07-wq/food-shopping-os, MIT) | `addPantryItem`, `expiringSoon`, `shoppingFromPlan`, `addReceipt`, `spendThisWeek`, `budgetStatus`, `logCook`, `addWaste`, `wasteThisWeek`, `wasteHint`, `createStore` | `foodLoop` | `tests/logic.test.mjs` |
| Barcode lookup | `src/lib/barcode.js` | Offline barcode check digits (EAN-13, EAN-8, UPC-A), a deterministic sample product table and the recent-codes list | `normalize`, `checkDigit`, `validate`, `format`, `lookupSample`, `recent`, `SAMPLES` | `barcodeRecent` | `tests/logic.test.mjs` |
| Open Food Facts | `src/lib/off.js` | Keyless OFF v2 product lookup: URL builder, product parser (name, brand, photo, per 100 g macros, per serving, Nutri-Score, NOVA, ingredients, allergens), portion maths, offline cache (data © Open Food Facts contributors, ODbL) | `url`, `parseProduct`, `portionKcal`, `lookup`, `createCache` | `barcodeRecent` | `tests/logic.test.mjs` |
| Goal video | `src/lib/goalvideo.js` | Shareable 1080x1920 progress poster and a 6 s / 30 fps film: pure model + deterministic timeline | `WIDTH`, `HEIGHT`, `FPS`, `DURATION_MS`, `BEATS`, `buildModel`, `buildTimeline`, `stateAt`, `stateAtFrame`, `posterTime` | — | `tests/logic.test.mjs` |
| Habit (port) | `src/lib/habit.js` | Ported habit-tracker weekly targets and streak maths, incl. rest days that pause instead of break | `clampTarget`, `scheduleOf`, `targetForWeek`, `currentStreak`, `bestStreak`, `bestStreakWithPauses`, `currentStreakWithPauses`, `completionRate`, `weekCounts`, `weeklyStreak` | — | #3, #94 |
| Habits | `src/lib/habits.js` | Seeded habit list from the demo history, tick dates, validation | `seed`, `add`, `doneDates`, `normalise`, `newHabit`, `ICONS`, `RULES` | `habits` | #111 |
| Language (i18n) | `src/lib/i18n.js` | English / Welsh dictionary for the shell's main strings, t() with English fallback, language persisted in state | `DICT`, `LANGS`, `t`, `pickLang`, `isLang` | `lang` | `tests/logic.test.mjs` (3) |
| Health import | `src/lib/healthimport.js` | Parses Apple Health / Google Fit CSV (sleep, steps, screen) into 7–30 per-day rows | `parseHealthCsv`, `parseDurationMin`, `parseDate`, `MAX_DAYS`, `MIN_DAYS` | `health` | `tests/healthimport.test.mjs` (5) |
| Coach plan | `src/lib/coachplan.js` | Weekly plan and today's recommendation from sleep, steps, HRV/RHR, workouts, protein and calendar busy minutes, with a plain-language why line | `todayPlan`, `weeklyPlan`, `recoveryBand`, `proteinTarget`, `dataDays` | `today` | `tests/coachplan.test.mjs` (5) |

| Judges | `src/lib/judges.js` | The five-judges Sunday-review vignette: Move, Screen, Sleep, Supps, Mood each get a verdict, a scorecard and a rest state | `verdicts`, `describe`, `caption`, `svg`, `judgesHtml` | — | `tests/judges.test.mjs` |
| Keyboard shortcuts | `src/lib/keys.js` | Pure shortcut planner shared by the shell and tests: 1–9 jump to tabs, W toggles the week, / opens the palette, ? the cheatsheet | `TABS`, `COMMANDS`, `SHORTCUTS`, `match`, `plan` | — | `tests/logic.test.mjs` |
| Learn | `src/lib/learn.js` | 16 bite-size lessons over 8 sectors, one per day, marked done by date, streak | `lessonFor`, `markDone`, `isDone`, `streak`, `SECTORS`, `LESSONS` | `learned` | #89, #90 |
| Markdown | `src/lib/markdown.js` | Safe notes markdown: marked renders, DOMPurify sanitises with the allow-list config (blocks scripts, `on*` handlers, `javascript:` URLs); fails closed to escaped text without DOMPurify | `SANITIZE_CONFIG`, `escapeHtml`, `render`, `renderInline` | — | `tests/logic.test.mjs` |
| Medal | `src/lib/medal.js` | A personal best becomes a medal with a normalised route path; rim and date text | `sessionMedals`, `runMedal`, `routePath`, `smoothPath`, `rimTop`, `dateText`, `fmtValue` | `medals`, `runs` | #54–#56 |
| Miles | `src/lib/miles.js` | Check-in miles priced by area (Move 30 · Screen 20 · Sleep 20 · Supps 10), ledger and reward progress | `milesForDay`, `ticksOfDay`, `ledgerFrom`, `rangeTotal`, `rewardProgress`, `PRICES`, `REWARD` | `miles` | #65 |
| Money | `src/lib/money.js` | Month total, category split, top merchants, days left, quick add; amounts in pence | `parseAmount`, `fmtGBP`, `summary`, `byCategory`, `topMerchants`, `addEntry`, `daysLeft`, `CATEGORIES` | `spend` | #74, #75 |
| Budget | `src/lib/envelopes.js` | Envelope budgets ported from Actual Budget (MIT): category envelopes, month rollover (`leftover = budgeted - spent + carried`), monthly report | `envelope`, `report`, `spendByCategory`, `carryIn`, `prevMonth`, `monthOf`, `DEFAULT_PLAN`, `DEFAULT_CARRYOVER`, `ATTRIBUTION` | — | #122 |
| Charts | `src/lib/chart.js` | Chart.js v4 (MIT, vendored) wrapper: stacked spend-by-month series and a token-styled mount | `series`, `lastMonths`, `shiftMonth`, `mount`, `ATTRIBUTION` | — | #122 |
| Mood log | `src/lib/moodlog.js` | Five mood bands on the 0–10 score, 30-day strip, average, extremes, moves, the check-in shape (emotion-tracker port) | `bandFor`, `BANDS`, `strip`, `average`, `counts`, `extremes`, `summary`, `checkinStep`, `checkDate`, `moves`, `checkinMoves` | `checkins` | #10–#12, #45, #46, #73 |
| Recovery / strain | `src/lib/recovery.js` | Recovery 0-100% from HRV + resting HR + sleep, TRIMP strain 0-21, sleep duration/efficiency/stages, device status line (ideas ported from OpenStrap/edge) | `baseline`, `hrvPart`, `rhrPart`, `recovery`, `band`, `trimp`, `strain`, `strainBand`, `sleepBreakdown`, `deviceLine` | Sleep + Move cards | — |
| Notes | `src/lib/notes.js` | One line per day: clean, date, search, pin, on-this-day, copy-all export | `clean`, `setEntry`, `list`, `search`, `label`, `onThisDay`, `exportText`, `togglePin`, `normalisePins`, `count` | `notes`, `dayNote` | #9, #42, #71 |
| Pending | `src/lib/pending.js` | One timing rule behind every placeholder: 150 ms grace, 250 ms hold, aria-busy helper, skeleton bars and busy copy | `SHOW_AFTER_MS`, `HOLD_MS`, `shouldShow`, `holdLeft`, `plan`, `copy`, `busy`, `bars`, `COPY` | — | `tests/logic.test.mjs` |
| Account & sync | `src/lib/cloud.js` | Supabase Auth + PostgREST adapter behind an injected fetch: sign up, sign in, sign out, state pull/push, OAuth URL builder, hash parsing, magic link and state merge | `normaliseCfg`, `sessionFrom`, `signUp`, `signIn`, `getUser`, `signOut`, `pull`, `push`, `oauthUrl`, `parseHash`, `magicLink`, `mergeState` | — | `tests/cloud.test.mjs` |
| Account UI | `src/lib/cloud-ui.js` | Settings Account section controller: email and password, OAuth redirect, magic link, Sync now and status line | — | `dayward.account.*` | — |
| Reading | `src/lib/reading.js` | Reading statistics concept-ported from KOReader's statistics plugin (koreader/koreader, AGPL-3.0; independent implementation): pages read, time read, streak, book progress, reading-speed estimate | `speed`, `dayFor`, `addPages`, `totals`, `streak`, `bestDay`, `weekTotals`, `bookProgress`, `estimateLeft`, `formatTime`, `summary` | `dayward.v1` (`state.reading`) | `tests/reading.test.mjs` |
| Partner | `src/lib/partner.js` | One-friend accountability code, link and nudge helpers | `makeCode`, `normalizeCode`, `sharedStreak`, `nudge` | `partner` | #98 |
| Price-drop refunds | `src/lib/pricedrop.js` | What a price drop is worth (pence), whether a retailer price-promise window (28 days) is open, and the claim message | `WINDOW_DAYS`, `MAX_PENCE`, `fmtGBP`, `drop`, `windowOpen`, `check`, `claimText`, `summary`, `normalise` | `pricedrops` | `tests/logic.test.mjs` |
| Protein | `src/lib/protein.js` | Three 40 g checkpoints against a 120 g target: what is ticked and what is left | `windowOf`, `pace`, `TARGET`, `STEP`, `WINDOWS` | — | #105–#107 |
| Pulse | `src/lib/pulse.js` | Finding contract (causal-language guard) and the two-group tendency calculator; 28 pairs ranked | `validateFinding`, `compareGroups`, `compareMetrics`, `cohensD`, `median`, `mean`, `formatMinutes` | — | #4, #15, #16, #18 |
| Review image | `src/lib/review-image.js` | Draws the Sunday review on a 1080×1350 canvas (lead numeral, 7-bar spark, three stops) | `draw`, `stopsFrom`, `fileName`, `WIDTH`, `HEIGHT` | — | #84 |
| Review | `src/lib/review.js` | Sunday review: last 7 days vs the 7 before, past-week archive, share text | `isSunday`, `buildReview`, `listReviewEnds`, `shareText`, `stats`, `fmtRange`, `fmtMin`, `fmtKg` | `savedReviews`, `reviewIndex`, `reviewOpen` | #13, #14, #43 |
| Reorder | `src/lib/reorder.js` | Array move helpers behind habit drag-reorder and keyboard Move up / Move down; never mutates the input | `move`, `moveBy`, `moveUp`, `moveDown`, `indexById`, `moveIdBy` | — | `tests/logic.test.mjs` |
| Reminders | `src/lib/reminders.js` | Today's reminders in clock order from live station times, mood curfew, wind-down window and sleep-plan wake: next reminder, gaps, past rows, empty state | `parseTime`, `fmtTime`, `gapText`, `buildReminders`, `buildSchedule` | — | `tests/logic.test.mjs` |
| Reminder delivery | `src/lib/notify.js` | Permission state, quiet hours (22:30–07:00) and which reminder fires next, plus notification text; the browser Notification call stays in app.js behind a safe wrapper | `inQuiet`, `plan`, `permission`, `permissionLabel`, `canFire`, `build`, `safe` | — | `tests/logic.test.mjs` |
| Routine | `src/lib/routine.js` | Routine builder domain: 3–6 steps, area validation, reorder, minutes, templates, start times, progress | `normalise`, `addStep`, `removeStep`, `moveStep`, `updateStep`, `toggleDone`, `applyTemplate`, `templateById`, `startTimes`, `progress`, `overall` | `routines`, `routineTemplate` | #34–#37, #48, #49, #64 |
| Save for later | `src/lib/savelater.js` | wallabag-ported article store: reading time, duplicate-safe add, read/starred/archive flags, tag counts, filtered + sorted inbox | `readingMinutes`, `readingLabel`, `hostOf`, `normalise`, `add`, `update`, `remove`, `archive`, `unarchive`, `toggleRead`, `toggleStar`, `list`, `counts`, `tags` | — | `tests/logic.test.mjs` |
| Screen insights | `src/lib/screen-insights.js` | Three observational findings from the year history: 3h+ screen days vs days under the cap, built with pulse's compareGroups and the Finding guard rails | `SPECS`, `build`, `line` | — | `tests/logic.test.mjs` |
| Session | `src/lib/session.js` | Session runner maths: set volume, best e1RM per exercise, PR flag, summary, saved record | `setVolume`, `bestByExercise`, `isPr`, `summarize`, `record`, `REST_SECONDS`, `INCREMENT_KG` | `sessions`, `sessionDraft`, `rests` | #31, #53, #66 |
| Sleep tips | `src/lib/sleep-tips.js` | Ten tips, each tied to one part of the sleep score (duration 55%, consistency 25%, wake-ups 20%); the weakest part picks the tip | `TIPS`, `PARTS`, `PART_LABEL`, `byPart`, `weakest`, `pickFor`, `label` | — | `tests/logic.test.mjs` |
| Sleep debt | `src/lib/sleepdebt.js` | Hours owed across a window of nights vs the 7 h 30 m target; one early night pays back | `perNight`, `tank`, `TARGET_MIN`, `RECOVER_MIN`, `TANK_MAX_MIN` | — | #93 |
| Sound | `src/lib/sound.js` | Wrapped WebAudio helpers: pad chord, chime roots, thinned day-dot tick plan, spring ease | `padChord`, `chimeFreq`, `tickFreq`, `tickPlan`, `springEase`, `PAD_ROOTS`, `CHIME_ROOTS` | `sound` (mute toggle) | #108 |
| Loop habit maths | `src/lib/loop.js` | Ported from Loop Habit Tracker (iSoron/uhabits, GPL-3.0): decay score, best/current streak, monthly heat strip, frequency types | `frequency`, `step`, `score`, `bestStreak`, `currentStreak`, `heatStrip`, `completionRate` | — | `tests/loop.test.mjs` |
| Station temperature | `src/lib/station-temp.js` | Station accents warm toward 14:00 and cool toward 02:00 | `hourOf`, `hourTemp`, `accentFor`, `mix`, `AREA_RGB`, `WARM`, `COOL` | — | #109 |
| Store | `src/lib/store.js` | Safe storage: try/catch localStorage, in-memory fallback, retry queue for quota / blocked writes, change callback | `createStore`, `parse`, `isQuota`, `selfTest` | `dayward.v1` (the reader/writer) | #25–#30, #59 |
| Study | `src/lib/study.js` | SM-2 scheduler (Again / Good / Easy), due queue, again re-queued in-session, word of the day, minutes, retention, forecast, leeches, undo | `schedule`, `preview`, `dueQueue`, `dueCount`, `gradeCard`, `requeue`, `weekMinutes`, `retention`, `forecast`, `leeches`, `undoLast`, `wordOfDay`, `nextDue` | `decks`, `reviewLog`, `studyDone`, `word` | #20–#22, #51, #67, #91 |
| Theme | `src/lib/theme.js` | Presets, ground colours, auto-by-time (dawn < 08:00, dusk ≥ 19:00) and the system choice | `PRESETS`, `GROUND`, `timeTheme`, `pickTheme`, `isPreset`, `DAWN_BEFORE`, `DUSK_AFTER` | `theme`, `autoTime` | #50 (with #23) |
| Water | `src/lib/water.js` | 2.0 L target, 250 / 500 / 750 ml logs, 7-day week, labels | `clampMl`, `normaliseWeek`, `add`, `left`, `frac`, `fmtL`, `leftLabel`, `TARGET`, `STEP` | `water`, `waterMl` | #72 |
| Weather | `src/lib/weather.js` | Weather line, high/low, first rain, hourly strip geometry | `hiLo`, `firstRain`, `dayLine`, `stripGeom`, `fmtHour` | — | #81–#83 |
| Weather hourly | `src/lib/weather-hourly.js` | Next-hours slice from now (wraps past midnight), peak rain, bar fractions, labels and the summary line | `nextHours`, `peakRain`, `firstRain`, `rainFracs`, `hourLabel`, `clockLabel`, `rainLine` | — | `tests/logic.test.mjs` |
| Weather wear | `src/lib/weather-wear.js` | One plain what-to-wear line from the sample weather (rain > UV >= 6 > wind >= 20 > dry, cover bands, 40-char cap) | `wear`, `coverFor`, `CAP` | — | `tests/logic.test.mjs` |
| Weather sun | `src/lib/weather-sun.js` | Sunrise/sunset maths: parse HH:MM, daylight span with across-midnight guard, sunset countdown, day fraction, copy | `parseHM`, `spanMin`, `dur`, `minutesUntilSunset`, `countdown`, `dayFrac`, `copy` | — | `tests/logic.test.mjs` |
| Weather nudges | `src/lib/weather-nudges.js` | Up to three short nudges from the forecast: rain around a planned run, UV >= 6, sunset within the hour | `nudges`, `hhmm`, `CAP` | — | `tests/logic.test.mjs` |
| Weather graph | `src/lib/weather-graph.js` | Hourly temperature line + rain-probability bars as token-coloured SVG geometry; peak label and hour ticks | `geom`, `axis`, `svg`, `summary` | — | `tests/logic.test.mjs` |
| Weather (live) | `src/lib/weather-live.js` | Open-Meteo keyless forecast: URL builder, WMO code text/condition map, JSON → Dayward weather shape (attribution: Weather data by Open-Meteo.com) | `FORECAST_URL`, `ATTRIBUTION`, `buildUrl`, `wmoText`, `wmoCond`, `fromOpenMeteo`, `isLive` | — | `tests/logic.test.mjs` |
| What-if | `src/lib/whatif.js` | Observational effect estimates from the 363-day history: sleep, screen, morning levers | `simulate`, `sleepEffect`, `screenEffect`, `morningEffect`, `sleepMoodSlope`, `groupGap`, `slope`, `mean` | — | #100–#102 |

## Non-library pieces

| File | Role | Tests |
|---|---|---|
| `src/app.js` | State, localStorage, routing, renderers, Wrapped, overlay dialogs (7,676 lines) | exercised by every UI assertion in `tests/logic.test.mjs` and the Playwright suites |
| `src/styles.css` | Tokens, four themes, components, `@font-face` (5,790 lines) | #23 via `scripts/theme-contrast.mjs` |
| `src/demo-data.js` | 363-day deterministic sample dataset (seed 20261229) | #7, #8, #17, #47, #103 |
| `src/food-data.js` | Meal, recipe and pantry seed for Food | #19, #110 |
| `src/weather-data.js` | 24 h temps + rain, 5-day forecast, UV | #81–#83 |
| `src/install.js` | Registers the service worker and drives the install chip | `tests/pwa.test.mjs` (install chip) |
| `src/offline.js` | Offline outbox (`dayward.outbox.v1` → `dayward.synced.v1`) | `tests/pwa-shell.test.mjs`, `tests/pwa.test.mjs` |
| `sw.js` | Precache `SHELL`, cache-first, `VERSION = 'dayward-shell-v6'`, `dayward-sync` message | `tests/pwa-shell.test.mjs` (4), `tests/pwa.test.mjs` |
| `manifest.webmanifest` | PWA manifest: name, `#0B0E14` theme, 4 icons | `tests/pwa-shell.test.mjs` |
| `index.html` | Shell markup, 28-glyph SVG sprite, inline theme bootstrap | #24, `tests/icons.test.mjs` |
| `scripts/theme-contrast.mjs` | Parses the four theme token blocks; asserts WCAG AA (4.5:1) for 27 pairings × 4 themes | #23 |
| `scripts/shell-rev.mjs` | Recomputes `SHELL_REV` in `sw.js` from the bytes of every precached file (`--write` updates) | — |
| `scripts/perf-budget.mjs` | Playwright perf budget at 390×844: DOM ≤ 750, FCP ≤ 220 ms, DCL ≤ 160 ms, heap ≤ 1,800 KB, CLS ≤ 0.01 | manual |
| `scripts/make-icons.mjs` | Rasterises the SVG icon masters to the PNG/ICO set (Playwright canvas) | manual |
| `scripts/vendor.sh` | Re-clones the 41 vendored repos at their pinned SHAs | — |

## Data files (`src/data/`)

| File | Strand / role |
|---|---|
| `canon-careers.js` | Career roadmaps (25 courses, 100 lessons) |
| `canon-extra-23.js` | Kitchen and everyday-food skills |
| `canon-extra-25.js` | 8 More-strand courses: creative practice, writing, storytelling, design taste, colour and type, photography, film and editing, music theory |
| `canon-extra-26.js` | 8 More-strand courses, wave 2 |
| `canon-extra-33.js` | Breathwork, mobility, posture, endurance, injury prevention, cold and heat, fasting, running form |
| `canon-extra-39.js` | UK personal finance |
| `canon-health-and-self-improvement.js` | Health and self-improvement |
| `canon-history-meaning.js` | History and meaning (10 courses) |
| `canon-ideoglyph.js` | Ideoglyph strand: one course per field (26 fields, 3–5 lessons each, 3-option quizzes) |
| `canon-maths-science-computing.js` | Maths, science and computing |
| `canon-money-and-risk.js` | Money and risk |
| `canon-people-and-society.js` | People and society (28 courses) |
| `canon-reading-roadmaps.js` | Reading roadmaps |
| `canon-seed.js` | Seed strand (Money and markets) so Courses works before the rest loads |
| `canon-thinking.js` | Thinking and reasoning (35 courses) |
| `canon-wjec-as-languages.js` | WJEC AS and languages |
| `ideoglyph.js` | Concept list: 26 fields, 316 concepts, `fieldBySlug`, `byField`, `byId` |
| Digest | `src/lib/digest.js` | Today in one glance: one plain sentence from saved state and today's dataset (streak, stops done/left, next stop, one nudge) | `todayDigest`, `streakOf`, `stations` | — | `tests/logic.test.mjs` (3) |
| Wins | `src/lib/wins.js` | This week's real wins from habits, training, study, mood, sleep, reflections, notes, supps and screen (7 days, capped at 6) | `weekWins`, `addDays`, `MAX_WINS`, `SLEEP_TARGET_MIN`, `SCREEN_CAP_MIN` | — | `tests/logic.test.mjs` (3) |
| Learn recap | `src/lib/learn-recap.js` | What the user has learned: lessons read, topics covered, cards reviewed, weak spot | `learnRecap` | `learned` | `tests/logic.test.mjs` (4) |
| Heatmap | `src/lib/heatmap.js` | Streak calendar: a week-by-week habit completion grid with day levels 0-4, streaks, month labels and a habit filter | `habitHeatmap`, `levelFor`, `dayLabel`, `addDays`, `startOfWeek`, `weekdayOf`, `MONTHS`, `WEEKDAYS` | — | `tests/logic.test.mjs` (3) |

## Storage keys

| Key | Owner | What it holds |
|---|---|---|
| `dayward.v1` | `src/lib/store.js`, `src/lib/backup.js` | The whole app state; schema 3 (`FORMAT 'dayward.v1'`); export file `dayward.v1-YYYY-MM-DD.json`, settings-only `dayward.v1-settings-YYYY-MM-DD.json` |
| `dayward.outbox.v1` | `src/offline.js` | Log actions queued while offline |
| `dayward.synced.v1` | `src/offline.js` | Flushed actions after reconnect |

| Cloud | `src/lib/cloud.js` | Supabase adapter for accounts and state sync: sign up / sign in, magic link, OAuth URL, pull / push, merge on sign in | `signUp`, `signIn`, `getUser`, `signOut`, `pull`, `push`, `oauthUrl`, `parseHash`, `magicLink`, `mergeState` |
| Cloud UI | `src/lib/cloud-ui.js` | Settings Account card controller: email sign in / sign up, Google and Apple buttons, magic link, Sync now, Sign out, last-synced line | `mountAccount`, `render` |

| Ledger | src/lib/ledger.js | Double-entry accounts, budgets, recurring bills and net worth, ported from Firefly III concepts | balances, netWorth, budgetStatus, upcomingBills |

## Test files

| File | Tests | Covers |
|---|---|---|
| `tests/logic.test.mjs` | 183 | Every lib module above, demo-data consistency, the WCAG AA theme check, the icon sprite |
| `tests/icons.test.mjs` | 1 | Every `<use href="#i-…">` resolves to a sprite symbol |
| `tests/pwa.test.mjs` | 3 | Playwright: offline shell reload, install chip, outbox flush (skipped without Playwright) |
| `tests/aicontext.test.mjs` | 5 | Context shape, ≤ 1200 bytes, determinism, no secrets, Settings preview/copy/download (last one Playwright) |
| `tests/healthimport.test.mjs` | 5 | Daily CSV, Apple Health event rows, duration formats, friendly errors, Settings drop zone (last one Playwright) |
| `tests/pwa-shell.test.mjs` | 4 | `sw.js` SHELL covers `index.html`, every precached file exists, manifest icon sizes match the PNG headers, offline queue wired |
| `tests/roundtrip.mjs` | 2 | Playwright export/import round trip (manual: `SHOTS_DIR=shots/export-import node --test tests/roundtrip.mjs`) |

| Icons | docs/ICONS.md | 40-icon Lucide (ISC) subset replacing the hand-drawn sprite; mapping table + licence | i-* symbols in index.html | sprite | — |
## Insights pass (D20)
| Dayward module | Source | What is new |
|---|---|---|
| **Mood vs weather** | no Henry app existed | `src/lib/moodweather.js` — wet-vs-dry mood gap with sample size n and Cohen d; sample weather series (deterministic, no network); Week card |
| **Why this number** | no Henry app existed | `src/lib/why.js` — plain-language helper sheet behind every big-numeral anchor on all screens |
| **Memories** | no Henry app existed | `src/lib/memories.js` + `src/memories-ui.js` — on this day across years, built from day log, notes and check-ins |
| **Best day** | no Henry app existed | `src/lib/bestday.js` — the Week best day from the Energy Bank formula with its four contributors |
| **Body** | **openScale** (oliexdev/openScale, GPL-3.0) | `src/lib/body.js` — BMI + bands, WHR/WHtR, BMR (Mifflin-St Jeor, Harris-Benedict revised, Katch-McArdle), TDEE activity factors, three-site Jackson-Pollock caliper body fat, EMA/SMA smoothing, CSV import, goal progress; Move card with weight anchor, trend line and goal |
| **Reading** | **openreads** (mateusz-bak/openreads, GPL-2.0) | `src/lib/openreads.js` + `src/openreads-ui.js` — shelves (reading / want / read), progress by page, star rating, per-book note, yearly book goal; Study link opens the Read screen |
| **Budget envelopes** | **paisa** (ananthakumaran/paisa, AGPL-3.0) | `src/lib/budget.js` — monthly budget per category, rollover of positive remainders, per-day velocity + month projection, recurring-bill detection, savings goal; Money screen Envelopes card |
## Tasks (added in the D17 port)

| Dayward module | Source app(s) | What was reused (real code) | What is new |
|---|---|---|---|
| **Tasks** | **Tasks.org** (`tasks/tasks`, GPL-3.0, `RepeatTaskHelper.kt`); **Habitica** (`HabitRPG/habitica`, GPL-3.0, `scoreTask.js`, `updateStats.js`, `statHelpers.js`) | Recurrence anchoring on the due date or completion day, weekly BYDAY next-match rule, `0.9747^value` XP delta, priority weights 0.1 / 1 / 1.5 / 2, streak bonus 1 + streak/100 (min +1), level thresholds 25×lvl / 150 at 5 / `round((.25 lvl² + 10 lvl + 139.75)/10)×10` → `src/lib/tasks.js` | Quick-add grammar (`@daily @weekly:mon,thu #tomorrow !high`), deterministic XP + level rollover, priority ordering, Today block with level anchor, XP bar, tick-off and empty state. Full attribution and omissions: `docs/PORT-TASKS.md` |
| Runs | `src/lib/runs.js` | OpenTracks-style run log and route recorder (Apache-2.0): great-circle distance, moving time, kilometre splits, polyline encode/decode, run validation and summary | `parseTime`, `parseKm`, `paceSec`, `paceText`, `analyse`, `encodePolyline`, `decodePolyline`, `makeRun`, `summary` | `runs` | `tests/logic.test.mjs` |
| Longevity | `src/lib/longevity.js` | Weekly training track for zone 2 cardio, strength and mobility: WHO 2020 weekly targets (150 min moderate, 2 strength days, 2 mobility days), readiness from last night's sleep and recent load, four-week series | `PLAN, TRACKS, planFor, weekStart, weekTotals, trackProgress, readiness, series, elapsed, minutesFrom` | `longevity` | `tests/logic.test.mjs` |
| Stations | `src/lib/rhythm.js` | Which station you take on which weekday, read from your own logged sessions, and a superset builder that pairs a lift on a busy station with one on a free station | `stationFor, rhythm, owners, ownerNote, supersets, rotation, dayIndex, DAYS` | `sessions` | `tests/logic.test.mjs` |
| Lift plan | `src/lib/liftplan.js` | Plates to load for a target weight, a plan line that refuses vague effort and rep ranges, and a plan that advances 2.5 kg after you hit every rep | `plates, parsePlan, lastTime, advance, BAR_KG, PLATES_KG` | `lift, sessions` | `tests/logic.test.mjs` |
| Day plan | `src/lib/dayplan.js` | Today timeline maths: the day arc and its dot lane (dot per station at its own time, now marker), the one contextual nudge line (gap before a calendar event, else the gap between two undone stations) and the one-tap 'I took...' chip | `parseClock, fmtClock, fmtGap, clean, arc, nudge, chip` | — | `tests/dayplan.test.mjs` |
| Health age | `src/lib/healthage.js` | Physical-age estimate from last 7 days of sleep, training, screen and imported steps with every weight shown in the breakdown, 12-week series, weekly goal bars (cardio minutes, strength sessions, sleep nights) and the today row | `estimate, series, averages, windowOf, goals, sleepNights, today, signed` | `birthYear` | `tests/dayplan.test.mjs` |
| Route | `src/lib/route.js` | Walk/run track geometry (OsmAnd / traccar style): haversine distance, pace, bounding box, projected SVG path, day buckets, elevation gain/loss | `haversine`, `pathDistance`, `pace`, `fmtPace`, `bounds`, `project`, `svgPath`, `dayBucket`, `elevation`, `summary` | — | `tests/logic.test.mjs` |

## D25 additions

D25 libs: lineage.js, series.js, dailyword.js, teacher.js, jury.js.

Full paths: src/lib/lineage.js, src/lib/series.js, src/lib/dailyword.js, src/lib/teacher.js, src/lib/jury.js.

- src/lib/whatsnew.js — What is New + Review cooldown logic (version compare, 60-day ask window).
| **Open Food Facts** | **openfoodfacts** (openfoodfacts/openfoodfacts-server, ODbL data / AGPL-3.0 code) | `src/lib/openfoodfacts.js` + `src/openfoodfacts-ui.js` — OFF product shape (per 100 g nutriments, serving size, Nutri-Score, NOVA), Nutri-Score points table, per-portion scaling, search over a bundled 5-product sample, portion log; Food screen card |

- src/lib/jury.js - the five-judge first-run vote: the five judges each return free or cash from goal, days, blockers and strictness, with one dissenter when the majority decides.

- src/lib/countroll.js - the count roll: a tick changes the route count, the old number trades places with the new one (struck ghost lifts, new number lands on the spring); pure plan(prev, next).

- src/lib/machines.js - the implicit state machines made explicit: overlay, toast, rest ring, breath timer, Move runner, onboarding, check-in and the screen router; each has states, legal transitions and the illegal ones swallowed; see docs/STATE-MACHINES.md.
