/*
 * Energy Bank — one number for the day. A battery that starts full on waking and
 * drains as the day spends it: sleep recharges it (last night vs the 7h 30m target),
 * strain (today's volume vs your 7-day average), screen time (vs the day's cap)
 * and supplements (taken / total) drain or hold it. Pure, deterministic, tested.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardEnergy = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TARGET_SLEEP_MIN = 450; // 7h 30m
  var WEIGHTS = [
    { id: 'sleep', label: 'Sleep', weight: 0.40 },
    { id: 'strain', label: 'Strain', weight: 0.25 },
    { id: 'screen', label: 'Screen', weight: 0.20 },
    { id: 'supps', label: 'Supps', weight: 0.15 }
  ];

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /*
   * input: { sleepMin, volumeKg, avgVolumeKg, screenMin, screenCapMin, suppsTaken, suppsTotal }
   * Returns the four sub-scores (0..100) with their weights.
   */
  function parts(input) {
    input = input || {};
    var sleepMin = Number(input.sleepMin) || 0;
    var cap = Number(input.screenCapMin) || 180;
    var avg = Number(input.avgVolumeKg) || 0;
    var volumeKg = Number(input.volumeKg) || 0;
    var ratio = avg > 0 ? volumeKg / avg : (volumeKg > 0 ? 2 : 0);
    var total = Number(input.suppsTotal) || 0;
    var raw = {
      sleep: clamp(sleepMin / TARGET_SLEEP_MIN, 0, 1),
      strain: clamp(1 - Math.max(0, ratio - 1) * 0.5, 0, 1),
      screen: clamp(1 - (Number(input.screenMin) || 0) / cap, 0, 1),
      supps: total > 0 ? clamp((Number(input.suppsTaken) || 0) / total, 0, 1) : 0
    };
    return WEIGHTS.map(function (w) {
      return { id: w.id, label: w.label, weight: w.weight, value: Math.round(raw[w.id] * 100), raw: raw[w.id] };
    });
  }

  function bank(input) {
    var p = parts(input);
    var sum = 0;
    p.forEach(function (x) { sum += x.raw * x.weight; });
    return { score: Math.round(clamp(sum * 100, 0, 100)), parts: p };
  }

  return { TARGET_SLEEP_MIN: TARGET_SLEEP_MIN, WEIGHTS: WEIGHTS, parts: parts, bank: bank };
});
