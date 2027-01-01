/*
 * Envelope budgets — ported from Actual Budget's envelope sheet maths.
 *
 * Source: https://github.com/actualbudget/actual (packages/loot-core/src/server/budget/envelope.ts)
 * Licence: MIT — Copyright (c) 2022 Actual Budget contributors. Kept under the same MIT terms.
 *
 * The rule that matters (Actual's `leftover` cell):
 *   leftover = budgeted + spent(negated) + (prevCarryover ? prevLeftover : prevLeftoverPos)
 * where `prevLeftoverPos = max(0, prevLeftover)` — so an un-carried overspend is dropped,
 * not carried forward, and a carried envelope rolls its full balance (up or down).
 *
 * Dayward stores money as positive pence, so spent is subtracted instead of added.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardEnvelopes = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ATTRIBUTION = {
    project: 'Actual Budget',
    url: 'https://github.com/actualbudget/actual',
    file: 'packages/loot-core/src/server/budget/envelope.ts',
    licence: 'MIT'
  };

  var CATEGORIES = ['groceries', 'eating', 'transport', 'supplements', 'other'];

  /* The sample allocation for December 2026 — sums to the £600.00 monthly budget. */
  var DEFAULT_PLAN = {
    '2026-12': { groceries: 20000, eating: 15000, transport: 6000, supplements: 8000, other: 11000 }
  };

  /* Envelopes that roll their balance (positive or negative) into the next month. */
  var DEFAULT_CARRYOVER = { groceries: true, transport: true };

  function monthOf(iso) { return String(iso || '').slice(0, 7); }

  function prevMonth(month) {
    var p = String(month || '').split('-');
    if (p.length < 2 || !p[0] || !p[1]) return '';
    var y = parseInt(p[0], 10), m = parseInt(p[1], 10) - 1;
    if (m < 1) { y -= 1; m = 12; }
    return y + '-' + (m < 10 ? '0' : '') + m;
  }

  function spentByCategory(entries, month) {
    var out = {};
    (entries || []).forEach(function (e) {
      if (!e || !Number.isFinite(e.amount)) return;
      if (month && monthOf(e.date) !== month) return;
      var k = e.category || 'other';
      out[k] = (out[k] || 0) + e.amount;
    });
    return out;
  }

  /* Actual's leftover-pos: an un-carried envelope keeps only what is left, never the overspend. */
  function carryIn(prevBalance, carryover) {
    if (prevBalance == null) return 0;
    return carryover ? prevBalance : Math.max(0, prevBalance);
  }

  function planMonths(plan, month) {
    var months = Object.keys(plan || {}).filter(function (m) { return m <= month; });
    if (months.indexOf(month) === -1) months.push(month);
    return months.sort();
  }

  function envelope(entries, plan, month, opts) {
    opts = opts || {};
    var cats = opts.categories || CATEGORIES;
    var carry = opts.carryover || {};
    var months = planMonths(plan, month);
    var prev = null;
    var rows = [];
    months.forEach(function (m) {
      var spent = spentByCategory(entries, m);
      rows = cats.map(function (key) {
        var budgeted = (plan[m] && plan[m][key]) || 0;
        var sp = spent[key] || 0;
        var carried = prev ? carryIn(prev[key], !!carry[key]) : 0;
        var balance = carried + budgeted - sp;
        return {
          key: key, budgeted: budgeted, spent: sp, carried: carried, balance: balance,
          over: balance < 0, carryover: !!carry[key],
          barPct: budgeted ? Math.min(100, Math.round(sp / budgeted * 100)) : 0
        };
      });
      prev = {};
      rows.forEach(function (r) { prev[r.key] = r.balance; });
    });
    var totals = rows.reduce(function (t, r) {
      t.budgeted += r.budgeted; t.spent += r.spent; t.carried += r.carried; t.balance += r.balance;
      if (r.over) t.overCount += 1;
      return t;
    }, { budgeted: 0, spent: 0, carried: 0, balance: 0, overCount: 0 });
    return {
      month: month, rows: rows,
      totalBudgeted: totals.budgeted, totalSpent: totals.spent,
      totalCarried: totals.carried, totalBalance: totals.balance,
      overCount: totals.overCount
    };
  }

  /* A one-line monthly report built from the envelope rows. */
  function report(entries, plan, month, opts) {
    var env = envelope(entries, plan, month, opts);
    var spent = env.rows.filter(function (r) { return r.spent > 0; });
    var top = spent.slice().sort(function (a, b) { return b.spent - a.spent || (a.key < b.key ? -1 : 1); })[0] || null;
    var count = (entries || []).filter(function (e) { return e && Number.isFinite(e.amount) && monthOf(e.date) === month; }).length;
    var used = spent.length;
    var within = env.rows.filter(function (r) { return r.budgeted > 0 && r.spent <= r.budgeted; }).length;
    var budgetedCats = env.rows.filter(function (r) { return r.budgeted > 0; }).length;
    return {
      month: month, total: env.totalSpent, count: count,
      top: top ? { key: top.key, amount: top.spent } : null,
      usedCategories: used, withinBudget: within, budgetedCategories: budgetedCats,
      overCount: env.overCount, left: env.totalBalance
    };
  }

  /* Return a new plan with one envelope's monthly allocation changed (pence, never negative). */
  function setPlan(plan, month, key, pence) {
    var next = {};
    Object.keys(plan || {}).forEach(function (m) {
      next[m] = {};
      Object.keys(plan[m] || {}).forEach(function (k) { next[m][k] = plan[m][k]; });
    });
    if (!next[month]) next[month] = {};
    next[month][key] = Math.max(0, Math.round(Number.isFinite(pence) ? pence : 0));
    return next;
  }

  return {
    ATTRIBUTION: ATTRIBUTION, CATEGORIES: CATEGORIES,
    DEFAULT_PLAN: DEFAULT_PLAN, DEFAULT_CARRYOVER: DEFAULT_CARRYOVER,
    monthOf: monthOf, prevMonth: prevMonth,
    spentByCategory: spentByCategory, carryIn: carryIn,
    envelope: envelope, report: report, setPlan: setPlan
  };
});
