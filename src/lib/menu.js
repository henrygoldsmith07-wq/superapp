/*
 * Menu scan module — a paper menu turned into dish cards: a deterministic
 * text parser, kcal/protein estimates, the pollinations prompt and response
 * parser, and the dish card model. Pure logic; the network is injected.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMenu = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ENDPOINT = 'https://text.pollinations.ai/';
  var IMAGE_BASE = 'https://image.pollinations.ai/prompt/';
  var MAX_TEXT = 4000;
  var MAX_DISHES = 60;

  var KCAL_RULES = [
    [/pizza/i, 800], [/burger|fries|chips/i, 700], [/salad/i, 320], [/soup/i, 260],
    [/pasta|spaghetti|linguine|penne|lasagne|risotto/i, 600], [/curry/i, 600],
    [/sandwich|wrap|toastie|panini|bagel/i, 450], [/steak/i, 700],
    [/cake|brownie|dessert|pudding|tart|cheesecake/i, 480], [/ice cream|gelato/i, 300],
    [/coffee|latte|cappuccino|espresso/i, 60], [/tea/i, 20],
    [/omelette|eggs?\b/i, 380], [/rice/i, 550], [/fish|salmon|cod|prawn|tuna/i, 480],
    [/chicken/i, 520], [/beef|lamb|pork|bacon|sausage/i, 640], [/bread|garlic/i, 320]
  ];
  var PROTEIN_RULES = [
    [/steak|beef/i, 40], [/chicken/i, 35], [/fish|salmon|cod|prawn|tuna/i, 30],
    [/burger/i, 30], [/egg|omelette/i, 18], [/pasta|risotto|pizza/i, 18],
    [/curry/i, 25], [/salad/i, 12], [/soup/i, 10], [/cake|brownie|dessert|ice cream/i, 6]
  ];
  var TAG_RULES = [
    [/vegan/i, 'vegan'], [/vegetarian|veggie|v\b/i, 'vegetarian'],
    [/spicy|chilli|chili|hot wings|peri/i, 'spicy'],
    [/fish|salmon|cod|prawn|tuna|seafood/i, 'fish'],
    [/chicken|beef|lamb|pork|bacon|sausage|steak|ham/i, 'meat'],
    [/cheese|cream|butter|milk|yoghurt|yogurt|feta|halloumi|mozzarella|parmesan/i, 'dairy'],
    [/cake|chocolate|dessert|ice cream|brownie|pudding|tart|cheesecake|strudel/i, 'dessert'],
    [/salad|greens|vegetables/i, "veg"]
  ];

  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function clampNum(n, lo, hi) { n = Number(n); if (!isFinite(n)) return null; return Math.max(lo, Math.min(hi, Math.round(n))); }

  function estimateKcal(name) {
    for (var i = 0; i < KCAL_RULES.length; i++) if (KCAL_RULES[i][0].test(name)) return KCAL_RULES[i][1];
    return 500;
  }
  function estimateProtein(name) {
    for (var i = 0; i < PROTEIN_RULES.length; i++) if (PROTEIN_RULES[i][0].test(name)) return PROTEIN_RULES[i][1];
    return 20;
  }
  function tagsFor(text) {
    var out = [];
    TAG_RULES.forEach(function (r) { if (r[0].test(text) && out.indexOf(r[1]) === -1) out.push(r[1]); });
    return out;
  }

  /* One line of menu text -> a dish, or null when the line is not a dish. */
  function parseLine(line) {
    var l = clean(line);
    if (!l || l.length < 2) return null;
    if (!/[a-z]/i.test(l)) return null;
    var price = null;
    var pm = l.match(/(?:£|\$|€)\s*(\d+(?:\.\d{1,2})?)/) || l.match(/(\d+(?:\.\d{1,2})?)\s*(?:£|gbp)/i);
    if (pm) price = Math.round(parseFloat(pm[1]) * 100) / 100;
    var kcal = null, kEst = true;
    var km = l.match(/(\d{2,4})\s*(?:kcal|cal\b|calories)/i);
    if (km) { kcal = clampNum(km[1], 20, 3000); kEst = false; }
    var protein = null;
    var prm = l.match(/(\d{1,3})\s*g\s*(?:of\s*)?protein/i) || l.match(/protein[:\s]+(\d{1,3})\s*g/i);
    if (prm) protein = clampNum(prm[1], 0, 200);

    var namePart = l;
    var descParts = [];
    var dash = namePart.split(/\s[—–-]\s|\s[—–]\s|:\s/);
    if (dash.length > 1) { namePart = dash[0]; descParts.push(dash.slice(1).join(' ')); }
    var rest = namePart.replace(/(?:£|\$|€)\s*\d+(?:\.\d{1,2})?/g, ' ')
      .replace(/\d+(?:\.\d{1,2})?\s*(?:£|gbp)/ig, ' ')
      .replace(/(\d{2,4})\s*(?:kcal|cal\b|calories)/ig, ' ')
      .replace(/(\d{1,3})\s*g\s*(?:of\s*)?protein/ig, ' ')
      .replace(/protein[:\s]+\d{1,3}\s*g/ig, ' ')
      .replace(/[|•·.]+$/g, ' ');
    var name = clean(rest).replace(/^[\s,;:–—-]+|[\s,;:–—-]+$/g, '');
    if (!name || name.length > 70) return null;
    if (name === name.toUpperCase() && price === null) return null; /* section header */
    if (price === null && !desc && name.split(' ').length <= 1) return null; /* section header */
    var desc = clean(descParts.join(' ')).replace(/(?:£|\$|€)\s*\d+(?:\.\d{1,2})?/g, ' ').trim();
    if (kcal === null) kcal = estimateKcal(name + ' ' + desc);
    if (protein === null) protein = estimateProtein(name + ' ' + desc);
    return {
      name: name, desc: desc, price: price, kcal: kcal, protein: protein,
      kcalEstimated: kEst, tags: tagsFor(name + ' ' + desc)
    };
  }

  function normalise(list) {
    if (!Array.isArray(list)) return [];
    var seen = {}, out = [];
    list.forEach(function (d) {
      if (!d || typeof d !== 'object') return;
      var name = clean(d.name).slice(0, 70);
      if (!name) return;
      var key = name.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      var price = d.price === null || d.price === undefined || d.price === '' ? null : Number(d.price);
      if (!isFinite(price)) price = null;
      var kcalN = clampNum(d.kcal, 20, 3000);
      var protN = clampNum(d.protein, 0, 200);
      out.push({
        name: name,
        desc: clean(d.desc).slice(0, 160),
        price: price === null ? null : Math.round(price * 100) / 100,
        kcal: kcalN === null ? estimateKcal(name) : kcalN,
        protein: protN === null ? estimateProtein(name) : protN,
        kcalEstimated: d.kcalEstimated !== false,
        tags: Array.isArray(d.tags) ? d.tags.map(clean).filter(Boolean).slice(0, 6) : tagsFor(name)
      });
    });
    return out.slice(0, MAX_DISHES);
  }

  function parseMenuText(text) {
    if (typeof text !== 'string') return [];
    return normalise(String(text).split(/\r?\n/).map(parseLine).filter(Boolean));
  }

  function promptFor(text) {
    return 'You are a menu parser. Turn this restaurant menu text into a JSON array only, no prose, no markdown. ' +
      'Each item: {"name": string, "desc": string, "price": number or null, "kcal": number, "protein": number, "tags": [string]}. ' +
      'Estimate kcal and protein for a typical portion when the menu does not say.\n\nMENU:\n' + String(text || '').slice(0, MAX_TEXT);
  }

  function parseAi(raw) {
    if (typeof raw !== 'string') return [];
    var s = raw.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '');
    var a = s.indexOf('['), b = s.lastIndexOf(']');
    if (a === -1 || b <= a) return [];
    var arr;
    try { arr = JSON.parse(s.slice(a, b + 1)); } catch (e) { return []; }
    return normalise(arr);
  }

  function imageUrl(name) {
    return IMAGE_BASE + encodeURIComponent(clean(name) + ' dish, food photo');
  }

  function fetchMenu(text, fetchImpl) {
    var f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
    var fallback = parseMenuText(text);
    if (!f) return Promise.resolve({ ok: false, error: 'Offline — parsed from the text.', dishes: fallback });
    var url = ENDPOINT + encodeURIComponent(promptFor(text));
    return Promise.resolve().then(function () { return f(url); })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var ai = parseAi(t);
        if (!ai.length) return { ok: false, error: 'The menu could not be read — check the text and try again.', dishes: fallback };
        return { ok: true, error: '', dishes: ai };
      })
      .catch(function () {
        return { ok: false, error: 'No connection — parsed from the text.', dishes: fallback };
      });
  }

  function normaliseMenus(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (m) {
      return m && typeof m === 'object' && typeof m.id === 'string' && m.id && Array.isArray(m.dishes);
    }).slice(0, 20).map(function (m) {
      return { id: m.id, name: clean(m.name).slice(0, 60) || 'Saved menu', savedOn: typeof m.savedOn === 'string' ? m.savedOn : '', dishes: normalise(m.dishes) };
    });
  }

  function toEntry(dish, dateISO) {
    if (!dish || !dish.name) return null;
    return {
      id: clean(dish.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) + '-' + String(dateISO || '').replace(/-/g, ''),
      date: typeof dateISO === 'string' ? dateISO.slice(0, 10) : '',
      name: clean(dish.name).slice(0, 70),
      kcal: clampNum(dish.kcal, 20, 3000) || estimateKcal(dish.name),
      protein: clampNum(dish.protein, 0, 200) === null ? 16 : clampNum(dish.protein, 0, 200),
      kcalEstimated: dish.kcalEstimated !== false
    };
  }

  function logTotal(entries, dateISO) {
    var total = 0, protein = 0, count = 0;
    (entries || []).forEach(function (e) {
      if (!e || e.date !== dateISO) return;
      total += Number(e.kcal) || 0; protein += Number(e.protein) || 0; count++;
    });
    return { kcal: total, protein: protein, count: count };
  }

  return {
    ENDPOINT: ENDPOINT, IMAGE_BASE: IMAGE_BASE, MAX_TEXT: MAX_TEXT, MAX_DISHES: MAX_DISHES,
    clean: clean, esc: esc, estimateKcal: estimateKcal, estimateProtein: estimateProtein, tagsFor: tagsFor,
    parseLine: parseLine, parseMenuText: parseMenuText, normalise: normalise, promptFor: promptFor,
    parseAi: parseAi, imageUrl: imageUrl, fetchMenu: fetchMenu, normaliseMenus: normaliseMenus,
    toEntry: toEntry, logTotal: logTotal
  };
});
