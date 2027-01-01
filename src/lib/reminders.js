/* Dayward — reminder schedule derived from the day's station times. Pure functions, no DOM. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardReminders = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAY = 1440;
  var FOCUS_INDEX = { move: 0, screen: 1, sleep: 2, supps: 3 };

  function fmtTime(min) {
    var m = Math.round(Number(min));
    if (!isFinite(m)) return '';
    m = ((m % DAY) + DAY) % DAY;
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
  }

  function parseTime(value) {
    if (typeof value === 'number' && isFinite(value)) {
      if (value < 0 || value >= DAY) return null;
      return Math.round(value);
    }
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(value == null ? '' : value).trim());
    if (!m) return null;
    var h = Number(m[1]), mm = Number(m[2]);
    if (h > 23 || mm > 59) return null;
    return h * 60 + mm;
  }

  function nowOf(value) {
    if (typeof value === 'number' && isFinite(value)) return ((Math.round(value) % DAY) + DAY) % DAY;
    var t = parseTime(value);
    return t == null ? 0 : t;
  }

  function gapText(diff) {
    var d = Math.round(Number(diff) || 0);
    if (d === 0) return 'now';
    var abs = Math.abs(d);
    var h = Math.floor(abs / 60), m = abs % 60;
    var body = h ? (m ? h + 'h ' + m + 'm' : h + 'h') : m + 'm';
    return d > 0 ? 'in ' + body : body + ' ago';
  }

  function allows(focus, area) {
    if (!focus) return true;
    var i = FOCUS_INDEX[area];
    return i == null ? true : !!focus[i];
  }

  function push(list, seen, item) {
    var min = parseTime(item.time);
    if (min == null || !item.title) return;
    var dedupe = min + '|' + String(item.title).toLowerCase();
    if (seen[dedupe]) return;
    seen[dedupe] = true;
    list.push({
      id: item.id,
      kind: item.kind,
      key: item.key || '',
      area: item.area || '',
      min: min,
      time: fmtTime(min),
      title: item.title,
      detail: item.detail || '',
      done: !!item.done
    });
  }

  /* The day's reminders, in clock order, from the real station times plus the mood and sleep plan. */
  function buildReminders(ctx) {
    ctx = ctx || {};
    var focus = Array.isArray(ctx.focus) ? ctx.focus : null;
    var list = [], seen = {};
    if (focus && !focus.some(function (v) { return !!v; })) return list;

    (Array.isArray(ctx.stations) ? ctx.stations : []).forEach(function (s) {
      if (!s || !allows(focus, s.area)) return;
      push(list, seen, {
        id: 'st-' + (s.key || s.title), kind: 'station', key: s.key || '', area: s.area || '',
        time: s.time, title: s.title, detail: s.detail || '', done: s.done
      });
    });

    var plan = ctx.plan || {};
    if (allows(focus, 'screen')) push(list, seen, { id: 'plan-curfew', kind: 'plan', area: 'screen', time: plan.curfew, title: 'Screens off', detail: 'Curfew for today' });
    var wind = Array.isArray(plan.wind) ? plan.wind : [];
    if (allows(focus, 'sleep') && wind.length) push(list, seen, { id: 'plan-wind', kind: 'plan', area: 'sleep', time: wind[0], title: 'Wind-down starts', detail: wind.join(' · ') });
    var sp = ctx.sleepPlan || {};
    if (allows(focus, 'sleep') && sp.wakeMin != null) push(list, seen, { id: 'plan-wake', kind: 'plan', area: 'sleep', time: fmtTime(sp.wakeMin), title: 'Wake up', detail: 'Sleep plan' });

    list.sort(function (a, b) {
      if (a.min !== b.min) return a.min - b.min;
      return a.kind === b.kind ? 0 : (a.kind === 'station' ? -1 : 1);
    });
    return list;
  }

  /* Snooze a reminder by mins (default 10) from now or its own time, wrapping midnight. */
  function snooze(min, nowMin, mins) {
    var step = Number(mins);
    if (!isFinite(step) || step <= 0) step = 10;
    var base = Math.max(nowOf(nowMin == null ? 0 : nowMin), min == null ? 0 : nowOf(min));
    return ((Math.round(base) + Math.round(step)) % DAY + DAY) % DAY;
  }

  /* Copy the list, replacing the time of any reminder named in snoozes (id -> minute). */
  function applySnooze(list, snoozes) {
    if (!snoozes) return list;
    return list.map(function (r) {
      var s = snoozes[r.id];
      if (s == null) return r;
      var copy = {};
      for (var k in r) copy[k] = r[k];
      copy.snoozedFrom = r.min;
      copy.min = nowOf(s);
      copy.time = fmtTime(copy.min);
      copy.snoozed = true;
      return copy;
    });
  }

  /* Decorate the reminders for a given clock time: past ones dim, the next one lights up. */
  function buildSchedule(ctx) {
    ctx = ctx || {};
    var nowMin = nowOf(ctx.nowMin == null ? 0 : ctx.nowMin);
    var reminders = applySnooze(buildReminders(ctx), ctx.snoozes);
    if (ctx.repeats) reminders.forEach(function (r) { if (ctx.repeats[r.id]) r.repeat = true; });
    reminders.sort(function (a, b) {
      if (a.min !== b.min) return a.min - b.min;
      return a.kind === b.kind ? 0 : (a.kind === 'station' ? -1 : 1);
    });
    var next = null, last = null, done = 0;
    reminders.forEach(function (r) {
      r.done = !!r.done;
      r.past = r.done || r.min < nowMin;
      r.isNext = false;
      r.gap = r.min - nowMin;
      if (r.done) done++;
      if (r.min <= nowMin) last = r;
      if (!next && !r.done && r.min >= nowMin) next = r;
    });
    if (next) next.isNext = true;
    return {
      reminders: reminders,
      next: next,
      last: last,
      nowMin: nowMin,
      nowTime: fmtTime(nowMin),
      total: reminders.length,
      done: done,
      left: reminders.filter(function (r) { return !r.done && r.min >= nowMin; }).length,
      empty: reminders.length === 0
    };
  }

  return {
    DAY: DAY,
    FOCUS_INDEX: FOCUS_INDEX,
    parseTime: parseTime,
    fmtTime: fmtTime,
    gapText: gapText,
    buildReminders: buildReminders,
    buildSchedule: buildSchedule,
    snooze: snooze,
    applySnooze: applySnooze
  };
});
