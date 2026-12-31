# Test coverage per library

Measured at branch `superapp-v1` head `7fa0c6f` on 30 Dec 2026, then updated after a two-pass
coverage job that appended 24 behavioural tests to `tests/logic.test.mjs` (18 in pass 1, 6 in pass 2).

**Summary**

- 41 modules in `src/lib/*.js`, all UMD (`root.Dayward*` global + `module.exports`), all load in Node.
- At `7fa0c6f`: **25 covered, 16 partial, 0 none**. After this pass: **41 covered, 0 partial, 0 none**
  (every lib now has at least two behavioural tests).
- 0 libs are DOM-only. `store.js`, `courses.js` and `backup.js` mention browser globals only behind
  guards or in comments (`store.js` probes `window.localStorage` inside try/catch; `courses.js` takes
  `window.CANON` as a parameter), so they run in Node with fakes. `review-image.js`'s `draw()` is the
  only canvas-only function in the folder and is not unit-tested (it needs a 2D context).
- Test files at `7fa0c6f` (`test(` blocks): `tests/logic.test.mjs` 113 (Node unit), `tests/aicontext.test.mjs` 5
  (4 unit + 1 browser), `tests/healthimport.test.mjs` 5 (4 unit + 1 browser), `tests/icons.test.mjs` 1,
  `tests/pwa-shell.test.mjs` 4, `tests/pwa.test.mjs` 3, `tests/roundtrip.mjs` 2 (browser, Playwright).
- Baseline command: `node --test tests/logic.test.mjs` -> **113 pass / 0 fail, ~374 ms**.
- After this pass: `node --test tests/logic.test.mjs` -> **137 pass / 0 fail, ~341 ms** (+24 tests).
- Status rule: *covered* = at least two behavioural tests or a broad assertion set covering the exported API;
  *partial* = one test (or one test plus thin assertions) leaving obvious edge cases untested.

| lib | lines | exported API | tests covering it at `7fa0c6f` (and added here) | status at `7fa0c6f` -> after |
|---|---:|---|---|---|
| aicontext.js | 226 | buildContext, MAX_TEXT_BYTES | aicontext.test: 4 (shape, determinism/bytes, missing state, browser render) | covered |
| arise-coach.js | 121 | MIN_HARD_RPE, snapWarmup, warmupSets, recommendedRest, mondayKeyISO, weeklyMuscleVolume | coach: warm-up ramp, rest suggestion and weekly muscle volume (1); + new edge-case test | partial -> covered |
| arise-library.js | 929 | EXERCISES, MUSCLES, ALIAS, exerciseById, muscleFor, filterExercises | library: ported Arise exercises keep their taxonomy (1); + new exerciseById/alias/filter test | partial -> covered |
| arise-records.js | 161 | REP_BANDS, MIN_STEP_KG, RECENT_DAYS, prEvents, sessionPrs, recordsWall, recentPrCount, bandLabel, daysBetween | records: rep-band PR events and the records wall (1); + new edge-case test | partial -> covered |
| arise.js | 127 | EPLEY_CAP_REPS, parseReps, e1rm, epleyToLoad, nearestLoadToPlates, nearestDumbbellLoad, nearestAchievableLoad | arise: Epley 1RM and rep parsing; arise: nearest achievable barbell load; session: totals, e1RM and next loads; + new edge-case test | covered |
| ask.js | 118 | answer, suggestions, normalise, fmtMin | ask: local router answers from the app data (1); + new edge-case test | partial -> covered |
| backup.js | 223 | FORMAT, SCHEMA, MODULE_FIELDS, normalize, serialize, stringify, fileName, extrasOf, isSettingKey, settingsOf, serializeSettings, stringifySettings, settingsFileName, mergeSettings, diff, read, adopt | backup: schema 3 round-trip; lossless extra fields; schema 1 migration; rejects foreign JSON/clamps bad values; settings-only restore; diff (6) | covered |
| bill.js | 223 | ONE_OFF, SAMPLE_BILL, money, parseDate, parseLine, parseBill, audit, letter | bill: parse code/qty/desc/amount; flags; one-off scans; same-day repeats; empty text (5) | covered |
| caffeine.js | 43 | HALF_LIFE_MIN, CUTOFF_LEAD_MIN, cutoffMin, fractionAtBed, fractionAt, fmtClock, label | caffeine cutoff: last coffee 9h30m before lights-out (1); + new edge-case test | partial -> covered |
| calendar.js | 100 | MONTHS, MONTHS_S, DOWS_S, DOWS_M, pad2, ymdOf, fromYMD, addDays, diffDays, dowOf, addMonths, startOfWeek, startOfMonth, daysInMonth, monthMatrix, monthDowLabels, monthName, monthShort, fmtDayLong | calendar: solstice date maths; month matrix; calendar: consistency runs per area (3) | covered |
| coach.js | 204 | UNKNOWN, TOPICS, fmtMin, moveCoach, foodCoach, studyCoach, sleepCoach, screenCoach, moneyCoach, moodCoach, weatherCoach, hydraCoach, energyScore, energyAnswer, topicFor, route | coach: each domain composes one short sentence; keyword router (2) | covered |
| courses.js | 69 | isRead, markRead, strandProgress, totals, findStrand, findCourse, validate | courses: the Learning Canon loads, validates, tracks progress (1); + new edge-case test | partial -> covered |
| energy.js | 55 | TARGET_SLEEP_MIN, WEIGHTS, parts, bank | energy bank: sleep, strain, screen and supps sum to one score (1); + new edge-case test | partial -> covered |
| excuse.js | 206 | check, tally, fmtMin | excuse check: every excuse fact-checked; real excuses flip; 12 more patterns; 8 more routes; every reply is a short coach line (5) | covered |
| flow.js | 165 | clean, parseCommand, moodFromScore, wordsToNumbers, FILLERS_LIGHT, FILLERS_FULL | flow: filler removal; spoken numbers; voice commands (3) | covered |
| food.js | 308 | SLOTS, RECIPES, FRIDGE, PANTRY, VARIANTS, ORDER_COUNT, DAILY, planFor, totals, shoppingList, orderFour, missingFor, sampleCooked, topCooked, bumpCooked, isoShift, planWeek, weekTotals, weekShopping, aisleOf, scaleQty, scaledIngredients, costFor, filterRecipes, recipeMeal | food: meals & totals; cook steps & fridge; most-eaten tally; week plan, shopping, scaling, filters (4) | covered |
| habit.js | 180 | MIN_TARGET, MAX_TARGET, addDays, startOfWeek, weekdayOf, clampTarget, scheduleOf, targetOn, targetForWeek, currentStreak, bestStreak, bestStreakWithPauses, currentStreakWithPauses, completionRate, weekCounts, weeklyStreak | habit: weekly targets & streak; demo data numbers; calendar consistency; rest days pause; habits seeded (5) | covered |
| habits.js | 92 | ICONS, RULES, clampDays, add, doneDates, seed, normalise, newHabit | habits: seeded schedules + weekly streak maths (1); + new edge-case test | partial -> covered |
| healthimport.js | 221 | parseHealthCsv, parseDate, parseDurationMin, MAX_DAYS, MIN_DAYS | healthimport.test: 4 unit (daily CSV, Apple Health events, duration formats/dupes, browser) | covered |
| learn.js | 121 | SECTORS, SECTOR_LABEL, LESSONS, dayOfYear, dayIndex, addDays, lessonFor, isDone, markDone, streak | learn: 16 lessons rotate; mark done & streak (2); + new edge-case test | partial -> covered |
| medal.js | 151 | liftingRoute, distanceRoute, smoothPath, routePath, kindLabel, fmtValue, rimTop, dateText, sessionMedals, runMedal | medal: volume/e1RM medal; distance medal; rim/date/route deterministic (3) | covered |
| miles.js | 76 | ORDER, PRICES, REWARD, milesForTicks, ticksOfDay, milesForDay, ledgerFrom, sum, rangeTotal, mergeLedger, rewardProgress | miles: priced by area, ledger only goes up (1); + new edge-case test | partial -> covered |
| money.js | 111 | CATEGORIES, catByKey, fmtGBP, parseAmount, inMonth, total, byCategory, topMerchants, daysLeft, summary, addEntry | money: amount parsing/formatting; month summary, category split, top merchants (2) | covered |
| moodlog.js | 170 | BANDS, bandFor, mean, strip, average, counts, extremes, summary, CHECKIN, checkinStep, addDays, checkDate, moves, checkinMoves | moodlog: five bands; 30-day heat-strip; check-in shape; 90-day moves; check-ins join moves; week average (6); + new empty-year test | covered |
| notes.js | 138 | MAX_LEN, clean, normalise, setEntry, label, list, search, count, moodKey, onThisDay, agoLabel, exportText, normalisePins, togglePin | notes: one line per day; mood glyph/on-this-day/copy-all; pinned notes sort (3); + new clean() edge test | covered |
| partner.js | 49 | makeCode, normalizeCode, sharedStreak, nudge | partner: code, link and nudge helpers (1); + new edge-case test | partial -> covered |
| protein.js | 57 | TARGET, STEP, WINDOWS, toMin, windowOf, pace | protein: checkpoints tick; evening meal closes day; window missed/open (3) | covered |
| pulse.js | 222 | validateFinding, compareGroups, compareMetrics, cohensD, median, mean, round, formatMinutes | pulse: Finding contract; every pair ranked; min 10-day groups; deterministic day fields; Week caveat (5); + new empty-group test | covered |
| review-image.js | 231 | WIDTH, HEIGHT, stopsFrom, fileName, draw | review image: three stops chosen (1); + new edge-case test | partial -> covered (draw untested) |
| review.js | 308 | isSunday, weekdayOf, addDays, buildReview, listReviewEnds, shareText, fmtRange, stats, fmtMin, fmtKg | review: Sunday flag/7-day compare; turns itself on; archive & share text; review image stops (4); + new empty-history test | covered |
| routine.js | 205 | MIN_STEPS, MAX_STEPS, AREAS, KINDS, LABEL_MAX, STEP_MIN, isArea, cleanLabel, cleanMin, normalise, totalMin, progress, addStep, removeStep, moveStep, updateStep, toggleDone, stepMinutes, templateById, applyTemplate, overall, START_MIN, startTimes | routine: limits 3-6; area validation; reorder/minutes/done; normalise; templates; applyTemplate; start times (7) | covered |
| session.js | 123 | REST_SECONDS, INCREMENT_KG, setVolume, bestByExercise, isPr, summarize, record | session: totals/e1RM/next loads; rest-seconds studied; pr sets (3) | covered |
| sleepdebt.js | 56 | TARGET_MIN, RECOVER_MIN, TANK_MAX_MIN, perNight, tank | sleep debt tank: 7 nights vs 7h 30m (1); + new edge-case test | partial -> covered |
| sound.js | 58 | PAD_ROOTS, CHIME_ROOTS, TICK_MAX, padChord, chimeFreq, tickFreq, tickPlan, springEase | sound: pad chord, chime roots, tick plan, spring ease (1); + new edge-case test | partial -> covered |
| station-temp.js | 45 | AREA_RGB, WARM, COOL, MIX, hourTemp, mix, accentFor, hourOf | station accents warm toward 14:00, cool toward 02:00 (1); + new edge-case test | partial -> covered |
| store.js | 180 | createStore, parse, isQuota, selfTest | store: JSON guard; localStorage round-trip; quota queue & flush; recovery drains; throwing localStorage; corrupt JSON; built-in self-test (7) | covered |
| study.js | 235 | DEFAULT_EASE, MIN_EASE, addDays, daysBetween, newCard, schedule, preview, isDue, allCards, dueQueue, dueCount, deckDue, gradeCard, logEntry, minutesOn, weekMinutes, retention, nextDue, requeue, wordOfDay, dayOfYear, forecast, leeches, undoLast | study: SM-2 schedule; ease floor; demo decks; again card requeue; word of day; forecast/leeches/undo (5 + 1); + new empty-card forecast test | covered |
| theme.js | 45 | PRESETS, GROUND, DAWN_BEFORE, DUSK_AFTER, isPreset, timeTheme, pickTheme | themes: auto-by-time picks dawn/dusk/system (1); + new edge-case test | partial -> covered |
| water.js | 55 | TARGET, MAX, STEP, clampMl, normaliseWeek, add, left, frac, fmtL, leftLabel | water: 2.0 L target, steps, week, labels (1); + new edge-case test | partial -> covered |
| weather.js | 62 | hiLo, firstRain, dayLine, stripGeom, fmtHour | weather: dataset & advice; UV/cold/dry fallbacks; strip geometry (3) | covered |
| whatif.js | 94 | simulate, sleepEffect, screenEffect, morningEffect, sleepMoodSlope, groupGap, slope, mean | whatif: zero levers; three levers on 363 days; monotonic & tight cap (3) | covered |

**New tests added in this pass (24, appended to the end of `tests/logic.test.mjs`)**

Pass 1 (18):

- caffeine (half-life doubling/wrap), water (clamp/round/garbage), energy (0/45/100 bounds),
  sleepdebt (empty, custom target, recovery, cap), arise (null targets, sub-bar load, custom plates, dumbbells),
  arise-coach (snapWarmup, rest rules, mondayKeyISO, empty volume), arise-records (empty/null, sub-1kg no PR,
  multi-band PR), ask (fmtMin, normalise, empty/greeting answers), courses (empty strands, duplicate id,
  read flags), learn (day maths incl. leap year, rotation, lesson pool), weather (empty hours, single-point
  strip), habits (clampDays, non-mutating add, normalise, newHabit id), sound (tickPlan edges, spring clamp),
  theme (presets, GROUND, unset inputs), station-temp (hourOf, mix, unknown area), partner (seed, strict codes,
  singular nudge), miles (null ledger, reward boundary, merge non-mutation), review-image (half-built review).

Pass 2 (6), after naming the weakest gap (arise-library's filter API untested + compute paths on empty input):

- library (exerciseById, muscleFor, ALIAS, query+muscle filters, case-insensitive query),
  review (buildReview on an empty history returns a blank review), study (forecast on an empty card list =
  seven zero days, no leeches), moodlog (mean/strip/summary on an empty year = nulls and zeros, no NaN),
  pulse (median/mean/cohensD on empty arrays = 0, not NaN), notes (clean trims, collapses spaces, blanks null).

**Biggest gaps**

1. `review-image.js` `draw()` needs a 2D canvas; `stopsFrom`/`fileName` are unit-tested and the image is
   rendered in the browser suites, but the drawing path has no Node test.
2. `partner.js`, `theme.js`, `water.js`, `station-temp.js`, `caffeine.js`, `energy.js`, `sleepdebt.js`,
   `sound.js` remain the smallest modules: two tests each is proportionate, but they carry UI-facing numbers
   (cutoffs, trip points) that should be re-checked whenever `CLAUDE.md` changes them.
3. `arise-library.js` is 929 lines of exercise data; taxonomy, `exerciseById`, `muscleFor`, `ALIAS` and the
   `filterExercises` query/muscle combinations are now asserted, but the individual exercise records
   themselves (sets, cues, equipment per id) are only spot-checked.
4. `backup.js` `adopt`, `extrasOf`, `isSettingKey` and the settings file names have only indirect coverage
   via the round-trip tests; `store.js` `selfTest` is driven once.
5. No browser test asserts keyboard focus order or the calendar roving tabindex (pwa/roundtrip suites
   cover layout, fonts and export/restore only).
6. `food.js` `missingFor` throws on a non-array truthy argument (`missingFor({}, date)` -> `(list || FRIDGE).forEach`
   TypeError); callers always pass an array, so left as-is and noted for the roadmap rather than changing behaviour.

_Last updated: 30 Dec 2026 (tests-coverage pass; logic.test.mjs 113 -> 137 pass, 0 fail)._
