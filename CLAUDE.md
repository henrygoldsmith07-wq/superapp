# CLAUDE.md — accumulated fixes for Dayward (read before editing)

Every fix from the design loop and the animated-apps recipe goes here so the next pass inherits it.

## Design rules that are easy to break

- **Area accents are RGB triples, not hex.** `--ac: 255,149,96` so `rgba(var(--ac), .14)` and `rgb(var(--ac))` both work. Hex in `--ac` silently kills fills, check circles and badges.
- **Charts:** bars are absolutely positioned inside `.bar-track` (percentage height inside a flex track collapses). Never float value labels above bars — put the number in the card meta.
- **Scales are honest:** mood bars 0–10, sleep 0–9h, screen 0–4.5h with a dashed cap line at 3h. No arbitrary widths.
- **Today must fit 390×844:** H1 is one line at 30px, readout one line (min-height 48px), week card bottom < nav top (768px). Check `weekBottom < navTop` after any Today change.
- **Readout copy is short:** 27–34 characters so it stays one line with the route chip (`Move ›` / `Sleep ›`).
- **Rolling 7 days, Wed 23 – Tue 29 Dec:** today is rightmost; no future days.
- **Moon phase:** dark disc centre = `70 + 84 × frac` where `frac = clamp((hours−240)/300, .08, 1)`. Dial: `cx=160, cy=62, r1=46, r2=56`, labels at `r1−12`.
- **No number is hard-coded** if it can be computed from `src/demo-data.js` + `src/lib/*`. Sample-only surfaces (by-app split, blood test) say "sample".
- **Wrapped:** dot-matrix numerals only, 7 slides, final slide has `#wrappedDone`; closing returns to Week (nav hidden) — click `#closeWeek` before a tab in tests.
- **Icons:** every `.ic` needs an explicit size in its context (`.wrap-ic .ic`, `.wrap-arrow`); unsized SVGs blow up.

## Motion rules (animated-apps recipe, Henry 29 Dec 2026)

- Springs, not easing: `--spring: cubic-bezier(.34,1.56,.64,1)` for nodes, checks, mood discs, cards, moon, Wrapped dots.
- Object-first: the Dayline is a grooved track with a light traveller running from wake to now; the Moon is draggable (drag horizontally to shift bedtime 15m per 14px, clamped 4–10h, saved on release); Wrapped dots land one by one.
- One thing still moves at rest: the "Now" node pulses and the traveller loops every 7.5s; the moon glow breathes every 5.5s.
- Respect `prefers-reduced-motion` (global 0.001ms rule at the bottom of styles.css).
- Next pass: full de-carding (replace remaining card/pill/gradient surfaces with objects where it clarifies), per the recipe.

## Onboarding

- Overlay `#onboard` sits above Wrapped (z-index 50). Opens on first run (`state.onboarded` false) and from Week → `#openOnboard`.
- Steps: welcome, focus, sleep, move, mood, ready. CTA `#obCta` advances; at the last step it calls `finishOb()` which writes `focus`, `movePick`, `mood`, `sleepPlan`, `onboarded:true` and re-renders.
- `state.movePick` (Push / Pull / Legs / Full body / Walk only) only overrides the station + readout when mood is steady or bright; Wired / Flat / Foggy keep the mood plan.
- Welcome SVG gradient needs `gradientUnits="userSpaceOnUse"` (a vertical line has zero-width bbox).
- In Playwright tests, onboarding opens on a fresh profile — either click through `#obCta` five times or pre-seed `localStorage.setItem('dayward.v1', JSON.stringify({version:1, onboarded:true}))` before load.

## Workflow

- Build + screenshot on openbot-dock (`/home/boxd/OPEN-225/check`, Playwright from `/home/boxd/arise-ui/node_modules/playwright`), 390×844 @2x; device shell wedges on heavy commands.
- Tests: `node --test tests/logic.test.mjs`.
- Push branch `superapp-v1`; PR #1 → `main`. No merge, no deploy.
