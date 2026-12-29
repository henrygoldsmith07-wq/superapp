/*
 * Ported from Arise (github.com/henrygoldsmith07-wq/arise, commit 2bce281d38bc).
 * Sources: src/lib/trainingMath.js (parseReps, e1rm, epleyToLoad — verbatim logic)
 *          src/lib/plates.js (nearestAchievableLoad / nearestLoadToPlates — barbell DP subset)
 * Licence: no licence file declared in the arise repo; Henry's own code.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardArise = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var EPLEY_CAP_REPS = 12;

  function parseReps(value) {
    if (value == null || value === '') return 0;
    if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? value : 0;
    var match = String(value).match(/\d+(?:\.\d+)?/);
    if (!match) return 0;
    var n = Number(match[0]);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function cappedEpleyReps(reps) {
    var r = parseReps(reps);
    if (!(r > 0)) return 0;
    return Math.min(r, EPLEY_CAP_REPS);
  }

  function e1rm(weightKg, reps) {
    var w = Number(weightKg);
    var r = cappedEpleyReps(reps);
    if (!(w > 0 && r > 0)) return 0;
    return w * (1 + r / 30);
  }

  function epleyToLoad(e1rmVal, reps) {
    var r = cappedEpleyReps(reps);
    if (!(r > 0)) return 0;
    return Number(e1rmVal) / (1 + r / 30);
  }

  var DEFAULT_PLATE_DENOMINATIONS_KG = [1.25, 2.5, 5, 10, 15, 20, 25];
  var DEFAULT_DUMBBELL_WEIGHTS_KG = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22.5, 25, 27.5, 30];
  var SCALE = 100;

  function buildStacks(plateUnits, maxUnits) {
    var best = new Array(maxUnits + 1).fill(null);
    best[0] = [];
    for (var total = 1; total <= maxUnits; total++) {
      for (var i = 0; i < plateUnits.length; i++) {
        var plate = plateUnits[i];
        if (total < plate || !best[total - plate]) continue;
        var candidate = best[total - plate].concat([plate / SCALE]);
        best[total] = betterStack(candidate, best[total]);
      }
    }
    return best;
  }

  function betterStack(candidate, current) {
    if (!current) return candidate;
    if (candidate.length !== current.length) return candidate.length < current.length ? candidate : current;
    var a = candidate.slice().sort(function (x, y) { return y - x; });
    var b = current.slice().sort(function (x, y) { return y - x; });
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i] ? candidate : current;
    return current;
  }

  function nearestLoadToPlates(targetKg, config) {
    config = config || {};
    var target = Number(targetKg);
    if (!Number.isFinite(target) || target < 0) return null;
    var barWeightKg = Math.max(0, Number(config.barWeightKg == null ? 20 : config.barWeightKg) || 0);
    var source = Array.isArray(config.platesKg) ? config.platesKg : DEFAULT_PLATE_DENOMINATIONS_KG;
    var platesKg = source.map(function (v) { return Math.round(Number(v) * SCALE) / SCALE; })
      .filter(function (v) { return Number.isFinite(v) && v > 0; })
      .sort(function (a, b) { return a - b; });
    var targetUnits = Math.round(target * SCALE);
    var barUnits = Math.round(barWeightKg * SCALE);
    if (targetUnits < barUnits) return { loadKg: barWeightKg, stack: [], deltaKg: Math.round((barWeightKg - target) * 10) / 10 };
    var perSideUnits = Math.floor((targetUnits - barUnits) / 2);
    var maxUnits = perSideUnits;
    var plateUnits = platesKg.map(function (v) { return Math.round(v * SCALE); });
    var best = buildStacks(plateUnits, maxUnits);
    var bestUnits = 0;
    for (var u = maxUnits; u >= 0; u--) { if (best[u]) { bestUnits = u; break; } }
    var loadUnits = barUnits + 2 * bestUnits;
    return {
      loadKg: loadUnits / SCALE,
      stack: best[bestUnits].slice().sort(function (a, b) { return b - a; }),
      deltaKg: Math.round((loadUnits / SCALE - target) * 10) / 10
    };
  }

  function nearestDumbbellLoad(targetKg, config) {
    config = config || {};
    var target = Number(targetKg);
    if (!Number.isFinite(target) || target < 0) return null;
    var list = (Array.isArray(config.dumbbellsKg) ? config.dumbbellsKg : DEFAULT_DUMBBELL_WEIGHTS_KG)
      .map(Number).filter(function (v) { return Number.isFinite(v) && v > 0; }).sort(function (a, b) { return a - b; });
    if (!list.length) return null;
    var best = list[0];
    for (var i = 0; i < list.length; i++) {
      if (Math.abs(list[i] - target) < Math.abs(best - target)) best = list[i];
    }
    return { loadKg: best, stack: [], deltaKg: Math.round((best - target) * 10) / 10 };
  }

  function nearestAchievableLoad(targetKg, opts) {
    opts = opts || {};
    var equip = String(opts.equipment || 'barbell').toLowerCase();
    if (equip.indexOf('dumbbell') >= 0) return nearestDumbbellLoad(targetKg, opts.config);
    return nearestLoadToPlates(targetKg, opts.config);
  }

  return {
    EPLEY_CAP_REPS: EPLEY_CAP_REPS,
    parseReps: parseReps,
    e1rm: e1rm,
    epleyToLoad: epleyToLoad,
    nearestLoadToPlates: nearestLoadToPlates,
    nearestDumbbellLoad: nearestDumbbellLoad,
    nearestAchievableLoad: nearestAchievableLoad
  };
});
