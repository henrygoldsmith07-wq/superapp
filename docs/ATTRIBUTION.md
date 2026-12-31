
## Firefly III (AGPL-3.0-or-later)

`src/lib/ledger.js` and `tests/ledger.test.mjs` port the personal-finance concepts of
https://github.com/firefly-iii/firefly-iii — account types (asset, liability, expense,
revenue), double-entry transaction journals with categories and budgets, category
budgets per month, recurring bills (daily, weekly, monthly with month-end clamping)
and the net-worth series. The rules are reimplemented in our own code; no Firefly III
source is copied. Upstream licence: AGPL-3.0-or-later.
