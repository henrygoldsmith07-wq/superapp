/*
 * Budget envelopes — ported ideas from paisa (ananthakumaran/paisa, AGPL-3.0-or-later):
 * AccountBudget { forecast, actual, rollover, available } where available = rollover +
 * forecast - actual and the positive remainder rolls into the next month
 * (internal/server/budget.go, buildBudget). Monthly budget per category, rollover,
 * savings goal progress and recurring-bill detection. Amounts are in pence, like
 * src/lib/money.js. Pure functions only.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardBudget = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var KEYS = ['groceries', 'eating', 'transport', 'supplements', 'other'];
  var LABELS = { groceries: 'Groceries', eating: 'Eating out', transport: 'Transport', supplements: 'Supplements', other: 'Other' };
  var DEFAULT_LIMITS = { groceries: 30000, eating: 12000, transport: 8000, supplements: 4000, other: 6000 };

  function inMonth(entries, month) {
    return (entries || []).filter(function (e) { return e && typeof e.date === 'string' && e.date.slice(0, 7) === month; });
  }
  function spentIn(entries, month, key) {
    return inMonth(entries, month).reduce(function (s, e) { return s + (key && e.category !== key ? 0 : (e.amount || 0)); }, 0);
  }
  function prevMonth(month) {
    var y = Number(month.slice(0, 4)), m = Number(month.slice(5, 7));
    m -= 1; if (m === 0) { m = 12; y -= 1; }
    return y + '-' + (m < 10 ? '0' : '') + m;
  }
  function monthsBetween(from, to) {
    var out = [], y = Number(from.slice(0, 4)), m = Number(from.slice(5, 7));
    var ty = Number(to.slice(0, 4)), tm = Number(to.slice(5, 7));
    for (var guard = 0; guard < 60; guard++) {
      var cur = y + '-' + (m < 10 ? '0' : '') + m;
      if (cur > to) break;
      out.push(cur);
      m += 1; if (m > 12) { m = 1; y += 1; }
      if (cur === to) break;
    }
    return out;
  }

  function envelopes(entries, limits, month) {
    var lim = limits || DEFAULT_LIMITS;
    var earliest = null;
    (entries || []).forEach(function (e) { if (e && typeof e.date === 'string') { var k = e.date.slice(0, 7); if (!earliest || k < earliest) earliest = k; } });
    return KEYS.map(function (key) {
      var limit = Number.isFinite(lim[key]) ? lim[key] : (DEFAULT_LIMITS[key] || 0);
      var spent = spentIn(entries, month, key);
      var rollover = 0;
      if (earliest && earliest < month) {
        monthsBetween(earliest, prevMonth(month)).forEach(function (m) {
          rollover = Math.max(0, rollover + limit - spentIn(entries, m, key));
        });
      }
      var available = rollover + limit - spent;
      return { key: key, label: LABELS[key], limit: limit, spent: spent, rollover: rollover, available: available, pct: limit > 0 ? Math.round(spent / limit * 100) : 0, over: available < 0 };
    });
  }

  function velocity(entries, month, today) {
    var total = spentIn(entries, month, null);
    var y = Number(month.slice(0, 4)), m = Number(month.slice(5, 7));
    var daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    var day = today && today.slice(0, 7) === month ? Number(today.slice(8, 10)) : daysInMonth;
    var daily = day > 0 ? total / day : 0;
    return { spent: total, day: day, daysInMonth: daysInMonth, perDay: Math.round(daily), projected: Math.round(daily * daysInMonth) };
  }

  function recurring(entries) {
    var map = {};
    (entries || []).forEach(function (e) {
      if (!e || !e.merchant || !e.date || !(e.amount > 0)) return;
      var k = e.merchant.trim().toLowerCase();
      (map[k] = map[k] || []).push(e);
    });
    var out = [];
    Object.keys(map).forEach(function (k) {
      var list = map[k].slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      if (list.length < 2) return;
      var months = {};
      list.forEach(function (e) { months[e.date.slice(0, 7)] = 1; });
      var mk = Object.keys(months).sort();
      if (mk.length < 2) return;
      var days = list.map(function (e) { return Number(e.date.slice(8, 10)); });
      var day = Math.round(days.reduce(function (a, b) { return a + b; }, 0) / days.length);
      var amounts = list.map(function (e) { return e.amount; });
      var avg = amounts.reduce(function (a, b) { return a + b; }, 0) / amounts.length;
      var steady = amounts.every(function (a) { return Math.abs(a - avg) <= avg * 0.25; });
      if (!steady) return;
      out.push({ merchant: list[0].merchant.trim(), day: day, amount: Math.round(avg), months: mk.length });
    });
    out.sort(function (a, b) { return b.amount - a.amount; });
    return out;
  }

  function savings(goal, saved, monthly) {
    var g = Number(goal) || 0, s = Number(saved) || 0, m = Number(monthly) || 0;
    var pct = g > 0 ? Math.max(0, Math.min(100, Math.round(s / g * 100))) : 0;
    var left = Math.max(0, g - s);
    return { goal: g, saved: s, pct: pct, left: left, months: m > 0 ? Math.ceil(left / m) : null };
  }

  return {
    KEYS: KEYS, LABELS: LABELS, DEFAULT_LIMITS: DEFAULT_LIMITS,
    envelopes: envelopes, velocity: velocity, recurring: recurring, savings: savings,
    inMonth: inMonth, spentIn: spentIn, monthsBetween: monthsBetween
  };
});
