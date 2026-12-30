/*
 * What-if simulator — effect estimates from the 363-day history.
 * Pure maths, no DOM: group means, a least-squares slope and a simple sum.
 * Estimates are observational (your own days), not causal.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWhatIf = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function mean(xs) {
    if (!xs.length) return 0;
    var s = 0;
    for (var i = 0; i < xs.length; i++) s += xs[i];
    return s / xs.length;
  }
  function round2(v) { return Math.round(v * 100) / 100; }

  /* Difference in 'field' between days that pass 'test' and days that do not. Needs >= 10 days each side. */
  function groupGap(days, test, field) {
    var a = [], b = [];
    for (var i = 0; i < days.length; i++) {
      if (test(days[i])) a.push(days[i][field]); else b.push(days[i][field]);
    }
    var ok = a.length >= 10 && b.length >= 10;
    return { delta: ok ? mean(a) - mean(b) : 0, aMean: mean(a), bMean: mean(b), nA: a.length, nB: b.length, ok: ok };
  }

  /* Least-squares slope of yField on xField. */
  function slope(days, xField, yField) {
    var n = days.length;
    if (n < 2) return 0;
    var sx = 0, sy = 0, sxy = 0, sxx = 0;
    for (var i = 0; i < n; i++) {
      var x = days[i][xField], y = days[i][yField];
      sx += x; sy += y; sxy += x * y; sxx += x * x;
    }
    var denom = n * sxx - sx * sx;
    return denom === 0 ? 0 : (n * sxy - sx * sy) / denom;
  }

  function sleepMoodSlope(days) { return slope(days, 'sleepMin', 'mood'); }

  function sleepEffect(days, extraMin) {
    var m = Math.max(0, +extraMin || 0);
    return { mood: sleepMoodSlope(days) * m, sleepMin: m };
  }

  function screenEffect(days, capMin) {
    var test = function (d) { return d.screenMin <= capMin; };
    var g = groupGap(days, test, 'mood');
    var s = groupGap(days, test, 'sleepMin');
    return { mood: g.delta, sleepMin: s.delta, nights: g.nA, otherNights: g.nB, ok: g.ok };
  }

  function morningEffect(days, daysPerWeek) {
    var share = Math.max(0, Math.min(7, +daysPerWeek || 0)) / 7;
    var test = function (d) { return d.trainedBefore10; };
    var g = groupGap(days, test, 'mood');
    var s = groupGap(days, test, 'sleepMin');
    return { mood: g.delta * share, sleepMin: s.delta * share, mornings: g.nA, otherMornings: g.nB, ok: g.ok };
  }

  /*
   * options: { sleepMin: 30, screenCapMin: 120, morningDays: 5 }
   * returns { mood, sleepMin, parts, sleepParts, counts } — totals for the three what-ifs combined.
   */
  function simulate(days, options) {
    options = options || {};
    var sleep = sleepEffect(days, options.sleepMin || 0);
    var screen = screenEffect(days, options.screenCapMin == null ? 120 : options.screenCapMin);
    var morning = morningEffect(days, options.morningDays == null ? 5 : options.morningDays);
    return {
      mood: round2(sleep.mood + screen.mood + morning.mood),
      sleepMin: Math.round(sleep.sleepMin + screen.sleepMin + morning.sleepMin),
      parts: { sleep: round2(sleep.mood), screen: round2(screen.mood), morning: round2(morning.mood) },
      sleepParts: { sleep: sleep.sleepMin, screen: Math.round(screen.sleepMin), morning: Math.round(morning.sleepMin) },
      counts: { days: days.length, screenNights: screen.nights, morningDays: morning.mornings }
    };
  }

  return {
    simulate: simulate,
    sleepEffect: sleepEffect,
    screenEffect: screenEffect,
    morningEffect: morningEffect,
    sleepMoodSlope: sleepMoodSlope,
    groupGap: groupGap,
    slope: slope,
    mean: mean
  };
});
