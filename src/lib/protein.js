/*
 * Dayward — protein pacing. Pure: three 40 g checkpoints across the day,
 * ticked from what is logged, and what is left of the 120 g target.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardProtein = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TARGET = 120;
  var STEP = 40;
  var WINDOWS = [
    { key: 'morning', label: 'Morning', from: 5 * 60, to: 12 * 60 },
    { key: 'afternoon', label: 'Afternoon', from: 12 * 60, to: 17 * 60 },
    { key: 'evening', label: 'Evening', from: 17 * 60, to: 24 * 60 }
  ];

  function toMin(t) {
    var p = String(t).split(':');
    return (+p[0]) * 60 + (+p[1]);
  }

  function windowOf(min) {
    for (var i = 0; i < WINDOWS.length; i++) if (min >= WINDOWS[i].from && min < WINDOWS[i].to) return WINDOWS[i].key;
    return 'evening';
  }

  function line(left) {
    if (left <= 0) return 'Protein hit — nothing left today.';
    return left + ' g protein left today';
  }

  function pace(entries, nowMin) {
    var by = { morning: 0, afternoon: 0, evening: 0 };
    var total = 0;
    for (var i = 0; i < (entries || []).length; i++) {
      var e = entries[i];
      if (e.on === false) continue;
      by[windowOf(toMin(e.time))] += e.g;
      total += e.g;
    }
    var checkpoints = WINDOWS.map(function (w) {
      var got = by[w.key];
      var hit = got >= STEP;
      var state = hit ? 'hit' : (nowMin >= w.to ? 'missed' : (nowMin >= w.from ? 'open' : 'ahead'));
      return { key: w.key, label: w.label, got: got, target: STEP, hit: hit, state: state, left: Math.max(0, STEP - got) };
    });
    var hits = 0;
    for (i = 0; i < checkpoints.length; i++) if (checkpoints[i].hit) hits++;
    var left = Math.max(0, TARGET - total);
    return { total: total, target: TARGET, step: STEP, left: left, hits: hits, checkpoints: checkpoints, line: line(left) };
  }

  return { TARGET: TARGET, STEP: STEP, WINDOWS: WINDOWS, toMin: toMin, windowOf: windowOf, pace: pace };
});
