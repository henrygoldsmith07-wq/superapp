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
| `--muted` / `--dim` | `#939DB2` / `#6E7991` | secondary text, labels (AA on bg) |
| `--move` | `#FF9560` | solar orange — Move |
| `--screen` | `#6CCBFF` | cyan — Screen |
| `--sleep` | `#9A97FF` | dusk periwinkle — Sleep |
| `--supps` | `#B9E87A` | lime — Supps |
| `--sun` | `#FFD166` | mood selection + primary accent |
| `--warn` | `#FFB86B` | exceptions only (over cap, low blood marker) |

Colour comes from the content: each area screen uses its own hue as the single accent; the Today route carries the four area hues because the line *is* the day. Wrapped is a deliberate seasonal takeover with its own palette (lime `#D8FF3E`, forest `#123B24`, black `#0B0D09`, cream `#F3E4C3`).

## Type

- **Bricolage Grotesque** (variable 200–800, OFL) — display + UI. Anchors at 700 with tight tracking (`-0.035em` to `-0.045em`), oversized numerals 46–47px, tabular.
- **DM Mono** (400/500, OFL) — times, labels, units, data. Uppercase micro-labels at 8.5–10px with `0.11–0.15em` tracking.
- One strong weight contrast: 700 display against 400/500 body and mono labels.

## Icons

Custom 18-glyph set drawn for Dayward (`index.html` sprite): 24px grid, 1.8px stroke, round caps/joins, and **one station dot** in every area glyph (dumbbell dot, phone home dot, moon star dot, capsule dot, route dots). The brand mark is a vertical route line with three station dots in Move/Screen/Sleep colours. Icons are rounder/softer after the @Iconlypro icon reference (soft glow behind the active mood disc, rounded line icons).

## Signature move — the Dayline + re-route

1. **The Dayline**: on Today, the whole day is one continuous vertical route from 07:10 to 23:00. Each station is a node on the line (Move → Supps → Screen → Supps → Sleep), coloured by area, with a pulsing "Now" node at the current time. Completed stations light their segment and fill their node with a check.
2. **Re-route**: "What do you feel like?" is the first thing on the screen. Picking Wired / Bright / Steady / Flat / Foggy re-writes the day's plan (session type, screen cap, curfew, magnesium time, lights-out, wind-down times), redraws the line, and offers a route chip to the right module (Move, or Sleep for Foggy). The readout row is a button: *"Steady — Push day. Screens off 22:30. → Move"*.
3. **The weave**: the same line language turns horizontal for the last-7-days weave (4 area ticks × 7 days) on Today and the insights screen.
4. **Moon plan**: on Sleep, the moon fills as you move bedtime/wake (Sujin reference); 7h 30m = ~70% lit; a 24-hour tick dial shows both ends.

## Screen anchors (one per screen)

| Screen | Anchor | Accent |
|---|---|---|
| Today | "What do you feel like?" + the Dayline | sun |
| Move | `18,520 kg` lifted this week | move orange |
| Screen | `2h 18m` + cap bar | screen cyan |
| Sleep | `7h 20m` + score `81` + moon | sleep periwinkle |
| Supps | `3 / 4` + capsules | supps lime |
| Last 7 days | the weave + two findings | sun / cyan |
| Wrapped | full-bleed dot-matrix numerals | lime/forest/cream |

## Onboarding (appkittie-onboarding patterns)

Six steps, one question per screen, progress bar top, back arrow, skip, sticky 54px pill CTA (Wello / Wayk / Formo pattern; no paywall, because Dayward is local and free):

0. **Welcome** — "One place for your whole day." with the Dayline drawn (Move 07:10, Supps 08:00, Screen 15:10, Sleep 23:00).
1. **Focus areas** — 4 colour-coded multi-select rows (Move, Screen, Sleep, Supps). Changes which stations exist.
2. **Sleep plan** — the moon fills as bedtime/wake steppers move (7h 30m ≈ 70% lit).
3. **Train pick** — Push / Pull / Legs / Full body / Walk only — sets the first station and the readout copy.
4. **What do you feel like?** — one mood disc, with the live readout line.
5. **Your route is ready** — a mini Dayline built from the answers, then "Open my day".

Re-open it any time from Week → "Set up my route". First run shows onboarding; after that the state (focus, movePick, mood, sleepPlan, onboarded) is stored in `dayward.v1`.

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
