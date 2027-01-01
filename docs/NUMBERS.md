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
| Code loaded before the menu | bytes on disk of `index.html` + every stylesheet and script it references, counted once per URL |

Gates: `node --test tests/*.test.mjs` (515 pass, 5 skipped) and `node scripts/check.mjs` (all checks pass) both green at the base sha.

## Baseline — Live (superapp-v1 @ b4f3c5e)

| | Live |
| --- | --- |
| Lines of code (without tests) | 46,257 |
| Branches in src | 9,216 |
| Very tangled functions (≥ 20 branches) | 30 |
| Branches in the worst function | 56 (`buildContext`, `src/lib/aicontext.js:84`) |
| Code loaded before the menu | 3,115.5 KB (139 files) |
