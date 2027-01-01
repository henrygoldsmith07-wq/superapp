# Numbers — Dayward refactor report

Reproduce every row with one command, from the repo root:

```
node scripts/metrics.mjs
```

Row definitions (fixed in the script so Live and Now are measured the same way):

| Row | How it is counted |
| --- | --- |
| Lines of code (without tests) | physical lines in `index.html`, `src/**/*.js`, `src/**/*.css` |
| Branches in src | `if`, `for`, `while`, `case`, `catch`, ternary `?`, `&&`, `\|\|`, `??` in `src/**/*.js`, counted after comments, strings, template text and regex literals are stripped |
| Very tangled functions | functions whose cyclomatic complexity (1 + branches in their own body, nested functions excluded) is at least 20 |
| Branches in the worst function | complexity − 1 of the largest function (the whole-file IIFE wrapper is excluded; it is the module, not a function) |
| Code loaded before the menu | bytes on disk of `index.html` + every stylesheet and script its tags reference, counted once per URL |

Gates at the base and at every commit on the branch: `node --test tests/*.test.mjs` (515 pass, 5 skipped, 0 fail) and `node scripts/check.mjs` (all checks pass, 852/852 ids mounted).

## Live vs Now

| | Live (b4f3c5e) | Now |
| --- | --- | --- |
| Lines of code (without tests) | 46,257 | 44,677 |
| Branches in src | 9,216 | 8,789 |
| Very tangled functions (≥ 20 branches) | 30 | 23 |
| Branches in the worst function | 56 (`buildContext`) | 29 (`digestModel`) |
| Code loaded before the menu | 3,115.5 KB | 2,974.4 KB |

## Blunt lines

- **`any`:** none, because there is no TypeScript in this repo — no `.ts` files, no `tsconfig.json`, no type checker. It is plain ES5/ES2017 JavaScript.
- **Lint rules switched off:** none, and there is no linter configured at all: no ESLint/Prettier config and no `eslint-disable`, `@ts-ignore` or `@ts-nocheck` comment anywhere in `src/`, `scripts/`, `tests/` or `index.html`.
- **Helpers and commits:** 17 new helper functions and 1 lookup table (13 new helpers in `src/app.js`, 4 in `src/lib/aicontext.js`), across 4 commits (1 baseline, 2 refactor commits, 1 report commit).
- **Bugs:** 6 fixed — 2 a user could hit, 4 nobody could see. The full list, with the ones left, is in [BUGS.md](../BUGS.md).

## What moved and what did not

- **Lines (−1,580) and branches (−427):** 1,696 lines of duplicated dead code went from `app.js` (two older copies of the Move-runner, two older copies of the medal screen and settings sheet, 11 shadowed declarations), 679 exact-duplicate CSS rules (67 KB) went from `src/styles.css`, and 3 duplicate `why.js` tags plus 1 duplicate `envelopes.js` tag went from `index.html`. Against that, the refactor added helpers: `renderRunner` and the `buildData` split cost lines to save branches.
- **Tangled functions (−7):** the five worst were split — `buildContext` 56 → 2 with its work in `buildData` 28 / `buildLines` 12 / `pickWindow` 9 / `trimText` 2; `check` 36 → 24; `renderWeather` 32 → 13; `renderChallenge` 32 → 16; `renderRunner` 30 → 12. 23 functions are still over 20 branches, led by `digestModel` and `buildModel` (29 each, bilingual copy strings) and `buildData` (28).
- **Boot bytes (−141.1 KB):** all of it from duplicate CSS rules (67 KB) and duplicate script tags; no feature was deferred or removed to win the number. The two biggest boot files are still `src/app.js` (662.9 KB) and `src/styles.css` (524.8 KB); the 140-odd script tags are unchanged and still load before the menu.
- **Did not move:** the branches per file outside the five refactored functions are untouched, and the vendored libraries (Chart.js 201 KB, marked, DOMPurify, Sortable) still load at boot.
