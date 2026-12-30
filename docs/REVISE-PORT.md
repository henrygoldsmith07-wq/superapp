# revise -> Dayward Study: feature port table

Source: henrygoldsmith07-wq/revise @ a4153a6 (344 domain modules, 155 components). Dayward is a static, local-only,
no-network app with one study module, so the port keeps revise's card / grade / schedule core and leaves
the exam-platform surface behind.

| revise feature (module) | status | where / why |
|---|---|---|
| SM-2 / FSRS scheduler (domain/scheduling.ts, ts-fsrs) | **ported (SM-2)** | src/lib/study.js schedule() keeps the same again/good/easy contract on plain SM-2 maths; FSRS needs ts-fsrs |
| Grades again / hard / good / easy | **ported (3 of 4)** | again / good / easy; hard skipped - the small Dayward deck does not need a fourth step |
| Card shape: front / back / tags (types-cards.ts) | **ported** | card = {id, deck, front, back, ease, interval, reps, lapses, due} |
| Due queue + due count | **ported** | dueQueue, dueCount, deckDue |
| Review log (ReviewLog) | **ported** | reviewLog in dayward.v1, logEntry() per grade |
| Card retirement / leeches (card-retirement.ts) | **ported** | leeches(decks, 3) + "N leeches" on the deck row |
| Review forecast (planner / scheduling) | **ported** | forecast(decks, today, 7) + 7-day strip in the Decks card |
| Undo / replay a grade from the log | **ported** | undoLast(decks, entry) + "Undo last review" under the Study screen |
| Card stats (card-stats.ts) | **partial** | deck average ease, leeches, recall %; per-card rep tables skipped |
| Cloze cards (domain/cloze.ts) | **partial** | cloze pattern reused by the Word of the day fill-the-blank |
| Card kinds: image / equation / mistake / audio | **skipped** | no media pipeline in a static, offline app |
| Subjects / topics / spec-point tags, coverage, curriculum | **skipped** | curriculum graph belongs to revise's exam product, not Dayward |
| Daily session limits, interleaving, custom study | **skipped** | the demo queue is 18 cards; one queue is enough |
| Desired retention, FSRS tuning, knowledge tracing | **skipped** | tied to FSRS + learner model |
| AI tutor, hints, marking, feedback (ai/*, marking-*) | **skipped** | no runtime network (Dayward is offline, deterministic) |
| Sync (CRDT, lamport, supabase), accounts, classes, sharing | **skipped** | Dayward state is localStorage only |
| Exam bank (WKEC), timetables, countdowns, readiness, missions | **skipped** | revise's exam content, not a Dayward concern |
| Focus timer / pace timer | **replaced** | the Move "Rest & recall" ring is Dayward's timer |
| Deck import/export (deck-io) | **skipped** | out of scope for the prototype |
| Confidence slider -> effective grade | **skipped** | depends on the confidence UI revise has |
