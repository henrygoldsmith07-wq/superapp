/*
 * Medal logic for Dayward: a personal best becomes a medal engraved with the route of the work.
 * Pure functions (no DOM). Routes are normalised 0..1 point lists; path building is pure too.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMedal = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function fmtKg(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function workOf(set) {
    var kg = Number(set && set.kg) || 0;
    var reps = Math.min(12, Number(set && set.reps) || 0);
    return kg * (1 + reps / 30);
  }

  /* The route of a lifting session: one point per logged set, climbing with cumulative work. */
  function liftingRoute(rec) {
    var sets = [];
    ((rec && rec.exercises) || []).forEach(function (ex) {
      ((ex && ex.sets) || []).forEach(function (s) { sets.push(s); });
    });
    var n = sets.length;
    if (!n) return [{ x: 0.14, y: 0.74 }, { x: 0.86, y: 0.26 }];
    if (n === 1) return [{ x: 0.24, y: 0.68 }, { x: 0.76, y: 0.32 }];
    var works = sets.map(workOf);
    var total = works.reduce(function (a, b) { return a + b; }, 0) || 1;
    var acc = 0;
    return works.map(function (w, i) {
      acc += w;
      return { x: 0.14 + 0.72 * (i / (n - 1)), y: 0.8 - 0.6 * (acc / total) };
    });
  }

  /* The route of an outdoor run: a deterministic wander that grows with the distance. */
  function distanceRoute(km) {
    var k = Number(km) || 0;
    var rnd = mulberry32(Math.round(k * 100) + 411);
    var n = 17, pts = [], phase = rnd() * Math.PI * 2;
    var turns = 1 + Math.round(k / 6);
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1);
      var ang = -Math.PI * 0.62 + t * Math.PI * (1.24 + 0.1 * (turns - 1));
      var rad = 0.2 + 0.11 * Math.sin(t * Math.PI) + 0.07 * Math.sin(phase + t * Math.PI * 2 * turns) + 0.03 * (rnd() - 0.5);
      pts.push({ x: 0.5 + Math.cos(ang) * rad * 1.02, y: 0.52 + Math.sin(ang) * rad * 0.95 });
    }
    return pts;
  }

  function smoothPath(points) {
    if (!points || !points.length) return '';
    if (points.length === 1) return 'M' + points[0].x.toFixed(1) + ' ' + points[0].y.toFixed(1);
    var f = function (v) { return v.toFixed(1); };
    var d = 'M' + f(points[0].x) + ' ' + f(points[0].y);
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i - 1] || points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] || p2;
      d += ' C' + f(p1.x + (p2.x - p0.x) / 6) + ' ' + f(p1.y + (p2.y - p0.y) / 6) + ' ' +
        f(p2.x - (p3.x - p1.x) / 6) + ' ' + f(p2.y - (p3.y - p1.y) / 6) + ' ' + f(p2.x) + ' ' + f(p2.y);
    }
    return d;
  }

  function routePath(points, size) {
    var s = size || 200;
    return smoothPath((points || []).map(function (p) { return { x: p.x * s, y: p.y * s }; }));
  }

  function kindLabel(kind) {
    if (kind === 'streak') return 'Streak';
    if (kind === 'perfect') return 'Perfect week';
    return kind === 'volume' ? 'Volume PB' : kind === 'e1rm' ? 'e1RM PB' : 'Distance PB';
  }
  function fmtValue(m) {
    if (m.kind === 'streak' || m.kind === 'perfect') return Math.round(m.value) + ' ' + (m.unit || 'days');
    if (m.kind === 'distance') return (Math.round(m.value * 100) / 100) + ' ' + m.unit;
    if (m.kind === 'e1rm') return (Math.round(m.value * 10) / 10) + ' ' + m.unit;
    return fmtKg(m.value) + ' ' + m.unit;
  }
  function rimTop(m) {
    return fmtValue(m).toUpperCase() + ' · ' + kindLabel(m.kind).toUpperCase();
  }
  function dateText(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return '';
    return (+p[2]) + ' ' + (MONTHS[+p[1] - 1] || '') + ' ' + p[0];
  }

  function nextDay(iso) {
    var p = String(iso).split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1));
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  function prevDay(iso) {
    var p = String(iso).split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] - 1));
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  function bestLoggedRun(history) {
    var days = (history || []).filter(function (d) { return d && d.date && d.logged; }).map(function (d) { return d.date; }).sort();
    var best = 0, run = 0, prev = null, end = '';
    for (var i = 0; i < days.length; i++) {
      run = (prev && nextDay(prev) === days[i]) ? run + 1 : 1;
      if (run > best) { best = run; end = days[i]; }
      prev = days[i];
    }
    return { length: best, end: end };
  }

  function round3(n) { return Math.round(n * 1000) / 1000; }

  function streakRoute(days) {
    var steps = Math.min(9, Math.max(4, Math.ceil((Number(days) || 7) / 4)));
    var pts = [];
    for (var i = 0; i < steps; i++) {
      var step = Math.floor(i / 2);
      pts.push({ x: round3(0.16 + 0.68 * (i / (steps - 1))), y: round3(0.76 - 0.5 * (step / Math.max(1, Math.floor((steps - 1) / 2)))) });
    }
    return pts;
  }

  function perfectRoute() {
    var pts = [];
    for (var i = 0; i < 7; i++) {
      var a = -Math.PI / 2 + (i / 7) * Math.PI * 2;
      pts.push({ x: round3(0.5 + Math.cos(a) * 0.27), y: round3(0.5 + Math.sin(a) * 0.27) });
    }
    return pts;
  }

  function streakMedal(history, today, milestone) {
    var m = Math.max(2, Math.round(Number(milestone) || 7));
    var run = bestLoggedRun(history);
    if (run.length < m) return null;
    return {
      id: 'm-streak-' + m, date: run.end, kind: 'streak', title: m + '-day streak',
      value: m, unit: 'days', prev: m - 1, route: streakRoute(m)
    };
  }

  function mondayOf(iso) {
    var p = String(iso).split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    var back = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - back);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  /* A perfect week: a full Mon-Sun week with every day logged. */
  function perfectWeekMedal(history) {
    var days = (history || []).filter(function (d) { return d && d.date; }).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var byWeek = {}, order = [];
    for (var i = 0; i < days.length; i++) {
      var d = days[i];
      var ws = mondayOf(d.date);
      if (!byWeek[ws]) { byWeek[ws] = { n: 0, logged: 0, last: '' }; order.push(ws); }
      byWeek[ws].n += 1;
      if (d.logged) byWeek[ws].logged += 1;
      byWeek[ws].last = d.date;
    }
    order.sort();
    var pick = null;
    for (var j = 0; j < order.length; j++) {
      var w = byWeek[order[j]];
      if (w.n === 7 && w.logged === 7) pick = { weekStart: order[j], date: w.last };
    }
    if (!pick) return null;
    return {
      id: 'm-perfect-' + pick.weekStart, date: pick.date, kind: 'perfect', title: 'Perfect week',
      value: 7, unit: 'days', prev: 0, route: perfectRoute(), start: pick.weekStart
    };
  }

  function sessionMedals(prev, rec, opts) {
    opts = opts || {};
    var bestVol = 0, bestEr = 0;
    (prev || []).forEach(function (s) {
      if ((s.volumeKg || 0) > bestVol) bestVol = s.volumeKg;
      if ((s.bestE1rm || 0) > bestEr) bestEr = s.bestE1rm;
    });
    var stamp = rec.id || ('s' + Date.now().toString(36));
    var out = [];
    if ((rec.volumeKg || 0) > bestVol) {
      out.push({
        id: 'm-vol-' + stamp, date: rec.date, kind: 'volume',
        title: opts.title || 'Session', value: rec.volumeKg, unit: 'kg',
        prev: bestVol, route: liftingRoute(rec)
      });
    }
    if ((rec.bestE1rm || 0) > bestEr) {
      out.push({
        id: 'm-e1rm-' + stamp, date: rec.date, kind: 'e1rm',
        title: opts.e1rmName || opts.title || 'Session', value: rec.bestE1rm, unit: 'kg',
        prev: bestEr, route: liftingRoute(rec)
      });
    }
    return out;
  }

  function runMedal(prevRuns, run) {
    var best = 0;
    (prevRuns || []).forEach(function (r) { if ((r.km || 0) > best) best = r.km; });
    var km = Number(run && run.km) || 0;
    if (!(km > best)) return null;
    return {
      id: 'm-run-' + (run.id || Date.now().toString(36)), date: run.date, kind: 'distance',
      title: run.title || 'Outdoor run', value: Math.round(km * 100) / 100, unit: 'km',
      prev: best, route: distanceRoute(km)
    };
  }

  return {
    liftingRoute: liftingRoute,
    distanceRoute: distanceRoute,
    smoothPath: smoothPath,
    routePath: routePath,
    kindLabel: kindLabel,
    fmtValue: fmtValue,
    rimTop: rimTop,
    dateText: dateText,
    sessionMedals: sessionMedals,
    runMedal: runMedal,
    bestLoggedRun: bestLoggedRun,
    streakRoute: streakRoute,
    perfectRoute: perfectRoute,
    streakMedal: streakMedal,
    perfectWeekMedal: perfectWeekMedal
  };
});
