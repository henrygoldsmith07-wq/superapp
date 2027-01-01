/*
 * Open Food Facts product lookup — keyless, public API v2.
 * Ported from the openfoodfacts/smooth-app barcode product card:
 * name, brand, photo, energy and macros per 100 g, Nutri-Score, NOVA,
 * ingredients and allergens. Offline cache by barcode; graceful misses.
 * Data © Open Food Facts contributors, ODbL (https://opendatacommons.org/licenses/odbl/).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardOFF = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var FIELDS = 'product_name,brands,nutriments,ingredients_text,allergens,nutriscore_grade,nova_group,image_front_small_url,serving_size,serving_quantity,quantity';
  var BASE = 'https://world.openfoodfacts.org/api/v2/product/';

  function url(barcode) {
    return BASE + encodeURIComponent(String(barcode || '').trim()) + '.json?fields=' + FIELDS;
  }

  function num(v) {
    var n = Number(v);
    return isFinite(n) ? n : null;
  }

  function macro(nutri, key, perKg) {
    if (!nutri) return null;
    var v = num(nutri[key]);
    if (v == null) return null;
    return Math.round(v * 10) / 10;
  }

  /* Energy from nutriments: prefer kcal, otherwise convert kJ. */
  function kcalOf(nutri) {
    if (!nutri) return null;
    var k = num(nutri['energy-kcal_100g']);
    if (k == null) k = num(nutri['energy-kcal']);
    if (k != null) return Math.round(k);
    var kj = num(nutri['energy-kj_100g']) != null ? num(nutri['energy-kj_100g']) : num(nutri['energy_100g']);
    if (kj != null) return Math.round(kj / 4.184);
    return null;
  }

  function parseProduct(json) {
    if (!json || typeof json !== 'object') return null;
    var p = json.product || json;
    if (!p || typeof p !== 'object') return null;
    var name = String(p.product_name || p.product_name_en || '').trim();
    if (!name) return null;
    var nutri = p.nutriments || {};
    var per100 = {
      kcal: kcalOf(nutri),
      protein: macro(nutri, 'proteins_100g'),
      carbs: macro(nutri, 'carbohydrates_100g'),
      sugars: macro(nutri, 'sugars_100g'),
      fat: macro(nutri, 'fat_100g'),
      salt: macro(nutri, 'salt_100g'),
      fibre: macro(nutri, 'fiber_100g')
    };
    var servingG = num(p.serving_quantity);
    var servingText = String(p.serving_size || '').trim();
    var perServing = null;
    if (servingG && servingG > 0 && per100.kcal != null) {
      var f = servingG / 100;
      perServing = {
        grams: servingG,
        kcal: Math.round(per100.kcal * f),
        protein: per100.protein != null ? Math.round(per100.protein * f * 10) / 10 : null
      };
    }
    var score = String(p.nutriscore_grade || '').trim().toLowerCase();
    if (!/^[a-e]$/.test(score)) score = '';
    var nova = Number(p.nova_group);
    if (!(nova >= 1 && nova <= 4)) nova = null;
    var allergens = String(p.allergens || '').split(',').map(function (s) { return s.trim().replace(/^[a-z]{2}:/, '').replace(/_/g, ' ').trim(); }).filter(Boolean);
    return {
      code: String(json.code || p.code || ''),
      name: name,
      brand: String(p.brands || '').split(',')[0].trim(),
      image: /^https?:\/\//.test(String(p.image_front_small_url || '')) ? String(p.image_front_small_url) : '',
      per100: per100,
      perServing: perServing,
      servingText: servingText,
      nutriscore: score,
      nova: nova,
      ingredients: String(p.ingredients_text || '').trim(),
      allergens: allergens,
      quantity: String(p.quantity || '').trim()
    };
  }

  /* portionKcal(product, grams) -> { kcal, protein } for part of a pack. */
  function portionKcal(product, grams) {
    var g = Number(grams);
    if (!product || !product.per100 || !(g > 0)) return { kcal: 0, protein: 0 };
    var f = g / 100;
    return {
      kcal: product.per100.kcal != null ? Math.round(product.per100.kcal * f) : 0,
      protein: product.per100.protein != null ? Math.round(product.per100.protein * f * 10) / 10 : 0
    };
  }

  /* lookup(code, fetchImpl) -> Promise<{ status: 'ok'|'not_found'|'offline', product|null }>
     Never rejects: offline and malformed bodies become status 'offline'. */
  function lookup(code, fetchImpl) {
    var f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
    if (!f) return Promise.resolve({ status: 'offline', product: null });
    var u = url(code);
    return Promise.resolve()
      .then(function () { return f(u, { headers: { Accept: 'application/json' } }); })
      .then(function (res) {
        if (!res) return { status: 'offline', product: null };
        if (res.status === 404) return { status: 'not_found', product: null };
        if (res.ok === false) return { status: 'offline', product: null };
        return res.json();
      })
      .then(function (json) {
        if (!json || typeof json !== 'object') return { status: 'offline', product: null };
        if (Number(json.status) === 0 || String(json.status) === '0') return { status: 'not_found', product: null };
        var product = parseProduct(json);
        return product ? { status: 'ok', product: product } : { status: 'not_found', product: null };
      })
      .catch(function () { return { status: 'offline', product: null }; });
  }

  /* Small cache with an injectable store (or a plain object). */
  function createCache(store) {
    var s = store && typeof store.getItem === 'function' ? store : null;
    var mem = {};
    var KEY = 'dayward.off.v1';
    function readAll() {
      if (mem.loaded) return mem.map;
      mem.map = {};
      if (s) { try { var raw = s.getItem(KEY); if (raw) mem.map = JSON.parse(raw) || {}; } catch (e) { mem.map = {}; } }
      mem.loaded = true;
      return mem.map;
    }
    function flush() { if (s) { try { s.setItem(KEY, JSON.stringify(mem.map)); } catch (e) {} } }
    return {
      get: function (code) { return readAll()[String(code)] || null; },
      put: function (code, product) { readAll()[String(code)] = product; flush(); },
      clear: function () { mem.map = {}; mem.loaded = true; flush(); }
    };
  }

  return {
    FIELDS: FIELDS,
    url: url,
    parseProduct: parseProduct,
    portionKcal: portionKcal,
    lookup: lookup,
    createCache: createCache
  };
});
