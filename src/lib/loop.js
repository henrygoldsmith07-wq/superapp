/*
 * Habit maths ported from Loop Habit Tracker (iSoron/uhabits), GPL-3.0
 * Copyright (C) 2016-2025 Álinson Santos Xavier <git@axavier.org>
 * https://github.com/iSoron/uhabits — Score.kt / Frequency.kt / Streak.kt
 * Ported to Dayward's UMD lib style; behaviour is the same formula, in JS.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardLoop = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function isoOf(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function addDays(iso, n) {
    var p = iso.split('-').map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n));
    return isoOf(d);
  }
  function dayIndex(iso) {
    var p = iso.split('-').map(Number);
    return Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000);
  }

  /* Loop's three frequency types: every day (1/1), x per week (x/7), every n days (1/n) */
  function frequency(kind, x) {
    if (kind === 'weekly') return { num: Math.max(1, Math.min(7, Math.round(x || 1))), den: 7 };
    if (kind === 'every') return { num: 1, den: Math.max(1, Math.round(x || 2)) };
    return { num: 1, den: 1 };
  }
  function rate(freq) { return freq.num / freq.den; }

  /* Loop Score.compute: multiplier = 0.5^(sqrt(f)/13); score = prev*mult + check*(1-mult) */
  function multiplier(freq) {
    return Math.pow(0.5, Math.sqrt(rate(freq)) / 13);
  }
  function step(freq, previousScore, checkmarkValue) {
    var m = multiplier(freq);
    return previousScore * m + checkmarkValue * (1 - m);
  }

  /* marks: array of ISO dates with a YES checkmark. Starts at the first mark, runs to today (0 for missed days). */
  function score(freq, marks, today) {
    var set = {};
    (marks || []).forEach(function (d) { set[d] = true; });
    var days = Object.keys(set).sort();
    if (!days.length) return 0;
    var s = 0, d = days[0], end = today || days[days.length - 1];
    var guard = 0;
    while (d <= end && guard++ < 4000) {
      s = step(freq, s, set[d] ? 1 : 0);
      d = addDays(d, 1);
    }
    return s;
  }

  function scoreSeries(freq, marks, days) {
    var set = {}, out = [];
    (marks || []).forEach(function (d) { set[d] = true; });
    var s = 0;
    for (var i = 0; i < days.length; i++) {
      s = step(freq, s, set[days[i]] ? 1 : 0);
      out.push({ date: days[i], value: s });
    }
    return out;
  }

  /* Loop-style streak: a day is met when the trailing window of `den` days holds at least `num` marks. */
  function metDays(freq, marks, skips) {
    var set = {};
    (marks || []).forEach(function (d) { set[d] = true; });
    Object.keys(skips || {}).forEach(function (d) { if (skips[d]) set[d] = true; });
    var days = Object.keys(set).sort();
    if (!days.length) return [];
    var start = days[0], end = days[days.length - 1];
    var met = {}, d = start, guard = 0;
    while (d <= end && guard++ < 4000) {
      var hits = 0;
      for (var k = 0; k < freq.den; k++) {
        var probe = addDays(d, -k);
        if (probe < start) continue;
        if (set[probe]) hits++;
      }
      if (hits >= freq.num) met[d] = true;
      d = addDays(d, 1);
    }
    return Object.keys(met).sort();
  }

  function bestStreak(freq, marks) {
    var met = metDays(freq, marks), best = 0, cur = 0, prev = null;
    met.forEach(function (d) {
      cur = (prev && dayIndex(d) - dayIndex(prev) === 1) ? cur + 1 : 1;
      if (cur > best) best = cur;
      prev = d;
    });
    return best;
  }

  function currentStreak(freq, marks, today) {
    var met = metDays(freq, marks), cur = 0;
    var set = {}; met.forEach(function (d) { set[d] = true; });
    var d = today || (met.length ? met[met.length - 1] : null);
    if (!d) return 0;
    var guard = 0;
    while (set[d] && guard++ < 4000) { cur++; d = addDays(d, -1); }
    return cur;
  }

  /* Monthly completion heat strip: one cell per day of the month, 0..1 completion (daily habit). */
  function heatStrip(year, month, marks) {
    var set = {};
    (marks || []).forEach(function (d) { set[d] = true; });
    var daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    var cells = [];
    for (var d = 1; d <= daysInMonth; d++) {
      var iso = year + '-' + pad(month) + '-' + pad(d);
      cells.push({ date: iso, value: set[iso] ? 1 : 0 });
    }
    return cells;
  }

  function completionRate(marks, days) {
    if (!days || !days.length) return 0;
    var set = {};
    (marks || []).forEach(function (d) { set[d] = true; });
    var n = 0;
    days.forEach(function (d) { if (set[d]) n++; });
    return n / days.length;
  }


  /* Loop Frequency types per habit: h.freq = { kind: 'weekly', n } or { kind: 'every', n }; legacy habits use days/7 */
  function freqOfHabit(h) {
    var f = h && h.freq;
    if (f && f.kind === 'every') return frequency('every', f.n || 2);
    if (f && f.kind === 'weekly') return frequency('weekly', f.n || (h && h.days) || 1);
    return frequency('weekly', (h && h.days) ? h.days : 7);
  }
  function freqLabel(freq) {
    if (freq.den === 1) return 'every day';
    if (freq.den === 7) return freq.num === 1 ? '1 a week' : freq.num + ' a week';
    if (freq.num === 1) return 'every ' + freq.den + ' days';
    return freq.num + ' every ' + freq.den + ' days';
  }
  function bestStreakWithSkips(freq, marks, skips) {
    var met = metDays(freq, marks, skips), best = 0, cur = 0, prev = null;
    met.forEach(function (d) {
      cur = (prev && dayIndex(d) - dayIndex(prev) === 1) ? cur + 1 : 1;
      if (cur > best) best = cur;
      prev = d;
    });
    return best;
  }
  function currentStreakWithSkips(freq, marks, skips, today) {
    var met = metDays(freq, marks, skips), set = {};
    met.forEach(function (d) { set[d] = true; });
    var d = today || (met.length ? met[met.length - 1] : null), cur = 0, guard = 0;
    if (!d) return 0;
    while (set[d] && guard++ < 4000) { cur++; d = addDays(d, -1); }
    return cur;
  }
  /* the streak as it would be if a skip were used today */
  function streakWithSkip(freq, marks, skips, today) {
    var s = {};
    Object.keys(skips || {}).forEach(function (k) { if (skips[k]) s[k] = true; });
    s[today] = true;
    return currentStreakWithSkips(freq, marks, s, today);
  }

  return {
    frequency: frequency, rate: rate, multiplier: multiplier, step: step,
    score: score, scoreSeries: scoreSeries, metDays: metDays,
    bestStreak: bestStreak, currentStreak: currentStreak,
    freqOfHabit: freqOfHabit, freqLabel: freqLabel,
    bestStreakWithSkips: bestStreakWithSkips, currentStreakWithSkips: currentStreakWithSkips, streakWithSkip: streakWithSkip,
    heatStrip: heatStrip, completionRate: completionRate, addDays: addDays
  };
});
