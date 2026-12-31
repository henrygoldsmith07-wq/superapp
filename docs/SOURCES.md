# Data sources (Connections)

Dayward only reads health and screen data when you connect a source. A browser or PWA
cannot read health data or screen time. Only the native shell (Capacitor) with the right
permission can. Everywhere else Dayward offers a file import you choose.

## Capability matrix

| Source | Platform | Live read | Plugin / API | Permission we ask for | What we read and why | Fallback if not connected |
|---|---|---|---|---|---|---|
| Apple Health | iOS native shell only | Yes | @capacitor-community/health (plugin name Health), requestAuthorization | HealthKit read access: sleep, steps, heart rate, workouts | Sleep, steps, heart rate, workouts, so Sleep and Move show real data | CSV export from an Apple Health export app, or log by hand |
| Google Health Connect | Android native shell only | Yes | health-connect, requestPermission | Health Connect read permissions: sleep, steps, heart rate, workouts | Same fields as Apple Health | Google Takeout CSV |
| Android Screen Time | Android native shell only | Yes | usage-stats, requestPermission | Usage Access (Digital Wellbeing) | App usage and total screen time for the Screen area | No export file: log screen time by hand |
| Fitbit | Web / any | No live API here | none | Fitbit account export | Sleep, steps, heart rate | Fitbit CSV export |
| Garmin | Web / any | No live API here | none | Garmin Connect export | Sleep, steps, heart rate, workouts | Garmin Connect CSV export |

## Facts the UI states plainly

- A browser or PWA cannot read screen time or health data; a Connect button only exists in
  the native shell, and only calls the real plugin when the plugin is present.
- iOS Screen Time is restricted to the Family Controls entitlement and is not available to
  Dayward: there is no Apple Screen Time source. Android Screen Time uses Usage Access.
- Apple Health exports export.xml, which this build does not parse; use a CSV export.
- Fitbit and Garmin have no live connection in this build: export a CSV and import it.
- Nothing is faked: an unconnected source leaves the health summary empty and the screens
  show their empty state, never sample numbers.

## Where it lives

- src/lib/connections.js: SOURCES matrix, statusOf(source, env), statusText, canConnect, lastSyncText, webTruth.
- src/app.js: renderConnections() renders a card per source into #connList; requestConnection(id) calls the Capacitor plugin only when Capacitor.isNativePlatform() is true and Capacitor.Plugins[pluginName] exists; status and last-synced time persist in state.connections.
- File import: #healthFile -> DaywardHealthImport.parseHealthCsv -> state.health, summary in #healthSummary, per-day rows in #healthDays.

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
   screen time come from the CSV Health import (same columns); that importer also reads optional Heart rate, SpO2 and Battery columns when a file carries them. The Device status card shows only
   what a real source delivered: steps and sleep from an imported CSV; heart rate, SpO2 and
   battery only when a device or export actually carries them.

### Device status card (Settings)

Shown under Connections: one row per metric (Steps, Heart rate, Sleep, SpO2, Battery), the meta
line names the active source or import, and un-fed metrics stay as an em dash - never a sample
number. It renders from state.health via DaywardDevices.fromHealth and the same summarise()
used for live samples.
