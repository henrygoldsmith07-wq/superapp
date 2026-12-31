/*
 * Ported from Habit (github.com/henrygoldsmith07-wq/habit-tracker, commit 9d99a0149528).
 * Sources: src/lib/targets.ts (scheduleOf, targetForWeek, clampTarget — versioned weekly targets)
 *          src/lib/streaks.ts (currentStreak, bestStreak, completionRate, weekCounts, weeklyStreak)
 * Licence: Apache-2.0 (habit-tracker).
 * Simplified: pause lists omitted; weekStart defaults to 1 (Monday) for this app.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardHabit = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MIN_TARGET = 1;
  var MAX_TARGET = 7;

  function parseISO(iso) {
    var p = String(iso).slice(0, 10).split('-');
    return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function toISO(ms) {
    var d = new Date(ms);
    var m = String(d.getUTCMonth() + 1).padStart(2, '0');
    var day = String(d.getUTCDate()).padStart(2, '0');
    return d.getUTCFullYear() + '-' + m + '-' + day;
  }

  function addDays(iso, delta) {
    return toISO(parseISO(iso) + delta * 86400000);
  }

  function weekdayOf(iso) {
    return new Date(parseISO(iso)).getUTCDay();
  }

  function startOfWeek(iso, weekStart) {
    var ws = weekStart == null ? 1 : weekStart;
    var diff = (weekdayOf(iso) - ws + 7) % 7;
    return addDays(iso, -diff);
  }

  function clampTarget(value) {
    if (!Number.isFinite(value)) return MIN_TARGET;
    return Math.min(MAX_TARGET, Math.max(MIN_TARGET, Math.round(value)));
  }

  function scheduleOf(target, createdDay) {
    if (typeof target === 'number') {
      return [{ effectiveFrom: createdDay || '0000-01-01', targetPerWeek: clampTarget(target) }];
    }
    return target;
  }

  function targetOn(schedule, day) {
    if (!schedule.length) return MIN_TARGET;
    var result = schedule[0].targetPerWeek;
    for (var i = 0; i < schedule.length; i++) {
      if (schedule[i].effectiveFrom <= day) result = schedule[i].targetPerWeek;
      else break;
    }
    return result;
  }

  function targetForWeek(schedule, weekStartISO) {
    return targetOn(schedule, weekStartISO);
  }

  function runBackwards(done, end) {
    var run = 0;
    var cursor = end;
    while (done.has(cursor)) { run += 1; cursor = addDays(cursor, -1); }
    return run;
  }

  function currentStreak(completedDays, today) {
    var done = new Set(completedDays);
    if (done.has(today)) return runBackwards(done, today);
    var yesterday = addDays(today, -1);
    if (done.has(yesterday)) return runBackwards(done, yesterday);
    return 0;
  }

  function bestStreak(completedDays) {
    var done = new Set(completedDays);
    var days = Array.from(done).sort();
    var best = 0, run = 0, previous = null;
    for (var i = 0; i < days.length; i++) {
      run = previous !== null && addDays(previous, 1) === days[i] ? run + 1 : 1;
      if (run > best) best = run;
      previous = days[i];
    }
    return best;
  }

  function completionRate(completedDays, windowDays, endISO) {
    var done = new Set(completedDays);
    var completed = 0;
    for (var offset = windowDays - 1; offset >= 0; offset -= 1) {
      if (done.has(addDays(endISO, -offset))) completed += 1;
    }
    return completed / windowDays;
  }

  function weekCounts(completedDays, endISO, weeks, weekStart) {
    var done = new Set(completedDays);
    var endWeek = startOfWeek(endISO, weekStart);
    var counts = new Map();
    for (var offset = weeks - 1; offset >= 0; offset -= 1) {
      counts.set(addDays(endWeek, -offset * 7), 0);
    }
    done.forEach(function (day) {
      var ws = startOfWeek(day, weekStart);
      if (counts.has(ws)) counts.set(ws, counts.get(ws) + 1);
    });
    var out = [];
    counts.forEach(function (count, start) { out.push({ weekStart: start, count: count }); });
    return out;
  }

  function weeklyStreak(completedDays, target, today, createdDay, weekStart) {
    var schedule = scheduleOf(target, createdDay || '0000-01-01');
    var perWeek = new Map();
    completedDays.forEach(function (day) {
      var ws = startOfWeek(day, weekStart);
      perWeek.set(ws, (perWeek.get(ws) || 0) + 1);
    });
    if (!perWeek.size) return { current: 0, best: 0 };
    var currentWeek = startOfWeek(today, weekStart);
    var keys = Array.from(perWeek.keys()).sort();
    var earliestWeek = startOfWeek(keys[0], weekStart);
    var from = createdDay ? (earliestWeek > startOfWeek(createdDay, weekStart) ? earliestWeek : startOfWeek(createdDay, weekStart)) : earliestWeek;
    var marks = [];
    for (var ws = from; ws <= currentWeek; ws = addDays(ws, 7)) {
      marks.push((perWeek.get(ws) || 0) >= targetForWeek(schedule, ws));
    }
    var best = 0, run = 0;
    for (var i = 0; i < marks.length; i++) {
      run = marks[i] ? run + 1 : 0;
      if (run > best) best = run;
    }
    var j = marks.length - 1;
    if (j >= 0 && marks[j] === false) j -= 1;
    var current = 0;
    while (j >= 0 && marks[j]) { current += 1; j -= 1; }
    return { current: current, best: best };
  }

  function bestStreakWithPauses(completedDays, pauseDays) {
    var set = new Set(completedDays);
    (pauseDays || []).forEach(function (d) { set.add(d); });
    return bestStreak(Array.from(set));
  }

  function currentStreakWithPauses(completedDays, pauseDays, today) {
    var set = new Set(completedDays);
    (pauseDays || []).forEach(function (d) { set.add(d); });
    return currentStreak(Array.from(set), today);
  }

  /* ---------- streak repair ----------
   * A break is one missed day that sits inside a run (the day before was done,
   * the day after is done or is today), so filling that single day reconnects it.
   * Repairs are offered for REPAIR_WINDOW_DAYS days after the missed day, one per
   * calendar month, and only when the broken run was at least REPAIR_MIN_STREAK days.
   */
  var REPAIR_WINDOW_DAYS = 2;
  var REPAIRS_PER_MONTH = 1;
  var REPAIR_MIN_STREAK = 2;
  var REPAIR_LOOKBACK_DAYS = 7;

  function dayDiff(fromISO, toISO) {
    return Math.round((parseISO(toISO) - parseISO(fromISO)) / 86400000);
  }

  function repairedDays(repairs) {
    return (repairs || []).filter(function (r) { return r && typeof r.day === 'string'; }).map(function (r) { return r.day; });
  }

  function repairsThisMonth(repairs, today) {
    var month = String(today).slice(0, 7);
    var n = 0;
    (repairs || []).forEach(function (r) {
      if (r && typeof r.appliedOn === 'string' && r.appliedOn.slice(0, 7) === month) n += 1;
    });
    return n;
  }

  function repairSuggestion(completedDays, today, opts) {
    opts = opts || {};
    var repairs = opts.repairs || [];
    var declines = opts.declines || [];
    var windowDays = opts.windowDays == null ? REPAIR_WINDOW_DAYS : opts.windowDays;
    var perMonth = opts.perMonth == null ? REPAIRS_PER_MONTH : opts.perMonth;
    var minStreak = opts.minStreak == null ? REPAIR_MIN_STREAK : opts.minStreak;
    var lookback = opts.lookbackDays == null ? REPAIR_LOOKBACK_DAYS : opts.lookbackDays;

    var done = new Set((completedDays || []).concat(repairedDays(repairs)));
    var missedDay = null, streakBefore = 0, forward = 0;
    var horizon = Math.max(windowDays, 0) + lookback;
    for (var offset = 1; offset <= horizon; offset += 1) {
      var d = addDays(today, -offset);
      if (done.has(d)) continue;
      var prev = addDays(d, -1), next = addDays(d, 1);
      if (!done.has(prev)) continue;
      var before = runBackwards(done, prev);
      if (before < minStreak) continue;
      if (next !== today && !done.has(next)) continue;
      missedDay = d; streakBefore = before;
      var cur = next, fwd = 0;
      while (cur <= today && done.has(cur)) { fwd += 1; cur = addDays(cur, 1); }
      forward = fwd;
      break;
    }
    if (!missedDay) {
      return { status: 'none', missedDay: null, expiresOn: null, daysLeft: 0, streakBefore: 0, streakAfter: 0, usedThisMonth: repairsThisMonth(repairs, today), perMonth: perMonth };
    }
    var expiresOn = addDays(missedDay, windowDays);
    var daysLeft = dayDiff(today, expiresOn);
    var used = repairsThisMonth(repairs, today);
    var status = 'eligible';
    if (declines.indexOf(missedDay) !== -1) status = 'declined';
    else if (daysLeft < 0) status = 'expired';
    else if (used >= perMonth) status = 'used';
    return {
      status: status,
      missedDay: missedDay,
      expiresOn: expiresOn,
      daysLeft: daysLeft,
      streakBefore: streakBefore,
      streakAfter: streakBefore + 1 + forward,
      usedThisMonth: used,
      perMonth: perMonth
    };
  }

  function applyRepair(completedDays, repairs, missedDay, today, habit) {
    if (!missedDay) return { done: (completedDays || []).slice(), repairs: (repairs || []).slice(), streak: 0 };
    var entry = { day: missedDay, appliedOn: today };
    if (habit) entry.habit = habit;
    var nextRepairs = (repairs || []).slice();
    nextRepairs.push(entry);
    var nextDone = (completedDays || []).slice();
    if (nextDone.indexOf(missedDay) === -1) nextDone.push(missedDay);
    return { done: nextDone, repairs: nextRepairs, streak: currentStreak(nextDone, today) };
  }

  function declineRepair(declines, missedDay) {
    var next = (declines || []).slice();
    if (missedDay && next.indexOf(missedDay) === -1) next.push(missedDay);
    return next;
  }

  return {
    REPAIR_WINDOW_DAYS: REPAIR_WINDOW_DAYS,
    REPAIRS_PER_MONTH: REPAIRS_PER_MONTH,
    REPAIR_MIN_STREAK: REPAIR_MIN_STREAK,
    repairedDays: repairedDays,
    repairsThisMonth: repairsThisMonth,
    repairSuggestion: repairSuggestion,
    applyRepair: applyRepair,
    declineRepair: declineRepair,
    MIN_TARGET: MIN_TARGET,
    MAX_TARGET: MAX_TARGET,
    addDays: addDays,
    startOfWeek: startOfWeek,
    weekdayOf: weekdayOf,
    clampTarget: clampTarget,
    scheduleOf: scheduleOf,
    targetOn: targetOn,
    targetForWeek: targetForWeek,
    currentStreak: currentStreak,
    bestStreak: bestStreak,
    bestStreakWithPauses: bestStreakWithPauses,
    currentStreakWithPauses: currentStreakWithPauses,
    completionRate: completionRate,
    weekCounts: weekCounts,
    weeklyStreak: weeklyStreak
  };
});
