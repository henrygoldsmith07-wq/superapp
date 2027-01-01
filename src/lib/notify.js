/*
 * Dayward — reminder delivery.
 * Pure planning for browser notifications: permission state, quiet hours, and
 * which reminder (if any) should fire next. It never touches the Notification
 * API itself — app.js calls it and wraps the browser call in a guarded try/catch.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardNotify = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAY = 24 * 60;
  var QUIET_START = 22 * 60 + 30;
  var QUIET_END = 7 * 60;

  function toMin(v, fallback) {
    var n = Number(v);
    if (!isFinite(n)) return fallback;
    n = Math.round(n) % DAY;
    return n < 0 ? n + DAY : n;
  }

  function quietBounds(quiet) {
    var q = quiet || {};
    return {
      start: q.start == null ? QUIET_START : toMin(q.start, QUIET_START),
      end: q.end == null ? QUIET_END : toMin(q.end, QUIET_END)
    };
  }

  function inQuiet(min, quiet) {
    var b = quietBounds(quiet);
    var m = toMin(min, 0);
    if (b.start === b.end) return false;
    if (b.start < b.end) return m >= b.start && m < b.end;
    return m >= b.start || m < b.end;
  }

  /*
   * plan(sched, nowMin, quiet) -> { next, at, waitMin, quiet } | null
   * Picks the first reminder not yet past or done. A reminder inside quiet
   * hours is deferred to the end of the quiet window (quiet: true).
   */
  function plan(sched, nowMin, quiet) {
    if (!sched || !Array.isArray(sched.reminders)) return null;
    var now = toMin(nowMin, 0);
    var b = quietBounds(quiet);
    for (var i = 0; i < sched.reminders.length; i++) {
      var r = sched.reminders[i];
      if (!r || r.done || r.min == null) continue;
      var m = toMin(r.min, 0);
      if (m < now) continue;
      if (inQuiet(m, quiet)) {
        var at = b.end;
        var waitQ = ((at - now) + DAY) % DAY;
        return { next: r, at: at, waitMin: waitQ, quiet: true };
      }
      return { next: r, at: m, waitMin: m - now, quiet: false };
    }
    return null;
  }

  /* permission(env) -> 'unsupported' | 'granted' | 'denied' | 'default' */
  function permission(env) {
    var e = env || {};
    if (!e.supported) return 'unsupported';
    if (e.permission === 'granted' || e.permission === 'denied') return e.permission;
    return 'default';
  }

  function permissionLabel(state) {
    if (state === 'granted') return 'Notifications on';
    if (state === 'denied') return 'Notifications blocked in browser settings';
    if (state === 'unsupported') return 'Notifications not supported here';
    return 'Turn on reminders';
  }

  function canFire(permState, enabled) {
    return permState === 'granted' && enabled === true;
  }

  function build(r) {
    var item = r || {};
    return {
      title: item.title || 'Dayward reminder',
      body: item.detail || (item.time ? 'At ' + item.time : 'From today\'s route'),
      tag: 'dayward-' + (item.id || item.key || item.time || 'reminder')
    };
  }

  /* safe(fn, args) runs fn without throwing; returns { ok, value } or { ok: false, error }. */
  function safe(fn, args) {
    try {
      return { ok: true, value: fn.apply(null, args || []) };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : String(err) };
    }
  }

  return {
    DAY: DAY,
    QUIET_START: QUIET_START,
    QUIET_END: QUIET_END,
    inQuiet: inQuiet,
    plan: plan,
    permission: permission,
    permissionLabel: permissionLabel,
    canFire: canFire,
    build: build,
    safe: safe
  };
});
