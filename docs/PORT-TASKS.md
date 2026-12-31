# Tasks port — where the logic comes from

`src/lib/tasks.js` brings recurring to-dos and gamified rewards into Dayward's Today screen.
The algorithms are reimplemented in our own words from two GPL-3.0 upstream repos; no upstream
source is copied verbatim. Licence note: both upstreams are GPL-3.0. Dayward's own source is
under its repo licence; the ported algorithms below are attributed here and in the file header.

## Tasks.org (tasks/tasks, GPL-3.0, branch `main`)

Reference: `kmp/src/commonMain/kotlin/com/todoroo/astrid/repeats/RepeatTaskHelper.kt`
(`computeNextDueDate`, `handleWeeklyRepeatAfterComplete`, `handleMonthlyRepeat`).

What we took:

- A repeating task's next due date is anchored either on its previous due date
  (`repeatFrom = due`) or on the day it was completed (`repeatFrom = done`).
- Weekly repeats carry a set of weekdays (`BYDAY`). After completion the next date is the
  first chosen weekday **strictly after** the anchor; when the anchor is the due date and no
  weekday list is given, the next date is the same weekday next week.
- Daily repeats advance one day from the anchor.

We did not port hourly/minutely repeats, monthly anchor clamping, `UNTIL`, `COUNT` or iCalendar
`RRULE` serialisation — Today only needs daily and weekly.

## Habitica (HabitRPG/habitica, GPL-3.0, branch `develop`)

References: `website/common/script/ops/scoreTask.js` and
`website/common/script/statHelpers.js` (`toNextLevel`), `website/common/script/fns/updateStats.js`.

What we took:

- Each task carries a value clamped to `-47.27 … 21.27`. Completing it moves the value by
  `0.9747 ^ value` (an inverse-exponential curve, so easy tasks earn less over time).
- XP from a completion is `round(delta × priority weight × 6)` with the difficulty weights
  trivial `0.1`, easy `1`, medium `1.5`, hard `2`. Dayward's four priority levels map one-to-one
  onto those weights.
- Habitica's streak bonus is `1 + streak / 100` with a minimum of `+1`, applied to gold.
  Dayward applies the same bonus to XP so a single number tells the story: `bonus = max(1,
  round(base × streak / 100))` while the streak is alive.
- Level thresholds (`toNextLevel`): level 1–4 need `25 × level` XP, level 5 needs 150, and from
  level 6 onward `round((0.25 × level² + 10 × level + 139.75) / 10) × 10` (6 → 210, 7 → 220 …).
  Surplus XP rolls over into the next level.
- Habitica resets a daily's streak when it is missed; Dayward does the same: a daily keeps its
  streak only when the last completion was yesterday, a weekly only when it was within 7 days.

We did not port critical hits, stat-point bonuses (INT/PER/STR), HP/mana, gold, checklists or
quest progression. No randomness: Dayward's XP award is deterministic, so tests can pin it.

## Quick-add grammar

- `!none | !low | !med | !high` (also `!1`–`!3`) sets priority.
- `@daily` or `@weekly` or `@weekly:mon,thu` sets the repeat.
- `#today`, `#tomorrow`, `#fri` or `#2027-01-05` sets the due date.

## Managing a task after the fact

All four actions live in `src/lib/tasks.js` as pure, out-of-place helpers; Today only renders them.

- `editTask(task, patch, today)` / `edit(list, id, patch, today)` change the title, priority,
  repeat, weekday set, repeat anchor or due date. Blank titles are rejected (`null`), a one-off
  drops its weekday set, and a repeating task always keeps a due date (daily → `today`, weekly →
  the next chosen weekday on or after `today`).
- `remove(list, id)` deletes exactly one task and leaves the rest in order.
- `snoozeTask(task, today)` / `snooze(list, id, today)` push a one-off one day on from today (or
  from its own future date), and a repeating task to its next occurrence past today.
- `makeUndo(task, game)` captures the task and XP profile before a tick; `undo(list, entry)`
  puts the task back in place and restores the prior due date, streak, value, `lastDone` and
  level/XP exactly. The Today block keeps one undo entry, shown as an Undo action on the toast
  after a tick, and plays a completion chime (not a tick) with a longer cue on level-up.

Fresh installs carry no tasks: `freshDefaults()` seeds `tasks: []`, and the block shows one line
plus one "Add a task" action until the user adds their first task.
