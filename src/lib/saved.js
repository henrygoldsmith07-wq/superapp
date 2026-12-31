/*
 * Saved for later — a short list of things to come back to: links, reads, watches and things to try.
 * Pure helpers shared by the Saved screen and the tests. Items live in state.saved (dayward.v1).
 * Item shape: { id, title, url, note, type: 'link'|'read'|'watch'|'try', createdAt, done, doneAt }
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardSaved = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TYPES = [
    { key: 'link', label: 'Link' },
    { key: 'read', label: 'Read' },
    { key: 'watch', label: 'Watch' },
    { key: 'try', label: 'Try' }
  ];
  var STATUSES = ['all', 'open', 'done'];
  var SORTS = [
    { key: 'new', label: 'Newest' },
    { key: 'title', label: 'A–Z' },
    { key: 'type', label: 'Type' }
  ];
  var DAY = /^\d{4}-\d{2}-\d{2}$/;
  var MAX_ITEMS = 200;
  var MAX_TITLE = 80;
  var MAX_NOTE = 140;
  var MAX_URL = 300;
  var ORDER = { link: 0, read: 1, watch: 2, try: 3 };

  function typeByKey(key) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].key === key) return TYPES[i];
    return TYPES[0];
  }

  function typeLabel(key) { return typeByKey(key).label; }

  function collapse(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function day(v) { return typeof v === 'string' && DAY.test(v) ? v : ''; }

  function domain(url) {
    var m = String(url || '').match(/^https?:\/\/([^\/?#]+)/i);
    if (!m) return '';
    return m[1].replace(/^www\./i, '').toLowerCase();
  }

  function cleanUrl(raw) {
    var s = collapse(raw);
    if (!s) return '';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s;
    if (!/^https?:\/\//i.test(s) || /\s/.test(s)) return '';
    if (s.length > MAX_URL) s = s.slice(0, MAX_URL);
    var host = domain(s);
    if (!host || host.indexOf('.') < 0) return '';
    return s;
  }

  function cleanItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var title = collapse(raw.title).slice(0, MAX_TITLE);
    if (!title) return null;
    var done = !!raw.done;
    return {
      id: typeof raw.id === 'string' ? raw.id.slice(0, 24) : '',
      title: title,
      url: cleanUrl(raw.url),
      note: collapse(raw.note).slice(0, MAX_NOTE),
      type: typeByKey(raw.type).key,
      createdAt: day(raw.createdAt),
      done: done,
      doneAt: done ? (day(raw.doneAt) || null) : null
    };
  }

  function idNum(id) {
    var m = /^s(\d+)$/.exec(id || '');
    return m ? parseInt(m[1], 10) : 0;
  }

  function nextId(list) {
    var n = 0;
    (list || []).forEach(function (it) { n = Math.max(n, idNum(it && it.id)); });
    return 's' + (n + 1);
  }

  function normalise(list) {
    if (!Array.isArray(list)) return [];
    var seen = {};
    var max = 0;
    var out = [];
    list.forEach(function (raw) {
      var it = cleanItem(raw);
      if (it) out.push(it);
    });
    out.forEach(function (it) { if (idNum(it.id)) max = Math.max(max, idNum(it.id)); });
    out = out.map(function (it) {
      if (!it.id || seen[it.id]) { max += 1; it.id = 's' + max; }
      seen[it.id] = true;
      return it;
    });
    return out.slice(-MAX_ITEMS);
  }

  function addItem(list, input, date) {
    var base = normalise(list);
    input = input || {};
    var item = cleanItem({
      title: input.title,
      url: input.url,
      note: input.note,
      type: input.type,
      createdAt: day(date),
      done: false
    });
    if (!item) return { ok: false, error: 'Add a title so you know what it is later.', list: base };
    item.id = nextId(base);
    return { ok: true, item: item, list: base.concat([item]) };
  }

  function toggleDone(list, id, date) {
    return normalise(list).map(function (it) {
      if (it.id !== id) return it;
      var done = !it.done;
      return Object.assign({}, it, { done: done, doneAt: done ? (day(date) || it.doneAt) : null });
    });
  }

  function restoreItem(list, id) {
    return normalise(list).map(function (it) {
      return it.id === id ? Object.assign({}, it, { done: false, doneAt: null }) : it;
    });
  }

  function removeItem(list, id) {
    return normalise(list).filter(function (it) { return it.id !== id; });
  }

  function clearDone(list) {
    return normalise(list).filter(function (it) { return !it.done; });
  }

  function counts(list) {
    var out = { total: 0, open: 0, done: 0, byType: {} };
    TYPES.forEach(function (t) { out.byType[t.key] = 0; });
    (list || []).forEach(function (it) {
      out.total += 1;
      if (it.done) out.done += 1; else out.open += 1;
      if (out.byType[it.type] != null) out.byType[it.type] += 1;
    });
    return out;
  }

  function visible(list, opts) {
    opts = opts || {};
    var type = 'all';
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].key === opts.type) type = opts.type;
    var status = STATUSES.indexOf(opts.status) >= 0 ? opts.status : 'all';
    var sort = opts.sort === 'title' || opts.sort === 'type' ? opts.sort : 'new';
    var q = collapse(opts.q).toLowerCase();
    var items = (list || []).filter(function (it) {
      if (type !== 'all' && it.type !== type) return false;
      if (status === 'open' && it.done) return false;
      if (status === 'done' && !it.done) return false;
      if (q) {
        var hay = (it.title + ' ' + it.note + ' ' + it.url + ' ' + typeLabel(it.type)).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    items.sort(function (a, b) {
      if (sort === 'title') return a.title.localeCompare(b.title) || idNum(a.id) - idNum(b.id);
      if (sort === 'type') return (ORDER[a.type] - ORDER[b.type]) || a.title.localeCompare(b.title) || idNum(a.id) - idNum(b.id);
      return (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0) || idNum(b.id) - idNum(a.id);
    });
    return items;
  }

  return {
    TYPES: TYPES, STATUSES: STATUSES, SORTS: SORTS,
    typeByKey: typeByKey, typeLabel: typeLabel, domain: domain, cleanUrl: cleanUrl,
    cleanItem: cleanItem, normalise: normalise, nextId: nextId,
    addItem: addItem, toggleDone: toggleDone, restoreItem: restoreItem,
    removeItem: removeItem, clearDone: clearDone, counts: counts, visible: visible
  };
});
