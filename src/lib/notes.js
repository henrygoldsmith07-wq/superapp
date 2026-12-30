/*
 * Day notes — the memory idea from Habitz's wrapped view: one line per day,
 * kept by date and surfaced later (list by date, search across lines).
 * Pure helpers only; storage and rendering live in app.js.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardNotes = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MAX_LEN = 120;
  var ISO = /^\d{4}-\d{2}-\d{2}$/;
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function clean(text) {
    return String(text == null ? '' : text).replace(/\s+/g, ' ').trim().slice(0, MAX_LEN);
  }

  function normalise(notes) {
    var out = {};
    if (!notes || typeof notes !== 'object') return out;
    Object.keys(notes).forEach(function (k) {
      if (!ISO.test(k)) return;
      var v = clean(notes[k]);
      if (v) out[k] = v;
    });
    return out;
  }

  function setEntry(notes, iso, text) {
    var out = normalise(notes);
    if (!ISO.test(iso)) return out;
    var v = clean(text);
    if (v) out[iso] = v; else delete out[iso];
    return out;
  }

  function label(iso) {
    var p = String(iso).slice(0, 10).split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return DAY[d.getUTCDay()] + ' ' + (+p[2]) + ' ' + MON[+p[1] - 1];
  }

  function normalisePins(pins, notes) {
    var out = {};
    if (!pins || typeof pins !== 'object') return out;
    var have = notes ? normalise(notes) : null;
    Object.keys(pins).forEach(function (k) {
      if (!ISO.test(k) || !pins[k]) return;
      if (have && !have[k]) return;
      out[k] = true;
    });
    return out;
  }

  function togglePin(pins, notes, iso) {
    var out = normalisePins(pins, notes);
    if (!ISO.test(iso)) return out;
    if (out[iso]) delete out[iso]; else out[iso] = true;
    return out;
  }

  /* pinned notes come first (newest first within each group) */
  function list(notes, pinned) {
    var n = normalise(notes);
    var p = normalisePins(pinned, n);
    var keys = Object.keys(n).sort().reverse();
    var top = keys.filter(function (k) { return p[k]; });
    var rest = keys.filter(function (k) { return !p[k]; });
    return top.concat(rest).map(function (date) {
      return { date: date, text: n[date], pinned: !!p[date] };
    });
  }

  function search(notes, query, pinned) {
    var all = list(notes, pinned);
    var q = String(query == null ? '' : query).trim().toLowerCase();
    if (!q) return all;
    var words = q.split(/\s+/);
    return all.filter(function (e) {
      var hay = (e.text + ' ' + label(e.date)).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    });
  }

  function count(notes) {
    return Object.keys(normalise(notes)).length;
  }

  /* a day's 0–10 mood score becomes one of the four valence glyphs */
  function moodKey(score) {
    if (typeof score !== 'number' || !isFinite(score)) return null;
    if (score >= 6.8) return 'bright';
    if (score >= 6.0) return 'steady';
    if (score >= 5.2) return 'flat';
    return 'foggy';
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  /* notes written on this calendar day in earlier months or years, nearest first */
  function onThisDay(notes, iso) {
    var n = normalise(notes);
    var p = String(iso).slice(0, 10).split('-');
    var y = +p[0], m = +p[1], d = +p[2];
    var out = [];
    for (var yy = y; yy >= y - 5; yy--) {
      for (var mm = 12; mm >= 1; mm--) {
        if (yy === y && mm >= m) continue;
        var k = yy + '-' + pad2(mm) + '-' + pad2(d);
        if (n[k]) out.push({ date: k, text: n[k], monthsAgo: (y - yy) * 12 + (m - mm) });
      }
    }
    return out.sort(function (a, b) { return a.monthsAgo - b.monthsAgo; });
  }

  function agoLabel(months) {
    if (!(months > 0)) return 'earlier';
    if (months % 12 === 0) return (months / 12) + (months === 12 ? ' year ago' : ' years ago');
    return months + (months === 1 ? ' month ago' : ' months ago');
  }

  /* plain-text export: one dated line per note, filtered by the same search */
  function exportText(notes, query, pinned) {
    return search(notes, query, pinned).map(function (e) {
      return label(e.date) + ' — ' + e.text;
    }).join('\n');
  }

  return {
    MAX_LEN: MAX_LEN, clean: clean, normalise: normalise, setEntry: setEntry, label: label,
    list: list, search: search, count: count, moodKey: moodKey, onThisDay: onThisDay,
    agoLabel: agoLabel, exportText: exportText, normalisePins: normalisePins, togglePin: togglePin
  };
});
