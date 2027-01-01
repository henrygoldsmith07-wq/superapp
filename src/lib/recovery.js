/*
 * Recovery, strain, sleep breakdown and device status.
 * Ported ideas from OpenStrap/edge (HRV + resting HR + sleep -> a recovery %,
 * TRIMP -> a 0-21 strain, sleep duration / efficiency / stages), written fresh
 * for Dayward. Pure maths only; honest labels live in the UI.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardRecovery = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function baseline(readings, n) {
    var list = (readings || []).filter(function (v) { return Number.isFinite(v); });
    if (!list.length) return null;
    var slice = list.slice(-(n || 7));
    return slice.reduce(function (a, b) { return a + b; }, 0) / slice.length;
  }

  function hrvPart(hrv, base) {
    if (!Number.isFinite(hrv) || !Number.isFinite(base) || base <= 0) return null;
    return clamp(50 + ((hrv - base) / base) * 200, 0, 100);
  }

  function rhrPart(rhr, base) {
    if (!Number.isFinite(rhr) || !Number.isFinite(base)) return null;
    return clamp(100 - (rhr - base) * 8, 0, 100);
  }

  function band(score) {
    if (score >= 80) return 'Primed';
    if (score >= 65) return 'Good';
    if (score >= 45) return 'Steady';
    if (score >= 30) return 'Strained';
    return 'Rest';
  }

  function recovery(input) {
    input = input || {};
    var h = hrvPart(input.hrvMs, input.hrvBase);
    var r = rhrPart(input.restingHr, input.restingHrBase);
    var s = Number.isFinite(input.sleepScore) ? clamp(input.sleepScore, 0, 100) : null;
    var parts = [], sum = 0, w = 0;
    if (h !== null) { parts.push({ key: 'hrv', label: 'HRV', value: Math.round(h), weight: 0.5 }); sum += h * 0.5; w += 0.5; }
    if (r !== null) { parts.push({ key: 'rhr', label: 'Resting HR', value: Math.round(r), weight: 0.25 }); sum += r * 0.25; w += 0.25; }
    if (s !== null) { parts.push({ key: 'sleep', label: 'Sleep', value: Math.round(s), weight: 0.25 }); sum += s * 0.25; w += 0.25; }
    if (!w) return null;
    var score = Math.round(sum / w);
    return {
      score: score,
      band: band(score),
      parts: parts,
      basis: parts.map(function (p) { return p.label; }).join(' + ')
    };
  }

  function trimp(minutes, avgHr, restHr, maxHr) {
    if (!(minutes > 0) || !(maxHr > restHr) || !Number.isFinite(avgHr)) return 0;
    var f = clamp((avgHr - restHr) / (maxHr - restHr), 0, 1);
    return minutes * f * 0.64 * Math.exp(1.92 * f);
  }

  function strainBand(v) {
    if (v >= 18) return 'All out';
    if (v >= 14) return 'Hard';
    if (v >= 10) return 'Solid';
    if (v >= 5) return 'Light';
    return 'Easy';
  }

  function strain(sessions) {
    var total = 0;
    (sessions || []).forEach(function (s) { total += trimp(+s.minutes, +s.avgHr, +s.restHr, +s.maxHr); });
    if (!(total > 0)) return { load: 0, strain: 0, band: 'Rest' };
    var value = Math.min(21, Math.log(total + 1) / Math.log(1.5));
    return { load: Math.round(total), strain: Math.round(value * 10) / 10, band: strainBand(value) };
  }

  var MODERATE_TRIMP_PER_MIN = 0.6 * 0.64 * Math.exp(1.92 * 0.6);

  /* Strain from logged minutes when no heart rate was recorded: minutes at an
     assumed moderate effort (60% heart-rate reserve). The UI says so. */
  function strainFromMinutes(totalMinutes) {
    if (!(totalMinutes > 0)) return { load: 0, strain: 0, band: 'Rest' };
    var load = totalMinutes * MODERATE_TRIMP_PER_MIN;
    var v = Math.min(21, Math.log(load + 1) / Math.log(1.5));
    return { load: Math.round(load), strain: Math.round(v * 10) / 10, band: strainBand(v) };
  }

  function sleepBreakdown(sleep) {
    sleep = sleep || {};
    var asleep = +sleep.asleepMin, inBed = +sleep.inBedMin;
    if (!(asleep > 0)) return null;
    var duration = clamp(100 - Math.abs(asleep - 480) / 2.4, 0, 100);
    var eff = inBed > 0 ? clamp((asleep / inBed) * 100, 0, 100) : null;
    var effScore = eff === null ? null : clamp((eff - 70) / 25 * 100, 0, 100);
    var stageScore = null;
    var deepPct = null, remPct = null;
    if (Number.isFinite(+sleep.deepMin) && Number.isFinite(+sleep.remMin)) {
      deepPct = (sleep.deepMin / asleep) * 100;
      remPct = (sleep.remMin / asleep) * 100;
      stageScore = Math.round(clamp(100 - Math.abs(deepPct - 18) * 8, 0, 100) * 0.5 + clamp(100 - Math.abs(remPct - 22) * 8, 0, 100) * 0.5);
    }
    var parts = [{ key: 'duration', label: 'Duration', value: Math.round(duration) }];
    if (effScore !== null) parts.push({ key: 'efficiency', label: 'Efficiency', value: Math.round(effScore) });
    if (stageScore !== null) parts.push({ key: 'stages', label: 'Stages', value: stageScore });
    return {
      duration: Math.round(duration),
      efficiency: eff === null ? null : Math.round(eff),
      efficiencyScore: effScore === null ? null : Math.round(effScore),
      deepPct: deepPct === null ? null : Math.round(deepPct),
      remPct: remPct === null ? null : Math.round(remPct),
      stages: stageScore,
      parts: parts
    };
  }

  function deviceLine(device) {
    if (!device || !device.name) return { state: 'none', text: 'No device connected' };
    if (!device.connected) return { state: 'off', text: device.name + ' · last seen ' + (device.lastSeen || 'unknown') };
    var batt = Number.isFinite(+device.battery) ? ' · ' + device.battery + '%' : '';
    return { state: 'on', text: device.name + ' · connected' + batt };
  }

  function trend(points) {
    if (!points || points.length < 3) return null;
    var avg = points.reduce(function (s, p) { return s + p.score; }, 0) / points.length;
    var last = points[points.length - 1].score;
    var diff = Math.round(last - avg);
    return {
      avg: Math.round(avg),
      last: last,
      diff: diff,
      text: diff === 0 ? ('Level with your ' + points.length + '-day average')
        : ((diff > 0 ? 'Up ' + diff : 'Down ' + Math.abs(diff)) + ' from your ' + points.length + '-day average')
    };
  }

  return {
    baseline: baseline,
    hrvPart: hrvPart,
    rhrPart: rhrPart,
    band: band,
    recovery: recovery,
    trimp: trimp,
    strainBand: strainBand,
    strain: strain,
    strainFromMinutes: strainFromMinutes,
    trend: trend,
    sleepBreakdown: sleepBreakdown,
    deviceLine: deviceLine
  };
});
