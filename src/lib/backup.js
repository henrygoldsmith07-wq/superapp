/*
 * Dayward backup format — dayward.v1, schema 3.
 * Pure helpers shared by the Settings sheet and the tests.
 *
 * Schema 3 (current): the WHOLE state, not a whitelist. The 13 core fields are normalised;
 *                     every other own field the state carries (the other modules' excuses,
 *                     notes, checkins, decks, routines, sessions, theme, light, and anything a
 *                     later build adds) is cloned through verbatim, so export → restore is lossless.
 *                     A settings-only document (kind:'settings') carries the app-level preferences —
 *                     theme, light, cleanup strictness, auto-time — and restores them without
 *                     touching the day.
 * Schema 2:           { format: 'dayward.v1', schema: 2, exportedAt, state } — dayKey, core fields only.
 * Schema 1 (legacy):  the bare state blob { version: 1, ... } the first build wrote to localStorage.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardBackup = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var FORMAT = 'dayward.v1';
  var SCHEMA = 3;
  var MOODS = ['wired', 'bright', 'steady', 'flat', 'foggy'];
  var MOVE_PICKS = ['Push day', 'Pull day', 'Leg day', 'Full body', 'Walk only'];
  var DAY = /^\d{4}-\d{2}-\d{2}$/;
  var CORE = ['version', 'dayKey', 'onboarded', 'focus', 'movePick', 'mood', 'supps', 'exercises',
    'screenLogged', 'screenTodayMin', 'curfew', 'wind', 'sleepPlan'];
  // Fields the other Dayward modules write into the same state. Kept verbatim like any other extra.
  var MODULE_FIELDS = ['excuses', 'notes', 'checkins', 'decks', 'routines', 'sessions', 'theme', 'light', 'books', 'mediaLog', 'saved'];
  var PREF_KEYS = ['theme', 'light', 'lang'];
  var UNSAFE = ['__proto__', 'constructor', 'prototype'];
  var HAS = Object.prototype.hasOwnProperty;

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function cloneJson(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function isNewer(from) { return Number.isFinite(from) && from > SCHEMA; }
  function noSchema(from) { return !Number.isFinite(from) || from < 1; }

  // Extra own fields, module fields first, then anything else the state carries. This order is
  // canonical: normalize() and stateCopy() both write extras in it, so a restore keeps key order.
  function extrasOf(state) {
    var keys = [];
    MODULE_FIELDS.forEach(function (k) { if (HAS.call(state, k)) keys.push(k); });
    Object.keys(state).forEach(function (k) { if (CORE.indexOf(k) < 0 && keys.indexOf(k) < 0) keys.push(k); });
    return keys;
  }

  // App-level preferences: theme, light, anything named cleanup* (strictness), autoTime*.
  function isSettingKey(k) {
    return PREF_KEYS.indexOf(k) >= 0 || /cleanup/i.test(k) || /^auto[-_]?time/i.test(k);
  }

  function settingsOf(state) {
    var out = {};
    extrasOf(state).forEach(function (k) {
      if (!isSettingKey(k)) return;
      var v = cloneJson(state[k]);
      if (v !== undefined) out[k] = v;
    });
    return out;
  }

  // Fit the core fields onto the current defaults. A v1 state has no dayKey: its checks are kept
  // and stamped with today. A day log from an earlier day is not today's: keep the route (mood,
  // picks, sleep plan) and reset the checks. Everything else is carried through untouched.
  function normalize(raw, base, today) {
    var s = cloneJson(base);
    if (!isObj(raw)) return s;
    if (typeof raw.mood === 'string' && MOODS.indexOf(raw.mood) >= 0) s.mood = raw.mood;
    if (typeof raw.onboarded === 'boolean') s.onboarded = raw.onboarded;
    if (Array.isArray(raw.focus) && raw.focus.length === base.focus.length) s.focus = raw.focus.map(Boolean);
    if (typeof raw.movePick === 'string' && MOVE_PICKS.indexOf(raw.movePick) >= 0) s.movePick = raw.movePick;
    if (Array.isArray(raw.supps) && raw.supps.length === base.supps.length) s.supps = raw.supps.map(Boolean);
    if (Array.isArray(raw.exercises) && raw.exercises.length === base.exercises.length) s.exercises = raw.exercises.map(Boolean);
    if (typeof raw.screenLogged === 'boolean') s.screenLogged = raw.screenLogged;
    if (Number.isFinite(raw.screenTodayMin)) s.screenTodayMin = Math.max(0, Math.min(720, Math.round(raw.screenTodayMin)));
    if (typeof raw.curfew === 'boolean') s.curfew = raw.curfew;
    if (Array.isArray(raw.wind) && raw.wind.length === base.wind.length) s.wind = raw.wind.map(Boolean);
    if (isObj(raw.sleepPlan) && Number.isFinite(raw.sleepPlan.bedtimeMin) && Number.isFinite(raw.sleepPlan.wakeMin)) {
      s.sleepPlan = { bedtimeMin: raw.sleepPlan.bedtimeMin, wakeMin: raw.sleepPlan.wakeMin };
    }
    extrasOf(raw).forEach(function (k) {
      if (UNSAFE.indexOf(k) >= 0) return;
      var v = cloneJson(raw[k]);
      if (v !== undefined) s[k] = v;
    });
    s.dayKey = typeof raw.dayKey === 'string' && DAY.test(raw.dayKey) ? raw.dayKey : today;
    if (s.dayKey !== today) {
      s.supps = base.supps.slice();
      s.exercises = base.exercises.slice();
      s.screenLogged = base.screenLogged;
      s.screenTodayMin = base.screenTodayMin;
      s.curfew = base.curfew;
      s.wind = base.wind.slice();
      s.dayKey = today;
    }
    s.version = SCHEMA;
    return s;
  }

  // Core keys in defaults() order, then every extra own field, so the exported state is the stored state.
  function stateCopy(state) {
    var s = {
      version: SCHEMA,
      dayKey: state.dayKey,
      onboarded: !!state.onboarded,
      focus: state.focus.slice(),
      movePick: state.movePick,
      mood: state.mood,
      supps: state.supps.slice(),
      exercises: state.exercises.slice(),
      screenLogged: !!state.screenLogged,
      screenTodayMin: Math.round(state.screenTodayMin),
      curfew: !!state.curfew,
      wind: state.wind.slice(),
      sleepPlan: { bedtimeMin: state.sleepPlan.bedtimeMin, wakeMin: state.sleepPlan.wakeMin }
    };
    extrasOf(state).forEach(function (k) {
      if (UNSAFE.indexOf(k) >= 0) return;
      var v = cloneJson(state[k]);
      if (v !== undefined) s[k] = v;
    });
    return s;
  }

  function serialize(state, now) {
    var when = now instanceof Date ? now : new Date();
    return { format: FORMAT, schema: SCHEMA, exportedAt: when.toISOString(), state: stateCopy(state) };
  }

  function stringify(state, now) { return JSON.stringify(serialize(state, now), null, 2) + '\n'; }

  function fileName(now) {
    var when = now instanceof Date ? now : new Date();
    return FORMAT + '-' + when.toISOString().slice(0, 10) + '.json';
  }

  // Settings-only backup: theme, light, cleanup strictness, auto-time. A restore merges just these.
  function serializeSettings(state, now) {
    var when = now instanceof Date ? now : new Date();
    return { format: FORMAT, schema: SCHEMA, kind: 'settings', exportedAt: when.toISOString(), settings: settingsOf(state) };
  }

  function stringifySettings(state, now) { return JSON.stringify(serializeSettings(state, now), null, 2) + '\n'; }

  function settingsFileName(now) {
    var when = now instanceof Date ? now : new Date();
    return FORMAT + '-settings-' + when.toISOString().slice(0, 10) + '.json';
  }

  function mergeSettings(state, settings) {
    var out = cloneJson(state);
    Object.keys(settings || {}).forEach(function (k) {
      if (UNSAFE.indexOf(k) >= 0) return;
      var v = cloneJson(settings[k]);
      if (v !== undefined) out[k] = v;
    });
    return out;
  }

  // What a restore changed: one entry per field whose value differs (the schema number is not a change).
  function diff(before, after) {
    var seen = [];
    Object.keys(after || {}).forEach(function (k) { if (k !== 'version' && seen.indexOf(k) < 0) seen.push(k); });
    Object.keys(before || {}).forEach(function (k) { if (k !== 'version' && seen.indexOf(k) < 0) seen.push(k); });
    return seen.filter(function (k) {
      return JSON.stringify(before ? before[k] : undefined) !== JSON.stringify(after ? after[k] : undefined);
    }).map(function (k) {
      return { key: k, before: before ? before[k] : undefined, after: after ? after[k] : undefined };
    });
  }

  function looksLikeState(raw) {
    return isObj(raw) && ['mood', 'supps', 'exercises', 'sleepPlan', 'onboarded', 'focus', 'wind', 'screenTodayMin']
      .some(function (k) { return k in raw; });
  }

  function read(text, base, today) {
    if (typeof text !== 'string' || !text.trim()) throw new Error('Paste a backup or choose a .json file.');
    var doc;
    try { doc = JSON.parse(text); } catch (e) { throw new Error('That is not valid JSON.'); }
    return adopt(doc, base, today);
  }

  function adopt(doc, base, today) {
    var from, raw;
    if (isObj(doc) && doc.format === FORMAT && doc.kind === 'settings') {
      from = doc.schema;
      if (isNewer(from)) throw new Error('This backup is from a newer version of Dayward.');
      if (noSchema(from)) throw new Error('This backup has no schema version.');
      if (!isObj(doc.settings) || !Object.keys(doc.settings).length) throw new Error('That backup has no Dayward settings.');
      var settings = {};
      Object.keys(doc.settings).forEach(function (k) {
        if (UNSAFE.indexOf(k) >= 0) return;
        var v = cloneJson(doc.settings[k]);
        if (v !== undefined) settings[k] = v;
      });
      return { kind: 'settings', settings: settings, from: from, migrated: from < SCHEMA, schema: SCHEMA };
    }
    if (isObj(doc) && doc.format === FORMAT) {
      from = doc.schema;
      raw = doc.state;
    } else if (isObj(doc) && !('format' in doc) && Number.isFinite(doc.version)) {
      from = doc.version; // schema 1 was the bare state blob
      raw = doc;
    } else {
      throw new Error('That JSON is not a Dayward backup.');
    }
    if (isNewer(from)) throw new Error('This backup is from a newer version of Dayward.');
    if (noSchema(from)) throw new Error('This backup has no schema version.');
    if (!looksLikeState(raw)) throw new Error('The backup has no Dayward state.');
    return { kind: 'full', state: normalize(raw, base, today), from: from, migrated: from < SCHEMA, schema: SCHEMA };
  }

  return {
    FORMAT: FORMAT, SCHEMA: SCHEMA, MODULE_FIELDS: MODULE_FIELDS,
    normalize: normalize, serialize: serialize, stringify: stringify, fileName: fileName,
    extrasOf: extrasOf, isSettingKey: isSettingKey, settingsOf: settingsOf,
    serializeSettings: serializeSettings, stringifySettings: stringifySettings, settingsFileName: settingsFileName,
    mergeSettings: mergeSettings, diff: diff, read: read, adopt: adopt
  };
});
