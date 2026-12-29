# Module map — which app went where, what was reused

## Shipped first cut (5 working modules + insights + Wrapped)

| Dayward module | Source app(s) | What was reused (real code) | What is new |
|---|---|---|---|
| **Today** | shell; `pulse` (findings); `habit-tracker` (weekly target copy) | `compareGroups` / Finding contract for the teaser; weekly-target wording | Mood entry, 5-mood re-route plan, Dayline stations, 7-day weave, readout route chip |
| **Move** | **arise** (commit `2bce281d38bc`) | `parseReps`, `e1rm` (Epley capped at 12 reps), `epleyToLoad`, `nearestAchievableLoad` + plate-stack DP → `src/lib/arise.js`; PPL block framing | UI, session logging, volume/sets charts, next bench load (`70 kg × 8 → e1RM 88.7 kg → next 72.5 kg: 25 + 1.25 per side`) |
| **Screen** | no Henry app existed | — | Cap vs mood (3h / 2h), ±15m logging, by-app split (sample), curfew toggle, 7-day bars with 3h cap line |
| **Sleep** | no Henry app existed; references @SujinBuilds (moon dial), @Ansenilayda (sleep concept), @Iconlypro (icon glow) | — | Sleep score 0–100 (duration 55% / consistency 25% / wake-ups 20%, labelled sample formula), moon-fill sleep plan with 24h dial + 15m steppers, stages, wind-down, 7-night bars |
| **Supps** | **habit-tracker** (commit `9d99a0149528`); reference @tobiadonadon_ "number behind each pick" + blood test | `clampTarget`, `scheduleOf`, `targetOn`, `targetForWeek`, `currentStreak`, `bestStreak`, `completionRate`, `weekCounts`, `weeklyStreak` → `src/lib/habit.js`; weekly target 6/7 days + 4-week run | Stack rows, capsules, evidence rows, blood-test card (sample), 7-day dot grid |
| **Last 7 days** | **pulse** (commit `b53521295fce`) | `validateFinding` guard rails (title, statement, sample, metrics, sources, causality note, evidence, finite effect, non-experimental causal-language ban) + `Finding` shape → `src/lib/pulse.js` | `compareGroups()` two-group tendency calculator returning a Finding or null; weave; finding cards; "not enough days yet" state |
| **2026 Wrapped** | reference @dovudhusanov "habitz wrapped" | — | 7-slide takeover, dot-matrix renderer (5×7 glyphs), every stat computed from the local year log (318 days logged, 628 check-ins, 88%, 17 perfect days, 30-day best run, Move 245 days, avg sleep 7h 16m) |

## Why these five

Henry's correction fixed the reference structure as **workouts, screen time, sleep, supplements + a "What do you feel like?" entry**. Those five map one-to-one onto the reference's app list and let the first cut be genuinely complete: every screen has real state, real persistence and a computed number. Study (`revise`) and Food (`food-shopping-os`) are strong next modules but are different mental modes (long sessions, lists) and would have diluted the first release; they are cloned and ready.

## Remaining modules — plan

1. **Study** — port `revise` scheduling (spaced repetition queue, due counts, retention) as a sixth tab / Today station ("20 cards due").
2. **Food** — port `food-shopping-os` recipes + shopping list + pantry; add a "Food" station and a "protein / meals" card to Supps evidence.
3. **Habits / Calendar** — `habit-tracker` already powers Supps; add general habits + `solstice-calendar` events on the Today route as timed stations.
4. **Mood / reflection** — `emotion-tracker` check-in flow behind the mood entry; richer affect tags.
5. **Pulse connectors** — replace the deterministic sample history with real exports from arise / revise / habit / screen-time / sleep (pulse already has connectors for arise, revise, habit, reflect, wearable).
6. **Wrapped 2027** — live year log; shareable image export.

## Numbers in the demo (all computed, deterministic seed 20261229)

- 363 days (1 Jan – 29 Dec 2026); 318 logged, 628 check-ins, 88% of days, 17 perfect days, longest run 30 days; Move 245 days (top), Screen 164, Sleep 114, Supps 105; avg sleep 7h 16m.
- Findings: trained by 10:00 → mood 6.8 vs 5.3 (+1.5, 363 days); 4h+ screen → 7h 26m vs 6h 45m sleep (41m less, 363 days); magnesium → 7h 17m vs 7h 14m (+3m, 363 days); full stack → mood 6.7 vs 6.1 (+0.6, 363 days).
- Today: Move 6,830 kg (bench 4×8×70, incline DB 3×10×24/hand, dips 3×10×75, lateral 3×15×10/hand); week 18,520 kg across 3 sessions; screen 2h 18m; sleep 7h 20m (23:12→06:32, 2 wake-ups); supps 3/4; sleep score 81.

## Vendored source

All 33 public `henrygoldsmith07-wq` repos (206.7 MB) and 8 open-source apps (136.4 MB) are in `vendor/sources/` on disk, with `vendor/SOURCES.md` (SHA, licence, area, role) and `scripts/vendor.sh` to re-clone. Git-ignored so the repo stays light; run `scripts/vendor.sh` on a fresh clone to materialise them.
