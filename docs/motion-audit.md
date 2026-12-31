# Motion audit (D14)

Tokens now live in one block at the foot of `src/styles.css`: `--spring` (cubic-bezier(.34,1.56,.64,1)), `--soft-spring` (.22,1.2,.36,1), `--ease-out` (.2,.7,.2,1), and the duration steps `--dur-tap` .12s / `--dur-enter` .22s / `--dur-settle` .34s.

| Before | After | Count |
|---|---|---|
| `cubic-bezier(.34,1.56,.64,1)` inline in rules | `var(--spring)` | 137 |
| `cubic-bezier(.2,.7,.2,1)` inline in rules | `var(--ease-out)` | 33 |
| One narrow `prefers-reduced-motion` block | A global block that collapses every animation and transition to .01ms | 1 |

Sound: no new audio assets. Per the crew rule the sound layer stays outcome-confirming (check sound on station completion, not on tap); `src/lib/sound.js` is untouched.

`tests/motion.test.mjs` fails if a raw spring/ease-out curve comes back or the reduced-motion guard is removed.
