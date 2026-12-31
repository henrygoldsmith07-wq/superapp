(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardBreath = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Breathing session model ported from meditohq/medito-app (AGPL-3.0): the
  // pattern-based guided timer idea (fixed step seconds, whole cycles, preset
  // lengths, a minutes/streak log). Reimplemented from scratch as plain logic.

  var PATTERNS = [
    { id: 'box', name: 'Box', note: '4 in · 4 hold · 4 out · 4 hold', steps: [
      { label: 'Breathe in', sec: 4 }, { label: 'Hold', sec: 4 }, { label: 'Breathe out', sec: 4 }, { label: 'Hold', sec: 4 }
    ] },
    { id: '478', name: '4-7-8', note: '4 in · 7 hold · 8 out', steps: [
      { label: 'Breathe in', sec: 4 }, { label: 'Hold', sec: 7 }, { label: 'Breathe out', sec: 8 }
    ] },
    { id: 'calm', name: 'Calm', note: '4 in · 2 hold · 6 out', steps: [
      { label: 'Breathe in', sec: 4 }, { label: 'Hold', sec: 2 }, { label: 'Breathe out', sec: 6 }
    ] }
  ];
  var LENGTHS = [60, 180, 300, 600];

  function pattern(id) {
    for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i].id === id) return PATTERNS[i];
    return null;
  }

  function cycleSeconds(p) {
    var t = 0;
    p.steps.forEach(function (s) { t += s.sec; });
    return t;
  }

  function plan(id, lengthSec) {
    var p = pattern(id) || PATTERNS[0];
    var cyc = cycleSeconds(p);
    var want = Math.max(cyc, Math.round(Number(lengthSec) || 0));
    var cycles = Math.max(1, Math.floor(want / cyc));
    var phases = [];
    for (var c = 0; c < cycles; c++) {
      for (var s = 0; s < p.steps.length; s++) {
        var start = c * cyc + p.steps.reduce(function (a, x, k) { return k < s ? a + x.sec : a; }, 0);
        phases.push({ index: phases.length, cycle: c + 1, step: s, label: p.steps[s].label, sec: p.steps[s].sec, start: start, end: start + p.steps[s].sec });
      }
    }
    return { pattern: p.id, name: p.name, seconds: cycles * cyc, cycleSec: cyc, cycles: cycles, phases: phases };
  }

  function phaseAt(pl, t) {
    var time = Math.max(0, Number(t) || 0);
    if (!pl || !pl.phases.length) return { done: true, progress: 1 };
    if (time >= pl.seconds) {
      var last = pl.phases[pl.phases.length - 1];
      return { done: true, progress: 1, index: last.index, label: last.label, cycle: last.cycle, remaining: 0, inStep: last.sec };
    }
    for (var i = 0; i < pl.phases.length; i++) {
      var ph = pl.phases[i];
      if (time < ph.end) {
        return { done: false, progress: time / pl.seconds, index: ph.index, label: ph.label, cycle: ph.cycle,
          step: ph.step, inStep: time - ph.start, remaining: ph.end - time };
      }
    }
    return { done: true, progress: 1 };
  }

  function dayBefore(iso) {
    var d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  }

  function summarise(entries, today) {
    var byDay = {};
    var total = 0, sessions = 0;
    (entries || []).forEach(function (e) {
      if (!e || !e.date) return;
      var m = Math.max(0, Number(e.minutes) || 0);
      byDay[e.date] = Math.round(((byDay[e.date] || 0) + m) * 100) / 100;
      total += m;
      if (m > 0) sessions++;
    });
    var day = today;
    if (!day) {
      var dates = Object.keys(byDay).sort();
      day = dates.length ? dates[dates.length - 1] : null;
    }
    var streak = 0;
    if (day) {
      var cursor = byDay[day] ? day : dayBefore(day);
      while (byDay[cursor] > 0) { streak++; cursor = dayBefore(cursor); }
    }
    return { totalMinutes: Math.round(total * 100) / 100, sessions: sessions, streak: streak, byDay: byDay };
  }

  return { PATTERNS: PATTERNS, LENGTHS: LENGTHS, pattern: pattern, cycleSeconds: cycleSeconds, plan: plan, phaseAt: phaseAt, summarise: summarise };
}));
