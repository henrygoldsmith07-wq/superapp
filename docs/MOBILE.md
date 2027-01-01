# Dayward on mobile — Capacitor wrapper

Dayward is a static, offline-first web app. The native iOS and Android builds wrap the
same files (\`webDir: "."\`) with Capacitor, so there is no rewrite and the web app stays the
source of truth: every change ships to web, iOS and Android from one commit.

Run \`npm run sync\` after changing web files to copy them into the native projects.

## Files

- \`capacitor.config.json\` — appId \`com.dayward.app\`, appName \`Dayward\`, \`webDir: "."\`,
  \`server.androidScheme: "https"\`, splash background \`#0B0E14\`.
- \`package.json\` — Capacitor 7 core/cli/ios/android plus \`sync\`, \`open:ios\`, \`open:android\`
  (and one-time \`add:ios\` / \`add:android\`) scripts.
- \`tests/mobile.test.mjs\` — guards the config, the manifest (standalone, 192/512, maskable),
  the apple-touch-icon, the service-worker shell list and the mobile CSS.

## Build steps

\`\`\`bash
npm install                 # Capacitor core, cli, ios, android
npm run add:ios             # once: creates the ios/ project
npm run add:android         # once: creates the android/ project
npm run sync                # after every web change: copies the app into both projects
npm run open:ios            # opens Xcode
npm run open:android        # opens Android Studio
\`\`\`

Requirements: Xcode 16+ on macOS for iOS, Android Studio with SDK 35+ for Android.

## Signing

- **iOS** — open \`ios/App/App.xcworkspace\`, set the Team on the App target, pick a bundle id
  (\`com.dayward.app\` is the default), then Product → Archive → Distribute App.
  For TestFlight push, create an App Store Connect record and use automatic signing.
- **Android** — \`cd android && ./gradlew bundleRelease\` after adding a keystore:
  \`keytool -genkeypair -v -keystore dayward-release.jks -alias dayward -keyalg RSA -keysize 2048 -validity 10000\`,
  then point \`android/key.properties\` at it and wire the signing config in \`android/app/build.gradle\`.
- Never commit a keystore or the Play/App Store credentials.

## HealthKit and Health Connect

Dayward keeps its own log in localStorage; HealthKit / Health Connect are optional read-only
inputs, added later as plugins rather than baked into the web app:

- **iOS** — \`@capacitor-community/health\` (HealthKit). Needs the HealthKit capability and the
  \`NSHealthShareUsageDescription\` / \`NSHealthUpdateUsageDescription\` keys in \`Info.plist\`.
  Read sleep, steps and workouts; ask for the narrowest types; never write without a toggle.
- **Android** — \`@capacitor-community/health-connect\` (Health Connect). Declare the permission
  strings in \`AndroidManifest.xml\` and the privacy policy in the Play Console listing.
- Both must degrade gracefully on the web: the web app already treats external data as
  optional, and no number is hard-coded — imported data lands in the same state keys.

## PWA vs native

| | PWA | Native (Capacitor) |
|---|---|---|
| Install | Add to Home Screen, manifest + service worker | App Store / Play Store |
| Offline | service worker cache (sw.js) | bundled files, no network needed at start |
| Notch / home bar | \`env(safe-area-inset-bottom)\` on nav and sheets | same CSS, plus native safe areas |
| Inputs | 16px minimum font to stop iOS zoom | same |
| Health data | not available | HealthKit / Health Connect plugins |
| Updates | instant on reload | web assets update with the app build |

## Mobile rules kept in the app

- Every tappable control has a 44x44 minimum hit area (see the touch-target block in \`src/styles.css\`).
- Inputs never drop below 16px, so iOS does not zoom on focus.
- The bottom nav and bottom sheets clear the home bar with \`env(safe-area-inset-bottom)\`.
- The manifest is standalone, portrait, with 192, 512 and maskable icons and 4 shortcuts.


## Deep links

Every tab has a link in both shapes:

- Native: `dayward://today`, `dayward://move`, `dayward://screen`, `dayward://sleep`, `dayward://supps`, `dayward://study`, `dayward://food`, `dayward://habits`, `dayward://money`, `dayward://breath`
- Web: `https://<host>/index.html#move`, or `https://<host>/study`

`src/lib/deeplink.js` parses both forms (UMD, tested in `tests/deeplink.test.mjs`);
`src/deeplink.js` turns a link into `location.hash = '#<tab>'` and listens for Capacitor's
`App.appUrlOpen`.

Register the scheme natively:

- iOS — `Info.plist` → `CFBundleURLTypes` with `CFBundleURLSchemes: ["dayward"]`. The `@capacitor/app`
  plugin delivers the URL to `appUrlOpen`.
- Android — intent-filter on the main activity with `<data android:scheme="dayward" />`, plus the
  https host filter with `android:autoVerify="true"` and an `assetlinks.json` on the host.

The manifest already carries 8 app-icon shortcuts (Today, Move, Screen, Sleep, Study, Food, Habits,
Money) that open `./index.html#<tab>`; every one resolves through the same parser.

## Native health plugin bridge

Health data stays optional. The bridge is documented so a later plugin drops in without touching
app logic:

- iOS (HealthKit) — `@capacitor-community/health`: read-only access to sleep, steps and workouts;
  add the HealthKit capability and `NSHealthShareUsageDescription` / `NSHealthUpdateUsageDescription`
  to `Info.plist`. Convert samples to the app's own state keys before they reach `src/lib/*`.
- Android (Health Connect) — `@capacitor-community/health-connect`: declare `READ_SLEEP`,
  `READ_STEPS`, `READ_EXERCISE` and the Play privacy disclosure.
- Web fallback — the bridge reports "not available" and Dayward keeps its own log; no number is
  hard-coded, so imported data behaves exactly like a check-in.

