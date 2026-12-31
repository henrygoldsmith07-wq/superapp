# Dark-mode audit (D14)

Rules checked against the default (dusk) tokens in `src/styles.css`:

| Rule | State | Evidence |
|---|---|---|
| Tinted black, never neutral | pass | `--bg:#0B0E14`, `--surface:#121926`, `--surface-2:#182131`, `--surface-3:#1E2839` — all blue-tinted (b > r) |
| Closer things lighter | pass | luminance rises bg → surface → surface-2 → surface-3 |
| Dimmed sidebar | pass | `--nav-bg:rgba(14,20,31,.92)` over the tinted black |
| Softened colours | pass | accent tokens muted, no neon |
| ~90% white text | fixed | `--traveller` was `#FFFFFF` (pure white) → `#F4F6FA`; `--text:#E7EBF3` |
| Thinner text | pass | body weight 400, mono labels 500 |
| Dimmed bright images | n/a app-wide | no photo surfaces in the shell |
| Thin light top edge | pass | `--card-hi-top` highlight + `--line` hairlines at 7.5% white |
| Colour from the content | pass | area accents (`--move`, `--screen`, `--sleep`, `--supps`, `--study`) carry colour |

Regression guard: `tests/dark-mode.test.mjs` (5 checks — tint, elevation order, softened white, 3:1 muted contrast, low-alpha hairlines).
