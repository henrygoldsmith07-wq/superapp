/*
 * Kitchen module — the weekly loop behind Food: pantry stock with use-by dates,
 * the shopping list the plan needs after the pantry is taken off, receipts and
 * this week's spend against a budget, waste tracking, and nutrition targets
 * measured from real logs. Pure logic; the state lives in dayward.v1.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardKitchen = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MAX_PANTRY = 120;
  var MAX_RECEIPTS = 60;
  var MAX_WASTE = 120;
  var SOON_DAYS = 3;

  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoOk(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v); }
  function isoAdd(iso, days) {
    var p = String(iso || '').split('-');
    var t = Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1);
    var d = new Date(t + (Number(days) || 0) * 86400000);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function dayDiff(a, b) {
    var pa = String(a || '').split('-'), pb = String(b || '').split('-');
    var ta = Date.UTC(+pa[0], (+pa[1] || 1) - 1, +pa[2] || 1), tb = Date.UTC(+pb[0], (+pb[1] || 1) - 1, +pb[2] || 1);
    return Math.round((tb - ta) / 86400000);
  }
  function slug(s) { return clean(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }
  function num(v, lo, hi) { v = Number(v); if (!isFinite(v)) return null; return Math.max(lo, Math.min(hi, v)); }

  /* ---------------- pantry ---------------- */
  function normalisePantry(items) {
    if (!Array.isArray(items)) return [];
    var seen = {}, out = [];
    items.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var name = clean(it.name).slice(0, 50);
      if (!name) return;
      var key = name.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      var qty = num(it.qty, 0, 999);
      out.push({
        id: slug(name) || ('p' + out.length),
        name: name,
        qty: qty === null ? 1 : Math.round(qty * 100) / 100,
        unit: clean(it.unit).slice(0, 12) || 'x',
        expiresOn: isoOk(it.expiresOn) ? it.expiresOn : '',
        addedOn: isoOk(it.addedOn) ? it.addedOn : ''
      });
    });
    return out.slice(0, MAX_PANTRY);
  }

  function addPantry(items, input, todayISO) {
    var list = normalisePantry(items);
    var name = clean(input && input.name).slice(0, 50);
    if (!name) return list;
    var key = name.toLowerCase();
    var found = list.filter(function (x) { return x.name.toLowerCase() === key; })[0];
    var qty = num(input.qty, 0, 999);
    if (qty === null) qty = 1;
    if (found) {
      found.qty = Math.round((found.qty + qty) * 100) / 100;
      if (isoOk(input.expiresOn)) found.expiresOn = input.expiresOn;
      return list;
    }
    list.unshift({ id: slug(name) || ('p' + list.length), name: name, qty: Math.round(qty * 100) / 100, unit: clean(input.unit).slice(0, 12) || 'x', expiresOn: isoOk(input.expiresOn) ? input.expiresOn : '', addedOn: isoOk(todayISO) ? todayISO : '' });
    return normalisePantry(list);
  }

  function removePantry(items, id) {
    return normalisePantry(items).filter(function (x) { return x.id !== id; });
  }

  function usePantry(items, id, amount) {
    var list = normalisePantry(items);
    var n = num(amount, 0, 999);
    return list.map(function (x) {
      if (x.id !== id) return x;
      var left = x.qty - (n === null ? 1 : n);
      return left <= 0 ? null : Object.assign({}, x, { qty: Math.round(left * 100) / 100 });
    }).filter(Boolean);
  }

  /* -1 = expired, 0..SOON_DAYS = soon, null = fine or no date */
  function freshState(item, todayISO) {
    if (!item || !isoOk(item.expiresOn) || !isoOk(todayISO)) return 'fresh';
    var d = dayDiff(todayISO, item.expiresOn);
    if (d < 0) return 'expired';
    if (d <= SOON_DAYS) return 'soon';
    return 'fresh';
  }

  function daysLeft(item, todayISO) {
    if (!item || !isoOk(item.expiresOn) || !isoOk(todayISO)) return null;
    return dayDiff(todayISO, item.expiresOn);
  }

  function expiring(items, todayISO, days) {
    var within = days === undefined ? SOON_DAYS : Number(days);
    return normalisePantry(items).filter(function (x) {
      var l = daysLeft(x, todayISO);
      return l !== null && l >= 0 && l <= within;
    }).sort(function (a, b) { return daysLeft(a, todayISO) - daysLeft(b, todayISO); });
  }

  function expired(items, todayISO) {
    return normalisePantry(items).filter(function (x) { return freshState(x, todayISO) === 'expired'; });
  }

  /* ---------------- plan minus pantry = the real shopping list ---------------- */
  function haves(pantryItems) {
    var set = {};
    normalisePantry(pantryItems).forEach(function (p) { if (p.qty > 0) set[p.name.toLowerCase()] = (set[p.name.toLowerCase()] || 0) + p.qty; });
    return set;
  }

  function shoppingFromPlan(planLines, pantryItems) {
    var have = haves(pantryItems);
    var out = [], covered = 0;
    (Array.isArray(planLines) ? planLines : []).forEach(function (line) {
      var name = clean(line && line.name);
      if (!name) return;
      var key = name.toLowerCase();
      var need = num(line.qty, 0, 999) === null ? 1 : num(line.qty, 0, 999);
      if (have[key]) {
        var used = Math.min(have[key], need);
        have[key] -= used;
        need = Math.round((need - used) * 100) / 100;
        if (need <= 0) { covered++; return; }
      }
      out.push({ name: name, qty: need, aisle: clean(line.aisle) });
    });
    return { lines: out, covered: covered };
  }

  /* ---------------- receipts and this week's spend ---------------- */
  function parseReceipt(text) {
    if (typeof text !== 'string') return { items: [], total: 0, merchant: '' };
    var lines = text.split(/\r?\n/).map(clean).filter(Boolean);
    var items = [];
    var declared = null;
    lines.forEach(function (l, i) {
      if (/^(subtotal|sub-total|total|amount due|balance|card|visa|mastercard|cash|change)\b/i.test(l)) {
        var tm = l.match(/(\d+(?:\.\d{1,2})?)\s*$/);
        if (/^total/i.test(l) && tm) declared = parseFloat(tm[1]);
        return;
      }
      var m = l.match(/^(\d+)\s*[x×]\s*(.+?)\s+(?:£|\$|€)?\s*(\d+(?:\.\d{1,2})?)\s*$/i)
        || l.match(/^(.+?)\s+(?:£|\$|€)\s*(\d+(?:\.\d{1,2})?)\s*$/)
        || l.match(/^(.+?)\s+(\d+\.\d{2})\s*$/);
      if (!m) return;
      var qty, name, price;
      if (m.length === 4) { qty = parseInt(m[1], 10); name = clean(m[2]); price = parseFloat(m[3]); }
      else { qty = 1; name = clean(m[1]); price = parseFloat(m[2]); }
      if (!name || name.length < 2 || !isFinite(price)) return;
      items.push({ name: name.slice(0, 50), qty: qty, price: Math.round(price * 100) / 100 });
    });
    var total = Math.round(items.reduce(function (s, x) { return s + x.price; }, 0) * 100) / 100;
    if (declared !== null && Math.abs(declared - total) > 0.02) total = Math.round(declared * 100) / 100;
    return { items: items, total: total, merchant: (lines[0] || '').slice(0, 40) };
  }

  function normaliseReceipts(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (r) { return r && typeof r === 'object' && Array.isArray(r.items); }).slice(0, MAX_RECEIPTS).map(function (r) {
      var items = r.items.filter(function (x) { return x && clean(x.name); }).map(function (x) {
        return { name: clean(x.name).slice(0, 50), qty: num(x.qty, 0, 999) || 1, price: Math.max(0, Math.round((Number(x.price) || 0) * 100) / 100) };
      });
      var total = Math.round(items.reduce(function (s, x) { return s + x.price; }, 0) * 100) / 100;
      return { id: typeof r.id === 'string' && r.id ? r.id : ('r' + Math.random().toString(36).slice(2, 8)), date: isoOk(r.date) ? r.date : '', merchant: clean(r.merchant).slice(0, 40) || 'Shop', items: items, total: total };
    });
  }

  function weekOf(receipts, weekStartISO) {
    if (!isoOk(weekStartISO)) return [];
    var end = isoAdd(weekStartISO, 7);
    return normaliseReceipts(receipts).filter(function (r) { return isoOk(r.date) && r.date >= weekStartISO && r.date < end; });
  }

  function weekSpend(receipts, weekStartISO) {
    return Math.round(weekOf(receipts, weekStartISO).reduce(function (s, r) { return s + r.total; }, 0) * 100) / 100;
  }

  function budgetState(spend, budget) {
    var b = num(budget, 0, 100000);
    if (b === null || b <= 0) return { spend: spend, budget: null, left: null, over: false, pct: null };
    var left = Math.round((b - spend) * 100) / 100;
    return { spend: spend, budget: b, left: left, over: left < 0, pct: Math.max(0, Math.min(100, Math.round((spend / b) * 100))) };
  }

  /* ---------------- waste ---------------- */
  function addWaste(list, entry, todayISO) {
    var arr = Array.isArray(list) ? list.slice(-MAX_WASTE) : [];
    var name = clean(entry && entry.name).slice(0, 50);
    if (!name) return arr;
    arr.push({ id: slug(name) + '-' + (isoOk(todayISO) ? todayISO.replace(/-/g, '') : 'x'), name: name, qty: num(entry.qty, 0, 999) || 1, value: Math.round((Number(entry.value) || 0) * 100) / 100, date: isoOk(todayISO) ? todayISO : '' });
    return arr.slice(-MAX_WASTE);
  }

  function wasteSummary(list, days) {
    var arr = Array.isArray(list) ? list : [];
    var cutoff = days ? this : null;
    var byName = {};
    var total = 0, count = 0;
    arr.forEach(function (w) {
      if (!w || !w.name) return;
      var k = w.name.toLowerCase();
      byName[k] = byName[k] || { name: w.name, count: 0, value: 0 };
      byName[k].count += 1;
      byName[k].value += Number(w.value) || 0;
      total += Number(w.value) || 0;
      count += 1;
    });
    var top = Object.keys(byName).map(function (k) { return byName[k]; }).sort(function (a, b) { return b.count - a.count || b.value - a.value; }).slice(0, 5);
    return { count: count, value: Math.round(total * 100) / 100, top: top };
  }

  function wasteLine(summary) {
    if (!summary || !summary.count) return '';
    var t = summary.top[0];
    var times = t.count === 1 ? 'once' : t.count + ' times';
    return 'You throw away ' + t.name + ' most — ' + times + ' · £' + summary.value.toFixed(2) + ' in the last ' + summary.count + ' waste logs.';
  }

  /* ---------------- targets from real logs ---------------- */
  function normaliseTargets(t) {
    t = t && typeof t === 'object' ? t : {};
    return {
      budget: num(t.budget, 1, 100000) === null ? 40 : Math.round(num(t.budget, 1, 100000) * 100) / 100,
      kcal: num(t.kcal, 800, 6000) === null ? 2000 : Math.round(num(t.kcal, 800, 6000)),
      protein: num(t.protein, 20, 400) === null ? 120 : Math.round(num(t.protein, 20, 400))
    };
  }

  function progress(entries, targets, todayISO) {
    var t = normaliseTargets(targets);
    var kcal = 0, protein = 0, n = 0;
    (Array.isArray(entries) ? entries : []).forEach(function (e) {
      if (!e || (isoOk(todayISO) && e.date !== todayISO)) return;
      kcal += Number(e.kcal) || 0; protein += Number(e.protein) || 0; n++;
    });
    return {
      kcal: kcal, protein: protein, count: n,
      kcalPct: Math.round((kcal / t.kcal) * 100), proteinPct: Math.round((protein / t.protein) * 100),
      kcalLeft: t.kcal - kcal, proteinLeft: t.protein - protein,
      targets: t
    };
  }

  return {
    MAX_PANTRY: MAX_PANTRY, SOON_DAYS: SOON_DAYS,
    isoAdd: isoAdd, dayDiff: dayDiff, normalisePantry: normalisePantry, addPantry: addPantry, removePantry: removePantry,
    usePantry: usePantry, freshState: freshState, daysLeft: daysLeft, expiring: expiring, expired: expired,
    shoppingFromPlan: shoppingFromPlan, parseReceipt: parseReceipt, normaliseReceipts: normaliseReceipts,
    weekOf: weekOf, weekSpend: weekSpend, budgetState: budgetState, addWaste: addWaste, wasteSummary: wasteSummary,
    wasteLine: wasteLine, normaliseTargets: normaliseTargets, progress: progress
  };
});
