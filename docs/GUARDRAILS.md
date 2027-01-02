# Guardrails — the checks that would have caught the past breakages

Pass of 2 Jan 2027 (prompt 23, Boris Cherny: "look at every past bug and regression,
and implement the CI checks that would have prevented them"). Evidence mined:
`BUGS.md`, `docs/NUMBERS.md`, `CHANGELOG.md`, the git log of 31 Dec – 2 Jan, and the
breakages the threads hit live.

Reproduce:

```
node scripts/check.mjs            # the one gate: 19 checks (was 8)
node --test tests/*.test.mjs      # 583 pass, 5 skipped, 0 fail (+ machines tests)
node --test tests/machines.test.mjs
```

**Covered** = a check exists that fails `check.mjs`, `node --test`, or both if the
breakage recurs — not just a note in a doc.

## The table

| # | Past breakage | Evidence | The check that catches it | Existed 1 Jan? | Now |
| --- | --- | --- | --- | --- | --- |
| 1 | "Log set" logged the same set three times (three copies of the Move runner; every copy's listener ran) | BUGS.md #1, 78a42ff | `no listener bound twice on the same id + event` + `no duplicate top-level declarations` | partial (wiring test covered 4 tick ids only) | **yes** |
| 2 | Export / Restore / Clear / Settings / Medal fired 2–4 handlers per click (duplicated settings + medal blocks) | BUGS.md #2 | same two checks | partial | **yes** |
| 3 | `renderWeather` set four elements twice in a row with identical values | BUGS.md #3 | — (no duplicate-statement check) | no | no |
| 4 | `index.html` loaded `why.js` ×4 and `envelopes.js` ×2 | BUGS.md #4, NUMBERS.md | `no duplicate script or stylesheet tags in index.html` | no | **yes** |
| 5 | `styles.css` held 679 exact-duplicate rules (67 KB) | BUGS.md #5, NUMBERS.md | `duplicate CSS rules do not grow past the recorded baseline` (ratchet at 775) | no | **yes (ratchet)** |
| 6 | 2,300 lines of dead shadowed code (3 runner copies, 2 medal/settings, 11 shadowed declarations) | BUGS.md #6 | `no duplicate top-level function/var declarations in app.js` | no | **yes** |
| 7 | `#moveCta` had two click handlers | BUGS.md open | `no listener bound twice on the same id + event` | no | **yes** |
| 8 | `#openSettings` had two identical click listeners | BUGS.md open, 78a42ff | same | no | **yes** (caught and fixed this pass) |
| 9 | `#excuseForm` submit bound inside two functions, re-binding on every render | BUGS.md open, 78a42ff | `no listener bound inside a re-runnable render/setTab function on static markup` | no | **yes** (caught and fixed this pass) |
| 10 | Unclosed learn-sheet `<div>` — nav unreachable | 1a4efc9 | `index.html structural tags balance` | no | **yes** |
| 11 | Habits tab never re-rendered (DIRTY map missing `habits` / two DIRTY maps) | 7bb2c6c + thread report | `one DIRTY map lists every tab and every key has a screen` + duplicate declarations | partial (`wiring.test.mjs` asserts `habits: true`) | **yes** |
| 12 | Study tab crashed in `renderStudySched` (`querySelectorAll` on a missing element) | 8b6e9dd | — (no runtime DOM smoke test) | no | no |
| 13 | Dead `#rdMeta` lookup on the Read screen | 820190f | `every id app.js reaches is mounted` | yes | yes |
| 14 | Duplicate `#studyWord` id after the Learn merge | 2b1dccd | `no duplicate ids in index.html` | yes | yes |
| 15 | Medal wall crashed / empty-state crashes on fresh state | 4982621, 1204ffe | `tests/fresh.test.mjs` fresh-state render guards | yes | yes |
| 16 | `hashTab` shadowed by a second declaration | 4459a4d | `no duplicate top-level declarations` | no | **yes** |
| 17 | Merge-conflict markers shipped in app.js | 92d5215 | `no merge conflict markers in source files` | yes | yes |
| 18 | Icon reference with no sprite symbol | check.mjs history | `every icon reference resolves to a symbol` | yes | yes |
| 19 | Contrast pairings below WCAG AA | theme audit | `theme contrast audit passes` | yes | yes |
| 20 | Unbalanced CSS braces swallowed the tail of the stylesheet | check.mjs header | `src/styles.css braces balance` | yes | yes |
| 21 | Syntax error in app.js | check.mjs header | `src/app.js parses (node --check)` | yes | yes |
| 22 | Habit tick swallowed by a duplicate handler | 777b9ef | `wiring.test.mjs` tick binding counts + new duplicate-listener check | yes (partial) | **yes** |
| 23 | Overlay a11y: Escape, focus trap, focus return missing | 326ddae | `tests/overlay-a11y.test.mjs` | yes | yes |
| 24 | Pre-filled demo data on fresh state | 8b6e9dd wave, `fresh.test.mjs` | `tests/fresh.test.mjs` | yes | yes |
| 25 | Stale `station-snapshot.json` after a card edit | thread report | `tests/snapshot.test.mjs` — now also run from `check.mjs` | yes (test only) | **yes (in the gate)** |
| 26 | Money chart tests outlived the feature (asserted on removed ids) | thread report, logic.test.mjs:4704 | tombstone test: `!id="moneyChart"` + `Chart.js v4` vendored assertion | yes | yes |
| 27 | Breath screen `.screen.breath{display:flex}` overrode `display:none`, swallowing taps | thread report | `no .screen.<name> rule overrides the hidden state (needs .active)` | no | **yes** (caught and fixed this pass) |
| 28 | Study screen's `</section>` closed early — the rest of the screen rendered outside it | found by the new HTML balance check | `index.html structural tags balance` | no | **yes** (caught and fixed this pass) |

**Coverage: 26 of 28 past breakages (93%) now have a check that fails if they come
back** — 2 left without a dedicated check (#3 identical-statement block, #12 the
runtime render crash).

### New checks added in this pass (all in `scripts/check.mjs`, pure scanners in `scripts/guards.mjs`)

1. `no listener bound twice on the same id + event` — every `$('#id').addEventListener('ev'` site
   counted per id + event.
2. `no listener bound inside a re-runnable render/setTab function on static markup` — walks
   `render*`, `setTab`, `open*` function bodies (brace-matched) and flags bindings
   targeted at ids that exist in `index.html` (innerHTML-rebuilt nodes are safe).
3. `no duplicate top-level function/var declarations in app.js` — brace-depth-aware
   parser that blanks strings, comments and regex literals first.
4. `one DIRTY map lists every tab and every key has a screen`.
5. `duplicate CSS rules do not grow past the recorded baseline` — `@media`-aware exact
   rule duplicates, ratcheted at 775 (the 679-rule cleanup was incomplete; cleaning the
   backlog is a separate PR).
6. `no .screen.<name> rule overrides the hidden state (needs .active)`.
7. `no duplicate script or stylesheet tags in index.html`.
8. `index.html structural tags balance` — void elements, SVG, scripts and comments
   excluded; reports the first mismatch.
9. `every file index.html or sw.js ships exists on disk`.
10. `every script tag is in the sw.js SHELL` — a new module cannot go un-precached.
11. `station snapshot is current` — runs `tests/snapshot.test.mjs` from `check.mjs`.

Plus `tests/machines.test.mjs` (11 tests) for the state-machine model — see
`docs/STATE-MACHINES.md`.

### Live breakages the new checks caught and fixed in this pass

- `#excuseForm` submit, `#excuseList` click, `#excuseTally` click and `#excuseInput`
  input were re-bound on **every tab switch** (`setTab`); moved once to init, plus the
  duplicate init submit handler removed.
- `#openSettings` bound identically twice (`app.js:8025` and `8563`); one removed.
- `.screen.breath{display:flex}` overrode `display:none` on the hidden Breath screen;
  gated to `.screen.breath.active`.
- Study screen `</section>` closed early (after the retention card) — the teacher
  card, study-minutes card and scheduler row rendered outside the screen and a stray
  `</section>` broke the DOM; premature close removed.
- Seven dead duplicate top-level declarations removed (`AREA_NAMES` array,
  `THEME_COLOR`/`mqLight` pair, earlier `esc`, earlier `FOOD_PANE`/`foodWeekCache`
  pair, earlier `hfDays` pair).

### Left out (and why)

- **#3 duplicated statement block** (`renderWeather` twice): a generic
  "identical statement twice in a row" check would drown in false positives across
  12k lines without a JS AST; no parser is installed (zero spend, no new dependency).
- **#12 runtime render crash** (`renderStudySched`): needs a DOM harness to call
  every screen render; `node --test` has no DOM and adding jsdom is a paid/extra
  dependency. The class is partially guarded by the id-mounted check.
- **775 duplicate CSS rules still present**: the ratchet stops growth but the backlog
  is not deleted here (no behaviour risk, but a 67 KB diff that belongs in its own PR).
- **Type/lint layer**: the repo has no TypeScript, no ESLint, no build step and no
  package lock; adding either is a tooling decision for Henry, not a zero-diff pass.
- **Tangled-function count** (23 functions ≥ 20 branches, `NUMBERS.md`): a metric, not
  a breakage; `scripts/metrics.mjs` already measures it.
- **Runtime smoke of every tab** (would catch #12 and the class of "render throws on
  an empty state"): needs a DOM harness; the existing `fresh.test.mjs` static guards
  cover the known cases.
