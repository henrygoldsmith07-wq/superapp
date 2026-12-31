/*
 * Kitchen loop — the weekly loop from the food-shopping-os (Forq) build:
 * plan meals -> buy what you need -> cook and log -> waste less.
 *
 * Pure logic only: pantry inventory with expiry, pantry-aware shopping list,
 * receipts and this-week spend against a budget, cook-and-log with leftovers,
 * waste tracking, targets and a local-first store with fallback.
 * Attribution: logic ported from henrygoldsmith07-wq/food-shopping-os (MIT).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardFoodLoop = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TARGETS = { budget: 4000, kcal: 2000, protein: 120 };

  function norm(s) { return String(s == null ? '' : s).trim().toLowerCase(); }

  function isoShift(dateISO, deltaDays) {
    var d = new Date(String(dateISO) + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + deltaDays);
    return d.toISOString().slice(0, 10);
  }

  function weekStartOf(dateISO) {
    var d = new Date(String(dateISO) + 'T12:00:00Z');
    if (isNaN(d.getTime())) return '';
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  }

  function isIso(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }

  function cleanTargets(t) {
    var src = t && typeof t === 'object' ? t : {};
    var out = {};
    ['budget', 'kcal', 'protein'].forEach(function (k) {
      var v = Number(src[k]);
      out[k] = isFinite(v) && v >= 0 ? Math.round(v) : TARGETS[k];
    });
    return out;
  }

  /* ---------- pantry inventory ---------- */

  function addPantryItem(list, item) {
    var out = (list || []).slice();
    var name = String((item && item.name) || '').trim();
    if (!name) return out;
    var qty = element( item.qty, 1 );
    var expires = isIso(item.expires) ? String(item.expires) : '';
    var entry = {
      id: 'p' + (out.reduce(function (m, x) { var n = parseInt(String(x.id || '').replace(/\D/g, ''), 10); return isFinite(n) && n > m ? n : m; }, 0) + 1),
      name: name,
      qty: qty,
      unit: String((item && item.unit) || '').trim().slice(0, 12),
      expires: expires,
      cost: isFine(item.cost) ? Math.max(0, Math.round(Number(item.cost))) : 0
    };
    var at = -1;
    out.forEach(function (x, i) { if (norm(x.name) === norm(name)) at = i; });
    if (at === -1) out.push(entry);
    else {
      out[at] = {
        id: out[at].id, name: name,
        qty: Math.round((Number(out[at].qty) || 0) + entry.qty),
        unit: entry.unit || out[at].unit || '',
        expires: entry.expires || out[at].expires || '',
        cost: (Number(out[at].cost) || 0) + entry.cost
      };
    }
    return out;
  }

  function removePantryItem(list, name) {
    return (list || []).filter(function (x) { return x && norm(x.name) !== norm(name); });
  }

  function element(v, d) {
    var n = Number(v);
    return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : d;
  }

  function isFine(v) {
    var n = Number(v);
    return isFinite(n) && n >= 0;
  }

  /* Items already past their date or expiring within `days`. */
  function expiringSoon(list, todayISO, days) {
    var span = Number.isFinite(Number(days)) ? Number(days) : 3;
    var today = isIso(todayISO) ? String(todayISO) : '';
    if (!today) return [];
    return (list || []).filter(function (x) {
      return x && isIso(x.expires) && x.expires <= isoShift(today, span);
    }).sort(function (a, b) { return a.expires < b.expires ? -1 : a.expires > b.expires ? 1 : 0; });
  }

  /* ---------- pantry-aware shopping list ---------- */

  function aisleFor(name) {
    var n = norm(name);
    if (/potato|lemon|lime|onion|garlic|spinach|ginger|broccoli|pepper|cucumber|tomato|carrot|celery|mushroom|banana|berries|veg|apple|salad|lettuce|rocket|corn/.test(n)) return 'Produce';
    if (/bread|tortilla|pappardelle|noodle|pasta|fusilli|linguine|rice|pita/.test(n)) return 'Bakery';
    if (/chicken|salmon|beef|tofu|egg|chickpea|beans|lentil|tuna|prawn|pork|bacon/.test(n)) return 'Protein';
    if (/yogurt|milk|cream|parmesan|butter|halloumi|cheddar|feta|cheese/.test(n)) return 'Dairy';
    return 'Pantry';
  }

  /* Plan meals -> the ingredients still missing from the pantry. */
  function shoppingFromPlan(meals, pantry) {
    var have = {};
    (pantry || []).forEach(function (x) {
      if (!x || !x.name) return;
      var q = Number(x.qty);
      if (isFinite(q) && q <= 0) return;
      have[norm(x.name)] = true;
    });
    var seen = {}, lines = [], count = 0;
    (meals || []).forEach(function (m) {
      if (!m || !Array.isArray(m.ingredients)) return;
      m.ingredients.forEach(function (name) {
        var k = norm(name);
        if (!k || seen[k]) return;
        seen[k] = true;
        var stock = !!have[k];
        lines.push({ name: name, aisle: aisleFor(name), have: stock, buy: !stock });
        if (!stock) count++;
      });
    });
    lines.sort(function (a, b) { return (a.buy === b.buy ? 0 : a.buy ? -1 : 1) || a.aisle.localeCompare(b.aisle) || a.name.localeCompare(b.name); });
    return { lines: lines, count: count, total: lines.length };
  }

  /* ---------- receipts and budget ---------- */

  function addReceipt(receipts, entry) {
    var out = (receipts || []).slice();
    var total = Math.round(Number(entry && entry.total) || 0);
    var date = String((entry && entry.date) || '');
    if (!(total > 0) || !isIso(date)) return out;
    var n = out.reduce(function (m, r) { var k = parseInt(String(r.id || '').replace(/\D/g, ''), 10); return isFinite(k) && k > m ? k : m; }, 0);
    out.push({
      id: 'r' + (n + 1), date: date, total: total,
      store: String((entry && entry.store) || '').trim().slice(0, 40),
      lines: Array.isArray(entry && entry.lines) ? entry.lines.slice(0, 60) : []
    });
    return out;
  }

  function removeReceipt(receipts, id) {
    return (receipts || []).filter(function (r) { return r && r.id !== id; });
  }

  function spendThisWeek(receipts, weekStartISO) {
    var start = isIso(weekStartISO) ? String(weekStartISO) : '';
    if (!start) return 0;
    var end = isoShift(start, 6);
    return (receipts || []).reduce(function (s, r) {
      return r && isIso(r.date) && r.date >= start && r.date <= end ? s + Math.max(0, Math.round(Number(r.total) || 0)) : s;
    }, 0);
  }

  function budgetStatus(spent, budget) {
    var b = Number(budget); if (!isFinite(b) || b < 0) b = 0;
    var s = Number(spent); if (!isFinite(s) || s < 0) s = 0;
    return { spent: s, budget: b, left: b - s, over: s > b, pct: b ? Math.min(100, Math.round((s / b) * 100)) : 0 };
  }

  /* ---------- cook and log, leftovers ---------- */

  function logCook(log, entry) {
    var out = (log || []).slice();
    var id = String((entry && entry.recipeId) || '');
    var date = String((entry && entry.date) || '');
    if (!id || !isIso(date)) return out;
    var portions = Math.max(1, Math.round(Number(entry.portions) || 1));
    var leftover = Math.max(0, Math.round(Number(entry.leftover) || 0));
    var n = out.reduce(function (m, x) { var k = parseInt(String(x.id || '').replace(/\D/g, ''), 10); return isFinite(k) && k > m ? k : m; }, 0);
    out.push({
      id: 'c' + (n + 1), recipeId: id, date: date, portions: portions,
      leftover: leftover, kcal: Math.round(Number(entry.kcal) || 0), protein: Math.round(Number(entry.protein) || 0)
    });
    return out;
  }

  function leftoverPortions(log) {
    return (log || []).reduce(function (s, x) { return s + (x && Number(x.leftover) > 0 ? Number(x.leftover) : 0); }, 0);
  }

  /* ---------- waste tracking ---------- */

  function addWaste(list, entry) {
    var out = (list || []).slice();
    var name = String((entry && entry.name) || '').trim();
    var date = String((entry && entry.date) || '');
    if (!name || !isIso(date)) return out;
    var n = out.reduce(function (m, x) { var k = parseInt(String(x.id || '').replace(/\D/g, ''), 10); return isFinite(k) && k > m ? k : m; }, 0);
    out.push({
      id: 'w' + (n + 1), name: name, date: date,
      qty: Math.max(0, Math.round(Number(entry.qty) || 1)),
      reason: String((entry && entry.reason) || 'unused').slice(0, 24),
      cost: Math.max(0, Math.round(Number((entry && entry.cost) || 0)))
    });
    return out;
  }

  function wasteThisWeek(list, weekStartISO) {
    var start = isIso(weekStartISO) ? String(weekStartISO) : '';
    if (!start) return { count: 0, cost: 0, items: [] };
    var end = isoShift(start, 6);
    var items = (list || []).filter(function (x) { return x && isIso(x.date) && x.date >= start && x.date <= end; });
    return { count: items.length, cost: items.reduce(function (s, x) { return s + Math.max(0, Math.round(Number(x.cost) || 0)); }, 0), items: items };
  }

  /* The single thing thrown away most — only from real logs, null when empty. */
  function wasteHint(list) {
    var tally = {};
    (list || []).forEach(function (x) {
      if (!x || !x.name) return;
      var k = norm(x.name);
      tally[k] = tally[k] || { name: x.name, count: 0, cost: 0 };
      tally[k].count++; tally[k].cost += Math.max(0, Math.round(Number(x.cost) || 0));
    });
    var best = null;
    Object.keys(tally).forEach(function (k) { if (!best || tally[k].count > best.count || (tally[k].count === best.count && tally[k].cost > best.cost)) best = tally[k]; });
    return best;
  }

  /* ---------- local-first store ---------- */

  /* Wraps any storage adapters: ls = synchronous localStorage-like,
     idb = async {get, set} (IndexedDB), bc = BroadcastChannel-like.
     If idb rejects or is missing, localStorage stays canonical. */
  function createStore(opts) {
    var o = opts || {};
    var ls = o.ls || null;
    var idb = o.idb || null;
    var bc = o.bc || null;
    var key = o.key || 'dayward.v1';
    var listeners = [];
    if (bc && typeof bc.addEventListener === 'function') {
      bc.addEventListener('message', function (ev) {
        if (ev && ev.data && ev.data.type === 'dayward:save') {
          try { if (ls) ls.setItem(key, ev.data.value); } catch (e) {}
          listeners.forEach(function (fn) { try { fn(ev.data.value); } catch (e) {} });
        }
      });
    }
    function readSync() {
      try { return ls ? ls.getItem(key) : null; } catch (e) { return null; }
    }
    function writeSync(value) {
      try { if (ls) ls.setItem(key, value); } catch (e) {}
      if (idb && typeof idb.set === 'function') { try { idb.set(key, value); } catch (e) {} }
      if (bc && typeof bc.postMessage === 'function') { try { bc.postMessage({ type: 'dayward:save', value: value }); } catch (e) {} }
    }
    function load() {
      var local = readSync();
      if (local != null) return Promise.resolve(local);
      if (idb && typeof idb.get === 'function') {
        return Promise.resolve(idb.get(key)).then(function (v) { return v == null ? null : v; }).catch(function () { return null; });
      }
      return Promise.resolve(null);
    }
    function save(value) { writeSync(value); return Promise.resolve(value); }
    function subscribe(fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (x) { return x !== fn; }); }; }
    return { load: load, save: save, readSync: readSync, subscribe: subscribe };
  }

  return {
    TARGETS: TARGETS,
    cleanTargets: cleanTargets,
    weekStartOf: weekStartOf,
    isoShift: isoShift,
    addPantryItem: addPantryItem,
    removePantryItem: removePantryItem,
    expiringSoon: expiringSoon,
    shoppingFromPlan: shoppingFromPlan,
    aisleFor: aisleFor,
    addReceipt: addReceipt,
    removeReceipt: removeReceipt,
    spendThisWeek: spendThisWeek,
    budgetStatus: budgetStatus,
    logCook: logCook,
    leftoverPortions: leftoverPortions,
    addWaste: addWaste,
    wasteThisWeek: wasteThisWeek,
    wasteHint: wasteHint,
    createStore: createStore
  };
});
