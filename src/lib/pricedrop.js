/*
 * Dayward — Price-drop refunds. Pure, local, deterministic: what a price drop is
 * worth, whether the retailer's price-promise window is still open, and the
 * message to send. Amounts are pence; dates are ISO day strings (YYYY-MM-DD).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardPriceDrop = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var WINDOW_DAYS = 28;
  var MAX_PENCE = 100000;
  var DAY_MS = 86400000;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var ISO = /^\d{4}-\d{2}-\d{2}$/;

  function fmtGBP(pence) {
    var s = (Math.round(pence) / 100).toFixed(2);
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return '\u00a3' + parts.join('.');
  }

  function dayMs(iso) {
    if (!ISO.test(String(iso || ''))) return null;
    var p = String(iso).split('-');
    var t = Date.UTC(+p[0], +p[1] - 1, +p[2]);
    return Number.isFinite(t) ? t : null;
  }

  function dayDiff(fromISO, toISO) {
    var a = dayMs(fromISO), b = dayMs(toISO);
    if (a === null || b === null) return null;
    return Math.round((b - a) / DAY_MS);
  }

  function dayLabel(iso) {
    var t = dayMs(iso);
    if (t === null) return String(iso || '');
    var d = new Date(t);
    return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
  }

  // Drop maths: positive delta is money back; negative is a price that rose.
  function drop(paid, now) {
    var out = { delta: 0, drop: 0, pct: 0, kind: 'invalid' };
    if (!Number.isFinite(paid) || !Number.isFinite(now) || paid <= 0 || now < 0) return out;
    var delta = Math.round(paid - now);
    out.delta = delta;
    out.drop = delta > 0 ? delta : 0;
    out.pct = delta > 0 ? Math.round(delta / paid * 100) : 0;
    out.kind = delta > 0 ? 'drop' : delta === 0 ? 'same' : 'rise';
    return out;
  }

  // Claim window: open from the day of purchase to `days` days later, inclusive.
  function windowOpen(boughtISO, todayISO, daysWindow) {
    var span = Number.isFinite(daysWindow) && daysWindow > 0 ? Math.round(daysWindow) : WINDOW_DAYS;
    var elapsed = dayDiff(boughtISO, todayISO);
    if (elapsed === null) return { days: span, elapsed: null, left: 0, open: false, expired: false };
    return {
      days: span,
      elapsed: elapsed,
      left: Math.max(0, span - elapsed),
      open: elapsed >= 0 && elapsed <= span,
      expired: elapsed > span
    };
  }

  function check(purchase, todayISO, daysWindow) {
    var p = purchase || {};
    var paid = Number.isFinite(p.paid) ? Math.round(p.paid) : 0;
    var now = Number.isFinite(p.now) ? Math.round(p.now) : paid;
    var d = drop(paid, now);
    var w = windowOpen(p.date, todayISO, Number.isFinite(p.window) ? p.window : daysWindow);
    return {
      id: p.id || '',
      merchant: p.merchant || '',
      item: p.item || '',
      date: p.date || '',
      paid: paid,
      now: now,
      delta: d.delta,
      drop: d.drop,
      pct: d.pct,
      kind: d.kind,
      days: w.days,
      elapsed: w.elapsed,
      left: w.left,
      open: w.open,
      expired: w.expired,
      claimable: w.open && d.kind === 'drop'
    };
  }

  // Plain message to send the retailer; empty when there is nothing to claim.
  function claimText(purchase, todayISO, daysWindow) {
    var c = check(purchase, todayISO, daysWindow);
    if (!c.claimable) return '';
    var shop = String(c.merchant || '').trim() || 'the retailer';
    var item = String(c.item || '').trim() || 'this item';
    var when = c.elapsed === 0 ? 'today' : c.elapsed + ' days later';
    var tail = c.left === 0 ? 'the last day of the ' + c.days + '-day window' : c.left + ' of ' + c.days + ' days left';
    return 'Hi ' + shop + ', I paid ' + fmtGBP(c.paid) + ' for ' + item + ' on ' + dayLabel(c.date) +
      '. It is now ' + fmtGBP(c.now) + ' \u2014 ' + fmtGBP(c.drop) + ' (' + c.pct + '%) less, ' + when +
      '. Please refund the ' + fmtGBP(c.drop) + ' difference under your price promise (' + tail + ').';
  }

  function summary(list, todayISO, daysWindow) {
    var rows = (list || []).map(function (p) { return check(p, todayISO, daysWindow); });
    var claims = rows.filter(function (r) { return r.claimable; });
    var back = claims.reduce(function (s, r) { return s + r.drop; }, 0);
    var soonest = claims.slice().sort(function (a, b) { return a.left - b.left || b.drop - a.drop; })[0] || null;
    return {
      tracked: rows.length,
      claims: claims.length,
      back: back,
      open: rows.filter(function (r) { return r.open; }).length,
      rows: rows,
      soonest: soonest
    };
  }

  function cleanStr(v, max) {
    return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';
  }

  function moneyInt(v) {
    return Number.isFinite(v) && v > 0 && v <= MAX_PENCE ? Math.round(v) : 0;
  }

  function normalise(list) {
    if (!Array.isArray(list)) return [];
    var out = [], seen = {};
    list.forEach(function (raw) {
      if (!raw || typeof raw !== 'object') return;
      var paid = moneyInt(raw.paid);
      if (!paid || !ISO.test(String(raw.date || ''))) return;
      var id = cleanStr(raw.id, 24) || 'pd' + (out.length + 1);
      while (seen[id]) id = id + 'x';
      seen[id] = true;
      var row = {
        id: id,
        merchant: cleanStr(raw.merchant, 24) || 'Shop',
        item: cleanStr(raw.item, 40) || 'Purchase',
        paid: paid,
        now: moneyInt(raw.now) || paid,
        date: String(raw.date)
      };
      if (Number.isFinite(raw.window) && raw.window > 0) row.window = Math.min(60, Math.round(raw.window));
      out.push(row);
    });
    return out.slice(0, 40);
  }

  function addEntry(list, entry, todayISO) {
    var e = Object.assign({ date: todayISO }, entry || {});
    return normalise((list || []).concat([e]));
  }

  function setNow(list, id, pence) {
    if (!Number.isFinite(pence) || pence <= 0 || pence > MAX_PENCE) return (list || []).slice();
    var v = Math.round(pence);
    return (list || []).map(function (p) { return p.id === id ? Object.assign({}, p, { now: v }) : p; });
  }

  function removeEntry(list, id) {
    return (list || []).filter(function (p) { return p.id !== id; });
  }

  return {
    WINDOW_DAYS: WINDOW_DAYS, MAX_PENCE: MAX_PENCE,
    fmtGBP: fmtGBP, dayDiff: dayDiff, dayLabel: dayLabel,
    drop: drop, windowOpen: windowOpen, check: check, claimText: claimText, summary: summary,
    normalise: normalise, addEntry: addEntry, setNow: setNow, removeEntry: removeEntry
  };
});
