/*
 * Records wall + PR events — ported from Arise (github.com/henrygoldsmith07-wq/arise, commit 92408b7).
 * Source: src/lib/personalRecords.js (rep bands, MIN_STEP_KG, prEvents, sessionPrs, recordsWall, bandLabel, recentPrCount).
 * Adapted to the Dayward session record shape: { id, date: 'YYYY-MM-DD', exercises: [{ id, name, sets: [{ kg, reps, pr }] }] }.
 * Licence: MIT (c) Henry Goldsmith.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./arise.js'), require('./arise-library.js'));
  else root.DaywardRecords = factory(root.DaywardArise, root.DaywardLibrary);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (A, LIB) {
  'use strict';

  var REP_BANDS = [1, 3, 5, 8, 12];
  var MIN_STEP_KG = 0.99;
  var RECENT_DAYS = 30;
  var DAY_MS = 86400000;

  function round2(n) { return Math.round(n * 100) / 100; }

  function ordered(sessions) {
    return (Array.isArray(sessions) ? sessions : [])
      .filter(function (s) { return s && Array.isArray(s.exercises) && s.date; })
      .map(function (s, i) { return { s: s, i: i }; })
      .sort(function (a, b) { return String(a.s.date).localeCompare(String(b.s.date)) || a.i - b.i; })
      .map(function (x) { return x.s; });
  }

  function sessionLiftSets(s) {
    var out = {};
    (s.exercises || []).forEach(function (ex) {
      if (!ex || !ex.id) return;
      var sets = (ex.sets || []).filter(function (st) {
        return st && Number(st.kg) > 0 && Math.floor(Number(st.reps)) >= 1;
      }).map(function (st) { return { kg: round2(Number(st.kg)), reps: Math.floor(Number(st.reps)) }; });
      if (!sets.length) return;
      out[ex.id] = (out[ex.id] || []).concat(sets);
    });
    return out;
  }

  function bandBests(sets) {
    var out = {};
    REP_BANDS.forEach(function (band) {
      var best = 0;
      sets.forEach(function (s) { if (s.reps >= band && s.kg > best) best = s.kg; });
      if (best) out[band] = best;
    });
    return out;
  }

  function prEvents(sessions) {
    var running = {}, events = [];
    ordered(sessions).forEach(function (s) {
      var byLift = sessionLiftSets(s);
      Object.keys(byLift).forEach(function (id) {
        var sets = byLift[id], seen = running[id], today = bandBests(sets);
        if (seen) {
          REP_BANDS.forEach(function (band) {
            var now = today[band], before = seen[band] || 0;
            if (now && before && now >= before + MIN_STEP_KG) {
              var set = sets.filter(function (x) { return x.reps >= band && x.kg === now; }).sort(function (a, b) { return a.reps - b.reps; })[0];
              events.push({ exerciseId: id, sessionId: s.id, dateISO: s.date, band: band, kg: now, reps: set.reps, previousKg: before });
            }
          });
        }
        var merged = {};
        REP_BANDS.forEach(function (band) { merged[band] = Math.max((seen && seen[band]) || 0, today[band] || 0); });
        running[id] = merged;
      });
    });
    return events;
  }

  function sessionPrs(sessions, sessionId) {
    var byLift = {};
    prEvents(sessions).forEach(function (e) {
      if (e.sessionId !== sessionId) return;
      (byLift[e.exerciseId] = byLift[e.exerciseId] || []).push(e);
    });
    return Object.keys(byLift).map(function (id) {
      var list = byLift[id].slice().sort(function (a, b) { return b.band - a.band; });
      var head = list[0];
      return {
        exerciseId: id, sessionId: head.sessionId, dateISO: head.dateISO, band: head.band,
        kg: head.kg, reps: head.reps, previousKg: head.previousKg,
        bands: list.map(function (x) { return x.band; }).sort(function (a, b) { return a - b; })
      };
    });
  }

  function daysBetween(fromISO, toISO) {
    var a = Date.parse(String(fromISO).slice(0, 10) + 'T12:00:00Z');
    var b = Date.parse(String(toISO).slice(0, 10) + 'T12:00:00Z');
    return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / DAY_MS) : null;
  }

  function recordsWall(sessions, opts) {
    opts = opts || {};
    var lifts = {}, names = {};
    ordered(sessions).forEach(function (s) {
      var byLift = sessionLiftSets(s);
      Object.keys(byLift).forEach(function (id) {
        var row = lifts[id] || (lifts[id] = { exerciseId: id, sessions: 0, bands: {}, bestE1rm: null });
        row.sessions += 1;
        byLift[id].forEach(function (st) {
          REP_BANDS.forEach(function (band) {
            if (st.reps < band) return;
            var cur = row.bands[band];
            if (!cur || st.kg > cur.kg) row.bands[band] = { kg: st.kg, reps: st.reps, dateISO: s.date };
            else if (st.kg === cur.kg && st.reps > cur.reps && s.date === cur.dateISO) row.bands[band] = { kg: st.kg, reps: st.reps, dateISO: cur.dateISO };
          });
          var est = A.e1rm(st.kg, st.reps);
          if (est > 0 && (!row.bestE1rm || est > row.bestE1rm.e1rm + 1e-9)) row.bestE1rm = { kg: st.kg, reps: st.reps, e1rm: round2(est), dateISO: s.date };
        });
      });
      (s.exercises || []).forEach(function (ex) { if (ex && ex.id && ex.name) names[ex.id] = ex.name; });
    });
    var counts = {}, lastPr = {};
    prEvents(sessions).forEach(function (e) {
      counts[e.exerciseId] = (counts[e.exerciseId] || 0) + 1;
      if (!lastPr[e.exerciseId] || e.dateISO > lastPr[e.exerciseId]) lastPr[e.exerciseId] = e.dateISO;
    });
    var days = opts.recentDays == null ? RECENT_DAYS : opts.recentDays;
    var rows = Object.keys(lifts).map(function (id) {
      var r = lifts[id];
      var meta = LIB ? LIB.exerciseById(id) : null;
      var lastPrISO = lastPr[id] || null;
      var age = lastPrISO && opts.todayISO ? daysBetween(lastPrISO, opts.todayISO) : null;
      return {
        exerciseId: id, name: names[id] || (meta && meta.name) || id, muscle: (meta && meta.muscle) || 'Other',
        sessions: r.sessions, bands: r.bands, bestE1rm: r.bestE1rm,
        prCount: counts[id] || 0, lastPrISO: lastPrISO, recent: age != null && age >= 0 && age <= days
      };
    });
    rows.sort(function (a, b) {
      return String(b.lastPrISO || '').localeCompare(String(a.lastPrISO || '')) || a.name.localeCompare(b.name);
    });
    return rows;
  }

  function recentPrCount(sessions, opts) {
    return recordsWall(sessions, opts).filter(function (r) { return r.recent; }).length;
  }

  function bandLabel(band) {
    return band === 1 ? '1 rep' : band + '+ reps';
  }

  return {
    REP_BANDS: REP_BANDS,
    MIN_STEP_KG: MIN_STEP_KG,
    RECENT_DAYS: RECENT_DAYS,
    prEvents: prEvents,
    sessionPrs: sessionPrs,
    recordsWall: recordsWall,
    recentPrCount: recentPrCount,
    bandLabel: bandLabel,
    daysBetween: daysBetween
  };
});
