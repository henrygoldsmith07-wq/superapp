# Calendar views — port notes and attribution

Dayward's Calendar screen gained a real events calendar in December 2026: a month grid with
event dots, a week agenda, all-day events, quick add, and recurring events backed by a small
RRULE subset. The logic was written fresh in `src/lib/calviews.js` after reading two upstream
calendars; no upstream source is copied verbatim.

## Upstream sources read

| Project | Licence | Files read | What Dayward took from them |
|---|---|---|---|
| [Nextcloud Calendar](https://github.com/nextcloud/calendar) | AGPL-3.0-or-later | `src/utils/recurrence.js` (`getBySetPositionAndBySetFromDate`, `getWeekDayFromDate`), `src/components/Editor/Repeat/RepeatFreqWeeklyOptions.vue`, `src/models/recurrenceRule.js` | Weekday codes `SU..SA`, the “nth weekday of the month” position, the Monday-first BYDAY picker |
| [nextcloud/calendar-js](https://github.com/nextcloud/calendar-js) | AGPL-3.0-or-later | `src/values/recurValue.js` | The RRULE field set: `INTERVAL`, `UNTIL`, `COUNT`, `BYDAY`, `BYMONTHDAY`, `BYSETPOS` (as ordinal BYDAY) |
| [Fossify Calendar](https://github.com/FossifyOrg/Calendar) | GPL-3.0 | `Event.kt` (`addIntervalTime`, `addMonthsWithSameDay`, `addXthDayInterval`, `isOnProperWeek`, `addRepetitionException`), `EventsHelper.kt` (`getRepeatableEventsFor`, `getEventsRepeatingTillDateOrForever`), `models/MonthViewEvent.kt` | Stepping by `repeatInterval`; months without the day are skipped (the 31st); “third Monday” / “last Friday”; week parity for `INTERVAL > 1` with **Monday** week start; per-occurrence exceptions (EXDATEs); one-time and repeating events merged into one `[from, to]` window |

Both upstream projects are GPL/AGPL: they were read as reference and their behaviour was
re-implemented in plain ES5 so the licence of this repo is unaffected. If a future change copies
code instead of behaviour from either project, that file carries the upstream licence.

## Where it lives

| File | What it does |
|---|---|
| `src/lib/calviews.js` | Pure UMD module (`window.DaywardCalviews`): date helpers + month matrix, RRULE parse/build/label, expansion with COUNT/UNTIL/EXDATE, agenda grouping, quick-add text parser, event normalisation |
| `src/app.js` (Calendar section) | `renderEvents`, `renderCalendar`, `evStep`, `evSelect`, `submitQuickAdd` and the tab/view/quick-add wiring |
| `index.html` (`data-screen="calendar"`) | Events tab (month grid, week agenda, quick add) and the existing Year log tab |
| `src/styles.css` (`.cal-tabs`, `.ec-*`) | Sun accent only; the month grid is the anchor in month view, the week agenda in week view |
| `tests/logic.test.mjs` | 8 `calviews:` tests: RRULE parsing/labels, daily/weekly expansion with COUNT, UNTIL and EXDATE, `INTERVAL=2` week parity, monthly (31st skipped, `3TU`, `-1FR`, `BYMONTHDAY=-1`), agenda grouping, quick add, event normalisation, grid geometry |

## RRULE subset

`FREQ` in `DAILY | WEEKLY | MONTHLY`, `INTERVAL`, `COUNT`, `UNTIL` (date), `BYDAY` (plain or
ordinal, e.g. `2TU`, `-1FR`), `BYMONTHDAY` (positive or negative), `WKST` (`SU`/`MO`, default
`MO`). Unknown fields are ignored; an unsupported `FREQ` (such as `HOURLY`) makes the rule null
and the event falls back to a one-off. Events may also carry `exdates` — the occurrence dates
skipped, like Fossify's repetition exceptions.

Deliberately out of scope: time zones (local dates and `HH:MM` only), multi-day all-day spans,
the full RFC 5545 grammar (`BYSETPOS`, `BYWEEKNO`, `BYYEARDAY`, `BYMONTH`), and edit/delete of an
existing series.

## Event record

```js
{ id: 'ev-…', title: 'Gym', date: '2026-12-30', start: '18:00' | null, end: null | 'HH:MM',
  rrule: null | 'FREQ=WEEKLY;BYDAY=MO,WE', exdates: [] }
```

Stored in `localStorage['dayward.v1']` under `events`; `normaliseEvents` runs on load and drops
malformed rows. `start: null` is an all-day event (Fossify's `FLAG_ALL_DAY`).

## Quick add

`parseQuickAdd(text, anchorDate)` reads ordinary text:

- time: `9:30`, `9.30`, `9am`, `7pm` (24h is shown as `HH:MM`)
- date: `today`, `tomorrow`, `yesterday`, `friday`, `2027-01-05` (otherwise the date field)
- repeat: `daily`, `weekly`, `monthly`, `every day`, `every weekday`, `every Mon, Wed`,
  `every 2 weeks`, `every 3 days`
- anything left is the title. A recurring event snaps its start to the first matching
  occurrence (e.g. `every weekday` created on a Saturday starts on the Monday).

The form's date field and repeat select cover the same ground for people who prefer not to type
a sentence. Titles are capped at 100 characters and escaped before rendering.

## Adaptation notes

- The month grid is 7 columns, Monday-first (matches the rest of Dayward's calendar maths).
- The week view is a day-by-day agenda list rather than a time grid, because the calendar runs
  at 390 px wide.
- Existing year-log content moved one tap away under the **Year log** tab of the same screen.
- While porting, two head bugs on the same screen were fixed: `AREA_NAMES` was shadowed by the
  routine builder (the year log and day sheet printed “UNDEFINED”), and the Today-only Flow pill
  and light nudge stayed visible after leaving Today.
