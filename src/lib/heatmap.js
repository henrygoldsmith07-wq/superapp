/*
 * Streak calendar: a week-by-week completion grid for Dayward's Habits screen.
 * Pure functions — no DOM, no clock. `state.habits` is the only source; `today` is passed in.
 * Each day's intensity is 0..4 (share of habits that had started and were ticked that day).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardHeatmap = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAY = 86400000;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function parseISO(iso) {
    var p = String(iso).slice(0, 10).split('-');
    return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function toISO(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  function addDays(iso, n) { return toISO(parseISO(iso) + n * DAY); }
  function weekdayOf(iso) { return new Date(parseISO(iso)).getUTCDay(); }
  function startOfWeek(iso, ws) { return addDays(iso, -((weekdayOf(iso) - ws + 7) % 7)); }
  function isDate(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.slice(0, 10)); }

  function dayLabel(iso) {
    var d = new Date(parseISO(iso));
    return WEEKDAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
  }

  /* date + count for one cell, shown on hover (title) and on tap/focus (heat-day line) */
  function dayText(day) {
    if (!day || !day.date) return '';
    var what = day.future ? 'not yet'
      : day.due ? day.done + ' of ' + day.due + (day.due === 1 ? ' habit' : ' habits') + ' ticked'
        : 'no habits yet';
    return dayLabel(day.date) + ' \u00b7 ' + what;
  }

  function levelFor(done, due) {
    if (!done || !due) return 0;
    var r = done / due;
    if (r >= 0.75) return 4;
    if (r >= 0.5) return 3;
    if (r >= 0.25) return 2;
    return 1;
  }

  function fieldOf(h) {
    return {
      id: String(h.id == null ? (h.name || '') : h.id),
      name: String(h.name || 'Habit'),
      a: typeof h.a === 'string' ? h.a : 'sun',
      created: typeof h.created === 'string' ? h.created.slice(0, 10) : '',
      done: (h.done && typeof h.done === 'object') ? h.done : {}
    };
  }

  function habitHeatmap(state, today, opts) {
    opts = opts || {};
    var list = state && Array.isArray(state.habits) ? state.habits : (Array.isArray(state) ? state : []);
    var all = list.filter(function (h) { return h && typeof h === 'object'; }).map(fieldOf);
    var pick = opts.habitId ? all.filter(function (h) { return h.id === opts.habitId; }) : all;
    if (!pick.length) pick = all;

    var weekStart = opts.weekStart == null ? 1 : ((Math.round(Number(opts.weekStart)) % 7) + 7) % 7;
    if (!Number.isFinite(weekStart)) weekStart = 1;
    var nWeeks = Math.max(4, Math.min(53, Math.round(Number(opts.weeks) || 26)));
    var todayISO = isDate(today) ? today.slice(0, 10) : '';
    var end = isDate(opts.end) ? opts.end.slice(0, 10) : (todayISO || addDays('2026-01-01', 0));
    if (!todayISO) todayISO = end;
    var lastStart = startOfWeek(end, weekStart);
    var firstStart = addDays(lastStart, -(nWeeks - 1) * 7);

    var ticksByDay = {};
    pick.forEach(function (h) {
      Object.keys(h.done).forEach(function (d) {
        var k = String(d).slice(0, 10);
        if (h.done[d] && isDate(k) && k <= todayISO) ticksByDay[k] = (ticksByDay[k] || 0) + 1;
      });
    });

    var grid = [];
    var months = [];
    var stats = { current: 0, longest: 0, activeDays: 0, fullDays: 0, completions: 0, openDays: 0, rate: 0, best: null, bestCount: 0 };

    for (var w = 0; w < nWeeks; w++) {
      var start = addDays(firstStart, w * 7);
      var days = [];
      var monthDay = null;
      for (var i = 0; i < 7; i++) {
        var date = addDays(start, i);
        var future = date > todayISO || date > end;
        var due = 0;
        var done = 0;
        if (!future) {
          for (var j = 0; j < pick.length; j++) {
            var h = pick[j];
            if (!h.created || h.created <= date) {
              due += 1;
              if (h.done[date]) done += 1;
            }
          }
        }
        days.push({ date: date, level: future ? 0 : levelFor(done, due), done: done, due: due, future: future, today: date === todayISO });
        if (date.slice(8, 10) === '01') monthDay = date;
        if (!future && due > 0) {
          stats.openDays += 1;
          if (done > 0) {
            stats.activeDays += 1;
            stats.completions += done;
            if (done === due) stats.fullDays += 1;
            if (done >= stats.bestCount) { stats.bestCount = done; stats.best = date; }
          }
        }
      }
      if (w === 0) months.push({ col: 0, label: MONTHS[Number(start.slice(5, 7)) - 1] });
      else if (monthDay) months.push({ col: w, label: MONTHS[Number(monthDay.slice(5, 7)) - 1] });
      grid.push({ start: start, days: days });
    }

    var doneDays = Object.keys(ticksByDay).sort();
    var cursor = ticksByDay[todayISO] ? todayISO : addDays(todayISO, -1);
    while (ticksByDay[cursor]) { stats.current += 1; cursor = addDays(cursor, -1); }
    var run = 0;
    var prev = null;
    for (var d = 0; d < doneDays.length; d++) {
      run = (prev && addDays(prev, 1) === doneDays[d]) ? run + 1 : 1;
      if (run > stats.longest) stats.longest = run;
      prev = doneDays[d];
    }
    stats.rate = stats.openDays ? stats.activeDays / stats.openDays : 0;

    return {
      today: todayISO,
      start: firstStart,
      end: addDays(lastStart, 6),
      weekStart: weekStart,
      weeks: grid,
      months: months,
      stats: stats,
      total: pick.length,
      all: all.length,
      hasData: stats.activeDays > 0,
      picker: all.map(function (x) { return { id: x.id, name: x.name, a: x.a }; })
    };
  }

  return {
    MONTHS: MONTHS,
    WEEKDAYS: WEEKDAYS,
    addDays: addDays,
    startOfWeek: startOfWeek,
    weekdayOf: weekdayOf,
    dayLabel: dayLabel,
    dayText: dayText,
    levelFor: levelFor,
    habitHeatmap: habitHeatmap
  };
});
