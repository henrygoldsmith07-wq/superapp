/*
 * Money — spending for the month: total, category split, top merchants, budget, quick add.
 * Deterministic sample entries live in demo-data.js (DEMO.spend). Amounts are pence.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMoney = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CATEGORIES = [
    { key: 'groceries', label: 'Groceries', rgb: '185,232,122' },
    { key: 'eating', label: 'Eating out', rgb: '255,149,96' },
    { key: 'transport', label: 'Transport', rgb: '108,203,255' },
    { key: 'supplements', label: 'Supplements', rgb: '154,151,255' },
    { key: 'other', label: 'Other', rgb: '255,209,102' }
  ];

  function catByKey(key) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].key === key) return CATEGORIES[i];
    return CATEGORIES[CATEGORIES.length - 1];
  }

  function fmtGBP(pence) {
    var s = (Math.round(pence) / 100).toFixed(2);
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return '£' + parts.join('.');
  }

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function monthName(iso) {
    var m = parseInt(String(iso || '').slice(5, 7), 10);
    return MONTHS[m - 1] || '';
  }

  function dayLabel(iso) {
    var p = String(iso || '').split('-');
    var m = parseInt(p[1], 10), d = parseInt(p[2], 10);
    if (!m || !d || m > 12) return '';
    return d + ' ' + MONTHS[m - 1].slice(0, 3);
  }

  var AMOUNT_MAX = 100000;

  function penceOf(str) {
    var m = String(str == null ? '' : str).trim().replace(/^£\s*/, '').match(/^(\d+)(?:[.,](\d{1,2}))?$/);
    if (!m) return null;
    var whole = parseInt(m[1], 10);
    var frac = m[2] ? parseInt((m[2] + '0').slice(0, 2), 10) : 0;
    return whole * 100 + frac;
  }

  function parseAmount(str) {
    var p = penceOf(str);
    if (p == null || p <= 0 || p > AMOUNT_MAX) return null;
    return p;
  }

  function amountError(str) {
    var p = penceOf(str);
    if (p == null) return 'Enter pounds and pence, like 12.50.';
    if (p <= 0) return 'Add an amount above £0.';
    if (p > AMOUNT_MAX) return 'One entry maxes at ' + fmtGBP(AMOUNT_MAX).replace(/\.00$/, '') + '.';
    return '';
  }

  function inMonth(entries, month) {
    return (entries || []).filter(function (e) {
      return e && Number.isFinite(e.amount) && (!month || String(e.date || '').indexOf(month) === 0);
    });
  }

  function total(entries, month) {
    return inMonth(entries, month).reduce(function (s, e) { return s + e.amount; }, 0);
  }

  function byCategory(entries, month) {
    var list = inMonth(entries, month);
    var sums = {};
    list.forEach(function (e) { sums[e.category] = (sums[e.category] || 0) + e.amount; });
    var all = list.reduce(function (s, e) { return s + e.amount; }, 0) || 1;
    return CATEGORIES.map(function (c) {
      var amt = sums[c.key] || 0;
      return { key: c.key, label: c.label, rgb: c.rgb, amount: amt, pct: Math.round(amt / all * 100) };
    });
  }

  function topMerchants(entries, n, month) {
    var list = inMonth(entries, month);
    var map = {};
    list.forEach(function (e) {
      var name = String(e.merchant || 'Other').trim() || 'Other';
      if (!map[name]) map[name] = { merchant: name, amount: 0, count: 0 };
      map[name].amount += e.amount;
      map[name].count += 1;
    });
    var arr = Object.keys(map).map(function (k) { return map[k]; });
    arr.sort(function (a, b) { return b.amount - a.amount || (a.merchant < b.merchant ? -1 : 1); });
    return arr.slice(0, n || 3);
  }

  function daysLeft(iso) {
    var p = String(iso).split('-');
    var last = new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate();
    return Math.max(0, last - (+p[2]));
  }

  function prevMonthOf(month) {
    var p = String(month || '').split('-');
    if (p.length < 2) return '';
    var y = parseInt(p[0], 10), m = parseInt(p[1], 10) - 1;
    if (m < 1) { y -= 1; m = 12; }
    return y + '-' + (m < 10 ? '0' : '') + m;
  }

  function pctChange(amount, prev) {
    return prev ? Math.round((amount - prev) / prev * 100) : null;
  }

  function compareMonths(entries, month, prevMonth) {
    var prevKey = prevMonth || prevMonthOf(month);
    var cur = byCategory(entries, month);
    var before = byCategory(entries, prevKey);
    var curTotal = total(entries, month);
    var prevTotal = total(entries, prevKey);
    var rows = cur.map(function (c, i) {
      var p = before[i].amount;
      var delta = c.amount - p;
      return { key: c.key, label: c.label, rgb: c.rgb, amount: c.amount, prev: p, delta: delta, pct: pctChange(c.amount, p), direction: delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat' };
    });
    var delta = curTotal - prevTotal;
    return { month: month, prevMonth: prevKey, total: curTotal, prevTotal: prevTotal, delta: delta, pct: pctChange(curTotal, prevTotal), direction: delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat', rows: rows };
  }

  function summary(entries, budget, month, today) {
    var list = inMonth(entries, month);
    var spent = list.reduce(function (s, e) { return s + e.amount; }, 0);
    var left = budget - spent;
    var dleft = today ? daysLeft(today) : 0;
    var scaleMax = Math.max(budget, spent) || 1;
    return {
      total: spent,
      budget: budget,
      left: left,
      pct: budget ? Math.round(spent / budget * 100) : 0,
      count: list.length,
      daysLeft: dleft,
      perDay: dleft > 0 && left > 0 ? Math.round(left / (dleft + 1)) : Math.max(0, left),
      over: left < 0,
      barPct: Math.min(100, Math.round(spent / scaleMax * 100)),
      scaleMax: scaleMax,
      markPct: Math.round(budget / scaleMax * 100),
      categories: byCategory(entries, month),
      merchants: topMerchants(entries, 3, month)
    };
  }

  function budgetOf(st, fallback) {
    var b = st && Number(st.moneyBudget);
    if (Number.isFinite(b) && b >= 100 && b <= 1000000) return Math.round(b);
    var f = Number(fallback);
    return Number.isFinite(f) && f > 0 ? Math.round(f) : 60000;
  }

  function addEntry(entries, entry) {
    var next = (entries || []).slice();
    next.push(entry);
    return next;
  }

  return {
    CATEGORIES: CATEGORIES, catByKey: catByKey, fmtGBP: fmtGBP, monthName: monthName, dayLabel: dayLabel, parseAmount: parseAmount, amountError: amountError, AMOUNT_MAX: AMOUNT_MAX,
    inMonth: inMonth, total: total, byCategory: byCategory, topMerchants: topMerchants,
    daysLeft: daysLeft, summary: summary, budgetOf: budgetOf, addEntry: addEntry,
    prevMonthOf: prevMonthOf, compareMonths: compareMonths
  };
});