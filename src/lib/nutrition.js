/*
 * Nutrition module — a small local food table (per 100 g), barcode check-digit
 * validation with offline lookup, portion maths in g / oz / serving, quick
 * logging, supplement logging with streaks, body-weight trend, and the day's
 * totals against targets. Pure logic; the rows live in dayward.v1.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardNutrition = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var OZ = 28.3495;

  /* name, kcal/100g, protein, carbs, fat, typical serving in g */
  var FOODS = [
    { id: 'oats', name: 'Oats', kcal: 389, p: 17, c: 66, f: 7, serving: 50 },
    { id: 'milk-semi', name: 'Semi-skimmed milk', kcal: 47, p: 3.4, c: 4.8, f: 1.7, serving: 200 },
    { id: 'greek-yogurt', name: 'Greek yogurt (0%)', kcal: 57, p: 10, c: 4, f: 0.4, serving: 150 },
    { id: 'egg', name: 'Egg, large', kcal: 143, p: 12.6, c: 0.7, f: 9.5, serving: 60 },
    { id: 'chicken-breast', name: 'Chicken breast', kcal: 165, p: 31, c: 0, f: 3.6, serving: 150 },
    { id: 'beef-mince', name: 'Beef mince (5%)', kcal: 137, p: 21, c: 0, f: 5, serving: 125 },
    { id: 'salmon', name: 'Salmon fillet', kcal: 208, p: 20, c: 0, f: 13, serving: 130 },
    { id: 'tuna-tin', name: 'Tuna in water (drained)', kcal: 116, p: 26, c: 0, f: 1, serving: 100 },
    { id: 'tofu', name: 'Firm tofu', kcal: 144, p: 17, c: 3, f: 9, serving: 150 },
    { id: 'chickpeas', name: 'Chickpeas, cooked', kcal: 164, p: 8.9, c: 27, f: 2.6, serving: 120 },
    { id: 'lentils', name: 'Red lentils, cooked', kcal: 116, p: 9, c: 20, f: 0.4, serving: 120 },
    { id: 'black-beans', name: 'Black beans, cooked', kcal: 132, p: 8.9, c: 24, f: 0.5, serving: 120 },
    { id: 'rice-white', name: 'White rice, cooked', kcal: 130, p: 2.7, c: 28, f: 0.3, serving: 150 },
    { id: 'rice-brown', name: 'Brown rice, cooked', kcal: 123, p: 2.7, c: 26, f: 1, serving: 150 },
    { id: 'pasta', name: 'Pasta, cooked', kcal: 158, p: 5.8, c: 31, f: 0.9, serving: 180 },
    { id: 'potato', name: 'Potato, boiled', kcal: 87, p: 2, c: 20, f: 0.1, serving: 200 },
    { id: 'sweet-potato', name: 'Sweet potato, baked', kcal: 90, p: 2, c: 21, f: 0.2, serving: 200 },
    { id: 'bread-whole', name: 'Wholemeal bread', kcal: 247, p: 13, c: 41, f: 3.4, serving: 40 },
    { id: 'pasta-dry', name: 'Pasta, dry', kcal: 359, p: 13, c: 74, f: 1.5, serving: 80 },
    { id: 'banana', name: 'Banana', kcal: 89, p: 1.1, c: 23, f: 0.3, serving: 120 },
    { id: 'apple', name: 'Apple', kcal: 52, p: 0.3, c: 14, f: 0.2, serving: 150 },
    { id: 'berries', name: 'Frozen berries', kcal: 48, p: 1, c: 9, f: 0.3, serving: 100 },
    { id: 'avocado', name: 'Avocado', kcal: 160, p: 2, c: 9, f: 15, serving: 80 },
    { id: 'olive-oil', name: 'Olive oil', kcal: 884, p: 0, c: 0, f: 100, serving: 10 },
    { id: 'butter', name: 'Butter', kcal: 717, p: 0.9, c: 0.1, f: 81, serving: 10 },
    { id: 'peanut-butter', name: 'Peanut butter', kcal: 588, p: 25, c: 20, f: 50, serving: 20 },
    { id: 'cheddar', name: 'Cheddar', kcal: 416, p: 25, c: 1.3, f: 34, serving: 30 },
    { id: 'feta', name: 'Feta', kcal: 264, p: 14, c: 4, f: 21, serving: 30 },
    { id: 'halloumi', name: 'Halloumi', kcal: 330, p: 22, c: 2, f: 26, serving: 60 },
    { id: 'almonds', name: 'Almonds', kcal: 579, p: 21, c: 22, f: 50, serving: 30 },
    { id: 'whey', name: 'Whey protein', kcal: 400, p: 80, c: 8, f: 6, serving: 30 },
    { id: 'broccoli', name: 'Broccoli', kcal: 34, p: 2.8, c: 7, f: 0.4, serving: 100 },
    { id: 'spinach', name: 'Spinach', kcal: 23, p: 2.9, c: 3.6, f: 0.4, serving: 100 },
    { id: 'tomato', name: 'Tomato', kcal: 18, p: 0.9, c: 3.9, f: 0.2, serving: 120 },
    { id: 'carrot', name: 'Carrot', kcal: 41, p: 0.9, c: 9.6, f: 0.2, serving: 100 },
    { id: 'onion', name: 'Onion', kcal: 40, p: 1.1, c: 9.3, f: 0.1, serving: 100 },
    { id: 'peppers', name: 'Red pepper', kcal: 31, p: 1, c: 6, f: 0.3, serving: 120 },
    { id: 'mushrooms', name: 'Chestnut mushrooms', kcal: 22, p: 3.1, c: 0.3, f: 0.3, serving: 100 },
    { id: 'hummus', name: 'Hummus', kcal: 166, p: 7.9, c: 14, f: 10, serving: 50 },
    { id: 'dark-choc', name: 'Dark chocolate (70%)', kcal: 598, p: 7.8, c: 46, f: 43, serving: 20 },
    { id: 'pizza-marg', name: 'Pizza, margherita', kcal: 266, p: 11, c: 33, f: 10, serving: 125 },
    { id: 'burger', name: 'Beef burger, fast food', kcal: 254, p: 17, c: 24, f: 11, serving: 200 },
    { id: 'chips', name: 'Chips, fried', kcal: 312, p: 3.4, c: 41, f: 15, serving: 150 },
    { id: 'coffee-latte', name: 'Latte', kcal: 42, p: 2.4, c: 4, f: 1.6, serving: 300 },
    { id: 'beer', name: 'Beer, lager', kcal: 43, p: 0.5, c: 3.6, f: 0, serving: 330 },
    { id: 'orange-juice', name: 'Orange juice', kcal: 45, p: 0.7, c: 10, f: 0.2, serving: 250 }
  ];

  /* A handful of EAN-13 codes mapped to the local table (offline lookup). */
  var BARCODES = {
    '5010477348654': 'milk-semi',
    '5000159407236': 'oats'
  };

  var SUPPLEMENTS = [
    { id: 'creatine', name: 'Creatine', dose: '5 g' },
    { id: 'vitamin-d', name: 'Vitamin D', dose: '1,000 IU' },
    { id: 'magnesium', name: 'Magnesium', dose: '200 mg' },
    { id: 'omega-3', name: 'Omega 3', dose: '1 g' }
  ];

  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function num(v, lo, hi) { v = Number(v); if (!isFinite(v)) return null; return Math.max(lo, Math.min(hi, v)); }
  function isoOk(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v); }

  function byId(id) { return FOODS.filter(function (f) { return f.id === id; })[0] || null; }
  function search(q) {
    var s = clean(q).toLowerCase();
    if (!s) return FOODS.slice(0, 12);
    return FOODS.filter(function (f) { return f.name.toLowerCase().indexOf(s) !== -1; }).slice(0, 12);
  }

  /* EAN-13 check digit: sum of odd-position digits + 3x even-position digits. */
  function validEan(code) {
    var s = String(code == null ? '' : code).replace(/[^0-9]/g, '');
    if (s.length !== 13) return false;
    var sum = 0;
    for (var i = 0; i < 12; i++) sum += Number(s.charAt(i)) * (i % 2 === 0 ? 1 : 3);
    var check = (10 - (sum % 10)) % 10;
    return check === Number(s.charAt(12));
  }

  function eanValid(code) { return validEan(code); }

  function lookupBarcode(code) {
    var s = String(code == null ? '' : code).replace(/[^0-9]/g, '');
    if (!validEan(s)) return null;
    var id = BARCODES[s];
    return id ? byId(id) : null;
  }

  function unitOf(u) { return u === 'oz' || u === 'g' || u === 'serving' ? u : 'g'; }

  function gramsOf(food, amount, unit) {
    var u = unitOf(unit);
    var a = num(amount, 0, 5000);
    if (a === null) return 0;
    if (u === 'oz') return a * OZ;
    if (u === 'serving') return a * ((food && food.serving) || 100);
    return a;
  }

  function portion(food, amount, unit) {
    if (!food) return null;
    var g = gramsOf(food, amount, unit);
    var k = g / 100;
    return {
      grams: Math.round(g * 10) / 10,
      kcal: Math.round(food.kcal * k),
      p: Math.round(food.p * k * 10) / 10,
      c: Math.round(food.c * k * 10) / 10,
      f: Math.round(food.f * k * 10) / 10
    };
  }

  function addLog(list, foodId, amount, unit, dateISO) {
    var food = byId(foodId);
    var arr = Array.isArray(list) ? list.slice(-300) : [];
    if (!food) return arr;
    var p = portion(food, amount, unit);
    if (!p || p.grams <= 0) return arr;
    arr.push({ id: food.id + '-' + Date.now(), foodId: food.id, name: food.name, date: isoOk(dateISO) ? dateISO : '', grams: p.grams, kcal: p.kcal, p: p.p, c: p.c, f: p.f });
    return arr.slice(-300);
  }

  function totals(list, dateISO) {
    var t = { kcal: 0, p: 0, c: 0, f: 0, count: 0 };
    (Array.isArray(list) ? list : []).forEach(function (e) {
      if (!e || (isoOk(dateISO) && e.date !== dateISO)) return;
      t.kcal += Number(e.kcal) || 0; t.p += Number(e.p) || 0; t.c += Number(e.c) || 0; t.f += Number(e.f) || 0; t.count++;
    });
    t.p = Math.round(t.p * 10) / 10; t.c = Math.round(t.c * 10) / 10; t.f = Math.round(t.f * 10) / 10;
    return t;
  }

  function vsTargets(t, targets) {
    var tg = targets || {};
    var kcal = num(tg.kcal, 800, 6000) === null ? 2000 : Math.round(num(tg.kcal, 800, 6000));
    var protein = num(tg.protein, 20, 400) === null ? 120 : Math.round(num(tg.protein, 20, 400));
    return {
      kcal: t.kcal, p: t.p, kcalLeft: kcal - t.kcal, pLeft: Math.round((protein - t.p) * 10) / 10,
      kcalPct: Math.round((t.kcal / kcal) * 100), pPct: Math.round((t.p / protein) * 100)
    };
  }

  function addSupplement(list, entry, dateISO) {
    var arr = Array.isArray(list) ? list.slice(-400) : [];
    var name = clean(entry && entry.name);
    if (!name) return arr;
    arr.push({ name: name, dose: clean(entry.dose).slice(0, 20), time: /^\d{2}:\d{2}$/.test(entry.time || '') ? entry.time : '', date: isoOk(dateISO) ? dateISO : '' });
    return arr.slice(-400);
  }

  function isoAdd(iso, days) {
    var p = String(iso || '').split('-');
    var t = Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1) + days * 86400000;
    var d = new Date(t);
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }

  /* consecutive days ending today (or yesterday) on which the supplement was taken */
  function suppStreak(list, name, todayISO) {
    var days = {};
    (Array.isArray(list) ? list : []).forEach(function (x) { if (x && x.name === name && isoOk(x.date)) days[x.date] = true; });
    var n = 0, cur = todayISO;
    if (!days[cur]) cur = isoAdd(todayISO, -1);
    while (days[cur]) { n++; cur = isoAdd(cur, -1); }
    return n;
  }

  function addWeight(list, kg, dateISO) {
    var arr = Array.isArray(list) ? list.slice(-400) : [];
    var v = num(kg, 20, 400);
    if (v === null || !isoOk(dateISO)) return arr;
    arr = arr.filter(function (x) { return x && x.date !== dateISO; });
    arr.push({ date: dateISO, kg: Math.round(v * 10) / 10 });
    arr.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    return arr.slice(-400);
  }

  function weightTrend(list) {
    var arr = (Array.isArray(list) ? list : []).filter(function (x) { return x && isoOk(x.date) && isFinite(x.kg); });
    if (!arr.length) return { latest: null, avg7: null, change7: null, change30: null };
    var last = arr[arr.length - 1];
    function avgFrom(endISO, days) {
      var start = isoAdd(endISO, -(days - 1));
      var sel = arr.filter(function (x) { return x.date >= start && x.date <= endISO; });
      if (!sel.length) return null;
      return Math.round((sel.reduce(function (s, x) { return s + x.kg; }, 0) / sel.length) * 100) / 100;
    }
    var a7 = avgFrom(last.date, 7);
    var prev7 = avgFrom(isoAdd(last.date, -7), 7);
    var prev30 = avgFrom(isoAdd(last.date, -30), 30);
    return {
      latest: last.kg,
      avg7: a7,
      change7: (a7 !== null && prev7 !== null) ? Math.round((a7 - prev7) * 10) / 10 : null,
      change30: prev30 !== null ? Math.round((last.kg - prev30) * 10) / 10 : null
    };
  }

  return {
    FOODS: FOODS, BARCODES: BARCODES, SUPPLEMENTS: SUPPLEMENTS, OZ: OZ,
    byId: byId, search: search, validEan: validEan, eanValid: eanValid, lookupBarcode: lookupBarcode,
    gramsOf: gramsOf, portion: portion, addLog: addLog, totals: totals, vsTargets: vsTargets,
    addSupplement: addSupplement, suppStreak: suppStreak, addWeight: addWeight, weightTrend: weightTrend
  };
});
