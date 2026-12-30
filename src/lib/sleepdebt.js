/*
 * Sleep debt tank — the hours owed across a window of nights.
 * Each night owes (target - sleepMin); a night over the target pays some back.
 * One early night (RECOVER_MIN extra minutes, 8h instead of the 7h 30m target) recovers RECOVER_MIN.
 * Pure, deterministic, tested.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardSleepDebt = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TARGET_MIN = 450;   // 7h 30m a night
  var RECOVER_MIN = 30;   // one 8h early night pays back 30m
  var TANK_MAX_MIN = 300; // the bar shows up to 5h owed

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function perNight(days, targetMin) {
    var target = targetMin == null ? TARGET_MIN : targetMin;
    return (days || []).map(function (d) {
      return { date: d.date, sleepMin: d.sleepMin, owed: target - d.sleepMin };
    });
  }

  /*
   * days: [{ date, sleepMin }]   opts: { targetMin, recoverMin, maxMin }
   * Returns the 7-day debt (minutes), the per-night breakdown and what an early night recovers.
   */
  function tank(days, opts) {
    opts = opts || {};
    var target = opts.targetMin == null ? TARGET_MIN : opts.targetMin;
    var recover = opts.recoverMin == null ? RECOVER_MIN : opts.recoverMin;
    var max = opts.maxMin == null ? TANK_MAX_MIN : opts.maxMin;
    var nights = perNight(days, target);
    var total = 0;
    var shortNights = 0;
    nights.forEach(function (n) {
      total += n.owed;
      if (n.owed > 0) shortNights++;
    });
    total = Math.max(0, total);
    return {
      totalMin: total,
      shortNights: shortNights,
      nights: nights,
      recoverMin: recover,
      afterRecoverMin: Math.max(0, total - recover),
      nightsToClear: total > 0 ? Math.ceil(total / recover) : 0,
      fillPct: Math.round(clamp(total / max, 0, 1) * 100)
    };
  }

  return { TARGET_MIN: TARGET_MIN, RECOVER_MIN: RECOVER_MIN, TANK_MAX_MIN: TANK_MAX_MIN, perNight: perNight, tank: tank };
});
