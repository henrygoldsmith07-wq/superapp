/*
 * Deterministic sample data for the Dayward prototype (seed 20261229).
 * It is generated, not real: every screen that shows it labels it "sample".
 * The same dataset drives Today, the 7-day charts, Pulse findings, Supps and Wrapped,
 * so the numbers across screens agree with each other.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardDemo = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TODAY = '2026-12-29';

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function pad(n) { return String(n).padStart(2, '0'); }
  function isoFromIndex(i) {
    var d = new Date(Date.UTC(2026, 0, 1 + i));
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function dowFromIndex(i) { return new Date(Date.UTC(2026, 0, 1 + i)).getUTCDay(); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function buildHistory() {
    var rnd = mulberry32(20261229);
    var days = [];
    var N = 363; // 1 Jan – 29 Dec 2026
    for (var i = 0; i < N; i++) {
      var dow = dowFromIndex(i);
      var weekend = dow === 0 || dow === 6;
      var p = 0.52 + 0.40 * (i / (N - 1));

      var trainedBefore10 = rnd() < (weekend ? p * 0.62 : p * 0.95);

      var screenMin = 132 + 60 * rnd() + (weekend ? 40 : 0) + 18 * Math.sin(i / 11);
      if (rnd() < 0.27) screenMin += 108;
      screenMin = Math.round(clamp(screenMin, 70, 370));

      var sleepMin = 447 - (screenMin >= 240 ? 42 : 0) + Math.round(((rnd() - 0.5) * 40) / 5) * 5;
      sleepMin = Math.round(clamp(sleepMin, 345, 525));

      var supps = [rnd() < p, rnd() < p, rnd() < p, rnd() < p];
      var suppsCount = supps.filter(Boolean).length;
      var suppsAll = suppsCount === 4;

      var moveDone = trainedBefore10 || rnd() < p * 0.35;
      var volumeKg = trainedBefore10
        ? 5200 + Math.round((1200 * rnd()) / 10) * 10
        : (moveDone ? 2200 + Math.round((900 * rnd()) / 10) * 10 : 0);

      var mood = 5.1 + (trainedBefore10 ? 1.5 : 0) + 0.45 * ((sleepMin - 420) / 60) + (suppsAll ? 0.3 : 0) + (rnd() - 0.5) * 1.4;
      mood = Math.round(clamp(mood, 1, 10) * 10) / 10;

      var bedtimeMin = 1380 + Math.round(((rnd() - 0.5) * 90) / 5) * 5;
      var wakeMin = ((bedtimeMin + sleepMin) % 1440 + 1440) % 1440;
      var wakeups = 1 + Math.floor(rnd() * 3);

      var screenOk = screenMin <= 180;
      var sleepOk = sleepMin >= 450;
      days.push({
        date: isoFromIndex(i),
        dow: dow,
        trainedBefore10: trainedBefore10,
        moveDone: moveDone,
        volumeKg: volumeKg,
        screenMin: screenMin,
        sleepMin: sleepMin,
        bedtimeMin: bedtimeMin,
        wakeMin: wakeMin,
        wakeups: wakeups,
        supps: supps,
        suppsCount: suppsCount,
        suppsAll: suppsAll,
        mood: mood,
        screenOk: screenOk,
        sleepOk: sleepOk,
        perfect: moveDone && screenOk && sleepOk && suppsAll,
        logged: moveDone || screenOk || sleepOk || suppsAll
      });
    }

    // Last 7 days (Wed 23 – Tue 29 Dec) pinned so charts, today's state and Wrapped agree.
    var pinned = {
      '2026-12-23': { trainedBefore10: false, moveDone: false, volumeKg: 0, screenMin: 168, sleepMin: 426, wakeups: 2, supps: [true, true, true, true], mood: 6.8, bedtimeMin: 1395 },
      '2026-12-24': { trainedBefore10: true, moveDone: true, volumeKg: 6210, screenMin: 138, sleepMin: 440, wakeups: 2, supps: [true, true, true, true], mood: 7.5, bedtimeMin: 1392 },
      '2026-12-25': { trainedBefore10: false, moveDone: false, volumeKg: 0, screenMin: 252, sleepMin: 402, wakeups: 3, supps: [true, true, false, true], mood: 6.4, bedtimeMin: 1400 },
      '2026-12-26': { trainedBefore10: true, moveDone: true, volumeKg: 5480, screenMin: 174, sleepMin: 438, wakeups: 2, supps: [true, true, true, true], mood: 7.6, bedtimeMin: 1390 },
      '2026-12-27': { trainedBefore10: false, moveDone: false, volumeKg: 0, screenMin: 114, sleepMin: 414, wakeups: 2, supps: [true, true, true, true], mood: 6.9, bedtimeMin: 1405 },
      '2026-12-28': { trainedBefore10: false, moveDone: false, volumeKg: 0, screenMin: 156, sleepMin: 480, wakeups: 1, supps: [true, true, true, true], mood: 7.0, bedtimeMin: 1355 },
      '2026-12-29': { trainedBefore10: true, moveDone: true, volumeKg: 6830, screenMin: 138, sleepMin: 440, wakeups: 2, supps: [true, true, true, false], mood: 7.4, bedtimeMin: 1392 }
    };
    days.forEach(function (d) {
      var p = pinned[d.date];
      if (!p) return;
      Object.keys(p).forEach(function (k) { d[k] = p[k]; });
      d.suppsCount = d.supps.filter(Boolean).length;
      d.suppsAll = d.suppsCount === 4;
      d.screenOk = d.screenMin <= 180;
      d.sleepOk = d.sleepMin >= 450;
      d.perfect = d.moveDone && d.screenOk && d.sleepOk && d.suppsAll;
      d.logged = d.moveDone || d.screenOk || d.sleepOk || d.suppsAll;
      d.wakeMin = ((d.bedtimeMin + d.sleepMin) % 1440 + 1440) % 1440;
    });
    return days;
  }

  var history = buildHistory();

  var exercises = [
    { id: 'bench', name: 'Bench press', sets: 4, reps: 8, weightKg: 70, equipment: 'barbell', perHand: false, bodyweight: false },
    { id: 'incline-db', name: 'Incline DB press', sets: 3, reps: 10, weightKg: 24, equipment: 'dumbbell', perHand: true, bodyweight: false },
    { id: 'dips', name: 'Dips', sets: 3, reps: 10, weightKg: 75, equipment: 'bodyweight', perHand: false, bodyweight: true },
    { id: 'lateral', name: 'Lateral raise', sets: 3, reps: 15, weightKg: 10, equipment: 'dumbbell', perHand: true, bodyweight: false }
  ];

  var supps = [
    { id: 'creatine', name: 'Creatine', dose: '5 g', note: 'with breakfast', time: '08:00', target: 7, why: '3 sessions this week · bench e1RM 88.7 kg' },
    { id: 'd3', name: 'Vitamin D3', dose: '2000 IU', note: 'with fat', time: '08:00', target: 7, why: 'Blood test 14 Nov: 34 nmol/L, below range' },
    { id: 'omega', name: 'Omega-3', dose: '1000 mg', note: 'with lunch', time: '13:00', target: 7, why: '3 of 4 days this week · no clear sleep signal yet' },
    { id: 'mag', name: 'Magnesium', dose: '300 mg', note: 'before bed', time: '21:00', target: 6, why: '4 of 5 nights 7h+ when taken before 21:30' }
  ];

  var blood = [
    { marker: 'Vitamin D', value: 34, unit: 'nmol/L', range: '50–150', status: 'low' },
    { marker: 'Ferritin', value: 48, unit: 'µg/L', range: '30–300', status: 'normal' },
    { marker: 'B12', value: 62, unit: 'pmol/L', range: '37–188', status: 'normal' },
    { marker: 'Magnesium', value: 0.76, unit: 'mmol/L', range: '0.70–1.00', status: 'normal' }
  ];

  return {
    TODAY: TODAY,
    SAMPLE_NOTE: 'Sample data · deterministic prototype dataset',
    history: history,
    exercises: exercises,
    supps: supps,
    blood: blood,
    sleepPlan: { bedtimeMin: 1380, wakeMin: 390 } // 23:00 → 06:30
  };
});
