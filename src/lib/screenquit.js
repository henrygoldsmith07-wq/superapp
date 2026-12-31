/*
 * Screen quit — pure logic for the Screen station's quitting tool.
 * A quit is { startedOn, targetMin, baselineMin, log } where log maps
 * a date (YYYY-MM-DD) to 'clean' or 'slip'. A slip resets the streak.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardScreenQuit = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MIN_TARGET = 15;
  var MAX_TARGET = 720;
  var STEP = 15;
  var DAY = /^\d{4}-\d{2}-\d{2}$/;

  function parseISO(iso) {
    var p = String(iso).slice(0, 10).split('-');
    return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function toISO(ms) {
    var d = new Date(ms);
    var m = String(d.getUTCMonth() + 1).padStart(2, '0');
    var day = String(d.getUTCDate()).padStart(2, '0');
    return d.getUTCFullYear() + '-' + m + '-' + day;
  }

  function addDays(iso, delta) {
    return toISO(parseISO(iso) + delta * 86400000);
  }

  function isDay(s) {
    return typeof s === 'string' && DAY.test(s);
  }

  function clampTarget(value) {
    if (!Number.isFinite(value)) return 120;
    return Math.min(MAX_TARGET, Math.max(MIN_TARGET, Math.round(value / STEP) * STEP));
  }

  function empty() {
    return { startedOn: null, targetMin: 120, baselineMin: 0, log: {} };
  }

  function normalize(raw) {
    var q = empty();
    if (!raw || typeof raw !== 'object') return q;
    if (Number.isFinite(raw.targetMin)) q.targetMin = clampTarget(raw.targetMin);
    if (Number.isFinite(raw.baselineMin) && raw.baselineMin >= 0) q.baselineMin = Math.round(raw.baselineMin);
    if (isDay(raw.startedOn)) q.startedOn = raw.startedOn;
    if (raw.log && typeof raw.log === 'object' && !Array.isArray(raw.log)) {
      Object.keys(raw.log).forEach(function (d) {
        var v = raw.log[d];
        if (isDay(d) && (v === 'clean' || v === 'slip')) q.log[d] = v;
      });
    }
    return q;
  }

  function start(date, targetMin, baselineMin) {
    return {
      startedOn: isDay(date) ? date : null,
      targetMin: clampTarget(targetMin),
      baselineMin: Math.max(0, Math.round(Number(baselineMin) || 0)),
      log: {}
    };
  }

  function logDay(quit, date, status) {
    var q = normalize(quit);
    if (!isDay(date)) return q;
    if (status === 'clean' || status === 'slip') q.log[date] = status;
    else delete q.log[date];
    return q;
  }

  function clearDay(quit, date) {
    return logDay(quit, date, null);
  }

  function cleanDays(quit) {
    var q = normalize(quit), n = 0;
    Object.keys(q.log).forEach(function (d) { if (q.log[d] === 'clean') n += 1; });
    return n;
  }

  function slipDays(quit) {
    var q = normalize(quit), n = 0;
    Object.keys(q.log).forEach(function (d) { if (q.log[d] === 'slip') n += 1; });
    return n;
  }

  function currentStreak(quit, today) {
    var q = normalize(quit);
    if (!q.startedOn || !isDay(today)) return 0;
    if (q.log[today] === 'slip') return 0;
    var d = q.log[today] === 'clean' ? today : addDays(today, -1);
    var n = 0;
    while (q.log[d] === 'clean') { n += 1; d = addDays(d, -1); }
    return n;
  }

  function bestStreak(quit) {
    var q = normalize(quit);
    var dates = Object.keys(q.log).filter(function (d) { return q.log[d] === 'clean'; }).sort();
    var best = 0, run = 0, prev = null;
    dates.forEach(function (d) {
      run = (prev && addDays(prev, 1) === d) ? run + 1 : 1;
      if (run > best) best = run;
      prev = d;
    });
    return best;
  }

  function reclaimed(quit, actualByDate) {
    var q = normalize(quit), total = 0;
    if (!(q.baselineMin > 0)) return 0;
    Object.keys(q.log).forEach(function (d) {
      if (q.log[d] !== 'clean') return;
      var actual = actualByDate ? actualByDate[d] : null;
      if (!Number.isFinite(actual)) return;
      total += Math.max(0, q.baselineMin - actual);
    });
    return Math.round(total);
  }

  function last7(quit, today) {
    var q = normalize(quit), out = [];
    for (var i = 6; i >= 0; i--) {
      var d = addDays(today, -i);
      out.push({ date: d, status: q.log[d] || 'none' });
    }
    return out;
  }

  return {
    MIN_TARGET: MIN_TARGET, MAX_TARGET: MAX_TARGET, STEP: STEP,
    clampTarget: clampTarget, empty: empty, normalize: normalize, start: start,
    logDay: logDay, clearDay: clearDay, cleanDays: cleanDays, slipDays: slipDays,
    currentStreak: currentStreak, bestStreak: bestStreak, reclaimed: reclaimed, last7: last7
  };
});

