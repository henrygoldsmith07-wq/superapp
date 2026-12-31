# Dayward — design system

Dayward's identity comes from the product's own idea: **one place for your whole day**. A day is drawn as a single route line; the four areas are line colours; the mood check re-routes the line. Nothing is borrowed from Hale's pale grounds, serif display or floral bloom.

## Name

**Dayward** — toward the day; wayfinding suffix `-ward`. Tagline: *your whole day, one route.* Checked collisions: Daymark, Dayform, Daytrace, Dayloom, Dayweave, Dayline, Throughline, Morrow, Tally are all taken by existing apps; Dayward is clear.

## Palette (dark, tinted, softened)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0B0E14` | ink-blue black ground (never pure #000) |
| `--surface` / `--surface-2` | `#121926` / `#182131` | cards, closer things lighter |
| `--line` / `--line-strong` | `rgba(255,255,255,.075)` / `.13` | hairline borders + top light edge |
| `--text` | `#E7EBF3` (~90% white) | primary text |
| `--muted` / `--dim` | `#939DB2` / `#7A85A0` | secondary text, labels (AA on bg) |
| `--move` | `#FF9560` | solar orange — Move |
| `--screen` | `#6CCBFF` | cyan — Screen |
| `--sleep` | `#9A97FF` | dusk periwinkle — Sleep |
| `--supps` | `#B9E87A` | lime — Supps |
| `--study` | `#FF8FA8` | rose — Study |
| `--sun` | `#FFD166` | mood selection + primary accent |
| `--warn` | `#FFB86B` | exceptions only (over cap, low blood marker) |

Colour comes from the content: each area screen uses its own hue as the single accent; the Today route carries the four area hues because the line *is* the day. Wrapped is a deliberate seasonal takeover with its own palette (lime `#D8FF3E`, forest `#123B24`, black `#0B0D09`, cream `#F3E4C3`).

### Themes (Week → Theme)

Three dark presets, one light fallback. Chosen from the Week screen, saved as `state.theme` inside `dayward.v1`, applied as `html[data-theme]`.

| Preset | Ground | Surfaces | Accent (`--sun`) | Notes |
|---|---|---|---|---|
| `dusk` | `#0B0E14` ink blue | `#131A28` → `#0F1521` cards | `#FFD166` sun | the original Dayward ground (default `:root`) |
| `dawn` | `#16110D` warm charcoal | `#261E16` → `#1C1610` | `#FF8A4C` orange | warm-tinted lines `rgba(255,232,214,.08)`; text `#F0E7DC` |
| `forest` | `#08120D` deep green ink | `#11241A` → `#0C1A13` | `#C9E87A` lime | green-tinted lines `rgba(200,255,226,.075)`; text `#E4EFE7` |
| `paper` (auto) | `#F3F5F7` cool white | `#FFFFFF` → `#F7F9FB` | `#94560A` amber | light fallback when the system prefers light and no preset is pinned; darker area hues: move `#B4441A`, screen `#0D5FA6`, sleep `#4B45B5`, supps `#3F6B12` |

- The four day hues stay the identity in every dark preset; paper deepens them so accents stay AA as text on white.
- Theme tokens live in `:root` (dusk) and `html[data-theme="dawn"|"forest"|"paper"]`; no component hard-codes a dark surface or a near-white text tint — it uses `--card-top/--card-bot`, `--panel-top/--panel-bot`, `--t-strong/--t-title/--t-body/--t-quiet`, `--w-1..5`, `--stage-1..3`, `--nav-bg`, `--onboard-1..3`, `--glow-rgb`, `--traveller`.
- The Week picker shows each ground as a mini Dayline: a vertical route line with three station dots (Move, Screen, Sleep) over that ground. Selected = sun-coloured ring (springs in); auto = a hairline ring on the ground the system chose. Card head has two auto modes: **System** (follow `prefers-color-scheme`; `paper` on light) and **By time** (`dawn` before 08:00, `dusk` from 19:00, System in between — `src/lib/theme.js`, `timeTheme`). `state.theme = null` + `state.autoTime` drive it; picking a swatch pins that preset. The `<meta name="theme-color">` tracks the ground.
- `scripts/theme-contrast.mjs` parses these token blocks and asserts AA (4.5:1) for every text token (`text`, `muted`, `dim`, `t-strong/t-title/t-body/t-quiet`) and every accent (`move`, `screen`, `sleep`, `supps`, `study`, `food`, `sun`, `warn`) on all 19 grounds, `--ink` on every accent, the four Wrapped palettes and the paper button fills; `tests/logic.test.mjs` runs it. `--dim` clears 4.5:1 on the raised surfaces in every theme (dusk `#8691AC`, dawn `#A3937E`, forest `#88A193`, paper `#58637A`); paper deepens `--move` to `#AC3F17` and adds `--study #9B2C5A` / `--food #A33A2A`.
- The 2026 Wrapped takeover has its own per-theme palette via tokens: `--wr-lime-bg/fg`, `--wr-forest-bg/fg`, `--wr-black-bg/fg`, `--wr-cream-bg/fg`, `--wr-done-bg/fg`, `--wr-dot-1..3`, `--wr-glow-rgb`. Dusk keeps the original lime/forest/black/cream; dawn warms it to amber/charcoal; forest goes lime/green-ink; paper keeps the light seasonal set.

## Type

- **Bricolage Grotesque** (variable 200–800, OFL) — display + UI. Anchors at 700 with tight tracking (`-0.035em` to `-0.045em`), oversized numerals 46–47px, tabular.
- **DM Mono** (400/500, OFL) — times, labels, units, data. Uppercase micro-labels at 8.5–10px with `0.11–0.15em` tracking.
- One strong weight contrast: 700 display against 400/500 body and mono labels.

## Icons

Custom 28-glyph set drawn for Dayward (`index.html` sprite): 24px grid, 1.8px stroke, round caps/joins, and **one station dot** in every glyph (dumbbell dot, phone home dot, moon star dot, capsule dot, route dots). The original 19 cover the four areas and the controls. The 2026-12 wave adds six for settings and the next modules: `i-profile` (account/settings), `i-bell` (reminders), `i-timer` (focus/curfew), `i-food` (Food tab), `i-book` (journal/reading), `i-note` (notes); plus three for the new tabs: `i-cook` (Cook), `i-study` (Study, mortarboard) and `i-calendar` (Calendar). The brand mark is a vertical route line with three station dots in Move/Screen/Sleep colours. Icons are rounder/softer after the @Iconlypro icon reference (soft glow behind the active mood disc, rounded line icons).

**Brand mark + icon family.** The route-line-and-three-dots mark is the app icon, from three SVG masters rasterised through a canvas in Playwright by `scripts/make-icons.mjs`:

- `favicon.svg` — 32-grid ink tile (radius 7) → `favicon.ico` (16/32/48 PNG entries) + `<link rel="icon">`.
- `icon-maskable.svg` — 1024 full-bleed square; the mark sits inside the 40% maskable safe circle (measured max radius 0.294 of the width) → `icon-1024.png` (manifest `maskable`), `apple-touch-icon.png` (180) and `apple-touch-icon-120.png` (120).
- `icon.svg` — 1024 rounded tile (radius 224) with a 1% top light edge → `icon-192.png` and `icon-512.png` (manifest `any`).

`site.webmanifest` declares the three PNG sizes with `theme_color` `#0B0E14`. The 16px mark is tuned: dot radius 2 units, centres 5.3 apart, gradient `userSpaceOnUse` so the route line still shows between the dots (an objectBoundingBox gradient on a straight vertical line draws nothing). Icon sheet: `docs/icon-sheet.png`.

## Signature move — the Dayline + re-route

1. **The Dayline**: on Today, the whole day is one continuous vertical route from 07:10 to 23:00. Each station is a node on the line (Move → Supps → Screen → Supps → Sleep), coloured by area, with a pulsing "Now" node at the current time. Completed stations light their segment and fill their node with a check.
2. **Re-route**: "What do you feel like?" is the first thing on the screen. Picking Wired / Bright / Steady / Flat / Foggy re-writes the day's plan (session type, screen cap, curfew, magnesium time, lights-out, wind-down times), redraws the line, and offers a route chip to the right module (Move, or Sleep for Foggy). The readout row is a button: *"Steady — Push day. Screens off 22:30. → Move"*.
3. **The weave**: the same line language turns horizontal for the last-7-days weave (4 area ticks × 7 days) on Today and the insights screen.
4. **Moon plan**: on Sleep, the moon fills as you move bedtime/wake (Sujin reference); 7h 30m = ~70% lit; a 24-hour tick dial shows both ends.

## Screen anchors (one per screen)

| Screen | Anchor | Accent |
|---|---|---|
| Today | "What do you feel like?" + the Dayline + the water glass | sun / screen |
| Move | `18,520 kg` lifted this week | move orange |
| Screen | `2h 18m` + cap bar | screen cyan |
| Sleep | `7h 20m` + score `81` + moon | sleep periwinkle |
| Supps | `3 / 4` + capsules | supps lime |
| Today - routine sub-stations | colour-dot toggle inside the Move (morning) and Sleep (evening) stations opens sub-station rows on the rail | area hues |
| Routine builder | Morning / Evening sheet: templates row (Training / Rest / Travel), icon area picker, minute stepper, reorder, 3-6 limit | area hues + sun CTA |
| Study | `18 cards due` + the reviewer (Again / Good / Easy) | study rose |
| Last 7 days | the weave + top 3 ranked Pulse findings + dated day notes (mood glyphs, On this day card, copy-all) | outcome hue |
| Move · Rest & recall | the 90s rest ring with the next card inside it | study rose on the Move ground |
| Week — Sunday review | lead numeral + 7-day spark, then Moved / Slipped / Next week stations on one spine | the moved area's hue |
| Wrapped | full-bleed dot-matrix numerals | lime/forest/cream |
| Quiet hour | the breathing ring + one line (no numbers) | sleep periwinkle |

## Onboarding (appkittie-onboarding patterns)

Seven screens: a first-run **What you get** beat, then one question per screen. Progress bar top, back arrow, skip, sticky 54px pill CTA (Wello / Wayk / Formo pattern; no paywall, because Dayward is local and free):

0. **Welcome** — "One place for your whole day." with the Dayline drawn (Move 07:10, Supps 08:00, Screen 15:10, Sleep 23:00), centred between the sub and the CTA.
1. **What you get** — the 7-day weave (4 area rows x 7 day columns, real LAST7 data, today outlined): "Your week, at a glance." / "Every check-in adds a tick." No question, CTA "Continue".
2. **Focus areas** — 4 colour-coded multi-select rows (Move, Screen, Sleep, Supps). Changes which stations exist.
3. **Sleep plan** — the moon fills as bedtime/wake steppers move (7h 30m ≈ 70% lit); 168 px moon, 28 px duration numeral.
4. **Train pick** — Push / Pull / Legs / Full body / Walk only — sets the first station and the readout copy.
5. **What do you feel like?** — one mood disc, with the live readout line.
6. **Your route is ready** — a de-carded mini Dayline built from the answers (rail + node + icon + text, no card surface), then "Open my day".

Tap targets: back 44 px, skip 44 px, sleep steppers 52x44 px via ::after hot zones; visible size unchanged.

Re-open it any time from Week → "Set up my route". First run shows onboarding; after that the state (focus, movePick, mood, sleepPlan, onboarded) is stored in `dayward.v1`.

### Onboarding copy (A/B measured, unslop rule 2)

One question per screen: kicker + title + one short sub + CTA. No helper sentences that repeat the label, the progress bar or the picture. Measured A/B/C over the six steps: 162 → 72 words, 804 → 389 characters, 10 → 0 redundant helper clauses, 5/5 logic tests, no stage overflow at 390×844.

| Step | Kicker | Title | Sub | CTA |
|---|---|---|---|---|
| Welcome | Dayward | One place for your whole day. | Nothing leaves your phone. | Set up my route |
| What you get | What you get | Your week, at a glance. | Every check-in adds a tick. | Continue |
| Areas | Areas | What should Dayward track? | Pick one or more. | Continue |
| Sleep | Sleep | When do you sleep? | Rough is fine. Change it any night. | Continue |
| Move | Move | What do you usually train? | Sets your first station. | Continue |
| Mood | Right now | What do you feel like? | (none — the readout shows the result) | Build my route |
| Ready | Your route | {Mood}, {move}. | Edit any station in Today. | Open my day |

## Motion (animated-apps recipe)

- `--spring: cubic-bezier(.34,1.56,.64,1)` for nodes, checks, mood discs, cards, moon phase, Wrapped dots.
- Object-first: the Dayline is a grooved track with a light traveller running wake → now; the Moon is the Sleep object — drag it horizontally to shift bedtime (15m per 14px, clamped 4–10h, saved on release); Wrapped dots land one by one.
- One thing still moves at rest: Now-node pulse + traveller loop (7.5s), moon glow breath (5.5s). Reduced-motion stops all of it.

## Principles audit

- **Unslop 1–10 + part 5**: no coloured left borders on cards (the line is a timeline spine, not a card accent); no extra helper copy; no nested modals (Wrapped is one takeover, Week one page); plain copy ("Push day. Screens off 22:30."); no badge spam — only exceptions are amber (over cap, low vitamin D); fixed sizes reserved (readout min-height 48px, no layout shift); whole rows are buttons (stations, exercises, stack rows, wind-down rows, mood discs); one skeleton (cards, 18px radius, inset top light, hairline border); one strong anchor per screen; not beige; no greeting; custom type + icons; no separator characters (space/type columns); controls next to what they change (±15m on Screen, steppers on Sleep plan, check circles on rows).
- **Taste rules**: one alignment rail for times/nodes/cards; charts use measured values only (no smoothing); inner radius = outer − padding; full sleep night on one axis; bar scales honest (mood 0–10, sleep 0–9h); prices/numerals tabular and right-aligned.
- **Dark-mode 9**: tinted black `#0B0E14`; closer surfaces lighter (`#121926` → `#182131`); nav dimmer than content; colours softened (no neon green/red); text ~90% white; thin 400 body; no bright images; thin light top edge on cards; colour from content (area hues).
- **UI reference bar**: physical/depth cues via layered gradients + soft shadows + glow; oversized numerals; one accent per screen; one idea per screen; big pill buttons.
- **Pulse contract**: every finding shows sample size + "tends to, not a rule"; under 8 days per group returns null and the UI shows "Not enough days yet".

### Wrapped with sound

The 2026 Wrapped takeover is also heard: a soft WebAudio pad (no asset files) per slide, a chime on the big dot-matrix numeral and a tick per day-dot, paced by the dot's own animation delay (`data-d`). `#wrappedMute` sits beside the close button and persists as `state.sound` in `dayward.v1`. Titles and subtitles count to their number with the spring ease; `prefers-reduced-motion` skips the count-up.
