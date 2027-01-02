# State machines — the implicit ones, made explicit

Dayward holds no explicit state machine today: each interactive piece is a handful of
loose booleans, CSS classes or module-scoped objects in `src/app.js`. This document
names every machine that acts like one, gives its states and transitions, lists the
**illegal transitions the code still allows**, and points at the smallest model in
[`src/lib/machines.js`](../src/lib/machines.js) with the tests that pin it in
[`tests/machines.test.mjs`](../tests/machines.test.mjs).

Scope: the eight machines that gate user-visible behaviour — screen router, overlay
(sheets), toast, rest ring, breath timer, Move runner, onboarding, check-in. Minor
state (a fold's open flag, a filter chip, the habit-form draft) is listed at the end
and deliberately not modelled: it has no illegal transition that matters.

The model is a table of `state → event → state`. `next(state, event)` returns the next
state for a legal transition and `null` for an illegal one. Every state is checked
reachable from the initial state, and every target is a named state.

---

## 1. Screen router

**State today:** `.screen.active` class in `index.html` (28 `<section class="screen"
data-screen="…">`), `#nav.hidden` + `#nav.inert`, `location.hash`, the `DIRTY` map of
stale-render flags, and `weekReturnFocus` for the one pushed screen. Code:
`setTab` (app.js:5233), `openWeek`/`closeWeek` (app.js:5252), `openCourses`
(app.js:5269), `openSettings`/`closeSettings` (app.js:8513/8532), `renderScreen`
(app.js:5097).

**Model:** `machines.router` — state = the active screen name, 10 tabs (`today`,
`move`, `screen`, `sleep`, `supps`, `study`, `food`, `habits`, `money`, `breath`) and
18 non-tab screens. `navVisible(state)` is true exactly for the tabs.

| From | Event | To | Guard in the app |
| --- | --- | --- | --- |
| any screen | `tab(name)` | `name` | tab `name` is a real `.screen` with a tab (or a hash tab) |
| any screen ≠ week | `openWeek` | `week` | nav hidden + inert, `weekReturnFocus` saved |
| `week` | `closeWeek` | `today` | restores focus |
| any screen ≠ courses | `openCourses` | `courses` | nav hidden + inert |
| any screen ≠ settings | `openSettings` | `settings` | nav hidden + inert, settings overlay opens |
| any screen ≠ today | `back` | `today` | only the settings screen's back button calls `setTab('today')` |
| `hashchange` | `tab(hash)` | hash tab | 7 hash tabs: today, move, screen, sleep, supps, study, money |

**Illegal transitions the code still allows**

- `setTab('typo')` toggles every `.screen` off and leaves the nav up: a blank
  `<main>`. No screen-name guard exists.
- `openWeek()` while already on week overwrites `weekReturnFocus` (no stack). The same
  for `openCourses()` and `openSettings()` — re-entry is never refused.
- `closeSettings()` (overlay close: Esc, backdrop, `#settingsClose`) closes only the
  overlay; the settings screen stays active with the nav hidden. Recovery depends on
  the screen's own back button (`#closeSettings` → `setTab('today')`). That is
  intentional but is a state drift the router cannot see.
- `renderScreen(name)` sets `DIRTY[name] = false` unconditionally, including for a
  name with no branch (adds a stale-false key) and after a throw in a render (the
  flag is already cleared). It also carries two dead branches — `else if (name ===
  'food')` and `else if (name === 'habits')` appear twice; the later one can never run.
- The `DIRTY` flag is the only re-render trigger: any path that flips a screen's data
  without setting `DIRTY[name] = true` leaves a stale screen.

**Pinned:** `machines.test.mjs` — router transitions, unknown tab refused, week
re-entry refused, every `data-tab` and `data-screen` in the markup is a router state,
`setTab` shows the nav while `openWeek`/`openCourses` hide it, `setTab` renders only
when `DIRTY[name]`.

---

## 2. Overlay (every sheet and full-screen panel)

**State today:** `.classList.add('open')` on ~20 elements (`routineSheet`, `exSheet`,
`tonightSheet`, `learnSheet`, `noteSheet`, `daySheet`, `settings`, `medalScreen`,
`wrapped`, `checkin`, `runner`, `teacher`, the cook sheet, the why sheet, …) plus
`aria-hidden="true|false"` and, for some only, `inert` on the background. There is no
registry of what is open; each `openX()`/`closeX()` pair owns its own class.

**Model:** `machines.overlay` per overlay — `closed ⇄ open`; `open` only from
`closed`, `close` only from `open`.

| From | Event | To |
| --- | --- | --- |
| closed | `open` | open |
| open | `close` | closed |

**Illegal transitions the code still allows**

- Opening a second overlay while one is already open: nothing closes the first, so two
  `.open` sheets can stack (`openSettings()` with the routine builder open, a note
  sheet over the check-in, …).
- Closing an overlay that is not open: `closeRoutine` and a few others guard
  `if (!sh.classList.contains('open')) return;`; `closeSettings`, `closeNoteSheet` and
  `closeRunner` do not.
- Half-paired attributes: some open paths set `aria-hidden="false"` then never set it
  back to `"true"` on their close path (and vice-versa) — the `aria-hidden` toggle is
  a copy-pasted pair, not derived from one state.
- `inert` on the background is set only by the settings overlay and the runner; the
  other sheets leave the page behind them focusable (the focus trap in
  `src/lib/focus.js` is what saves them).
- Focus return is per-overlay ad hoc (`weekReturnFocus`, `.focus()` on a stored
  button, or nothing).

**Not changed here:** consolidating all overlays behind one `openOverlay(id)` would
touch every call site; the low-risk step is the model + a check that open/close pairs
set `aria-hidden` both ways (done for the modal roots that have `role="dialog"`;
`tests/overlay-a11y.test.mjs` already covers the registered roots).

---

## 3. Toast (task toast and flow toast)

**State today:** two independent surfaces. `taskToast` uses the `hidden` attribute +
`taskToastT` timer (`taskToastShow`, app.js:10462); the flow toast uses `flowHud` and
`flowToastT` (`flowToast`, app.js:10320).

**Model:** `machines.toast` — `hidden ⇄ shown`; `show` while shown restarts the timer
and stays `shown`; `expire` only from `shown`.

| From | Event | To |
| --- | --- | --- |
| hidden | `show` | shown |
| shown | `show` | shown (timer reset) |
| shown | `expire` | hidden |

**Illegal transitions the code still allows**

- `expire` from hidden: harmless, the timer has already been cleared.
- A task toast and a flow toast can be visible at the same moment: they do not know
  about each other.
- Only the latest timer wins (`clearTimeout` before every `show`), which is the
  intended rule; there is no queue.

**Pinned:** `machines.test.mjs` (toast re-show, expire-only-when-shown).

---

## 4. Rest ring (`restState`)

**State today:** app.js:5137 —
`{ running: false, total: REST_SECONDS, endsAt: 0, revealed: false }`, plus
`restTimer` (interval) and `restFocus`. Code: `startRest` (5217), `endRest` (5226),
`tickRest` (5207), `renderRestCard`, `paintRestRing`. The UI binds the answer card
while resting.

**Model:** `machines.rest` — `idle → running → revealed`, back to `running` on a
grade or to `idle` on stop/expire.

| From | Event | To | Where |
| --- | --- | --- | --- |
| idle | `start` (start rest CTA) | running | `startRest` — clears any timer, resets `revealed` |
| running | `reveal` (Show answer) | revealed | `restState.revealed = true` |
| revealed | `grade` (Again/Good/Easy) | running | `gradeStudyCard` |
| running / revealed | `stop` (End rest) | idle | `endRest` — clears the interval |
| running / revealed | `expire` (clock hits 0) | idle | `tickRest` |

**Illegal transitions the code still allows**

- `start` while running: `startRest` is only called from the toggle when not running,
  but it is not guarded — a second caller silently moves `endsAt` and restarts the
  clock.
- `reveal` when not running: the reveal handler is unguarded
  (`restState.revealed = true`), safe only because the button is rendered while
  running.
- `endRest` when idle: no guard; it clears nothing and re-renders.
- `revealed` stays `true` after `endRest` (state `idle` with `revealed: true`) until
  the next `startRest` resets it — an inconsistent pair, invisible today because
  `renderRestCard` reads `revealed` only while running.

**Pinned:** `machines.test.mjs` — rest transitions and the app's field/guard shapes
(`startRest` resets `revealed`, `endRest` clears the interval).

---

## 5. Breath timer (`BRV`)

**State today:** app.js:4931 —
`{ pattern: 'box', length: 60, running: false, start: 0, plan: null, timer: 0, bound: false }`.
Code: `brToggle` (4971), `brStep`, `brFinish` (4961), `bindBreath`, `renderBreath`.

**Model:** `machines.breath` — `idle ⇄ running`; `start` from idle, `stop` (cancel,
no log) and `finish` (session complete, logged) both land in `idle`; `pick` (pattern
or length) only from `idle`.

| From | Event | To |
| --- | --- | --- |
| idle | `start` | running |
| idle | `pick` (pattern / length pill) | idle |
| running | `stop` (Stop button) | idle — clears the interval, no session logged |
| running | `finish` (`ph.done`) | idle — logs minutes, saves, re-renders |
| running | `pick` | **refused in the app** (`if (!BRV.running)`) |

**Illegal transitions the code still allows**

- Leaving the Breath screen while running keeps the interval alive; the session keeps
  counting and will `finish` and log even though the screen is hidden (deliberate, but
  the timer outlives the view).
- `brToggle` clears the existing interval before setting a new one, so a double start
  cannot stack two timers; `BRV.bound` is never reset, so if the screen node were ever
  replaced the delegated handler would be lost.

**Pinned:** `machines.test.mjs` — breath transitions, `pick` refused while running,
the `BRV` shape and `brToggle` clearing the interval.

---

## 6. Move session runner (`runner`)

**State today:** app.js:6639 — `runner = null` (closed) or a state object:
`{ startedAt, finishedAt, logged[][], studiedMs, cards, cardNo, card, restStart,
restEndsAt, restTimer, raf, pulse, summary }`. Rest is encoded by `restEndsAt > 0`;
the summary by `summary != null`; a card is shown when `card` is set. Code:
`openRunner` (6671), `onRunnerLog` (6800), `startRunnerRest` (6733),
`endRunnerRest` (6792), `finishRunner` (6814), `closeRunner` (6724).

**Model:** `machines.runner` — `closed → logging ⇄ resting → summary → closed`,
plus the finished-session shortcut `closed --openFinished--> summary`.

| From | Event | To |
| --- | --- | --- |
| closed | `open` (Move CTA) | logging (resumes the draft if one exists) |
| closed | `openFinished` (today's session is already logged) | summary |
| logging | `log` (Log set, sets remain) | resting |
| logging | `logLast` (last set of the last exercise) | logging (pulse, then Finish) |
| logging | `finish` | summary (record saved, medals awarded) |
| logging | `close` | closed |
| resting | `restEnd` (timer hits 0 / skip) | logging |
| resting | `log` | resting |
| resting | `finish` / `close` | summary / closed |
| summary | `close` (Done / X) | closed |

**Illegal transitions the code still allows**

- `open` while already open: `openRunner` returns the existing state and re-renders —
  guarded (`if (!runner)`), so no double start.
- `log` after `summary`: guarded (`if (!runner || runner.summary) return;`).
- `log` while resting: `onRunnerLog` checks only `runner` and `summary`, so a stray
  tap would append a set and restart the rest timer mid-rest.
- `finish` with zero sets logged: `finishRunner` still writes a 0-set record and shows
  the summary (deliberate: it is how "Finish early" behaves).
- `restEnd` after the runner is closed: guarded by `if (!runner || !runner.restEndsAt)`
  in `tickRunnerRest` and `stopRunnerRest`.

**Pinned:** `machines.test.mjs` — runner transitions and the `onRunnerLog` /
`openRunner` guards in the source.

---

## 7. Onboarding (`OB`)

**State today:** app.js:8181 — `OB = { step, steps: ['intro','goal','blockers',
'strict','vote'], goal, days, blockers, strictness, result }`. Code: `renderOb`,
`obStep(delta)`, `finishOb`, `openOnboard`.

**Model:** `machines.onboard` — linear, one step forward/back at a time, `done` after
the vote.

| From | Event | To |
| --- | --- | --- |
| intro | next | goal |
| goal | next / back | blockers / intro |
| blockers | next / back | strict / goal |
| strict | next / back | vote / blockers |
| vote | back / finish | strict / done |
| done | reopen | intro |

**Illegal transitions the code still allows**

- `back` at `intro` clamps (no-op).
- `next` at `vote` calls `finishOb()` instead of advancing — legal at the table's
  edge, the model spells it as `finish`.
- Changing an earlier answer after moving on is allowed (state is kept in `OB`).

**Pinned:** `machines.test.mjs` — the full forward path and the boundary events.

---

## 8. Check-in (`CI`)

**State today:** app.js:3411 — `CI = { step: 0, happened, assuming, alternative,
next, prediction, probability, showAlt }`. `CI_STEPS = M.CHECKIN` (three questions).
Code: `renderCi`, `openCi` (3504), `closeCi` (3523), `ciFinish`, the step-4
prediction screen.

**Model:** `machines.checkin` — `q0 → q1 → q2 → predict → done`, back one at a time.

| From | Event | To |
| --- | --- | --- |
| q0 | next / back | q1 / q0 (close) |
| q1 | next / back | q2 / q0 |
| q2 | next / back | predict / q1 |
| predict | finish / back | done / q2 |
| done | reopen | q0 |

**Illegal transitions the code still allows**

- A draft is persisted per day (`ciDraft()`), so reopening resumes at
  `M.checkinStep(entry)`, not always `q0` — the model's initial is the fresh day.
- `ciFinish(true)` (skip the prediction) jumps `predict → done` without a value.
- `showAlt` is a fold inside `q2` and is not a state of its own.

**Pinned:** `machines.test.mjs` — check-in transitions.

---

## Minor state (not modelled)

Loose booleans whose illegal transitions have no visible effect, listed so they are
not mistaken for missing machines: fold flags (`routineOpen`, `excuseLogOpen`,
`excuseListAll`, `fqOpen`), filter/pick state (`FOOD_PANE`, `CAL_TAB`, `EV_VIEW`,
`coursesView`, `DAYW`), draft form fields (`hfDays`, `hfIcon`), the Flow panel's
`flowPanel.open` (mirrors `flowRunning` and the speech-recognition lifecycle, which
is browser-owned), the wrapped stage index, and the theme (`state.theme` + the
`prefers-color-scheme` listener).

If one of these grows an illegal transition that a user can hit, add it to
`src/lib/machines.js` and a row here.
