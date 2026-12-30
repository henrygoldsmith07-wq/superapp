/*
 * Session math for the Move session runner.
 * Uses the ported Arise helpers (e1rm, nearestAchievableLoad) for e1RM and next loads.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./arise.js'));
  else root.DaywardSession = factory(root.DaywardArise);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (A) {
  'use strict';

  var REST_SECONDS = 90;
  var INCREMENT_KG = 2.5;

  function setVolume(set, ex) {
    var kg = Number(set && set.kg) || 0;
    var reps = Number(set && set.reps) || 0;
    if (!(kg > 0 && reps > 0)) return 0;
    return kg * reps * (ex.perHand ? 2 : 1);
  }

  function nextLoadFor(ex, top) {
    if (!top) return null;
    var res = A.nearestAchievableLoad(top.kg + INCREMENT_KG, { equipment: ex.equipment });
    if (!res) return null;
    return { loadKg: res.loadKg, deltaKg: res.deltaKg, stack: res.stack, fromKg: top.kg };
  }

  function bestByExercise(sessions) {
    var map = {};
    (sessions || []).forEach(function (s) {
      (s.exercises || []).forEach(function (ex) {
        (ex.sets || []).forEach(function (st) {
          var e = A.e1rm(st.kg, st.reps);
          if (!map[ex.id] || e > map[ex.id]) map[ex.id] = e;
        });
      });
    });
    return map;
  }

  function isPr(kg, reps, priorBest, loggedSoFar) {
    var best = Number(priorBest) || 0;
    (loggedSoFar || []).forEach(function (s) { var e = A.e1rm(s.kg, s.reps); if (e > best) best = e; });
    var e = A.e1rm(kg, reps);
    return e > 0 && e > best;
  }

  function summarize(exercises, logged) {
    var total = 0, sets = 0, prSets = 0, bestE1rm = 0, bestE1rmName = '', rows = [];
    exercises.forEach(function (ex, i) {
      var entries = (logged && logged[i]) || [];
      var top = null, vol = 0, e = 0, n = 0, pr = 0;
      entries.forEach(function (s) {
        if (!s || !(Number(s.kg) > 0) || !(Number(s.reps) > 0)) return;
        n += 1;
        if (s.pr) pr += 1;
        vol += setVolume(s, ex);
        var v = A.e1rm(s.kg, s.reps);
        if (v > e) e = v;
        if (!top || s.kg > top.kg || (s.kg === top.kg && s.reps > top.reps)) top = { kg: s.kg, reps: s.reps };
      });
      var bw = !!ex.bodyweight;
      total += vol;
      sets += n;
      prSets += pr;
      if (!bw && e > bestE1rm) { bestE1rm = e; bestE1rmName = ex.name; }
      rows.push({
        id: ex.id, name: ex.name, sets: n, prSets: pr, volumeKg: vol,
        bestE1rm: bw ? 0 : Math.round(e * 10) / 10,
        top: top,
        next: bw ? null : nextLoadFor(ex, top)
      });
    });
    return {
      volumeKg: total,
      sets: sets,
      prSets: prSets,
      bestE1rm: Math.round(bestE1rm * 10) / 10,
      bestE1rmName: bestE1rmName,
      rows: rows
    };
  }

  function record(opts) {
    var sum = summarize(opts.exercises, opts.logged);
    var rows = [];
    opts.exercises.forEach(function (ex, i) {
      var entries = (opts.logged && opts.logged[i]) || [];
      if (!entries.length) return;
      rows.push({
        id: ex.id,
        name: ex.name,
        sets: entries.map(function (s) { return { kg: s.kg, reps: s.reps, pr: !!s.pr }; })
      });
    });
    var seconds = Math.max(0, Math.round((opts.finishedAt - opts.startedAt) / 1000));
    return {
      id: opts.id,
      date: opts.date,
      startedAt: opts.startedAt,
      finishedAt: opts.finishedAt,
      seconds: seconds,
      volumeKg: sum.volumeKg,
      sets: sum.sets,
      prSets: sum.prSets,
      bestE1rm: sum.bestE1rm,
      studiedSec: Math.max(0, Math.round(Number(opts.studiedSec) || 0)),
      cards: Array.isArray(opts.cards) ? opts.cards.map(function (c) { return { id: c.id, got: !!c.got }; }) : [],
      exercises: rows
    };
  }

  return {
    REST_SECONDS: REST_SECONDS,
    INCREMENT_KG: INCREMENT_KG,
    setVolume: setVolume,
    bestByExercise: bestByExercise,
    isPr: isPr,
    summarize: summarize,
    record: record
  };
});
