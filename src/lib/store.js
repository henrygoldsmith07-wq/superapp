/*
 * Safe storage for Dayward. localStorage sits behind try/catch with an
 * in-memory fallback, a retry queue for writes that failed (quota / blocked)
 * and a change callback, so a blocked, full or corrupt store never breaks the day.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardStore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function defaultBackend() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (e) { /* access itself can throw: treat as blocked */ }
    return null;
  }

  function isQuota(err) {
    if (!err) return false;
    var name = String(err.name || '');
    var code = err.code;
    return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || code === 22 || code === 1014;
  }

  function parse(raw, fallback) {
    if (typeof raw !== 'string' || raw === '') return fallback;
    try {
      var value = JSON.parse(raw);
      return value === null || value === undefined ? fallback : value;
    } catch (e) { return fallback; }
  }

  function createStore(options) {
    options = options || {};
    var backend = options.backend !== undefined ? options.backend : defaultBackend();
    var memory = {};
    var pending = {};
    var pendingCount = 0;
    var persistent = false;
    var reason = null;
    var onChange = typeof options.onChange === 'function' ? options.onChange : function () {};

    function state() { return { persistent: persistent, reason: reason, pending: pendingCount }; }
    function emit() { try { onChange(state()); } catch (e) { /* never let a notice break saving */ } }

    function enqueue(key, str) {
      if (!Object.prototype.hasOwnProperty.call(pending, key)) pendingCount += 1;
      pending[key] = str;
    }
    function dequeue(key) {
      if (Object.prototype.hasOwnProperty.call(pending, key)) { delete pending[key]; pendingCount -= 1; }
    }
    function flushPending() {
      if (!backend || !pendingCount) return { ok: pendingCount === 0, pending: pendingCount, recovered: false };
      var keys = Object.keys(pending);
      var failedWith = null;
      for (var i = 0; i < keys.length; i++) {
        try { backend.setItem(keys[i], pending[keys[i]]); dequeue(keys[i]); }
        catch (e) { failedWith = isQuota(e) ? 'quota' : 'blocked'; break; }
      }
      if (pendingCount === 0) {
        var recovered = reason !== null;
        persistent = true;
        reason = null;
        emit();
        return { ok: true, pending: 0, recovered: recovered };
      }
      reason = failedWith || reason || 'blocked';
      persistent = false;
      emit();
      return { ok: false, pending: pendingCount, recovered: false };
    }

    try {
      if (!backend) {
        reason = 'blocked';
      } else {
        var probe = '__dayward_probe__';
        backend.setItem(probe, '1');
        backend.removeItem(probe);
        persistent = true;
      }
    } catch (e) { reason = isQuota(e) ? 'quota' : 'blocked'; persistent = false; }
    if (!persistent) emit();

    return {
      get persistent() { return persistent; },
      get reason() { return reason; },
      get pending() { return pendingCount; },
      read: function (key) {
        if (Object.prototype.hasOwnProperty.call(memory, key)) return memory[key];
        if (!backend) return null;
        try { var v = backend.getItem(key); return v == null ? null : String(v); }
        catch (e) { return null; }
      },
      write: function (key, value) {
        var str = String(value);
        memory[key] = str;
        if (!backend) {
          enqueue(key, str); reason = 'blocked'; persistent = false; emit();
          return false;
        }
        try {
          backend.setItem(key, str);
          dequeue(key);
          if (pendingCount) flushPending();
          if (!persistent || reason !== null) { persistent = true; reason = null; emit(); }
          return true;
        } catch (e) {
          enqueue(key, str);
          reason = isQuota(e) ? 'quota' : 'blocked';
          persistent = false;
          emit();
          return false;
        }
      },
      remove: function (key) {
        delete memory[key];
        dequeue(key);
        if (!backend) return;
        try { backend.removeItem(key); } catch (e) { reason = isQuota(e) ? 'quota' : 'blocked'; persistent = false; emit(); }
      },
      flush: function () { return flushPending(); },
      readJSON: function (key, fallbackValue) {
        var raw = this.read(key);
        if (raw == null) return fallbackValue;
        var parsed = parse(raw, null);
        return parsed === null || parsed === undefined ? fallbackValue : parsed;
      },
      writeJSON: function (key, value) {
        var json;
        try { json = JSON.stringify(value); } catch (e) { return false; }
        if (typeof json !== 'string') return false;
        return this.write(key, json);
      }
    };
  }

  /*
   * Built-in self-test: exercises a healthy store, turns a quota fault on,
   * asserts the failed write is queued, turns the fault off and asserts the
   * queue flushes to the backend. Pure JS, no DOM, safe to call any time.
   */
  function selfTest() {
    var results = [];
    function check(name, cond) { results.push({ name: name, pass: !!cond }); }
    var fake = {
      data: {},
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(this.data, k) ? this.data[k] : null; },
      setItem: function (k, v) { this.data[k] = String(v); },
      removeItem: function (k) { delete this.data[k]; }
    };
    var full = false;
    var realSet = fake.setItem;
    fake.setItem = function (k, v) {
      if (full) { var e = new Error('quota'); e.name = 'QuotaExceededError'; throw e; }
      realSet.call(fake, k, v);
    };
    var states = [];
    var st = createStore({ backend: fake, onChange: function (s) { states.push(s); } });
    check('healthy store is persistent', st.persistent === true);
    check('write persists when healthy', st.write('selftest', '{"v":1}') === true && fake.data.selftest === '{"v":1}');
    full = true;
    check('fault on: write fails and is queued',
      st.write('selftest', '{"v":2}') === false && st.pending === 1 && st.persistent === false && st.reason === 'quota');
    check('fault on: read still serves the latest value', st.readJSON('selftest', null).v === 2);
    check('fault on: flush keeps the queue', st.flush().ok === false && st.pending === 1);
    full = false;
    var res = st.flush();
    check('fault off: flush drains the queue', res.ok === true && res.recovered === true && st.pending === 0);
    check('fault off: backend holds the queued value', fake.data.selftest === '{"v":2}' && st.persistent === true && st.reason === null);
    var failed = results.filter(function (r) { return !r.pass; });
    return { pass: results.length - failed.length, fail: failed.length, results: results };
  }

  return { createStore: createStore, parse: parse, isQuota: isQuota, selfTest: selfTest };
});
