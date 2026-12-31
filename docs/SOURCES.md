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
