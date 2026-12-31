/*
 * Open Food Facts module — keyless product lookup by barcode and search by
 * name, a normalised product card model (energy, macros, Nutri-Score, NOVA),
 * and a plain offline cache. All network access goes through an injected fetch.
 * Data is from Open Food Facts, ODbL.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardOff = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var BASE = 'https://world.openfoodfacts.org';
  var FIELDS = 'product_name,brands,nutriments,ingredients_text,allergens,nutriscore_grade,nova_group,image_front_small_url,serving_size,serving_quantity';

  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : null; }

  function productUrl(code) {
    return BASE + '/api/v2/product/' + encodeURIComponent(String(code || '').replace(/[^0-9]/g, '')) + '.json?fields=' + FIELDS;
  }
  function searchUrl(q, pageSize) {
    return BASE + '/cgi/search.pl?search_terms=' + encodeURIComponent(clean(q)) + '&json=1&page_size=' + (pageSize || 20) + '&fields=code,product_name,brands,nutriments,nutriscore_grade,nova_group,image_front_small_url';
  }

  function normaliseProduct(p) {
    if (!p || typeof p !== 'object') return null;
    var name = clean(p.product_name || p.product_name_en);
    if (!name) return null;
    var n = p.nutriments || {};
    var kcal = num(n['energy-kcal_100g']);
    if (kcal === null) { var kj = num(n['energy-kj_100g']) || num(n['energy_100g']); if (kj !== null) kcal = Math.round(kj / 4.184); }
    return {
      code: clean(p.code || p._id || ''),
      name: name.slice(0, 80),
      brand: clean(p.brands).split(',')[0].slice(0, 40),
      image: /^https?:\/\//.test(p.image_front_small_url || '') ? p.image_front_small_url : '',
      kcal100: kcal === null ? null : Math.round(kcal),
      protein100: round1(n.proteins_100g),
      carbs100: round1(n.carbohydrates_100g),
      fat100: round1(n.fat_100g),
      sugar100: round1(n.sugars_100g),
      salt100: round1(n.salt_100g),
      nutriscore: /^[a-e]$/i.test(p.nutriscore_grade || '') ? p.nutriscore_grade.toLowerCase() : '',
      nova: num(p.nova_group),
      ingredients: clean(p.ingredients_text).slice(0, 400),
      allergens: clean(p.allergens).replace(/^(en:)+/i, '').slice(0, 200),
      serving: clean(p.serving_size).slice(0, 30),
      servingG: num(p.serving_quantity)
    };
  }

  function round1(v) { var n = num(v); return n === null ? null : Math.round(n * 10) / 10; }

  function energyFor(prod, grams) {
    if (!prod || prod.kcal100 === null) return { kcal: null, p: null, c: null, f: null };
    var g = num(grams);
    if (g === null || g <= 0) g = prod.servingG > 0 ? prod.servingG : 100;
    var k = g / 100;
    return {
      grams: g,
      kcal: Math.round(prod.kcal100 * k),
      p: prod.protein100 === null ? null : Math.round(prod.protein100 * k * 10) / 10,
      c: prod.carbs100 === null ? null : Math.round(prod.carbs100 * k * 10) / 10,
      f: prod.fat100 === null ? null : Math.round(prod.fat100 * k * 10) / 10
    };
  }

  function search(q, fetchImpl) { return searchPage(q, fetchImpl, 20); }
  function searchPage(q, fetchImpl, size) {
    var f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
    if (!f) return Promise.resolve({ ok: false, error: 'Offline — no product search without a connection.', products: [] });
    return Promise.resolve().then(function () { return f(searchUrl(q, size)); })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var list = (j && Array.isArray(j.products) ? j.products : []).map(normaliseProduct).filter(Boolean).slice(0, size || 20);
        return { ok: list.length > 0, error: list.length ? '' : 'No products found for that name.', products: list };
      })
      .catch(function () { return { ok: false, error: 'Could not reach Open Food Facts.', products: [] }; });
  }

  function product(code, fetchImpl, cache) {
    var id = String(code || '').replace(/[^0-9]/g, '');
    if (cache && cache[id]) return Promise.resolve({ ok: true, error: '', product: normaliseProduct(cache[id]) || cache[id], cached: true });
    var f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
    if (!f) return Promise.resolve({ ok: false, error: 'Offline — this barcode is not in the cache.', product: null });
    return Promise.resolve().then(function () { return f(productUrl(id)); })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || Number(j.status) !== 1 || !j.product) return { ok: false, error: 'Not found on Open Food Facts.', product: null };
        var p = normaliseProduct(Object.assign({ code: id }, j.product));
        if (!p) return { ok: false, error: 'Not found on Open Food Facts.', product: null };
        if (cache) cache[id] = j.product;
        return { ok: true, error: '', product: p, cached: false };
      })
      .catch(function () { return { ok: false, error: 'Could not reach Open Food Facts.', product: null }; });
  }

  function nutriscoreLabel(grade) {
    var g = String(grade || '').toLowerCase();
    return /^[a-e]$/.test(g) ? 'Nutri-Score ' + g.toUpperCase() : '';
  }
  function novaLabel(n) {
    var v = Number(n);
    return v >= 1 && v <= 4 ? 'NOVA ' + v : '';
  }

  return {
    BASE: BASE, FIELDS: FIELDS, productUrl: productUrl, searchUrl: searchUrl, normaliseProduct: normaliseProduct,
    energyFor: energyFor, product: product, search: search, searchPage: searchPage,
    nutriscoreLabel: nutriscoreLabel, novaLabel: novaLabel
  };
});
