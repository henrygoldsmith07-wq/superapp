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


## Device sync (Gadgetbridge, AGPL-3.0)

Dayward's device model is ported from [Gadgetbridge](https://codeberg.org/Freeyourgadget/Gadgetbridge)
(GitHub mirror: Freeyourgadget/Gadgetbridge), the open-source Android bridge to smartwatches and
bands. Licence: **GNU AGPL-3.0** (app code; OsmAnd-derived files GPLv3, Bouncy Castle MIT). No
Gadgetbridge code is vendored in this repo: the port is a clean rewrite of the data model in
src/lib/devices.js with attribution here. Gadgetbridge is a separate Android app you install
from F-Droid; Dayward does not ship it.

### What the port keeps (with the source file it came from)

| Gadgetbridge source | What it says | Dayward (src/lib/devices.js) |
|---|---|---|
| model/ActivityKind.java | Sleep kinds are bit flags: LIGHT_SLEEP 0x02, DEEP_SLEEP 0x04, REM_SLEEP 0x01000000, AWAKE_SLEEP 0x02000000; isSleep() is true for SLEEP_ANY or those four | KIND constants, sleepStage(code), isSleep(code) |
| model/BatteryState.java | UNKNOWN, BATTERY_NORMAL, BATTERY_LOW, BATTERY_CHARGING, BATTERY_CHARGING_FULL, BATTERY_NOT_CHARGING_FULL, NO_BATTERY; several device handlers treat level > 20 as normal, <= 20 as low | batteryState(level, charging), batteryText(level, charging) |
| model/DailyTotals.java | Daily sleep is light + deep + rem; awake is excluded from the total | summarise().sleepMin.total |
| model/HeartRateSample.java, model/Spo2Sample.java | HR is an int bpm; SpO2 is an int 0-100 (type manual / automatic / unknown) | summarise().hrAvg / hrMin / hrMax and spo2Avg / spo2Min |
| GBDaoGenerator/GBDaoGenerator.java (Device, DeviceAttributes, battery level, activity samples) | A device is name, manufacturer, identifier (MAC), typeName, model, alias, firmware; samples are timestamped rows per minute (steps, heart rate kind, battery) | summarise(samples) rolls a day of minute samples into one record |

### Which devices can feed Dayward, and how

Gadgetbridge talks to the band itself (Bluetooth LE) and needs no vendor account. The device
families below are the biggest ones in Gadgetbridge's own device tree
(app/src/main/java/.../service/devices): huami (Mi Band, Amazfit), xiaomi, garmin, huawei, pebble,
banglejs, pinetime, casio, colmi, cmfwatchpro, oppo, nothing, withingssteelhr, miband, lefun, no1f1,
tlw64, plus ~40 more families.

Two routes carry the data into Dayward:

1. **Health Connect (Android, live)** - the health-connect plugin already in the Connections
   matrix. Health Connect is the record store of steps, heart rate, sleep and oxygen saturation
   on Android 14+. Gadgetbridge itself does not write to Health Connect (checked: no Health
   Connect code in its repo), so the live route is the vendor app or another writer; the honest
   route for a Gadgetbridge-only band is the export below.
2. **Gadgetbridge export (file)** - Gadgetbridge's Data management -> Export data writes a local
   SQLite database (Gadgetbridge or Gadgetbridge_YYYYMMDD) to its export directory, plus
   per-activity GPX files for workouts. Dayward does not read SQLite; per-day steps, sleep and
   screen time come from the CSV Health import (same columns); that importer also reads optional
   Heart rate, SpO2 and Battery columns when a file carries them. The Device status card shows
   only what a real source delivered: steps and sleep from an imported CSV; heart rate, SpO2 and
   battery only when a device or export actually carries them.

### Device status card (Settings)

Shown under Connections: one row per metric (Steps, Heart rate, Sleep, SpO2, Battery), the meta
line names the active source or import, and un-fed metrics stay as an em dash - never a sample
number. It renders from state.health via DaywardDevices.fromHealth and the same summarise()
used for live samples.


## Runs and routes (OpenTracks, Apache-2.0)

The run log and route recorder follow [OpenTracks](https://github.com/OpenTracksApp/OpenTracks)
(Apache-2.0), the open-source Android GPS tracker forked from MyTracks. No OpenTracks code is
vendored: `src/lib/runs.js` is a clean JS rewrite of its track model, with attribution here.

| OpenTracks source | What it does | Dayward (`src/lib/runs.js`) |
|---|---|---|
| data/models/TrackPoint.java (`distanceToPrevious`) | Distance between consecutive GPS points | `haversine(a, b)`; `analyse()` sums consecutive legs |
| stats/TrackStatisticsUpdater.java | Moving time counts only segments faster than ~0.5 m/s; idle time is excluded | `MOVING_SPEED_MPS = 0.5`, `analyse().movingS` |
| stats/TrackStatistics.java | `totalDistance`, `totalTime`, `movingTime`, `maxSpeed` per track | `analyse()` fields `distanceM`, `durationS`, `movingS`, `paceSec` |
| data/models/Track.java, Marker.java | Route stored as ordered points; markers are points on the track | polyline storage: `encodePolyline` / `decodePolyline` |
| ui/track drawing over a map | The recorded track is drawn as a line on a map | `routePath(points, w, h, pad)` fits the track into the card's SVG box as a path (no network map, just the line and a faint grid) |

Splits: one entry per completed kilometre, the crossing time interpolated between the two
points that bracket 1 km (`analyse().splits`).

Capture: Move -> Runs. A distance in km and a time (`24:10`, `1:02:30`, or minutes) build a
run through `makeRun()`; empty state stays a sentence, never sample numbers.

GPX: `toGpx(name, points, date)` writes a GPX 1.1 track (trkpt lat/lon with `<time>` at one-second steps from the run's date), and `parseGpx(xml)` reads a
GPX 1.0/1.1 track back into { name, points, timed }, each point's time taken as seconds from the
first one. A GPX whose points carry no `<time>` is refused rather than guessed, since pace and
splits would be invented. Imported tracks go through the same `makeRun({ points, date })` path as a
typed run, so they get the same kilometre splits and polyline; `toGpx` output re-imports to the
same distance.
## Longevity track (Move)

The Longevity card on Move follows the weekly physical-activity targets in the WHO 2020
guidelines on physical activity and sedentary behaviour for adults: 150-300 minutes of
moderate-intensity aerobic activity a week (Dayward counts zone 2 minutes towards 150),
muscle-strengthening activity on 2 or more days a week, and balance training on 2 or more
days a week in the plan (the WHO recommends 3+ for adults 65 and over).
https://www.who.int/publications/i/item/9789240015128

The card itself is Dayward's own: src/lib/longevity.js, the #longevityCard markup and the
.lg-* styles were written from scratch. The screen pattern (a weekly plan rail, a daily
readiness score, today's session with start and stop, and a multi-week strip) was inspired
by the Rejuva longevity workout app's public screenshots; no Rejuva code, assets or copy
were used. Readiness is only scored when last night's sleep is on record, and it stays an
em dash until then.
