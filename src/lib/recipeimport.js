/*
 * Recipe import — Tandoor-style recipe management on top of Dayward:
 * paste recipe text or fetch a URL (schema.org Recipe JSON-LD), get a
 * recipe with parsed ingredient lines, numbered steps, servings and tags;
 * scale the servings; bookmark and filter by tag.
 * Logic ported from TandoorRecipes/recipes (AGPL-3.0) ideas only; this is
 * an original clean implementation for Dayward.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardRecipeImport = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var UNITS = ['g', 'kg', 'ml', 'l', 'tbsp', 'tsp', 'tbs', 'tsps', 'cups?', 'oz', 'lb', 'pinch', 'clove', 'cloves', 'can', 'cans', 'tin', 'tins', 'slice', 'slices', 'handful', 'sprig', 'sprigs', 'stick', 'sticks', 'head', 'heads', 'pack', 'packs', 'packet', 'packets', 'bunch', 'bunches', 'dash', 'piece', 'pieces'];
  var UNIT_RE = new RegExp('^(' + UNITS.join('|') + '\\.?)$', 'i');

  function norm(s) { return String(s == null ? '' : s).trim(); }

  function parseNumber(tok) {
    if (tok == null) return null;
    var t = String(tok).trim();
    var frac = t.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (frac) { var d = Number(frac[2]); return d ? Number(frac[1]) / d : null; }
    var mixed = t.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (mixed) { var md = Number(mixed[3]); return md ? Number(mixed[1]) + Number(mixed[2]) / md : null; }
    if (t === '½') return 0.5;
    if (t === '¼') return 0.25;
    if (t === '¾') return 0.75;
    if (t === '⅓') return 0.3333;
    if (t === '⅔') return 0.6667;
    var n = Number(t.replace(',', '.'));
    return isFinite(n) ? n : null;
  }

  /* "2 tbsp olive oil" -> { qty: 2, unit: 'tbsp', name: 'olive oil', raw }
     "500g chicken breast" -> { qty: 500, unit: 'g', name: 'chicken breast' }
     "Salt to taste" -> { qty: null, unit: '', name: 'Salt to taste' } */
  function parseIngredient(line) {
    var raw = norm(line).replace(/^[-*•]\s*/, '').replace(/^\d+[.)]\s*/, '');
    if (!raw) return null;
    var out = { raw: norm(line), qty: null, unit: '', name: raw };
    var m = raw.match(/^([\d.,]+\s+\d+\/\d+|\d+\s*\/\s*\d+|[\d.,]+|[½¼¾⅓⅔])\s*([a-zA-Z]+)?\s*(.*)$/);
    if (!m) return out;
    var qty = parseNumber(m[1]);
    if (qty == null) return out;
    var rest = raw.slice(m[1].length).trim();
    var unit = '';
    var unitMatch = rest.match(/^([a-zA-Z]+)\.?(?=\s|$)/);
    if (unitMatch && UNIT_RE.test(unitMatch[1])) {
      unit = unitMatch[1];
      rest = rest.slice(unitMatch[0].length).trim();
    }
    out.qty = Math.round(qty * 1000) / 1000;
    out.unit = unit;
    out.name = rest || raw;
    return out;
  }

  function headingKey(line) {
    var l = norm(line).replace(/^[#>*\s]+/, '').replace(/[:*#]+$/, '').toLowerCase();
    if (/^ingredients?$/.test(l)) return 'ingredients';
    if (/^(method|steps|instructions|directions|preparation|how to make)$/.test(l)) return 'steps';
    if (/^(notes?|tips?)$/.test(l)) return 'notes';
    return null;
  }

  /* Pasted recipe text: title on the first line, an Ingredients block and a
     Method/Steps block; numbered or bulleted lines become steps. */
  function parseRecipeText(text) {
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n').map(function (l) { return l.trim(); });
    var title = '';
    var i = 0;
    for (; i < lines.length; i++) {
      if (!lines[i]) continue;
      if (headingKey(lines[i])) break;
      title = lines[i].replace(/^#\s*/, '').replace(/^recipe[:\s-]+/i, '').trim();
      i++;
      break;
    }
    var section = null;
    var ingredients = [], steps = [], notes = [];
    var servings = null;
    for (; i < lines.length; i++) {
      var line = lines[i];
      if (!line) continue;
      var h = headingKey(line);
      if (h) { section = h; continue; }
      var sv = line.match(/^serves?\s*:?\s*(\d+)|\bservings?\s*:?\s*(\d+)|\b(\d+)\s+servings?\b/i);
      if (sv && !section) { servings = Number(sv[1] || sv[2] || sv[3]); continue; }
      if (section === 'ingredients') {
        if (/^(serves?|servings?)\b/i.test(line)) continue;
        ingredients.push(line);
      } else if (section === 'steps') {
        steps.push(line.replace(/^\d+[.)]\s*/, ''));
      } else if (section === 'notes') {
        notes.push(line);
      } else if (!title) {
        title = line;
      }
    }
    steps = steps.filter(function (x) { return x.charAt(0) !== '#'; });
    if (!ingredients.length && !steps.length) return { ok: false, reason: 'No ingredients or steps found. Add an Ingredients heading above the list and a Method heading above the steps.' };
    if (!title) title = 'Imported recipe';
    if (!servings) servings = 2;
    var tags = [];
    var tagLine = String(text).match(/^tags?\s*:\s*(.+)$/im);
    if (tagLine) tags = tagLine[1].split(/[,;]/).map(function (t) { return t.trim().toLowerCase(); }).filter(Boolean);
    var hashes = String(text).match(/#[a-z][a-z0-9-]+/gi) || [];
    hashes.forEach(function (t) { var v = t.slice(1).toLowerCase(); if (tags.indexOf(v) === -1) tags.push(v); });
    return normalize({
      title: title, servings: servings,
      ingredients: ingredients.map(parseIngredient).filter(Boolean),
      steps: steps, notes: notes, tags: tags, source: 'pasted text'
    });
  }

  function normalize(r) {
    var recipe = r && typeof r === 'object' ? r : {};
    var ing = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
    var tags = Array.isArray(recipe.tags) ? recipe.tags : [];
    return {
      ok: true,
      title: norm(recipe.title) || 'Imported recipe',
      servings: Math.max(1, Math.round(Number(recipe.servings) || 2)),
      ingredients: ing.map(function (x) { return typeof x === 'string' ? parseIngredient(x) : x; }).filter(Boolean),
      steps: (Array.isArray(recipe.steps) ? recipe.steps : []).map(function (s) { return norm(s); }).filter(Boolean),
      notes: Array.isArray(recipe.notes) ? recipe.notes.map(norm).filter(Boolean) : [],
      tags: tags.map(function (t) { return norm(t).toLowerCase(); }).filter(Boolean),
      source: norm(recipe.source) || '',
      bookmarked: !!recipe.bookmarked
    };
  }

  /* Find a schema.org Recipe in JSON-LD script blocks of an HTML page. */
  function extractJsonLd(html) {
    var text = String(html || '');
    var out = null;
    var re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    var m;
    while ((m = re.exec(text))) {
      var raw = m[1].trim().replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '');
      var data;
      try { data = JSON.parse(raw); } catch (e) { continue; }
      var found = findRecipeNode(data, 0);
      if (found) { out = found; break; }
    }
    return out;
  }

  function isRecipe(node) {
    var t = node && node['@type'];
    if (!t) return false;
    if (Array.isArray(t)) return t.indexOf('Recipe') !== -1;
    return String(t) === 'Recipe';
  }

  function findRecipeNode(node, depth) {
    if (!node || typeof node !== 'object' || depth > 6) return null;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) { var f = findRecipeNode(node[i], depth + 1); if (f) return f; }
      return null;
    }
    if (isRecipe(node)) return node;
    if (node['@graph']) return findRecipeNode(node['@graph'], depth + 1);
    return null;
  }

  function instructionText(list) {
    if (!list) return [];
    if (typeof list === 'string') return list.split(/\r?\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!Array.isArray(list)) return [];
    var out = [];
    list.forEach(function (it) {
      if (typeof it === 'string') { if (it.trim()) out.push(it.trim()); return; }
      if (it && it['@type'] === 'HowToSection' && Array.isArray(it.itemListElement)) {
        instructionText(it.itemListElement).forEach(function (s) { out.push(s); });
        return;
      }
      if (it && (it.text || it.name)) out.push(norm(it.text || it.name));
    });
    return out;
  }

  function fromJsonLd(node) {
    if (!node) return { ok: false, reason: 'No recipe found on that page.' };
    var ing = Array.isArray(node.recipeIngredient) ? node.recipeIngredient : (Array.isArray(node.ingredients) ? node.ingredients : []);
    var yieldRaw = Array.isArray(node.recipeYield) ? node.recipeYield[0] : node.recipeYield;
    var servings = parseNumber(String(yieldRaw == null ? '' : yieldRaw).replace(/\D+$/, '')) || 2;
    var keywords = node.keywords ? String(node.keywords).split(',') : [];
    var tags = [];
    keywords.forEach(function (k) { k.split(',').forEach(function (t) { var v = norm(t).toLowerCase(); if (v && tags.indexOf(v) === -1) tags.push(v); }); });
    return normalize({
      title: node.name || 'Imported recipe', servings: servings,
      ingredients: ing, steps: instructionText(node.recipeInstructions),
      tags: tags, source: norm(node.url || node['@id'] || '')
    });
  }

  /* Import from a URL: fetch the page, read its JSON-LD Recipe. Never rejects. */
  function importFromUrl(url, fetchImpl) {
    var f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
    if (!f) return Promise.resolve({ status: 'offline', recipe: null });
    return Promise.resolve()
      .then(function () { return f(url, { headers: { Accept: 'text/html' } }); })
      .then(function (res) {
        if (!res || res.ok === false) return { status: 'offline', recipe: null };
        return res.text();
      })
      .then(function (html) {
        if (typeof html !== 'string') return { status: 'offline', recipe: null };
        var node = extractJsonLd(html);
        var r = fromJsonLd(node);
        if (!r.ok) return { status: 'no_recipe', recipe: null };
        r.source = norm(url);
        return { status: 'ok', recipe: r };
      })
      .catch(function () { return { status: 'offline', recipe: null }; });
  }

  /* Serving scaling: quantities multiplied by target/base, rounded to 2 dp. */
  function scaleRecipe(recipe, targetServings) {
    var r = normalize(recipe);
    var target = Math.max(1, Math.round(Number(targetServings) || r.servings));
    var f = target / r.servings;
    var scaled = r.ingredients.map(function (it) {
      if (it.qty == null) return { raw: it.raw, qty: null, unit: it.unit || '', name: it.name };
      return { raw: it.raw, qty: Math.round(it.qty * f * 100) / 100, unit: it.unit || '', name: it.name };
    });
    return { title: r.title, servings: target, ingredients: scaled, steps: r.steps, notes: r.notes, tags: r.tags, source: r.source, bookmarked: r.bookmarked };
  }

  function formatIngredient(it) {
    if (!it) return '';
    if (it.qty == null) return it.name || it.raw || '';
    return (it.qty + (it.unit ? ' ' + it.unit : '') + ' ' + (it.name || '')).trim();
  }

  /* Saved recipes: add, bookmark, tag and filter. */
  function nextId(saved) {
    var n = (saved || []).reduce(function (m, x) { var k = parseInt(String(x.id || '').replace(/D/g, ''), 10); return isFinite(k) && k > m ? k : m; }, 0);
    return 'ir' + (n + 1);
  }

  function saveRecipe(saved, recipe) {
    var out = (saved || []).slice();
    var r = normalize(recipe);
    if (!r.title || (!r.ingredients.length && !r.steps.length)) return out;
    var id = nextId(out);
    while (out.some(function (x) { return x.id === id; })) id = 'ir' + (parseInt(id.replace(/\D/g, ''), 10) + 1);
    out.push({
      id: id, title: r.title, servings: r.servings, ingredients: r.ingredients,
      steps: r.steps, notes: r.notes, tags: r.tags, source: r.source, bookmarked: true
    });
    return out;
  }

  function toggleBookmark(saved, id) {
    return (saved || []).map(function (x) { return x.id === id ? Object.assign({}, x, { bookmarked: !x.bookmarked }) : x; });
  }

  function toggleTag(saved, id, tag) {
    var t = norm(tag).toLowerCase();
    if (!t) return (saved || []).slice();
    return (saved || []).map(function (x) {
      if (x.id !== id) return x;
      var tags = Array.isArray(x.tags) ? x.tags.slice() : [];
      var at = tags.indexOf(t);
      if (at === -1) tags.push(t); else tags.splice(at, 1);
      return Object.assign({}, x, { tags: tags });
    });
  }

  function filterRecipes(saved, opts) {
    var o = opts || {};
    var q = norm(o.q).toLowerCase();
    var tag = norm(o.tag).toLowerCase();
    return (saved || []).filter(function (x) {
      if (o.bookmarked && !x.bookmarked) return false;
      if (tag && (!Array.isArray(x.tags) || x.tags.indexOf(tag) === -1)) return false;
      if (q) {
        var hay = [x.title].concat(x.ingredients.map(function (i) { return i.name; }), x.steps).join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function allTags(saved) {
    var seen = {}, out = [];
    (saved || []).forEach(function (x) { (x.tags || []).forEach(function (t) { if (!seen[t]) { seen[t] = true; out.push(t); } }); });
    return out.sort();
  }

  return {
    parseNumber: parseNumber,
    parseIngredient: parseIngredient,
    parseRecipeText: parseRecipeText,
    extractJsonLd: extractJsonLd,
    fromJsonLd: fromJsonLd,
    importFromUrl: importFromUrl,
    normalize: normalize,
    scaleRecipe: scaleRecipe,
    formatIngredient: formatIngredient,
    saveRecipe: saveRecipe,
    toggleBookmark: toggleBookmark,
    toggleTag: toggleTag,
    filterRecipes: filterRecipes,
    allTags: allTags
  };
});
