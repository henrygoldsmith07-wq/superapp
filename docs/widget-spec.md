# Dayward widgets — home screen and lock screen

Dayward's widgets are the **Dayline** cut down to the smallest thing that still reads as a route: one node per station, the track lit to the now node, and the three facts the Today screen is built around — the now station, *n* of 7 done, and the next station time.

`docs/widgets.html` is a **live preview**: one 7-station Dayline state drives every widget on the page. Click a station node in a widget or a row in the list to tick it; pick a time chip to move NOW along the day. `?mock=home-small|home-medium|lock-small|lock-medium` isolates one 390 × 844 screen, and `&t=570` / `&t=1110` sets the clock (09:30 Study, 18:30 Food).

Sample route (deterministic, seed 20261229, `src/demo-data.js`; 15:10, Steady):

| # | Station | Time | Area | Detail | State at 15:10 |
|---|---|---|---|---|---|
| 1 | Move | 07:10 | move | 35 min · push | done |
| 2 | Supps (Creatine + D3) | 08:00 | supps | 2 of 2 taken | done |
| 3 | Study | 09:30 | study | 50 min block | done |
| 4 | Screen | 15:10 | screen | 2h 18m so far | **now**, done |
| 5 | Food | 18:30 | food | 30 g protein | next |
| 6 | Supps (Magnesium 300 mg) | 21:00 | supps | Evening dose | pending |
| 7 | Sleep (Lights out) | 23:00 | sleep | 7h 20m asleep | pending |

## Sizes

| Widget | Size | What it shows from the Dayline |
|---|---|---|
| **Home · small** | 2×2 — 170 × 170 pt | Now station tile + `NOW · 15:10`, station name `Screen`, `2h 18m so far`; `4 of 7 done`; the seven-node Dayline (done nodes check-filled, now ring, pending hollow); footer `Next 18:30 · Food`. |
| **Home · medium** | 4×2 — 358 × 170 pt | `TODAY'S ROUTE` + `4 of 7 done`; now block `NOW · SCREEN · 15:10` / `2h 18m so far`; `NEXT 18:30 Food`; the horizontal Dayline with all seven times (07:10, 08:00, 09:30, 15:10, 18:30, 21:00, 23:00) and names (Move, Supps, Study, Screen, Food, Supps, Sleep). |
| **Lock · small** | inline, one line above the date | `[area glyph] Screen 15:10 · 4 of 7 done · Next 18:30` — the same three facts, no box. At 09:30: `Study 09:30 · 3 of 7 done · Next 15:10`. At 18:30: `Food 18:30 · 5 of 7 done · Next 21:00`. |
| **Lock · medium** | rectangular, below the clock — 358 × 97 pt | `NOW · SCREEN · 15:10` + `4 of 7 done`; the seven-node Dayline; `Next 18:30 · Food` and `2h 18m so far`. The tile, label and glow take the now station's hue — Study teal at 09:30, Food rose at 18:30. |

## Where each fact comes from

- **Now station** — the last station whose time is at or before the clock (Screen, 15:10). Before the first station the label reads `UP NEXT · 07:10`.
- **n of 7 done** — the count of ticked stations. Shown as a fraction, as check-filled nodes, and as lit segments: the segment after a station lights when that station is done.
- **Next station time** — the first unticked station after the now station (Food 18:30; `Day complete` when none is left).

## Interaction (live preview)

- Click a **node** inside any widget, or a **row** in the station list, to tick or untick that station — every widget (small, medium, lock inline, lock rect) re-renders from the same state.
- Click a **time chip** (07:10 · 09:30 · 15:10 · 18:30 · 21:00 · 23:00) to move the clock: the now node, station, hue and next station all follow; ticks reset to everything up to the clock.
- Hover/focus states on nodes, rows and chips; `aria-pressed` on the rows and chips, sentence-length `aria-label` on each widget.

## States

| State | Small widget | Medium / lock |
|---|---|---|
| Before the first station | `UP NEXT · 07:10` · Move · 0 of 7 · `Next 07:10` | Line with all nodes pending, nothing lit |
| Now (15:10) | Screen 15:10 · 4 of 7 · `Next 18:30` | Lit to the now node, pulse on it |
| Study now (09:30) | Study 09:30 · 3 of 7 · `Next 15:10` | Teal tile, ring and glow on the Study node |
| Food now (18:30) | Food 18:30 · 5 of 7 · `Next 21:00` | Rose tile, ring and glow on the Food node |
| All seven done | `DONE · 23:00` · Sleep · 7 of 7 · `Day complete` | Every node filled, no pulse |
| Rest day / no route | `TODAY` · Rest day · `No route set` · 0 of 7 · `Next 07:10` | Seven pending nodes, no now marker |
| Over cap / exception | Cap detail switches to `--warn` #FFB86B, everything else unchanged | Same |

## Visual system

- **Ground / surface** — ink-blue `#0B0E14`, widget surface `#0E131D`, hairline `rgba(255,255,255,.075)`, inset top light edge, soft radial hue glow at the now tile. Tinted black, no beige, no purple, no gradient cards.
- **Hues** — Move `#FF9560`, Supps `#B9E87A`, Study `#5FD3A6`, Screen `#6CCBFF`, Food `#FF8FA3`, Sleep `#9A97FF`. Study and Food keep the same softened, dark-mode-safe range as the original four.
- **Glyphs** — the app's 24-grid, 1.8-stroke set: Study is an open book with a station dot on the spine, Food is a plate with a station dot in the middle — every area glyph still carries its dot.
- **The Dayline** — seven nodes and six 3 px segments. Done nodes fill with their hue and carry the check; pending nodes are a 55 %-alpha hue ring; the now node adds a ring and 4 + 8 px halo. Nodes are real buttons with a 26 px-tall hit area.
- **Type** — Bricolage Grotesque 700 for the station name (16 px small, 20 px medium), DM Mono 400/500 for every label, time and count (8.5–9.5 px, `.12–.17em` tracking), tabular numerals on clocks, times and counts. Text `#E7EBF3`, secondary `#939DB2`.
- **Motion** — springs `cubic-bezier(.34,1.56,.64,1)` on node state changes; at rest the now node's halo pulses over 2.6 s and a 6 px light traveller loops the medium line every 7.5 s. `prefers-reduced-motion` removes both and leaves every state readable.
- **Contrast on `#0E131D`** — text 15.56:1, muted 6.82:1, Screen 10.29:1, Move 8.60:1, Supps 13.18:1, Sleep 7.30:1, Study 10.05:1, Food 8.60:1; dark check on the cyan node 10.69:1, on Study 10.44:1, on Food 8.93:1. Every used pair clears AA (4.5:1).

## Data binding, refresh and accessibility

- **Binding** — one `DAY` array (id, time, area, label, detail) plus `state.clock` and `state.done[]`; every widget is rendered from that state, so the count, now station, next station, hues and labels can never drift apart. Adding a station (Study, Food) is one array entry plus its hue and glyph.
- **Refresh** — tick toggles, clock chips and the initial `?t=` parameter all call the same `renderAll`. No network: all data is local state and the sample route.
- **Accessibility** — each widget is one group with a sentence label (*"Dayward: Screen now, 15:10. 4 of 7 done. Next Food at 18:30."*), rows and chips expose `aria-pressed`, every node button is named ("Tick Food at 18:30"), focus rings use `--sun`, and done/now are never colour-only (check, ring, hollow).
- **Mock page** — `docs/widgets.html` is self-contained: inline CSS, inline SVG sprite, fonts from `src/fonts` with a system fallback, no runtime network, no build step.

## Verification

- Screenshots 390 × 844 at `device-scale-factor` 2 → 780 × 1688: `home-small`, `home-medium`, `lock-small`, `lock-medium`, plus `lock-study-small`, `lock-study-medium`, `lock-food-small`, `lock-food-medium` (Study 09:30, Food 18:30).
- Headless Chromium interaction test: tick Food → 5 of 7 done, next 21:00 Supps, inline and rect update; untick Screen → 4 of 7; clock 09:30 → Study now, 3 of 7, next 15:10, 7 nodes (3 done, 1 now); clock 18:30 → Food now, 5 of 7, next 21:00; clock 23:00 → 7 of 7, Day complete, no now node.
- Layout audit: fonts loaded (Bricolage + DM Mono), phone 390 × 844, no element outside its widget box, no clipped content; widget nodes 7 per line.
- `grep http docs/widgets.html` → 0; `node --test tests/logic.test.mjs` → 5 pass.
