/*
 * Open Food Facts nutrition model — the Open Food Facts product shape
 * (openfoodfacts/openfoodfacts-server, ODbL data, AGPL-3.0 code):
 * the OFF v2 "product" fields (product_name, brands, code, serving_size,
 * nutriments per 100 g, nutriscore_grade, nova_group) mapped to a small local
 * model, plus the Nutri-Score general-foods points table (energy kJ, sugars,
 * saturated fat, sodium vs fruit/veg, fibre, protein) and a per-portion log.
 * Pure functions only, no network.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardOpenFoodFacts = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ENERGY_KJ = [335, 670, 1005, 1340, 1675, 2010, 2345, 2680, 3015, 3350];
  var SUGARS_G = [4.5, 9, 13.5, 18, 22.5, 27, 31, 36, 40, 45];
  var SATFAT_G = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  var SODIUM_MG = [90, 180, 270, 360, 450, 540, 630, 720, 810, 900];
  var FV_PCT = [40, 60, 80];
  var FIBRE_G = [0.7, 1.4, 2.1, 2.8, 3.5];
  var PROTEIN_G = [1.6, 3.2, 4.8, 6.4, 8];

  var NOVA_LABEL = {
    1: 'Nova 1 · unprocessed',
    2: 'Nova 2 · processed ingredients',
    3: 'Nova 3 · processed',
    4: 'Nova 4 · ultra-processed'
  };
  var GRADE_LABEL = { A: 'A', B: 'B', C: 'C', D: 'D', E: 'E' };

  function num(v) { var n = Number(v); return isFinite(n) && n > 0 ? n : 0; }
  function round1(n) { return Math.round(n * 10) / 10; }

  function points(value, thresholds) {
    var v = num(value);
    for (var i = 0; i < thresholds.length; i++) if (v <= thresholds[i]) return i;
    return thresholds.length;
  }

  function nutriPoints(n) {
    var neg = points(n.energyKj, ENERGY_KJ) + points(n.sugars, SUGARS_G) + points(n.satFat, SATFAT_G) + points(n.sodiumMg, SODIUM_MG);
    var fv = num(n.fruitVegPct) <= 40 ? 0 : (num(n.fruitVegPct) <= 60 ? 1 : (num(n.fruitVegPct) <= 80 ? 2 : 5));
    var pos = fv + points(n.fibre, FIBRE_G) + points(n.protein, PROTEIN_G);
    return { negative: neg, positive: pos, score: neg - pos };
  }

  function gradeFor(score) {
    if (score <= -1) return 'A';
    if (score <= 2) return 'B';
    if (score <= 10) return 'C';
    if (score <= 18) return 'D';
    return 'E';
  }

  function nutriScore(nutrients) {
    var p = nutriPoints(nutrients || {});
    var grade = gradeFor(p.score);
    return { grade: grade, label: GRADE_LABEL[grade], score: p.score, negative: p.negative, positive: p.positive };
  }

  function nova(group) {
    var g = Math.round(Number(group) || 0);
    return { group: g >= 1 && g <= 4 ? g : null, label: NOVA_LABEL[g] || 'Nova unknown' };
  }

  function product(raw) {
    var r = raw || {};
    var name = String(r.product_name || r.name || '').trim();
    if (!name) return null;
    var n = r.nutriments || r.nutrients || {};
    var kcal = num(n['energy-kcal_100g'] != null ? n['energy-kcal_100g'] : n.energyKcal);
    var kj = num(n['energy-kj_100g'] != null ? n['energy-kj_100g'] : (n.energyKj != null ? n.energyKj : kcal * 4.184));
    var serving = parseFloat(String(r.serving_quantity || r.servingG || '').replace(',', '.')) || 30;
    return {
      barcode: String(r.code || r.barcode || '').trim(),
      name: name.slice(0, 120),
      brand: String(r.brands || r.brand || '').split(',')[0].trim().slice(0, 60),
      servingG: Math.max(1, Math.round(serving)),
      per100: {
        energyKcal: round1(kcal),
        energyKj: Math.round(kj),
        fat: round1(num(n.fat_100g != null ? n.fat_100g : n.fat)),
        satFat: round1(num(n['saturated-fat_100g'] != null ? n['saturated-fat_100g'] : n.satFat)),
        carbs: round1(num(n.carbohydrates_100g != null ? n.carbohydrates_100g : n.carbs)),
        sugars: round1(num(n.sugars_100g != null ? n.sugars_100g : n.sugars)),
        fibre: round1(num(n.fiber_100g != null ? n.fiber_100g : n.fibre)),
        protein: round1(num(n.proteins_100g != null ? n.proteins_100g : n.protein)),
        salt: round1(num(n.salt_100g != null ? n.salt_100g : n.salt)),
        sodiumMg: Math.round(num(n.sodium_100g != null ? n.sodium_100g : n.sodiumMg / 1000) * 1000)
      },
      fruitVegPct: num(n['fruits-vegetables-nuts-estimate-from-ingredients_100g'] != null ? n['fruits-vegetables-nuts-estimate-from-ingredients_100g'] : n.fruitVegPct),
      nutriscore: String(r.nutriscore_grade || '').toUpperCase().match(/^[A-E]$/) ? String(r.nutriscore_grade).toUpperCase() : null,
      nova: Math.round(Number(r.nova_group || r.nova) || 0) || null
    };
  }

  function perPortion(prod, grams) {
    var g = num(grams) || (prod && prod.servingG) || 0;
    if (!prod || !prod.per100 || g <= 0) return null;
    var k = g / 100;
    var p = prod.per100;
    return {
      grams: g,
      kcal: Math.round(p.energyKcal * k),
      fat: round1(p.fat * k),
      satFat: round1(p.satFat * k),
      carbs: round1(p.carbs * k),
      sugars: round1(p.sugars * k),
      fibre: round1(p.fibre * k),
      protein: round1(p.protein * k),
      salt: round1(p.salt * k)
    };
  }

  function search(catalogue, query) {
    var q = String(query || '').trim().toLowerCase();
    var list = (Array.isArray(catalogue) ? catalogue : []).map(product).filter(Boolean);
    if (!q) return list.slice(0, 8);
    return list.filter(function (p) {
      return p.name.toLowerCase().indexOf(q) >= 0 || p.brand.toLowerCase().indexOf(q) >= 0 || (p.barcode && p.barcode.indexOf(q) === 0);
    }).slice(0, 8);
  }

  function logEntry(prod, grams) {
    var portion = perPortion(prod, grams);
    if (!portion) return null;
    return { at: Date.now(), barcode: prod.barcode, name: prod.name, brand: prod.brand, grams: portion.grams, kcal: portion.kcal, protein: portion.protein };
  }

  function dayTotals(log) {
    var rows = Array.isArray(log) ? log : [];
    return rows.reduce(function (t, e) {
      t.kcal += num(e.kcal); t.protein = round1(t.protein + num(e.protein)); t.count += 1;
      return t;
    }, { kcal: 0, protein: 0, count: 0 });
  }

  // A small bundled sample of real Open Food Facts records (ODbL) for the demo.
  var CATALOGUE = [
    { code: '3017620422003', product_name: 'Nutella', brands: 'Ferrero', serving_quantity: '15', nova_group: 4, nutriscore_grade: 'e',
      nutriments: { 'energy-kj_100g': 2252, 'energy-kcal_100g': 539, fat_100g: 30.9, 'saturated-fat_100g': 10.6, carbohydrates_100g: 57.5, sugars_100g: 56.3, fiber_100g: 0, proteins_100g: 6.3, salt_100g: 0.107, sodium_100g: 0.0428 } },
    { code: '5449000000996', product_name: 'Coca-Cola', brands: 'The Coca-Cola Company', serving_quantity: '330', nova_group: 4, nutriscore_grade: 'e',
      nutriments: { 'energy-kj_100g': 180, 'energy-kcal_100g': 42, fat_100g: 0, 'saturated-fat_100g': 0, carbohydrates_100g: 10.6, sugars_100g: 10.6, fiber_100g: 0, proteins_100g: 0, salt_100g: 0, sodium_100g: 0 } },
    { code: '5000159407236', product_name: 'Heinz Tomato Ketchup', brands: 'Heinz', serving_quantity: '15', nova_group: 3, nutriscore_grade: 'd',
      nutriments: { 'energy-kj_100g': 435, 'energy-kcal_100g': 102, fat_100g: 0.1, 'saturated-fat_100g': 0.1, carbohydrates_100g: 23.7, sugars_100g: 22.8, fiber_100g: 0.8, proteins_100g: 1.2, salt_100g: 1.8, sodium_100g: 0.72 } },
    { code: '7300400110289', product_name: 'Oatly Oat Drink', brands: 'Oatly', serving_quantity: '200', nova_group: 3, nutriscore_grade: 'b',
      nutriments: { 'energy-kj_100g': 195, 'energy-kcal_100g': 46, fat_100g: 1.5, 'saturated-fat_100g': 0.2, carbohydrates_100g: 6.7, sugars_100g: 4.1, fiber_100g: 0.8, proteins_100g: 1.0, salt_100g: 0.1, sodium_100g: 0.04 } },
    { code: '20724696', product_name: 'Chicken breast', brands: 'Tesco', serving_quantity: '150', nova_group: 1, nutriscore_grade: 'a',
      nutriments: { 'energy-kj_100g': 460, 'energy-kcal_100g': 110, fat_100g: 1.5, 'saturated-fat_100g': 0.4, carbohydrates_100g: 0, sugars_100g: 0, fiber_100g: 0, proteins_100g: 24.0, salt_100g: 0.1, sodium_100g: 0.04 } }
  ];

  return {
    product: product, perPortion: perPortion, nutriScore: nutriScore, nutriPoints: nutriPoints,
    gradeFor: gradeFor, nova: nova, search: search, logEntry: logEntry, dayTotals: dayTotals,
    CATALOGUE: CATALOGUE
  };
});
