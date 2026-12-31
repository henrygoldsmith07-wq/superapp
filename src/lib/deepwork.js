/*
 * Dayward - Deep work timer: 25/45/60/90 minute focus blocks, a wall-clock
 * running state that survives a reload, and today's completed sessions.
 * Pure UMD, no DOM: the app and the node tests share this file.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardDeepWork = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PRESETS = [25, 45, 60, 90];
  var DEFAULT_PRESET = 25;
  var MIN_MS = 60000;
  var MAX_SESSIONS = 120;
  var STATUSES = ['idle', 'running', 'paused', 'done'];

  function presetOf(min) {
    var n = Math.round(Number(min));
    return PRESETS.indexOf(n) >= 0 ? n : DEFAULT_PRESET;
  }

  function blank(presetMin) {
    return { presetMin: presetOf(presetMin), status: 'idle', startedAt: 0, elapsedMs: 0, endedAt: 0 };
  }

  function totalMs(t) { return t.presetMin * MIN_MS; }

  function normalise(raw) {
    var t = blank(raw && raw.presetMin);
    if (!raw || typeof raw !== 'object') return t;
    t.status = STATUSES.indexOf(raw.status) >= 0 ? raw.status : 'idle';
    var total = totalMs(t);
    t.elapsedMs = Math.max(0, Math.min(total, Math.round(Number(raw.elapsedMs) || 0)));
    t.startedAt = Number.isFinite(raw.startedAt) && raw.startedAt > 0 ? raw.startedAt : 0;
    t.endedAt = Number.isFinite(raw.endedAt) && raw.endedAt > 0 ? raw.endedAt : 0;
    if (t.status === 'running' && !t.startedAt) t.status = 'paused';
    if (t.status === 'paused') t.startedAt = 0;
    if (t.status === 'idle') { t.elapsedMs = 0; t.startedAt = 0; t.endedAt = 0; }
    if (t.status === 'done') { t.elapsedMs = total; t.startedAt = 0; }
    return t;
  }

  function elapsedMs(t, now) {
    var total = totalMs(t);
    if (t.status === 'done') return total;
    var base = t.elapsedMs || 0;
    if (t.status === 'running' && t.startedAt) base += Math.max(0, (now || 0) - t.startedAt);
    return Math.max(0, Math.min(total, base));
  }

  function remainingMs(t, now) { return Math.max(0, totalMs(t) - elapsedMs(t, now)); }

  function progress(t, now) {
    var total = totalMs(t);
    return total ? Math.max(0, Math.min(1, elapsedMs(t, now) / total)) : 0;
  }

  function start(t, now) {
    var p = normalise(t);
    if (p.status === 'running') return p;
    if (p.status === 'done') return { presetMin: p.presetMin, status: 'running', startedAt: now, elapsedMs: 0, endedAt: 0 };
    return {
      presetMin: p.presetMin,
      status: 'running',
      startedAt: now,
      elapsedMs: p.status === 'paused' ? p.elapsedMs : 0,
      endedAt: 0
    };
  }

  function finish(t, now) {
    return { presetMin: t.presetMin, status: 'done', startedAt: 0, elapsedMs: totalMs(t), endedAt: now };
  }

  function pause(t, now) {
    var p = normalise(t);
    if (p.status !== 'running') return p;
    var e = elapsedMs(p, now);
    if (e >= totalMs(p)) return finish(p, now);
    return { presetMin: p.presetMin, status: 'paused', startedAt: 0, elapsedMs: e, endedAt: 0 };
  }

  function reset(t) { return blank(t && t.presetMin); }

  function setPreset(t, min) { return blank(min); }

  function tick(t, now) {
    var p = normalise(t);
    if (p.status !== 'running') return p;
    if (elapsedMs(p, now) >= totalMs(p)) {
      var at = Number.isFinite(now) && now > 0 ? now : p.startedAt + totalMs(p);
      return finish(p, at);
    }
    return p;
  }

  function sessionOf(t, date) {
    if (!t || t.status !== 'done' || !t.endedAt) return null;
    return { id: 'dw-' + t.endedAt, date: date, min: t.presetMin, endedAt: t.endedAt };
  }

  function logSession(sessions, t, date) {
    var list = Array.isArray(sessions) ? sessions.slice() : [];
    var s = sessionOf(t, date);
    if (!s) return list;
    if (list.some(function (x) { return x && x.id === s.id; })) return list;
    list.push(s);
    return list.slice(-MAX_SESSIONS);
  }

  function todaySessions(sessions, date) {
    if (!Array.isArray(sessions)) return [];
    return sessions.filter(function (s) {
      return s && s.date === date && Number.isFinite(s.min) && s.min > 0;
    });
  }

  function summary(sessions, date) {
    var list = todaySessions(sessions, date);
    var minutes = list.reduce(function (sum, s) { return sum + s.min; }, 0);
    return { count: list.length, minutes: minutes };
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function formatClock(ms) {
    var total = Math.max(0, Math.floor(ms / 1000));
    return pad(Math.floor(total / 60)) + ':' + pad(total % 60);
  }

  function formatLeft(ms) {
    var total = Math.max(0, Math.ceil(ms / 1000));
    return pad(Math.floor(total / 60)) + ':' + pad(total % 60);
  }

  return {
    PRESETS: PRESETS, DEFAULT_PRESET: DEFAULT_PRESET,
    blank: blank, normalise: normalise, totalMs: totalMs,
    elapsedMs: elapsedMs, remainingMs: remainingMs, progress: progress,
    start: start, pause: pause, reset: reset, setPreset: setPreset, tick: tick,
    sessionOf: sessionOf, logSession: logSession, todaySessions: todaySessions, summary: summary,
    formatClock: formatClock, formatLeft: formatLeft
  };
});
