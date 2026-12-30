/*
 * Food module — today's three meals, the week plan, the pantry-aware
 * shopping list, the recipe library and the cook timer steps.
 *
 * Recipe subset: 13 signature dishes from Henry's food-shopping-os
 * (https://github.com/henrygoldsmith07-wq/food-shopping-os, src/data/recipes.js).
 * Names, kcal, protein, carbs, fat, fibre, time, prep, cost per serving,
 * servings, health and planet scores, method steps, quantities and ingredient
 * lines are copied from that repo; the slot split (breakfast / lunch / dinner),
 * the pantry list and the aisle mapping are Dayward's.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardFood = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SLOTS = [
    { key: 'breakfast', label: 'Breakfast', time: '08:00' },
    { key: 'lunch', label: 'Lunch', time: '13:00' },
    { key: 'dinner', label: 'Dinner', time: '19:00' }
  ];

  var RECIPES = [
    { id: "chicken-traybake", name: "Lemon Chicken Traybake", slot: "dinner", kcal: 520, protein: 42, carbs: 38, fat: 21, fibre: 6, time: 45, prep: 10, cost: 1.85, servings: 4, health: 82, env: 68, steps: ["Heat the oven to 200°C fan. Halve the potatoes and quarter the onions.","Toss everything in a large roasting tin with oil, oregano, salt and pepper.","Nestle the chicken skin-side up. Squeeze over the lemon, tuck the halves in.","Roast until the chicken is golden and cooked through.","Rest for 5 minutes, spoon over the pan juices and serve."], qty: ["8","600g","1","2","4 cloves","2 tbsp","1 tsp"], ingredients: ["Chicken thighs","New potatoes","Lemon","Red onion","Garlic","Olive oil","Oregano"] },
    { id: "chickpea-curry", name: "Coconut Chickpea Curry", slot: "lunch", kcal: 430, protein: 14, carbs: 48, fat: 19, fibre: 11, time: 25, prep: 5, cost: 1.1, servings: 4, health: 88, env: 94, steps: ["Soften the diced onion in a splash of oil over medium heat.","Stir in the curry paste and cook until fragrant.","Add chickpeas, tomatoes and coconut milk. Simmer.","Meanwhile cook the rice. Fold spinach through the curry to wilt.","Season, spoon over rice, and serve."], qty: ["2","1 tin","1 tin","1","3 tbsp","150g","300g"], ingredients: ["Chickpeas (tins)","Coconut milk","Chopped tomatoes","Onion","Curry paste","Spinach","Rice"] },
    { id: "salmon-teriyaki", name: "Teriyaki Salmon Bowls", slot: "dinner", kcal: 560, protein: 38, carbs: 52, fat: 22, fibre: 5, time: 20, prep: 8, cost: 3.4, servings: 2, health: 90, env: 61, steps: ["Rinse and cook the rice; steam the broccoli over the same pan.","Whisk soy, honey and grated ginger into a glaze.","Pan-fry the salmon skin-side down until crisp.","Flip, pour in the glaze and let it bubble to a shine.","Build bowls, spoon over glaze, scatter sesame seeds."], qty: ["2","200g","3 tbsp","1 tbsp","thumb","1 head","1 tsp"], ingredients: ["Salmon fillets","Sushi rice","Soy sauce","Honey","Ginger","Broccoli","Sesame seeds"] },
    { id: "veg-chilli", name: "Smoky Three-Bean Chilli", slot: "lunch", kcal: 380, protein: 17, carbs: 55, fat: 8, fibre: 15, time: 40, prep: 10, cost: 0.95, servings: 6, health: 91, env: 96, steps: ["Sweat the onions and peppers until soft.","Add the spices and toast for a minute.","Tip in beans and tomatoes, simmer low and slow.","Stir in the chocolate, season, rest 5 minutes and serve."], qty: ["3","2 tins","2","2 tsp","2 tsp","2","2 squares"], ingredients: ["Mixed beans (tins)","Chopped tomatoes","Onion","Smoked paprika","Cumin","Peppers","Dark chocolate"] },
    { id: "overnight-oats", name: "Berry Overnight Oats", slot: "breakfast", kcal: 340, protein: 15, carbs: 48, fat: 9, fibre: 8, time: 5, prep: 5, cost: 0.7, servings: 1, health: 89, env: 90, steps: ["Stir oats, chia, milk and yogurt together in a jar.","Ripple through the berries and honey.","Lid on, fridge overnight. Eat cold or warmed."], qty: ["50g","100g","100ml","80g","1 tsp","1 tsp"], ingredients: ["Oats","Greek yogurt","Milk","Frozen berries","Honey","Chia seeds"] },
    { id: "airfryer-fajitas", name: "Air Fryer Chicken Fajitas", slot: "lunch", kcal: 480, protein: 36, carbs: 44, fat: 16, fibre: 7, time: 18, prep: 8, cost: 2.1, servings: 4, health: 78, env: 70, steps: ["Slice chicken, peppers and onion; toss with seasoning and a little oil.","Air fry at 200°C, shaking halfway.","Warm the tortillas. Squeeze lime over the filling.","Serve with soured cream and let everyone build their own."], qty: ["500g","3","1","2 tbsp","8","150ml","1"], ingredients: ["Chicken breast","Peppers","Red onion","Fajita seasoning","Tortillas","Soured cream","Lime"] },
    { id: "mushroom-risotto", name: "Garlic Mushroom Risotto", slot: "dinner", kcal: 510, protein: 13, carbs: 68, fat: 18, fibre: 4, time: 35, prep: 10, cost: 1.6, servings: 3, health: 72, env: 85, steps: ["Fry mushrooms hard in butter until golden; set aside.","Soften onion and garlic, then toast the rice for a minute.","Add hot stock a ladle at a time, stirring, until creamy.","Beat in parmesan, butter and the mushrooms. Rest 2 minutes."], qty: ["250g","300g","1L","1","3 cloves","40g","25g"], ingredients: ["Arborio rice","Chestnut mushrooms","Vegetable stock","White onion","Garlic","Parmesan","Butter"] },
    { id: "slowcooker-ragu", name: "Slow Cooker Beef Ragù", slot: "dinner", kcal: 590, protein: 34, carbs: 62, fat: 22, fibre: 6, time: 480, prep: 15, cost: 2.3, servings: 6, health: 70, env: 48, steps: ["Brown the beef in batches; deglaze the pan with the wine.","Everything into the slow cooker on low.","Shred the beef into the sauce and season.","Cook the pasta, toss with the ragù and serve."], qty: ["800g","700g","2","2 sticks","150ml","500g","2"], ingredients: ["Beef shin","Passata","Carrots","Celery","Red wine","Pappardelle","Bay leaves"] },
    { id: "halloumi-grain", name: "Halloumi Grain Bowl", slot: "lunch", kcal: 470, protein: 21, carbs: 45, fat: 24, fibre: 9, time: 15, prep: 5, cost: 2, servings: 2, health: 84, env: 76, steps: ["Griddle halloumi slices until striped and squeaky.","Heat the grains; chop the salad.","Bowl up with hummus, lemon and lots of pepper."], qty: ["200g","250g","1/2","150g","3 tbsp","1/2"], ingredients: ["Halloumi","Mixed grains pouch","Cucumber","Cherry tomatoes","Hummus","Lemon"] },
    { id: "tofu-stirfry", name: "Crispy Tofu Stir-fry", slot: "lunch", kcal: 410, protein: 24, carbs: 42, fat: 15, fibre: 8, time: 20, prep: 10, cost: 1.5, servings: 2, health: 87, env: 92, steps: ["Press, cube and toss tofu in cornflour; fry until crisp.","Wok the veg on high heat.","Add noodles, sauces and tofu; toss for a minute and serve."], qty: ["280g","2 tbsp","320g","2 nests","3 tbsp","1 tbsp"], ingredients: ["Firm tofu","Cornflour","Stir-fry veg","Noodles","Soy sauce","Sriracha"] },
    { id: "shakshuka", name: "One-Pan Shakshuka", slot: "breakfast", kcal: 360, protein: 18, carbs: 24, fat: 20, fibre: 6, time: 22, prep: 5, cost: 1.2, servings: 2, health: 85, env: 88, steps: ["Soften onion and pepper with the cumin.","Add tomatoes, simmer to a thick sauce.","Make wells, crack in the eggs, lid on until just set.","Serve from the pan with torn bread."], qty: ["4","1 tin","1","1","1 tsp","1/2 loaf"], ingredients: ["Eggs","Chopped tomatoes","Red pepper","Onion","Cumin","Crusty bread"] },
    { id: "katsu-curry", name: "Crispy Katsu Curry", slot: "dinner", kcal: 640, protein: 33, carbs: 72, fat: 24, fibre: 5, time: 40, prep: 15, cost: 2.4, servings: 4, health: 65, env: 66, steps: ["Butterfly the chicken; coat in flour, egg, then panko.","Simmer carrot and roux into a glossy curry sauce.","Shallow-fry the chicken until deep gold.","Slice over rice and pour the sauce across."], qty: ["4","100g","2","1/2 pack","1","300g"], ingredients: ["Chicken breast","Panko breadcrumbs","Eggs","Curry roux block","Carrot","Rice"] },
    { id: "protein-pancakes", name: "Banana Protein Pancakes", slot: "breakfast", kcal: 390, protein: 28, carbs: 46, fat: 10, fibre: 4, time: 15, prep: 5, cost: 1, servings: 2, health: 80, env: 86, steps: ["Blitz banana, eggs, oats and protein into a batter.","Fry small pancakes in batches, flipping once bubbles form.","Stack with yogurt and whatever fruit needs using."], qty: ["2","2","60g","1 scoop","to serve"], ingredients: ["Banana","Eggs","Oats","Protein powder","Greek yogurt"] }
  ];

  /* Cupboard staples the shopping list leaves off; anything else is something to order. */
  var PANTRY = [
    'olive oil', 'garlic', 'onion', 'red onion', 'white onion', 'rice', 'sushi rice', 'arborio rice',
    'oats', 'milk', 'honey', 'soy sauce', 'eggs', 'lemon', 'lime', 'butter',
    'chopped tomatoes', 'passata', 'cumin', 'smoked paprika', 'oregano', 'sesame seeds',
    'chia seeds', 'cornflour', 'vegetable stock', 'salt', 'pepper'
  ];

  /* What is in the fridge right now — the "use what's in the fridge" filter reads this. */
  var FRIDGE = [
    'eggs', 'greek yogurt', 'milk', 'honey', 'oats', 'banana', 'chopped tomatoes', 'red pepper',
    'onion', 'white onion', 'cumin', 'chickpeas (tins)', 'coconut milk', 'curry paste', 'spinach',
    'rice', 'garlic', 'olive oil', 'soy sauce', 'noodles', 'peppers', 'red onion', 'lemon',
    'arborio rice', 'chestnut mushrooms', 'vegetable stock', 'parmesan', 'butter', 'carrot'
  ];

  var AISLE_RULES = [
    ['Produce', /potato|lemon|lime|onion|garlic|spinach|ginger|broccoli|pepper|cucumber|tomato|carrot|celery|mushroom|banana|berries|veg/i],
    ['Bakery', /bread|tortilla|pappardelle|noodle/i],
    ['Protein', /chicken|salmon|beef|tofu|egg|chickpea|beans/i],
    ['Dairy', /yogurt|milk|cream|parmesan|butter|halloumi/i],
    ['Pantry', /oil|oregano|rice|soy|honey|sesame|paprika|cumin|chocolate|oats|chia|seasoning|stock|passata|wine|bay|grains|hummus|cornflour|sriracha|curry|panko|protein powder|coconut/i]
  ];

  var VARIANTS = 3;
  var ORDER_COUNT = 4;
  var DAILY = { kcal: 2000, protein: 120, budget: 40 };

  function norm(s) { return String(s).trim().toLowerCase(); }

  var pantrySet = {};
  PANTRY.forEach(function (n) { pantrySet[norm(n)] = true; });

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function rngFrom(seed) {
    var a = seed >>> 0;
    return function () {
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function pool(slot) {
    return RECIPES.filter(function (r) { return r.slot === slot; });
  }

  function listSet(list) {
    var set = {};
    (list || FRIDGE).forEach(function (n) { set[norm(n)] = true; });
    return set;
  }

  function missingFor(recipe, pantry) {
    var set = listSet(pantry);
    return recipe.ingredients.filter(function (n) { return !set[norm(n)]; });
  }

  function mealOf(recipe, slot, pantry) {
    return {
      slot: slot.key, label: slot.label, clock: slot.time,
      id: recipe.id, name: recipe.name, kcal: recipe.kcal, protein: recipe.protein,
      carbs: recipe.carbs, fat: recipe.fat, fibre: recipe.fibre, cost: recipe.cost,
      minutes: recipe.time, steps: recipe.steps.slice(), ingredients: recipe.ingredients.slice(),
      qty: recipe.qty.slice(), missing: missingFor(recipe, pantry || FRIDGE)
    };
  }

  function recipeMeal(recipe) {
    var slot = SLOTS.filter(function (s) { return s.key === recipe.slot; })[0] || SLOTS[0];
    return mealOf(recipe, slot, FRIDGE);
  }

  function totals(meals) {
    return meals.reduce(function (acc, m) {
      acc.kcal += m.kcal; acc.protein += m.protein; acc.carbs += m.carbs || 0; acc.fat += m.fat || 0; acc.fibre += m.fibre || 0; acc.cost += m.cost || 0;
      return acc;
    }, { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0, cost: 0 });
  }

  function shoppingList(meals) {
    var seen = {}, out = [];
    meals.forEach(function (m) {
      m.ingredients.forEach(function (name) {
        var key = norm(name);
        if (seen[key] || pantrySet[key]) return;
        seen[key] = true;
        out.push(name);
      });
    });
    return out;
  }

  function missingList(meals) {
    var seen = {}, out = [];
    meals.forEach(function (m) {
      m.missing.forEach(function (name) {
        var key = norm(name);
        if (seen[key]) return;
        seen[key] = true;
        out.push(name);
      });
    });
    return out;
  }

  function orderFour(meals) {
    return shoppingList(meals).slice(0, ORDER_COUNT);
  }

  /* Same date + variant (+ fridge filter) always gives the same three meals.
     With fridge on, each slot takes the recipe with the fewest missing items.
     fridge may be boolean (use FRIDGE) or an array of pantry items. */
  function planFor(dateISO, variant, fridge) {
    var v = Math.max(0, Math.min(VARIANTS - 1, Math.round(Number(variant) || 0)));
    var useFridge = !!fridge;
    var pantry = Array.isArray(fridge) ? fridge : FRIDGE;
    var rnd = rngFrom(hashStr(String(dateISO) + '|' + v + (useFridge ? '|fridge' : '')));
    var meals = SLOTS.map(function (slot) {
      var options = pool(slot.key);
      var pick;
      if (useFridge) {
        var best = Infinity;
        options.forEach(function (r) { var k = missingFor(r, pantry).length; if (k < best) best = k; });
        var tied = options.filter(function (r) { return missingFor(r, pantry).length === best; });
        pick = tied[Math.floor(rnd() * tied.length)];
      } else {
        pick = options[Math.floor(rnd() * options.length)];
      }
      return mealOf(pick, slot, pantry);
    });
    var list = useFridge ? missingList(meals) : shoppingList(meals);
    return {
      date: String(dateISO), variant: v, fridge: useFridge, meals: meals,
      totals: totals(meals),
      shoppingList: list,
      order: list.slice(0, ORDER_COUNT)
    };
  }

  function isoShift(dateISO, deltaDays) {
    var d = new Date(String(dateISO) + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + deltaDays);
    return d.toISOString().slice(0, 10);
  }

  /* Seven days from dateISO. Day 0 uses the same variant as the Today card. */
  function planWeek(dateISO, variant, fridge) {
    var out = [];
    for (var i = 0; i < 7; i++) {
      out.push(planFor(isoShift(dateISO, i), ((Number(variant) || 0) + i) % VARIANTS, fridge));
    }
    return out;
  }

  function weekTotals(days) {
    var t = { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0, cost: 0 };
    days.forEach(function (d) {
      d.meals.forEach(function (m) {
        t.kcal += m.kcal; t.protein += m.protein; t.carbs += m.carbs; t.fat += m.fat; t.fibre += m.fibre; t.cost += m.cost;
      });
    });
    t.avgKcal = Math.round(t.kcal / days.length);
    t.avgProtein = Math.round(t.protein / days.length);
    t.avgCost = Math.round((t.cost / days.length) * 100) / 100;
    t.cost = Math.round(t.cost * 100) / 100;
    return t;
  }

  /* One merged line per ingredient across the week, minus pantry stock. */
  function weekShopping(days, fridge) {
    var pantry = Array.isArray(fridge) ? fridge : (fridge ? FRIDGE : []);
    var set = listSet(pantry);
    var map = {}, order = [];
    days.forEach(function (d) {
      d.meals.forEach(function (m) {
        m.ingredients.forEach(function (name) {
          var key = norm(name);
          if (set[key] || pantrySet[key]) return;
          if (!map[key]) { map[key] = { name: name, uses: 0 }; order.push(key); }
          map[key].uses += 1;
        });
      });
    });
    return order.map(function (k) { return map[k]; }).sort(function (a, b) { return b.uses - a.uses || a.name.localeCompare(b.name); });
  }

  function aisleOf(name) {
    for (var i = 0; i < AISLE_RULES.length; i++) {
      if (AISLE_RULES[i][1].test(name)) return AISLE_RULES[i][0];
    }
    return 'Other';
  }

  function scaleQty(qty, n) {
    var f = Number(n) || 1;
    return String(qty).replace(/(\d+(?:\.\d+)?)/, function (m) {
      var v = Math.round(parseFloat(m) * f * 100) / 100;
      return String(v);
    });
  }

  function scaledIngredients(recipe, servings) {
    var n = Math.max(1, Math.round(Number(servings) || 1));
    return recipe.ingredients.map(function (name, i) {
      return { name: name, qty: scaleQty(recipe.qty[i] || '', n) };
    });
  }

  function costFor(recipe, servings) {
    return Math.round(recipe.cost * Math.max(1, Math.round(Number(servings) || 1)) * 100) / 100;
  }

  function filterRecipes(opts) {
    opts = opts || {};
    var q = String(opts.q || '').trim().toLowerCase();
    var pantry = opts.pantry || FRIDGE;
    return RECIPES.filter(function (r) {
      if (opts.slot && opts.slot !== 'all' && r.slot !== opts.slot) return false;
      if (opts.canMake && missingFor(r, pantry).length > 0) return false;
      if (q && r.name.toLowerCase().indexOf(q) === -1 && r.ingredients.join(' ').toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  /* A seeded "already eaten" tally so the most-cooked strip is never empty:
     the last 14 days of the day plan, counted. */
  function sampleCooked(dateISO) {
    var counts = {};
    for (var i = 1; i <= 14; i++) {
      var d = isoShift(dateISO, -i);
      var v = hashStr(d) % VARIANTS;
      planFor(d, v, false).meals.forEach(function (m) {
        counts[m.id] = (counts[m.id] || 0) + 1;
      });
    }
    return counts;
  }

  function topCooked(cooked, n) {
    return RECIPES
      .map(function (r) { return { id: r.id, name: r.name, slot: r.slot, count: (cooked && cooked[r.id]) || 0 }; })
      .filter(function (r) { return r.count > 0; })
      .sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name); })
      .slice(0, n || 3);
  }

  function bumpCooked(cooked, id) {
    var next = {};
    Object.keys(cooked || {}).forEach(function (k) { next[k] = cooked[k]; });
    next[id] = (next[id] || 0) + 1;
    return next;
  }

  return {
    SLOTS: SLOTS, RECIPES: RECIPES, FRIDGE: FRIDGE, PANTRY: PANTRY, VARIANTS: VARIANTS, ORDER_COUNT: ORDER_COUNT, DAILY: DAILY,
    planFor: planFor, totals: totals, shoppingList: shoppingList, orderFour: orderFour, missingFor: missingFor,
    sampleCooked: sampleCooked, topCooked: topCooked, bumpCooked: bumpCooked,
    isoShift: isoShift, planWeek: planWeek, weekTotals: weekTotals, weekShopping: weekShopping, aisleOf: aisleOf,
    scaleQty: scaleQty, scaledIngredients: scaledIngredients, costFor: costFor, filterRecipes: filterRecipes, recipeMeal: recipeMeal
  };
});
