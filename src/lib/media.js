/*
 * Dayward — Media log: films and series.
 * Pure helpers shared by the Media screen and the tests.
 *
 * An entry is { id, title, year, type, status, rating, note, added }:
 *   type    'film' | 'series'
 *   status  'watching' | 'watched' | 'want'
 *   rating  0 (unrated) … 5, whole or half stars
 *   year    release year, or null when unknown
 *   added   YYYY-MM-DD the row was logged
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMedia = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TYPES = ['film', 'series'];
  var STATUSES = ['watching', 'watched', 'want'];
  var TYPE_LABEL = { film: 'Film', series: 'Series' };
  var STATUS_LABEL = { watching: 'Watching', watched: 'Watched', want: 'Want to watch' };
  var MAX_TITLE = 120;
  var MAX_NOTE = 280;
  var DAY = /^\d{4}-\d{2}-\d{2}$/;
  var SORTS = ['recent', 'rating', 'title', 'year'];

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

  function cleanTitle(v) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE);
  }

  function cleanNote(v) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, MAX_NOTE);
  }

  function cleanYear(v) {
    var n = typeof v === 'string' && v.trim() ? Number(v) : v;
    if (!Number.isFinite(n)) return null;
    n = Math.round(n);
    if (n < 1888 || n > 2100) return null;
    return n;
  }

  function clampRating(v) {
    var n = Number(v);
    if (!Number.isFinite(n)) return 0;
    n = Math.round(n * 2) / 2;
    return Math.max(0, Math.min(5, n));
  }

  function validType(v) { return TYPES.indexOf(v) >= 0 ? v : 'film'; }
  function validStatus(v) { return STATUSES.indexOf(v) >= 0 ? v : 'want'; }

  function cleanEntry(e) {
    if (!isObj(e)) return null;
    var title = cleanTitle(e.title);
    if (!title) return null;
    return {
      id: typeof e.id === 'string' && e.id ? e.id.slice(0, 60) : '',
      title: title,
      year: cleanYear(e.year),
      type: validType(e.type),
      status: validStatus(e.status),
      rating: clampRating(e.rating),
      note: cleanNote(e.note),
      added: DAY.test(e.added || '') ? e.added : ''
    };
  }

  // Keep the well-formed rows, drop the rest. Ids are preserved so rates/removes stay stable.
  function normalise(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    list.forEach(function (e) {
      var c = cleanEntry(e);
      if (!c) return;
      if (!c.id) c.id = '';
      out.push(c);
    });
    return assignIds(out);
  }

  function assignIds(list) {
    var used = {};
    list.forEach(function (e) { if (e.id) used[e.id] = true; });
    var n = 1;
    list.forEach(function (e) {
      if (e.id) return;
      while (used['m' + n]) n += 1;
      e.id = 'm' + n;
      used[e.id] = true;
    });
    return list;
  }

  function nextId(list) {
    var used = {};
    (list || []).forEach(function (e) { if (e && e.id) used[e.id] = true; });
    var n = (list || []).length + 1;
    while (used['m' + n]) n += 1;
    return 'm' + n;
  }

  // Add a row. Returns { list, item } — item is null when the title is empty.
  function addItem(list, entry, today) {
    var base = normalise(list).slice();
    var c = cleanEntry(entry);
    if (!c) return { list: base, item: null };
    c.id = nextId(base);
    if (!c.added) c.added = DAY.test(today || '') ? today : '';
    base.push(c);
    return { list: base, item: c };
  }

  function indexOf(list, id) {
    for (var i = 0; i < (list || []).length; i++) if (list[i].id === id) return i;
    return -1;
  }

  function rate(list, id, rating) {
    return (list || []).map(function (e) {
      if (e.id !== id) return e;
      var next = Object.assign({}, e);
      next.rating = clampRating(rating);
      if (next.status === 'want' && next.rating > 0) next.status = 'watching';
      return next;
    });
  }

  function setStatus(list, id, status) {
    if (STATUSES.indexOf(status) < 0) return (list || []).slice();
    return (list || []).map(function (e) {
      if (e.id !== id) return e;
      return Object.assign({}, e, { status: status });
    });
  }

  function removeItem(list, id) {
    return (list || []).filter(function (e) { return e.id !== id; });
  }

  // Filters: type 'all' | 'film' | 'series'; status 'all' | 'watching' | 'watched' | 'want'.
  function filterItems(list, filter) {
    var f = filter || {};
    var type = TYPES.indexOf(f.type) >= 0 ? f.type : 'all';
    var status = STATUSES.indexOf(f.status) >= 0 ? f.status : 'all';
    return (list || []).filter(function (e) {
      if (type !== 'all' && e.type !== type) return false;
      if (status !== 'all' && e.status !== status) return false;
      return true;
    });
  }

  function cmpText(a, b) {
    var x = a.title.toLowerCase(), y = b.title.toLowerCase();
    return x < y ? -1 : x > y ? 1 : 0;
  }

  // Sorts: recent (newest added first), rating (highest first, unrated last),
  // title (A→Z), year (newest release first, unknown last). Ties fall back to title.
  function sortItems(list, by) {
    var rows = (list || []).slice();
    var key = SORTS.indexOf(by) >= 0 ? by : 'recent';
    rows.sort(function (a, b) {
      if (key === 'rating') {
        var ra = a.rating || 0, rb = b.rating || 0;
        if (ra !== rb) return rb - ra;
        return cmpText(a, b);
      }
      if (key === 'title') return cmpText(a, b);
      if (key === 'year') {
        var ya = a.year == null ? -1 : a.year, yb = b.year == null ? -1 : b.year;
        if (ya !== yb) return yb - ya;
        return cmpText(a, b);
      }
      var da = a.added || '', db = b.added || '';
      if (da !== db) return da < db ? 1 : -1;
      return cmpText(a, b);
    });
    return rows;
  }

  function countsByType(list) {
    var out = { film: 0, series: 0 };
    (list || []).forEach(function (e) {
      if (out[e.type] != null) out[e.type] += 1;
    });
    return out;
  }

  function countsByStatus(list) {
    var out = { watching: 0, watched: 0, want: 0 };
    (list || []).forEach(function (e) {
      if (out[e.status] != null) out[e.status] += 1;
    });
    return out;
  }

  // The screen's anchor: watched films + watched series, plus the rest of the numbers.
  function stats(list) {
    var rows = list || [];
    var types = countsByType(rows);
    var statuses = countsByStatus(rows);
    var rated = rows.filter(function (e) { return e.rating > 0; });
    var sum = rated.reduce(function (s, e) { return s + e.rating; }, 0);
    var watchedRated = rows.filter(function (e) { return e.rating > 0; });
    return {
      total: rows.length,
      films: types.film,
      series: types.series,
      watched: statuses.watched,
      watching: statuses.watching,
      want: statuses.want,
      watchedFilms: rows.filter(function (e) { return e.status === 'watched' && e.type === 'film'; }).length,
      watchedSeries: rows.filter(function (e) { return e.status === 'watched' && e.type === 'series'; }).length,
      rated: rated.length,
      avgRating: rated.length ? Math.round(sum / rated.length * 10) / 10 : 0,
      best: bestRated(rows),
      hours: null
    };
  }

  function bestRated(list) {
    var best = null;
    (list || []).forEach(function (e) {
      if (!(e.rating > 0)) return;
      if (!best || e.rating > best.rating) best = e;
    });
    return best;
  }

  // Group a filtered list by status in screen order: Watching → Want → Watched.
  function groupByStatus(list) {
    var order = ['watching', 'want', 'watched'];
    return order.map(function (status) {
      return { status: status, label: STATUS_LABEL[status], items: (list || []).filter(function (e) { return e.status === status; }) };
    }).filter(function (g) { return g.items.length > 0; });
  }

  return {
    TYPES: TYPES, STATUSES: STATUSES, TYPE_LABEL: TYPE_LABEL, STATUS_LABEL: STATUS_LABEL, SORTS: SORTS,
    cleanTitle: cleanTitle, cleanNote: cleanNote, cleanYear: cleanYear, clampRating: clampRating,
    normalise: normalise, addItem: addItem, rate: rate, setStatus: setStatus, removeItem: removeItem,
    filterItems: filterItems, sortItems: sortItems, countsByType: countsByType, countsByStatus: countsByStatus,
    stats: stats, bestRated: bestRated, groupByStatus: groupByStatus, indexOf: indexOf
  };
});
