/*
 * Habit seeds + small helpers for Dayward's Habits section.
 * Streak maths lives in habit.js (ported from habit-tracker): scheduleOf, targetForWeek,
 * weeklyStreak, weekCounts, currentStreak, bestStreak.
 * Seeds are derived deterministically from the demo history (no random data).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardHabits = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ICONS = [
    { icon: 'i-move', a: 'move' },
    { icon: 'i-screen', a: 'screen' },
    { icon: 'i-sleep', a: 'sleep' },
    { icon: 'i-supps', a: 'supps' },
    { icon: 'i-spark', a: 'sun' },
    { icon: 'i-route', a: 'sun' }
  ];

  function clampDays(v) {
    if (!Number.isFinite(Number(v))) return 3;
    return Math.min(7, Math.max(1, Math.round(Number(v))));
  }

  function add(habit, iso) {
    var next = {};
    Object.keys(habit.done || {}).forEach(function (k) { next[k] = !!habit.done[k]; });
    next[iso] = !next[iso];
    if (!next[iso]) delete next[iso];
    return next;
  }

  function doneDates(habit) {
    var out = [];
    Object.keys(habit.done || {}).forEach(function (k) { if (habit.done[k]) out.push(k); });
    return out.sort();
  }

  function build(name, days, icon, a, created, rule) { return { name: name, days: days, icon: icon, a: a, created: created, rule: rule }; }

  /* the five seeded habits: each completion is read off the existing daily history */
  var RULES = [
    { id: 'move-3', name: 'Move 3x a week', days: 3, icon: 'i-move', a: 'move', test: function (d) { return !!d.moveDone; } },
    { id: 'lights-out', name: 'Lights out by 23:00', days: 5, icon: 'i-sleep', a: 'sleep', test: function (d) { return d.bedtimeMin <= 1380; } },
    { id: 'magnesium', name: 'Magnesium', days: 5, icon: 'i-supps', a: 'supps', test: function (d) { return !!d.supps[3]; } },
    { id: 'steps-10k', name: '10k steps', days: 5, icon: 'i-route', a: 'sun', test: function (d) { return !!d.moveDone || d.screenMin <= 150; } },
    { id: 'read-10', name: 'Read 10 pages', days: 7, icon: 'i-spark', a: 'sun', test: function (d) { return d.sleepMin >= 400; } }
  ];

  function seed(history) {
    return RULES.map(function (r) {
      var done = {};
      for (var i = 0; i < history.length; i++) {
        if (r.test(history[i])) done[history[i].date] = true;
      }
      return { id: r.id, name: r.name, days: r.days, icon: r.icon, a: r.a, created: history[0].date, done: done };
    });
  }

  function normalise(list) {
    if (!Array.isArray(list)) return null;
    var out = [];
    list.forEach(function (h) {
      if (!h || typeof h.name !== 'string' || !h.name.trim()) return;
      out.push({
        id: String(h.id || ('hab-' + out.length)),
        name: h.name.trim().slice(0, 40),
        days: clampDays(h.days),
        icon: typeof h.icon === 'string' ? h.icon : 'i-spark',
        a: typeof h.a === 'string' ? h.a : 'sun',
        created: typeof h.created === 'string' ? h.created : '2026-01-01',
        done: (h.done && typeof h.done === 'object') ? h.done : {}
      });
    });
    return out.length ? out : null;
  }

  function newHabit(input, today, count) {
    var name = String(input && input.name || '').trim().slice(0, 40);
    if (!name) return null;
    var ic = ICONS.filter(function (x) { return x.icon === input.icon; })[0] || ICONS[0];
    return {
      id: 'hab-' + (Number(count) + 1) + '-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 18),
      name: name, days: clampDays(input.days), icon: ic.icon, a: ic.a, created: today, done: {}
    };
  }

  return { ICONS: ICONS, RULES: RULES, clampDays: clampDays, add: add, doneDates: doneDates, seed: seed, normalise: normalise, newHabit: newHabit };
});
