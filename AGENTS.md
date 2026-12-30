# AGENTS.md — how the Dayward crew works

Read this before touching the repo, then read `CLAUDE.md` (accumulated design fixes) and `docs/DESIGN.md`.

## The repo

- `henrygoldsmith07-wq/superapp`, branch `superapp-v1`, PR #1. Static, auth-free, localStorage-only PWA — no build step, no backend, no runtime network calls.
- Run it: `python3 -m http.server 5173` (or open `index.html`). Tests: `node --test tests/logic.test.mjs` plus `tests/icons.test.mjs`, `tests/pwa.test.mjs`, `tests/aicontext.test.mjs`, `tests/healthimport.test.mjs`.
- Main files: `index.html` (shell + SVG sprite), `src/app.js`, `src/styles.css`, `src/lib/*.js` (pure logic, one module per feature), `tests/*.test.mjs`, `docs/`.

## Design language — Dayward's own, not Hale's

- No gradients, no glass, no glow. One accent colour per screen, one visual anchor per screen, big numerals, real materials, soft shadows.
- Every screen is checked at 390×844: Today must fit (week card bottom < nav top at 768px).
- Dark mode, contrast (WCAG AA on all four themes: dusk, dawn, forest, paper), 44×44 touch targets, `:focus-visible` rings, reduced motion.
- Copy is plain and short. No hype, no filler.
- Unslop / taste / dark-mode rules live in the Captain's `docs/unslop-ui-rules*.md`, `docs/taste-rules-jaimintf.md`, `docs/dark-mode-rules.md`.

## Sound — the sound of an action matches how much it matters

Every UI sound carries the same hierarchy as the visual:

- **Tiny, low-stakes** (a habit tick, a filter change, a step in a form): a quiet, light tick — short, high, low gain.
- **Consequential or completing** (finishing a session, saving the day, closing a week, a personal best): weightier, satisfying — multi-note, longer decay, lower root.
- **Never one generic sound for everything.** Each tier has its own voice; a screen never plays a "big" cue for a small tap.
- **Sound confirms the outcome, not the tap.** Play on the result (session saved, day logged), not on every press.
- Respect the mute setting (`state.sound === false`) and `prefers-reduced-motion` — and never fire a sound that competes with another.

## The loop — continuous review, insane goals, swarm

This is not a one-shot job. Every thread runs a continuous improvement loop:

1. **Do the job**, then **review your own work harshly**: open the screen, name the weakest part, write it down.
2. **Reiterate.** Fix the weakest part, re-check at 390×844 and in dark mode, re-run the tests. Two passes minimum before you call anything done.
3. **Set an insane goal** for the next pass — something that sounds too big for one round (every screen fits 390×844 with zero overflow; 100+ passing tests; zero broken icon refs; zero contrast fails; every list has an empty state; every anchor has a "why this number" helper). Write the goal down, then break it into a 20-minute step and take it.
4. **Never end idle.** When a job finishes, queue the next one yourself — a bigger goal, a deeper pass, the next screen on the list. The loop does not stop because the brief ran out.
5. **Swarm.** Each thread runs 4 subagents in parallel on separate jobs; each subagent works in its own sandbox or worktree, writes a cumulative patch against the branch head, verifies it, and reports in 5 lines. Patches are merged on the branch, never directly pushed by a subagent.
6. **Log what you did** in the thread and in the patch notes: what changed, what you checked, what's next.

## Boundaries

- Nothing is pushed, merged or deployed by a subagent — patches go to the thread, the thread applies, tests, and pushes to `superapp-v1` (PR #1 stays open; Henry merges).
- Free compute only: Blaxel sandboxes for heavy work; the desktop runs the light part. No paid tools or credits.
- Never print secrets or personal data. Never claim a check you didn't run.
