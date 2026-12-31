/*
 * Storage helpers — IndexedDB as the canonical copy of dayward.v1 with a
 * localStorage fallback, a BroadcastChannel so two tabs stay in step, and a
 * recovery notice when saved data cannot be read.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardDb = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DB_NAME = 'dayward';
  var STORE = 'kv';
  var KEY = 'dayward.v1';

  function memoryBackend() {
    var mem = {};
    return {
      get: function (k) { return Promise.resolve(Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null); },
      set: function (k, v) { mem[k] = v; return Promise.resolve(true); }
    };
  }

  function idbBackend(idb) {
    if (!idb) return null;
    function open() {
      return new Promise(function (res) {
        var req = idb.open(DB_NAME, 1);
        req.onupgradeneeded = function () { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); };
        req.onsuccess = function () { res(req.result); };
        req.onerror = function () { res(null); };
      });
    }
    return {
      get: function (k) {
        return open().then(function (db) {
          return new Promise(function (res) {
            if (!db) return res(null);
            try {
              var g = db.transaction(STORE, 'readonly').objectStore(STORE).get(k);
              g.onsuccess = function () { res(g.result === undefined ? null : g.result); };
              g.onerror = function () { res(null); };
            } catch (e) { res(null); }
          });
        });
      },
      set: function (k, v) {
        return open().then(function (db) {
          return new Promise(function (res) {
            if (!db) return res(false);
            try {
              var tx = db.transaction(STORE, 'readwrite');
              tx.objectStore(STORE).put(v, k);
              tx.oncomplete = function () { res(true); };
              tx.onerror = function () { res(false); };
            } catch (e) { res(false); }
          });
        });
      }
    };
  }

  function recoveryNotice(raw) {
    if (raw === null || raw === undefined || raw === '') return '';
    try {
      var p = JSON.parse(raw);
      if (p && typeof p === 'object') return '';
    } catch (e) {
      return 'Saved data could not be read — Dayward started fresh and kept a copy.';
    }
    return 'Saved data could not be read — Dayward started fresh and kept a copy.';
  }

  function create(opts) {
    opts = opts || {};
    var ls = opts.localStorage || null;
    var BC = opts.BroadcastChannel || null;
    var backend = idbBackend(opts.indexedDB) || memoryBackend();
    var listeners = [];

    function readLocal() { try { return ls ? ls.getItem(KEY) : null; } catch (e) { return null; } }
    function writeLocal(s) { try { if (ls) ls.setItem(KEY, s); return true; } catch (e) { return false; } }
    function broadcast(json) {
      if (!BC) return;
      try { var ch = new BC('dayward'); ch.postMessage(json); ch.close(); } catch (e) {}
    }
    function save(json) { writeLocal(json); broadcast(json); return backend.set(KEY, json); }
    function load() { return backend.get(KEY).then(function (v) { return v || readLocal(); }); }
    function watch(fn) {
      listeners.push(fn);
      if (BC) {
        try {
          var ch = new BC('dayward');
          ch.onmessage = function (ev) { if (ev && ev.data && typeof ev.data === 'string') fn(ev.data); };
        } catch (e) {}
      }
      return function () { listeners = listeners.filter(function (f) { return f !== fn; }); };
    }

    return { readLocal: readLocal, writeLocal: writeLocal, save: save, load: load, watch: watch, backend: backend };
  }

  return { DB_NAME: DB_NAME, STORE: STORE, KEY: KEY, create: create, recoveryNotice: recoveryNotice, memoryBackend: memoryBackend };
});
