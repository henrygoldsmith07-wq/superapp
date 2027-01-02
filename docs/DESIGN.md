# Dayward — design system

Dayward's identity comes from the product's own idea: **one place for your whole day**. A day is drawn as a single route line; the areas are line colours; the mood check re-routes the line. Nothing is borrowed from Hale's pale grounds, serif display or floral bloom.

Docs last verified against 7fa0c6f on 2026-12-30.

## Name

**Dayward** — toward the day; wayfinding suffix `-ward`. Tagline: *your whole day, one route.*

## Tokens (`:root`, dusk)

All colour, surface and text tints come from custom properties in `src/styles.css`. Nothing in a component hard-codes a dark surface or a near-white text tint.

| Group | Tokens | Dusk values |
|---|---|---|
| Ground | `--bg`, `--ink` | `#0B0E14` (tinted black, never pure #000) |
| Surfaces | `--surface`, `--surface-2`, `--surface-3` | `#121926`, `#182131`, `#1E2839` (closer things lighter) |
| Cards / panels | `--card-top`, `--card-bot`, `--card-hi-top`, `--card-hi-bot`, `--panel-top`, `--panel-bot`, `--disc-top`, `--disc-bot` | `#131A28 → #0F1521`, `#182233 → #131B29`, `#151D2C → #111824`, `#182131 → #121926` |
| Lines | `--line`, `--line-strong`, `--nav-line` | `rgba(255,255,255,.075)`, `.13`, `.09` |
| Text | `--text`, `--muted`, `--dim` | `#E7EBF3` (~90% white), `#939DB2`, `#7A85A0` |
| Text tints | `--t-strong`, `--t-title`, `--t-body`, `--t-quiet` | `#F4F6FA`, `#DCE1EB`, `#BCC5D6`, `#A9B2C5` |
| Area hues | `--move`, `--screen`, `--sleep`, `--supps`, `--study`, `--food` (+ `--*-rgb`) | `#FF9560`, `#6CCBFF`, `#9A97FF`, `#B9E87A`, `#FF8FA8`, `#FF8FA3` |
| Accent / exception | `--sun`, `--warn` | `#FFD166` (mood selection, primary accent), `#FFB86B` (exceptions only: over cap, low blood marker) |
| Stage | `--stage-1`, `--stage-2`, `--stage-3` | `#121B2B`, `#07090D`, `#050608` |
| Onboarding | `--onboard-1..3` | `#101826`, `#0B0E14`, `#080B10` |
| Nav | `--nav-bg` | `rgba(14,20,31,.92)` |
| Washes | `--w-1..5` | `rgba(255,255,255,.035)` → `.32` |
| Route | `--traveller`, `--glow-rgb` | `#FFFFFF`, `108,203,255` |
| Radius | `--r-card`, `--r-inner` | `18px`, `12px` |
| Fonts | `--font`, `--mono` | `'Bricolage Grotesque', system-ui, …`, `'DM Mono', ui-monospace, …` |

Colour comes from the content: each area screen uses its own hue as the single accent; the Today route carries the area hues because the line *is* the day.

## Themes

Four themes, set on `html[data-theme]` and saved as `state.theme` in `dayward.v1` (`null` = auto). `src/lib/theme.js` owns the presets and the auto-by-time rule.

| Preset | Ground | Cards | Accent `--sun` | Text / muted / dim | Notes |
|---|---|---|---|---|---|
| `dusk` (default) | `#0B0E14` ink blue | `#131A28 → #0F1521` | `#FFD166` | `#E7EBF3` / `#939DB2` / `#7A85A0` | the original Dayward ground (`:root`) |
| `dawn` | `#16110D` warm charcoal | `#261E16 → #1C1610` | `#FF8A4C` | `#F0E7DC` / `#B3A391` / `#94846F` | warm-tinted lines `rgba(255,232,214,.08)` |
| `forest` | `#08120D` deep green ink | `#11241A → #0C1A13` | `#C9E87A` | `#E4EFE7` / `#9CB3A4` / `#7B9486` | green-tinted lines `rgba(200,255,226,.075)` |
| `paper` (light) | `#F3F5F7` cool white | `#FFFFFF → #F7F9FB` | `#94560A` | `#10161F` / `#48536A` / `#5C6880` | darker area hues: move `#B4441A`, screen `#0D5FA6`, sleep `#4B45B5`, supps `#3F6B12`, warn `#A34A00` |

- `theme.js`: `PRESETS = ['dusk','dawn','forest']`, `GROUND = { dusk:'#0B0E14', dawn:'#16110D', forest:'#08120D', paper:'#F3F5F7' }`, `DAWN_BEFORE = 8`, `DUSK_AFTER = 19`.
- Auto (System): `pickTheme(saved, autoTime, hour, prefersLight)` → the pinned preset, else the by-time preset, else `paper` when the system prefers light, else `dusk`. `state.theme = null` is auto; a pin clears `autoTime`.
- A tiny inline script in `index.html` sets `data-theme` before first paint; keep it in sync with `pickTheme`. `<meta name="theme-color">` follows the ground.
- `scripts/theme-contrast.mjs` parses the four token blocks out of `src/styles.css` and asserts WCAG AA (4.5:1) for 27 pairings × 4 themes; `tests/logic.test.mjs` #23 runs it. Dusk `--dim` is `#7A85A0` (the old `#6E7991` measured 4.42:1 on `--bg`).
- The Wrapped takeover has its own per-theme tokens: `--wr-lime-bg/fg`, `--wr-forest-bg/fg`, `--wr-black-bg/fg`, `--wr-cream-bg/fg`, `--wr-done-bg/fg`, `--wr-dot-1..3`, `--wr-glow-rgb`. Dusk keeps lime `#D8FF3E`, forest `#123B24`, black `#0B0D09`, cream `#F3E4C3`; dawn warms to amber/charcoal, forest goes lime/green-ink, paper keeps the light seasonal set. Keep them in all four blocks — `theme-contrast.mjs` also checks the slide pairs.

## Type

- **Bricolage Grotesque** (variable 200–800, `src/fonts/bricolage.woff2`, OFL) — display + UI. Anchors at 700 with tight tracking.
- **DM Mono** 400/500 (`src/fonts/dmmono-400.woff2`, `dmmono-500.woff2`, OFL) — times, labels, units, data. Uppercase micro-labels at 8–10px with 0.11–0.15em tracking.
- Body 14px / line-height 1.35. One strong weight contrast: 700 display against 400/500 body and mono labels.
- Numeral scale in use: `.rv-done-n` 50px, `.anchor-num .big` 47px, `.score-num .big` 46px, `.w-title` 35px, `.moon-hours` 33px, `.light-big` / `.debt-big` 32px, `.ob-title` 30px, `.area-title h2` 27px, `.rv-q` 21px — all with `font-variant-numeric: tabular-nums` and tracking `-0.03em` to `-0.045em`.

## Spacing, shape, touch

- Screen padding `0 20px 104px` on a 390×844 phone frame (bottom clears the nav); below 480px the phone goes full-bleed `100vw × 100dvh`.
- Radii: `--r-card: 18px`, `--r-inner: 12px`; pills and CTAs `999px`; inner radius = outer − padding.
- 44×44 touch targets (hot zones via `::after` where the visible size must stay small), `:focus-visible` rings on every interactive control.
- Today must fit 390×844: the week card bottom stays above the nav top at 768px.

## Motion

 `--spring: cubic-bezier(.34,1.56,.64,1)` for nodes, checks, mood discs, cards, moon phase, Wrapped dots and slide swaps (`.wrapped-stage.swap` 0.58s spring).
- Screen enter: `.screen.active` 0.26s `cubic-bezier(.2,.7,.2,1)`, 8px rise; Week slides in 0.3s from 18px right.
- Object-first: the Dayline is a grooved track with a light traveller running wake → now; the Moon is the Sleep object (drag horizontally to shift bedtime 15m per 14px, clamped 4–10h, saved on release); Wrapped dots land one by one.
- One thing still moves at rest: the Now node pulses and the traveller loops every 7.5s; the moon glow breathes every 5.5s.
- `prefers-reduced-motion`: one global rule (`@media (prefers-reduced-motion:reduce)`) sets `animation-duration:.001ms`, `animation-iteration-count:1` and `transition-duration:.001ms` on everything.


## Icons and install surface

The launcher mark is a sunrise: one vivid `#FF6B1A` sun disc with two ink-dot eyes, half-hidden behind a bone `#F7F4EC` horizon bar (the Dayline), on the ink `#0B0E14` ground. It is the "go against the grid" move: a dark ground plus one saturated warm disc against a home screen of pale flat icons, a two-dot face for instant recall, and one silhouette (disc + bar) that survives the 40 px greyscale squint test. Flat fills only — no gradients, no shadows, no text.

- `favicon.svg` — 32-grid ink tile (radius 7) with the same sunrise glyph → `favicon.ico` (16/32/48 PNG entries) + `<link rel="icon">`.
- `icon-maskable.svg` — 1024 full-bleed ink `#0B0E14` square; the sunrise mark sits inside the 40% maskable safe circle (measured max radius 0.385 of the width) → `icons/icon-maskable-512.png` (manifest `maskable`), `apple-touch-icon.png` (180) and `apple-touch-icon-120.png` (120).
- `icon.svg` — 1024 rounded tile (radius 224) with a 1% top light edge → `icons/icon-192.png`, `icons/icon-512.png` (manifest `any`) and `icons/icon.svg` (vector copy).
- `safari-pinned-tab.svg` — one-colour (`#000`) sunrise silhouette linked as `<link rel="mask-icon" color="#FF6B1A">` for Safari's tinted pinned tab; the web manifest has no monochrome purpose, so this is the tinted variant.
- `assets/icon-only.png` (1024, opaque), `assets/icon-foreground.png` (1024, transparent, glyph scaled .82 so it stays inside Android's adaptive safe circle, max radius 0.316) and `assets/icon-background.png` (1024 ink) are the Capacitor native asset masters for `npx @capacitor/assets generate`.

One canonical manifest, `manifest.webmanifest` (`lang` en-GB, `id`/`scope` `./`, `display` standalone + `display_override`, theme/background `#0B0E14`, five 780×1688 `narrow` screenshots from `docs/screenshots/`, four shortcuts deep-linking `#today/#move/#screen/#sleep`). No gradients in the icons — flat ink ground, flat vivid sun, flat bone horizon, ink eyes. Icon sheet: `docs/icon-sheet.png`. 24-icon home-screen grid, before vs after: `docs/icon-grid-before-after.png`.

## Sound hierarchy (AGENTS.md)

Every UI sound carries the same hierarchy as the visual:

- **Tiny, low-stakes** (a habit tick, a filter change, a step in a form): a quiet, light tick — short, high, low gain.
- **Consequential or completing** (finishing a session, saving the day, closing a week, a personal best): weightier, satisfying — multi-note, longer decay, lower root.
- **Never one generic sound for everything.** Each tier has its own voice; a screen never plays a "big" cue for a small tap.
- **Sound confirms the outcome, not the tap** — play on the result (session saved, day logged), not on every press.
- Respect the mute setting (`state.sound === false`) and `prefers-reduced-motion`, and never fire a sound that competes with another.

Implementation: WebAudio inside `src/app.js` (no asset files) — `soundOn()` gates on `state.sound !== false`; `#wrappedMute` (`aria-pressed`) flips and persists the setting. `src/lib/sound.js` holds the pure helpers: `padChord`, `chimeFreq`, `tickFreq`, `tickPlan` (thins the 7-day dot cascade, `TICK_MAX`), `springEase`, `PAD_ROOTS`, `CHIME_ROOTS`. `tests/logic.test.mjs` #108 pins them.

## Icons and brand mark

- Custom 28-glyph set in the `index.html` SVG sprite: 24px grid, 1.8px stroke, round caps/joins, **one station dot** in every glyph. The 2026-12 additions cover settings, reminders, timer, food, book, note, cook, study and calendar; `fbf3f66` added the 6 missing glyphs (bill, medal, ask, weather set) and `tests/icons.test.mjs` fails on any `<use href="#i-…">` without a symbol.
- Brand mark: the sunrise — a vivid `#FF6B1A` disc with two ink-dot eyes rising behind a bone `#F7F4EC` horizon bar on ink `#0B0E14` (the launcher icon above).
- Rasters from the SVG masters via `scripts/make-icons.mjs` (local Chrome over the DevTools protocol, zero npm dependencies): `favicon.svg` → `favicon.ico` (16/32/48); `icon-maskable.svg` (1024 full-bleed, mark inside the 40% safe circle) → `icons/icon-maskable-512.png`, `apple-touch-icon.png` (180), `apple-touch-icon-120.png` (120), `assets/icon-only.png` and `assets/icon-background.png`; `icon.svg` (1024 rounded tile) → `icons/icon-192.png`, `icons/icon-512.png`, `assets/icon-foreground.png`. `manifest.webmanifest` declares the 192, 512, maskable 512 and SVG icons with `theme_color` `#0B0E14`. Sheet: `docs/icon-sheet.png`; grid: `docs/icon-grid-before-after.png`.

## Screens and their anchors

| Screen (`data-screen`) | Anchor | Accent |
|---|---|---|
| Today | "What do you feel like?" + the Dayline + the water glass | sun / screen |
| Move | `18,520 kg` lifted this week + session runner | move orange |
| Screen | `2h 18m` + cap bar | screen cyan |
| Sleep | `7h 20m` + score `81` + moon | sleep periwinkle |
| Supps | `3 / 4` + capsules | supps lime |
| Study | `18 cards due` + the reviewer (Again / Good / Easy) | study rose |
| Money | the month total + category split | mint `#7FE3C4` |
| Week | the weave + top 3 ranked Pulse findings + Sunday review | outcome hue |
| Year log | 30-day mood strip + average line + check-in | sun |
| Calendar | the month grid (Events) — the week agenda in week view; the year log grid under the Year log tab | sun |
| Settings | backup card + AI context | sun |

Overlays: Wrapped (7 full-bleed slides, dot-matrix numerals), onboarding (7 screens), check-in sheet, Ask Dayward, medal screen, routine builder sheet, cook sheet, note sheet, day detail sheet.

## Onboarding

From the appkittie-onboarding patterns: a first-run **What you get** beat, then one question per screen — welcome → what you get → focus areas → sleep plan (moon fills with the steppers) → train pick → mood → "your route is ready". Progress bar, back arrow, skip, sticky pill CTA; no paywall. Onboarding copy was measured A/B/C: 162 → 72 words, 804 → 389 characters, 10 → 0 redundant helper clauses, no stage overflow at 390×844. Writes `focus`, `movePick`, `mood`, `sleepPlan`, `onboarded` into `dayward.v1`; re-open from Week → "Set up my route". Tap targets: back 44px, skip 44px, sleep steppers 52×44 via `::after`.

## A11y + unslop pass outcomes

- **Contrast:** `scripts/theme-contrast.mjs` asserts WCAG AA for 27 pairings × 4 themes (dusk, dawn, forest, paper); `--dim` raised to `#7A85A0` (5.21:1 on `--bg`). The Wrapped slide pairs are checked too.
- **Dialogs own the keyboard:** Wrapped and onboarding are `role="dialog" aria-modal="true"`; `.screens` and `#nav` go `inert` while open, Tab is trapped, Escape closes and focus returns. `#nav` is inert whenever it is `.hidden` (Week).
- **Accessible names match visible text:** no shorter `aria-label` overrides a button's visible label (axe `label-content-name-mismatch`); stepper labels start with their visible text.
- **Focus survives re-render:** onboarding choices and steppers restore focus to the matching `data-ob-*` control.
- **Touch targets:** 44×44 minimum across controls; `:focus-visible` rings (25 rules in `styles.css`).
- **Reduced motion:** global 0.001ms rule; sound is also gated on `state.sound`.
- **Performance:** `renderAll()` renders only the active screen and marks the rest dirty — initial DOM 1100 → 701 nodes; `scripts/perf-budget.mjs` holds DOM ≤ 750, FCP ≤ 220 ms, DCL ≤ 160 ms, JS heap ≤ 1,800 KB at load / ≤ 3,200 KB after interaction, CLS ≤ 0.01.
- **Unslop rules applied:** no coloured left borders on cards (the line is a timeline spine); no helper copy; no nested modals; plain copy ("Push day. Screens off 22:30."); amber only for exceptions; whole rows are buttons; one card skeleton (18px radius, inset top light, hairline border); one strong anchor per screen; no greeting; custom type + icons; no separator characters; controls sit next to what they change.
- **Taste rules:** one alignment rail for times, nodes and cards; charts use measured values only (no smoothing); honest scales (mood 0–10, sleep 0–9h); tabular, right-aligned numerals.
- **Pulse contract:** every finding shows its sample size and "tends to, not a rule"; under 10 days per group returns null and the UI shows "Not enough days yet".
- **Console stays clean:** `favicon.svg` prevents a 404; PRs are verified at 0 console errors.

## Signature move — the Dayline + re-route

1. **The Dayline** — Today's whole day as one continuous vertical route: each station is a node on the line, coloured by area, with a pulsing "Now" node; completed stations light their segment and fill their node with a check. Six stations (Move, Supps, Screen, Study, Supps, Sleep) — never hard-code the count (`#doneCount` counts `.station`).
2. **Re-route** — "What do you feel like?" is the first thing on the screen. Picking Wired / Bright / Steady / Flat / Foggy re-writes the day's plan (session type, screen cap, curfew, magnesium time, lights-out, wind-down) and redraws the line.
3. **The weave** — the same line language turns horizontal for the last-7-days weave (4 area ticks × 7 days).
4. **Moon plan** — on Sleep, the moon fills as you move bedtime/wake; a 24-hour tick dial shows both ends.
