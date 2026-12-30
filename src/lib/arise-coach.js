/*
 * Warm-up ramp, rest suggestion and weekly muscle volume — ported from Arise (github.com/henrygoldsmith07-wq/arise, commit 92408b7).
 * Sources: src/lib/warmup.js (warmupSets, snapWarmup, recommendedRest)
 *          src/lib/muscleVolumeHistory.js (weeklyMuscleVolume, isHardSet, hardSetsIn)
 * Licence: MIT (c) Henry Goldsmith.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./arise-library.js'));
  else root.DaywardCoach = factory(root.DaywardLibrary);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (LIB) {
  'use strict';

  var DAY_MS = 86400000;
  var MIN_HARD_RPE = 5;

  function snapWarmup(v) {
    if (v < 20) return Math.floor(v / 1);
    if (v < 60) return Math.round(v / 2.5) * 2.5;
    return Math.round(v / 5) * 5;
  }

  /* Ported from Arise src/lib/warmup.js warmupSets() — 50% ×5, 70% ×3, 85% ×1-2. */
  function warmupSets(opts) {
    opts = opts || {};
    var targetLoad = Number(opts.targetLoad) || 0;
    if (targetLoad <= 0) {
      return [
        { reps: '8', weightKg: '', note: 'Activation — slow, controlled' },
        { reps: '6', weightKg: '', note: 'Build to working tempo' }
      ];
    }
    var w1 = Math.max(0, snapWarmup(targetLoad * 0.5));
    var w2 = Math.max(0, snapWarmup(targetLoad * 0.7));
    var w3 = Math.max(0, snapWarmup(targetLoad * 0.85));
    var out = [];
    if (w1) out.push({ reps: '5', weightKg: String(w1), note: 'Warm-up 50%' });
    if (w2 && w2 !== w1) out.push({ reps: '3', weightKg: String(w2), note: 'Warm-up 70%' });
    if (w3 && w3 !== w2) out.push({ reps: '1', weightKg: String(w3), note: 'Warm-up 85% — feel the load' });
    return out;
  }

  /* Ported from Arise src/lib/warmup.js recommendedRest(). */
  function recommendedRest(opts) {
    opts = opts || {};
    var load = Number(opts.load) || 0;
    var rpe = opts.rpe == null || opts.rpe === '' ? NaN : Number(opts.rpe);
    var heavy = load >= 60;
    var nearFailure = Number.isFinite(rpe) && rpe >= 8;
    var base = 90;
    if (/squat|deadlift|bench|press|pull-up/.test(opts.exerciseId || '')) base = heavy ? 150 : 120;
    if (/isolation|raise|curl|plank|dead-bug/.test(opts.exerciseId || '')) base = 60;
    if (nearFailure) base += 30;
    if (opts.setIndex === opts.totalSets - 1) base = Math.max(60, base - 15);
    return base;
  }

  function mondayKeyISO(iso) {
    var p = String(iso || '').slice(0, 10).split('-');
    if (p.length !== 3) return '';
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    if (!Number.isFinite(d.getTime())) return '';
    var dow = (d.getUTCDay() + 6) % 7;
    return new Date(d.getTime() - dow * DAY_MS).toISOString().slice(0, 10);
  }

  function isHardSet(set) {
    if (!set) return false;
    var reps = Number(set.reps), kg = Number(set.kg) || 0;
    if (!(reps > 0 || kg > 0)) return false;
    var rpe = set.rpe === '' || set.rpe == null ? NaN : Number(set.rpe);
    return !(Number.isFinite(rpe) && rpe < MIN_HARD_RPE);
  }

  var COUNTED = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Full body'];

  function hardSetsIn(ex) {
    var muscle = LIB ? LIB.muscleFor(ex && ex.id) : 'Other';
    if (COUNTED.indexOf(muscle) < 0) return { muscle: null, sets: 0 };
    return { muscle: muscle, sets: (ex.sets || []).filter(isHardSet).length };
  }

  /* Ported from Arise src/lib/muscleVolumeHistory.js weeklyMuscleVolume() — Monday-start weeks, oldest first. */
  function weeklyMuscleVolume(sessions, opts) {
    opts = opts || {};
    var thisWeek = mondayKeyISO(opts.todayISO);
    if (!thisWeek) return [];
    var n = Math.max(1, Math.min(52, Math.floor(opts.weeks) || 4));
    var rows = [];
    for (var i = 0; i < n; i++) {
      var d = new Date(Date.parse(thisWeek + 'T00:00:00Z') + (i - n + 1) * 7 * DAY_MS).toISOString().slice(0, 10);
      rows.push({ weekISO: d, current: i === n - 1, total: 0, byMuscle: {}, sessions: [] });
    }
    var index = {};
    rows.forEach(function (r) { index[r.weekISO] = r; });
    (Array.isArray(sessions) ? sessions : []).forEach(function (s) {
      if (!s || !Array.isArray(s.exercises)) return;
      var row = index[mondayKeyISO(s.date)];
      if (!row) return;
      var sets = 0;
      s.exercises.forEach(function (ex) {
        var h = hardSetsIn(ex);
        if (!h.sets) return;
        row.byMuscle[h.muscle] = (row.byMuscle[h.muscle] || 0) + h.sets;
        sets += h.sets;
      });
      if (sets) row.sessions.push({ id: s.id, dateISO: s.date, sets: sets });
      row.total += sets;
    });
    return rows;
  }

  return {
    MIN_HARD_RPE: MIN_HARD_RPE,
    snapWarmup: snapWarmup,
    warmupSets: warmupSets,
    recommendedRest: recommendedRest,
    mondayKeyISO: mondayKeyISO,
    weeklyMuscleVolume: weeklyMuscleVolume
  };
});
