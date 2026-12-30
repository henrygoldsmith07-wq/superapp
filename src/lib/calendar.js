/*
 * Ported from Solstice Calendar (github.com/henrygoldsmith07-wq/solstice-calendar, commit a2b92e5).
 * Date maths: js/util.js (pad2, ymdOf, fromYMD, addDays, diffDays, dowOf, addMonths, startOfWeek, startOfMonth).
 * Month grid: js/views.js renderMonth (first, daysInMonth, offset, rows, days).
 * Local dates only; weekStart defaults to 1 (Monday) for this app.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardCalendar = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MONTHS_S = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DOWS_S = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var DOWS_M = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  function pad2(n) { return String(n).padStart(2, '0'); }

  function ymdOf(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function fromYMD(s) {
    var p = String(s).slice(0, 10).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function addDays(s, n) {
    var d = fromYMD(s);
    d.setDate(d.getDate() + n);
    return ymdOf(d);
  }

  function diffDays(a, b) {
    return Math.round((fromYMD(b).getTime() - fromYMD(a).getTime()) / 86400000);
  }

  function dowOf(s) { return fromYMD(s).getDay(); }

  function addMonths(s, n) {
    var d = fromYMD(s), day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
    return ymdOf(d);
  }

  function startOfWeek(s, ws) {
    var w = ws == null ? 1 : ws;
    return addDays(s, -((dowOf(s) - w + 7) % 7));
  }

  function startOfMonth(s) { return s.slice(0, 7) + '-01'; }

  function daysInMonth(ym) {
    return new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0).getDate();
  }

  /* solstice renderMonth: first = startOfWeek(startOfMonth(anchor), ws);
     offset = diffDays(first, startOfMonth(anchor)); rows = ceil((offset + dim) / 7) */
  function monthMatrix(anchor, ws) {
    var w = ws == null ? 1 : ws;
    var start = startOfMonth(anchor);
    var ym = start.slice(0, 7);
    var first = startOfWeek(start, w);
    var dim = daysInMonth(ym);
    var offset = diffDays(first, start);
    var rows = Math.ceil((offset + dim) / 7);
    var days = [];
    for (var i = 0; i < rows * 7; i++) days.push(addDays(first, i));
    return { ym: ym, first: first, offset: offset, rows: rows, dim: dim, days: days };
  }

  function monthDowLabels(ws) {
    var w = ws == null ? 1 : ws;
    var out = [];
    for (var i = 0; i < 7; i++) out.push(DOWS_S[(w + i) % 7]);
    return out;
  }

  function monthName(ym) { return MONTHS[Number(ym.slice(5, 7)) - 1]; }
  function monthShort(ym) { return MONTHS_S[Number(ym.slice(5, 7)) - 1]; }

  function fmtDayLong(s) {
    var d = fromYMD(s);
    return DOWS_S[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS_S[d.getMonth()] + ' ' + d.getFullYear();
  }

  return {
    MONTHS: MONTHS, MONTHS_S: MONTHS_S, DOWS_S: DOWS_S, DOWS_M: DOWS_M,
    pad2: pad2, ymdOf: ymdOf, fromYMD: fromYMD, addDays: addDays, diffDays: diffDays,
    dowOf: dowOf, addMonths: addMonths, startOfWeek: startOfWeek, startOfMonth: startOfMonth,
    daysInMonth: daysInMonth, monthMatrix: monthMatrix, monthDowLabels: monthDowLabels,
    monthName: monthName, monthShort: monthShort, fmtDayLong: fmtDayLong
  };
});

