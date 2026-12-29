# Design loop — 10 passes (what was off, what changed, evidence)

Every pass was checked with Playwright Chromium at 390×844 @2x, `document.fonts.ready`, zero console errors at the end. Screenshots in `docs/screenshots/`.

| # | What was off | Fix | Evidence |
|---|---|---|---|
| 1 | First prototype: Today scrolled 3 lines past the fold; week card cut by nav | Tightened mood/readout/station rhythm, single-line 30px H1 | H1 height 32px; week card bottom 764px vs nav top 768px |
| 2 | Bars, weekly-set fills, exercise/stack/wind-down check circles invisible (`rgba(var(--ac))` got a hex) | Area accent tokens stored as RGB triples (`255,149,96` …) | Move/Screen/Sleep/Supps charts and checks render |
| 3 | Chart bars collapsed (percentage height inside flex) and floating value labels overlapped card heads | Bars absolutely positioned in the track; values moved to card metas ("Today 6.8k · kg", "Today 2h 18m · 3h cap") | Volume, screen and sleep charts render at 100px |
| 4 | Screen "Curfew" title and subtitle ran together on one line | `.tr-title`/`.tr-sub` display:block | Curfew row stacks cleanly |
| 5 | Finding bars used arbitrary widths (95% vs 76%) not matching the scales | Mood bars scaled 0–10 (6.8 → 68%, 5.3 → 53%), sleep 0–9h (7h26 → 82%, 6h45 → 75%) | Week cards match axis scales |
| 6 | Readout wrapped to 2 lines once the route chip was added, pushing the week card below the fold | Shorter plain copy ("Push day. Screens off 22:30.") + chip reads "Move ›" / "Sleep ›" | Readout height 49px, one line |
| 7 | "Target in grey" label had no visible target ticks; supps meta wrapped and collided with the area kicker | Meta → "Sets per week"; supps meta → "Habit · 6/7 days · 4-week run" | Supps header single line |
| 8 | Moon only ~30% lit at 7h 30m; dial labels 00/24 clipped | Dark disc offset `70 + 84 × frac`; dial geometry `cy=62, r1=46, r2=56`, labels at `r1−12` | 7h 30m → ~70% gibbous; 00 06 12 18 24 all visible |
| 9 | Wrapped entry card icons blew up (unsized `.ic`), crushing text; 7-day labels still Mon-start while today is Tue | Icon sizes fixed (18px / 16px); rolling 7 days Wed 23 – Tue 29 with today rightmost | Week-lower screenshot: lime card reads "Your year in four areas / 318 days logged · 628 check-ins" |
| 10 | Numbers hard-coded across screens; sleep plan / supps / wrapped not persisted | Everything derived from `demo-data.js` + ported libs; localStorage (`dayward.v1`) + reset; tests | `node --test`: 5/5 pass; reload keeps Wired + 4/4 supps; reset restores Steady + 3/4; 0 console errors |

| 11 | Motion felt eased, not weighted; Dayline static once logged; moon only answered steppers | Animated-apps recipe pass: `--spring` timing on nodes/checks/mood discs/cards; light traveller loops down the completed Dayline from wake to Now (7.5s); moon is draggable (15m per 14px, clamped 4–10h, saved on release) with spring `cx` and a 5.5s breathing glow; Wrapped dot-matrix circles land one by one with spring pop | Playwright: moon drag changes plan hours; traveller positioned (`--travel`); 0 console errors; tests 5/5 |

| 12 | Welcome art line invisible (vertical path + objectBoundingBox gradient has zero width); ready-summary name/sub ran together as inline spans; readout said "Push day" after onboarding picked Pull day | `gradientUnits="userSpaceOnUse"` + station labels on the welcome art; `.ol-name/.ol-sub` display:block; readout replaces "Push day" with `movePick`; welcome order fixed to Move → Supps → Screen → Sleep | Onboarding run on dock: 6 steps, moon 7h 30m → 7h 15m, ready "Bright, pull day.", Today station "Pull day", readout "Bright Pull day. Screens off 22:00.", persisted `onboarded:true`, 0 console errors |

## Remaining known nits (next pass)

- By-app screen split and blood-test card are fixed sample values (labelled sample) rather than editable inputs.
- Sleep stage band is a fixed sample night; could be derived from a stage log.
- Wrapped "perfect days" slide has a lot of negative space by design; a stipple spiral could add texture.
- `docs/screenshots/` are 2× PNGs; add 1× for README weight later.
