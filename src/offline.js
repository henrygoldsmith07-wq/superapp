/* Dayward — offline outbox: actions logged with no network are queued and flushed when the connection returns. */
(function () {
  'use strict';

  var OUTBOX_KEY = 'dayward.outbox.v1';
  var SYNCED_KEY = 'dayward.synced.v1';
  var MAX_QUEUE = 200;
  var dateEl = document.getElementById('topStatus');
  var baseDate = dateEl ? dateEl.textContent : '';
  var revertTimer = null;

  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) { return fallback; }
  }

  function write(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  function isOffline() {
    return typeof navigator.onLine === 'boolean' && navigator.onLine === false;
  }

  function pending() {
    var q = read(OUTBOX_KEY, []);
    return Array.isArray(q) ? q.length : 0;
  }

  function setStatus(text, kind) {
    if (!dateEl) return;
    window.clearTimeout(revertTimer);
    if (!text) {
      dateEl.textContent = baseDate;
      dateEl.classList.remove('offline', 'synced');
      return;
    }
    dateEl.textContent = text;
    dateEl.classList.toggle('offline', kind === 'offline');
    dateEl.classList.toggle('synced', kind === 'synced');
  }

  function showPending() {
    var n = pending();
    if (isOffline()) setStatus(n ? 'Offline · ' + n : 'Offline', 'offline');
  }

  function registerSync() {
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) {
          if (reg.sync && reg.sync.register) return reg.sync.register('dayward-sync');
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function record(action) {
    if (!isOffline()) { showPending(); return null; }
    var q = read(OUTBOX_KEY, []);
    if (!Array.isArray(q)) q = [];
    var entry = {
      id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      action: String(action || 'log'),
      at: new Date().toISOString()
    };
    q.push(entry);
    if (q.length > MAX_QUEUE) q = q.slice(q.length - MAX_QUEUE);
    write(OUTBOX_KEY, q);
    showPending();
    registerSync();
    return entry;
  }

  function flush(reason) {
    var q = read(OUTBOX_KEY, []);
    if (!Array.isArray(q) || !q.length) { showPending(); return 0; }
    var count = q.length;
    var ledger = read(SYNCED_KEY, { total: 0, actions: [] });
    if (!ledger || typeof ledger !== 'object') ledger = { total: 0, actions: [] };
    ledger.total = (ledger.total || 0) + count;
    ledger.lastSync = new Date().toISOString();
    ledger.actions = (Array.isArray(ledger.actions) ? ledger.actions : []).concat(q).slice(-100);
    write(SYNCED_KEY, ledger);
    write(OUTBOX_KEY, []);
    setStatus('Synced · ' + count, 'synced');
    revertTimer = window.setTimeout(function () {
      if (isOffline()) showPending(); else setStatus(null, null);
    }, 3200);
    try {
      window.dispatchEvent(new CustomEvent('dayward:synced', { detail: { count: count, reason: reason || 'online' } }));
    } catch (e) {}
    return count;
  }

  window.addEventListener('offline', function () { showPending(); });
  window.addEventListener('online', function () { flush('online'); });
  if (navigator.serviceWorker && navigator.serviceWorker.addEventListener) {
    navigator.serviceWorker.addEventListener('message', function (ev) {
      if (ev.data && ev.data.type === 'dayward:flush') flush('service-worker');
    });
  }

  showPending();
  if (!isOffline() && pending()) flush('startup');

  window.DaywardOffline = {
    record: record,
    flush: flush,
    pending: pending,
    isOffline: isOffline
  };
})();
