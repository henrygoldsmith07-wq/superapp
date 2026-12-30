/*
 * Hydration — the water glass on Today: a 2.0 L daily target, 250 / 500 / 750 ml logs
 * and a 7-day bar row. Pure helpers only; state.water (7 ml values, today last) lives
 * in app.js and persists in dayward.v1.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWater = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TARGET = 2000;
  var MAX = 6000;
  var STEP = [250, 500, 750];

  function clampMl(n) {
    if (typeof n !== 'number' || !isFinite(n)) return 0;
    return Math.max(0, Math.min(MAX, Math.round(n / 10) * 10));
  }

  function normaliseWeek(week) {
    var out = [];
    for (var i = 0; i < 7; i++) out.push(week && isFinite(week[i]) ? clampMl(+week[i]) : 0);
    return out;
  }

  function add(ml, delta) {
    return clampMl(clampMl(ml) + (+delta || 0));
  }

  function left(ml, target) {
    var t = target == null ? TARGET : target;
    return Math.max(0, t - clampMl(ml));
  }

  function frac(ml, target) {
    var t = target == null ? TARGET : target;
    return Math.max(0, Math.min(1, clampMl(ml) / t));
  }

  function fmtL(ml) {
    return (clampMl(ml) / 1000).toFixed(2).replace(/(\.\d)0$/, '$1') + ' L';
  }

  function leftLabel(ml, target) {
    var t = target == null ? TARGET : target;
    var l = left(ml, t);
    if (l > 0) return fmtL(l) + ' left';
    var over = clampMl(ml) - t;
    return over > 0 ? (fmtL(over) + ' over') : 'Target met';
  }

  return { TARGET: TARGET, MAX: MAX, STEP: STEP, clampMl: clampMl, normaliseWeek: normaliseWeek, add: add, left: left, frac: frac, fmtL: fmtL, leftLabel: leftLabel };
});
