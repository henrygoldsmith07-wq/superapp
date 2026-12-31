# Sources — what Dayward can and cannot read

Dayward is a static, offline-first PWA. A browser cannot read health data or screen time. There is no
web API for steps, sleep, heart rate, workouts, or app usage — and iOS Screen Time is closed to apps
without Apple's Family Controls entitlement. So Dayward never pretends: if a source is not connected,
the screens show an empty state, not numbers.

There are two honest routes in: **the native shell with a real permission**, or **a file export you
import yourself**.

## Capability matrix

| Source | Platform | What it reads | Permission we ask for | Plugin (native shell) | Native shell | Browser / PWA | File import |
|---|---|---|---|---|---|---|---|
| Apple Health | iOS | Steps, sleep analysis, workouts, heart rate | HealthKit read: steps, sleep, workouts, heart rate | `@capacitor-community/health` | Yes — HealthKit sheet | No | `export.xml` from Apple Health → Export all health data |
| Google Health Connect | Android | Steps, sleep, heart rate, exercise | Health Connect read: steps, sleep, heart rate, exercise | `@capacitor-community/health-connect` | Yes — Health Connect screen | No | Google Takeout → Fit / Health Connect CSV |
| Android Screen Time | Android | Daily app usage totals | Usage Access (Settings → Special app access → Usage access) | `UsageStats` | Yes — Usage Access settings page | No | Digital Wellbeing CSV / Takeout usage export |
| Fitbit | Any | Steps, sleep, heart rate, exercise | No consumer API without an OAuth app and a server — we ask for nothing | — | No | No | Fitbit → Account → Download your data (CSV) |
| Garmin | Any | Steps, sleep, heart rate, activities | Garmin Health API is partner-only — we ask for nothing | — | No | No | Garmin Connect → Account → Export your data (CSV) |
| iOS Screen Time | iOS | App usage, pickups | Family Controls entitlement (Apple approval) — Dayward does not hold it | — | No | No | Screen Time export is not offered by Apple |

## Why each permission, and what we do with it

- **HealthKit** — the only door to steps, sleep, workouts and heart rate on iPhone. We read only; we
  never write back to Health. Permission is requested the first time you tap Connect, never on load.
- **Health Connect** — the Android equivalent; one permission sheet covers steps, sleep, heart rate and
  exercise. On Android 13 and below, Health Connect must be installed from the Play Store first.
- **Usage Access** — Android's own gate for screen time. The system sends you to the Usage Access
  settings page; until it is granted, the source stays "Needs the native app".
- **Fitbit and Garmin** — both open their APIs to partners, not to a local app, so there is nothing to
  request. We say so plainly and offer the CSV export instead.
- **iOS Screen Time** — restricted to the Family Controls entitlement. A browser cannot read it and
  neither can an app without Apple's approval. We do not claim otherwise.

## File import

On the web the Connections card in Settings offers an import button per source. The file name is how
Dayward knows where it came from (`export.xml`, `Takeout …`, `digital_wellbeing.csv`, `fitbit….csv`,
`garmin….csv`). Importing records the source as connected by file and stamps the last-sync time; it
never invents numbers for a source that was not imported.

## Where this lives in code

- `src/lib/sources.js` — capability matrix and pure helpers (`capability`, `afterRequest`, `stamp`,
  `detectImport`, `normalise`, `connectedCount`).
- `src/app.js` — `renderSources()`, `connectSource()`, the `#sourcesList` card in the Settings screen.
- State: `state.connections` (kept by backup `normalise`), one entry per source:
  `{ status: connected | denied | imported, lastSync, method }`.
