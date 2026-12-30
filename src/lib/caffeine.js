/*
 * Caffeine cutoff — simple half-life model (5.5 h, the common adult average).
 * Pure arithmetic, no I/O.
 * Rule: last coffee 9 h 30 m before lights-out (~1.7 half-lives → ~30% left at bed).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardCaffeine = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var HALF_LIFE_MIN = 330;    // 5.5 h
  var CUTOFF_LEAD_MIN = 570;  // 9 h 30 m before bedtime

  function wrapDay(min) { return ((Math.round(min) % 1440) + 1440) % 1440; }

  function cutoffMin(bedtimeMin) { return wrapDay(bedtimeMin - CUTOFF_LEAD_MIN); }

  function fractionAtBed() { return Math.pow(0.5, CUTOFF_LEAD_MIN / HALF_LIFE_MIN); }

  function fractionAt(bedtimeMin, atMin) {
    var dt = wrapDay(atMin - cutoffMin(bedtimeMin));
    return Math.pow(0.5, dt / HALF_LIFE_MIN);
  }

  function fmtClock(min) {
    var m = wrapDay(min);
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  function label(bedtimeMin) { return 'Last coffee ' + fmtClock(cutoffMin(bedtimeMin)); }

  return {
    HALF_LIFE_MIN: HALF_LIFE_MIN,
    CUTOFF_LEAD_MIN: CUTOFF_LEAD_MIN,
    cutoffMin: cutoffMin,
    fractionAtBed: fractionAtBed,
    fractionAt: fractionAt,
    fmtClock: fmtClock,
    label: label
  };
});
