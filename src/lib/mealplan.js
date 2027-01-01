/*
 * Meal plan helpers — recipe manager pieces borrowed from Mealie's model:
 * ingredient lines parsed into quantity / unit / food, steps grouped into
 * named sections, derived tags, a Monday-first week calendar and the shopping
 * list built from the week plan. Pure logic.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMealPlan = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var UNITS = {
    g: 'g', kg: 'kg', mg: 'mg', ml: 'ml', l: 'l', cup: 'cup', cups: 'cup', tbsp: 'tbsp', tsp: 'tsp',
    oz: 'oz', lb: 'lb', clove: 'clove', cloves: 'clove', tin: 'tin', tins: 'tin', can: 'tin', can: 'tin',
    slice: 'slice', slices: 'slice', piece: 'piece', pieces: 'piece', pinch: 'pinch', handful: 'handful',
    sprig: 'sprig', sprigs: 'sprig', stalk: 'stalk', stalks: 'stalk', sheet: 'sheet', sheets: 'sheet'
  };
  var FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };

  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function parseNumber(s) {
    s = String(s || '').trim();
    if (!s) return null;
    for (var k in FRACTIONS) if (s === k) return FRACTIONS[k];
    var mixed = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
    if (mixed) return parseInt(mixed[1], 10) + parseInt(mixed[2], 10) / parseInt(mixed[3], 10);
    var frac = s.match(/^(\d+)\/(\d+)$/);
    if (frac) return parseInt(frac[1], 10) / parseInt(frac[2], 10);
    var n = Number(s);
    return isFinite(n) ? n : null;
  }

  /* "2 cups plain flour" -> { qty: 2, unit: 'cup', food: 'plain flour', note: '' } */
  function parseIngredient(line) {
    var s = clean(line).replace(/^[-•*]\s*/, '');
    if (!s) return null;
    var qty = null, unit = '', rest = s;
    var m = rest.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|[½¼¾⅓⅔])(?:\s*[-–to]+\s*(\d+(?:\.\d+)?))?\s*(.*)$/);
    if (m) {
      qty = parseNumber(m[1]);
      rest = clean(m[3]);
    }
    var um = rest.match(/^([a-zA-Z]+)\.?\s+(.*)$/);
    if (um && UNITS[um[1].toLowerCase()] && clean(um[2])) { unit = UNITS[um[1].toLowerCase()]; rest = clean(um[2]); }
    var note = '';
    var nm = rest.match(/\(([^)]+)\)\s*$/);
    if (nm) { note = clean(nm[1]); rest = clean(rest.slice(0, nm.index)); }
    var food = clean(rest).replace(/^of\s+/i, '').replace(/[.,;]+$/g, '');
    if (!food) return null;
    return { qty: qty === null ? null : Math.round(qty * 100) / 100, unit: unit, food: food, note: note };
  }

  function parseIngredients(lines) {
    var out = [], seen = {};
    (Array.isArray(lines) ? lines : []).forEach(function (l) {
      var p = parseIngredient(l);
      if (!p) return;
      var key = p.food.toLowerCase();
      if (seen[key]) { if (p.qty !== null && seen[key].qty !== null && seen[key].unit === p.unit) seen[key].qty = Math.round((seen[key].qty + p.qty) * 100) / 100; return; }
      seen[key] = p; out.push(p);
    });
    return out;
  }

  /* Steps with a text heading ("Prep: ...", "## Sauce") start a new section. */
  function toSections(steps) {
    var arr = Array.isArray(steps) ? steps.map(clean).filter(Boolean) : [];
    if (!arr.length) return [];
    var sections = [{ title: 'Method', steps: [] }];
    arr.forEach(function (s) {
      var m = s.match(/^(?:#+\s*)?(prep|cook|sauce|marinade|assemble|serve|finish|bake|rest|dough|topping|dressing|base)\s*[:\-–—]\s*(.+)$/i);
      if (m) { sections.push({ title: m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase(), steps: [clean(m[2])] }); return; }
      sections[sections.length - 1].steps.push(s);
    });
    return sections.filter(function (s) { return s.steps.length; });
  }

  function tagsOf(recipe) {
    if (!recipe || typeof recipe !== 'object') return [];
    var out = [];
    function add(t) { t = clean(t).toLowerCase(); if (t && out.indexOf(t) === -1) out.push(t); }
    if (recipe.cuisine) add(recipe.cuisine);
    if (recipe.slot) add(recipe.slot);
    if (recipe.time <= 15) add('quick');
    if (recipe.time >= 60) add('slow');
    if (recipe.health >= 85) add('light');
    if (recipe.kcal >= 550) add('hearty');
    if (recipe.prep >= 15) add('batch');
    if (recipe.cost <= 1.2) add('budget');
    (Array.isArray(recipe.tags) ? recipe.tags : []).forEach(add);
    return out;
  }

  /* Monday-first week calendar from a planWeek result. */
  function weekCalendar(days) {
    var arr = Array.isArray(days) ? days : [];
    return arr.map(function (d) {
      var dt = new Date(String(d.date) + 'T12:00:00Z');
      var wd = dt.getUTCDay(); // 0 Sun .. 6 Sat
      return {
        date: d.date,
        weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][wd],
        index: (wd + 6) % 7,
        meals: (d.meals || []).map(function (m) { return { label: m.label, name: m.name, kcal: m.kcal, minutes: m.minutes }; }),
        kcal: (d.totals && d.totals.kcal) || 0
      };
    }).sort(function (a, b) { return a.index - b.index; });
  }

  /* Shopping list from the plan lines: parsed, merged by food + unit. */
  function shoppingList(lines) {
    var parsed = parseIngredients(lines);
    var byKey = {};
    parsed.forEach(function (p) {
      var k = p.food.toLowerCase() + '|' + p.unit;
      if (!byKey[k]) byKey[k] = { food: p.food, unit: p.unit, qty: p.qty };
      else if (p.qty !== null && byKey[k].qty !== null) byKey[k].qty = Math.round((byKey[k].qty + p.qty) * 100) / 100;
    });
    return Object.keys(byKey).map(function (k) { return byKey[k]; }).sort(function (a, b) { return a.food.localeCompare(b.food); });
  }

  return {
    UNITS: UNITS, parseNumber: parseNumber, parseIngredient: parseIngredient, parseIngredients: parseIngredients,
    toSections: toSections, tagsOf: tagsOf, weekCalendar: weekCalendar, shoppingList: shoppingList
  };
});
