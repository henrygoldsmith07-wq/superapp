# Dayward — AI context

Dayward can hand its data to an AI agent as one compact summary. Settings → **Copy AI context** puts a plain-text block on the clipboard; **Download dayward-context.json** saves the same content as JSON. Nothing leaves the device until you paste it: no account, no network, deterministic sample data only.

## Where it lives

- `src/lib/aicontext.js` — pure builder, no DOM or storage. Node: `const { buildContext } = require('./src/lib/aicontext.js')`. Browser: `window.DaywardContext.buildContext(state, DEMO, today)`.
- `buildContext(state, DEMO, today)` returns:

| field | type | meaning |
|---|---|---|
| `app` | string | always `"Dayward"` |
| `date` | string | ISO date the context is built for (`today`, default `DEMO.TODAY`) |
| `data` | object | the JSON object described below |
| `text` | string | plain-text form, UTF-8, **at most 1200 bytes** |
| `bytes` | number | UTF-8 byte length of `text` |
| `sections` | number | populated top-level sections in `data` (mood, route, sleep, energy, move, screen, supps, last7, labs + optional) |

Arguments: `state` is the saved app state (same shape as `dayward.v1` in localStorage); `DEMO` is `src/demo-data.js`; `today` is optional (ISO string or day object; defaults to the last day in `DEMO.history`). Missing `state` fields fall back to defaults, so `buildContext(null, DEMO)` still works.

## `data` schema

| key | fields |
|---|---|
| `app`, `date`, `day`, `sample` | `"Dayward"`, ISO date, `"Tue 29 Dec 2026"`, `true` (sample dataset, never real user data) |
| `mood` | `checkin` (wired\|bright\|steady\|flat\|foggy), `label`, `score` (0–10 from the history, today), `weekAvg` (7-day mean score) |
| `route` | today's five Dayline stations: `{ key, time, title, done }` — `move` 07:10, `suppsAM` 08:00, `screen` 15:10, `suppsPM` 21:00, `sleep` 23:00 (times shift with the mood plan) |
| `sleep` | `lastNightMin`, `weekAvgMin`, `score` (0–100: 55% duration vs 8h, 25% bedtime consistency, 20% wake-ups), `plan` `{ bed, wake }` as HH:MM |
| `energy` | `score` 0–100 (50% sleep score + 30% mood score ×10 + 10% move done + 10% screen within cap) and `basis` |
| `move` | `done`, `sessionsWeek`, `volumeTodayKg` (from ticked exercises), `volumeWeekKg` |
| `screen` | `todayMin`, `capMin` (mood plan), `capLeftMin` (negative = over cap), `curfew` HH:MM |
| `supps` | `taken`, `total`, `takenNames`, `missingNames` |
| `labs` | sample blood markers `{ marker, value, unit, status }` (only when `DEMO.blood` exists) |
| `last7` | `dates`, `mood`, `sleepMin`, `screenMin`, `volumeKg` — seven entries each, oldest first, today last |
| optional | `money`, `weather`, `study` (due, retention), `nutrition` (kcal, protein), `water`, `miles`, `medals` — included only when `state[key]` or `DEMO[key]` exists |
| `health` | after a Settings → Health import: `{ days, from, to, sleepAvgMin, stepsAvg, screenAvgMin }` from the imported CSV |

Secret-looking keys (`password`, `secret`, `token`, `apiKey`, `authorization`, `cookie`, `session`, `email`, `phone`, `ssn`, `card`, `iban`, `address`) are dropped from any pass-through section, strings are capped at 160 characters, arrays at 12 items and objects at 20 keys.

## Plain-text example (855 bytes, 9 sections)

```
DAYWARD CONTEXT — 2026-12-29 (Tue 29 Dec 2026) · sample data
Mood: Steady · score 7.4/10 · 7-day avg 7.1
Today's route: 07:10 Push day [x] → 08:00 Creatine + D3 [x] → 15:10 2h 18m so far [ ] → 21:00 Magnesium 300mg [ ] → 23:00 Lights out [ ]
Sleep: last night 7h 20m · score 81/100 · 7-day avg 7h 14m · plan 23:00→06:30
Energy: 83/100 (sleep 50%, mood 30%, move 10%, screen-in-cap 10%)
Move: done · today 6,830 kg · week 18,520 kg in 3 sessions
Screen: 2h 18m of 3h cap · 42m left · curfew 22:30
Supps: 3/4 (Creatine, Vitamin D3, Omega-3) · missing Magnesium
Labs: Vitamin D 34 nmol/L low · Ferritin 48 µg/L normal · B12 62 pmol/L normal · Magnesium 0.76 mmol/L normal
Last 7 days: mood 6.8/7.5/6.4/7.6/6.9/7/7.4 · sleepMin 426/440/402/438/414/480/440 · screenMin 168/138/252/174/114/156/138 · volumeKg 0/6210/0/5480/0/0/6830
```

If a caller adds optional sections and the text passes 1200 bytes, the builder trims in this order: optional lines, then the labs line, then the volume array from the last line.

## Example prompt for a subagent

```
You are reading one Dayward context block (pasted below). It is deterministic sample data
for 2026-12-29, not a real person. Use only the numbers in the block.

1. Summarise today in two sentences: the mood check-in, the route stations done vs open.
2. Name the single biggest lever for tomorrow and the exact number behind it
   (sleep score parts, screen cap left, or a 7-day trend).
3. Flag anything over a limit (screen over cap, supplements missing, labs marked low).
4. Do not give medical advice; say "sample data" when you quote a figure.
Reply in under 120 words.

<AI CONTEXT BLOCK>
```

## Automation

- Browser: read `window.DaywardContext.buildContext(state, DEMO, '2026-12-29')`; `data` is plain JSON, `text` is the clipboard string.
- Node: `const { buildContext } = require('./src/lib/aicontext.js'); const DEMO = require('./src/demo-data.js'); buildContext(state, DEMO)` (omit `state` for defaults).
- Tests: `tests/aicontext.test.mjs` covers shape, the 1200-byte limit, determinism, secret stripping and the Settings copy/download flow at 390×844.
