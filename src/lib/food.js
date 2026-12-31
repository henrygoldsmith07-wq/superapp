/*
 * Food module — today's three meals, the week plan, the pantry-aware
 * shopping list, the recipe library and the cook timer steps.
 *
 * Recipe set: 13 signature dishes from Henry's food-shopping-os
 * (https://github.com/henrygoldsmith07-wq/food-shopping-os, src/data/recipes.js).
 * Names, kcal, protein, carbs, fat, fibre, time, prep, cost per serving,
 * servings, health and planet scores, method steps, quantities and ingredient
 * lines are copied from that repo; 20 more everyday dishes were added in Dayward.
 * Names, kcal, protein, carbs, fat, fibre, time and method for those follow the
 * same schema. The slot split (breakfast / lunch / dinner),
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
    { id: "protein-pancakes", name: "Banana Protein Pancakes", slot: "breakfast", kcal: 390, protein: 28, carbs: 46, fat: 10, fibre: 4, time: 15, prep: 5, cost: 1, servings: 2, health: 80, env: 86, steps: ["Blitz banana, eggs, oats and protein into a batter.","Fry small pancakes in batches, flipping once bubbles form.","Stack with yogurt and whatever fruit needs using."], qty: ["2","2","60g","1 scoop","to serve"], ingredients: ["Banana","Eggs","Oats","Protein powder","Greek yogurt"] },
    { id: "spinach-feta-omelette", name: "Spinach & Feta Omelette", slot: "breakfast", kcal: 470, protein: 31, carbs: 22, fat: 30, fibre: 3, time: 12, prep: 4, cost: 1.15, servings: 2, health: 86, env: 78, steps: ["Whisk the eggs with a pinch of salt and pepper.","Wilt the spinach and cherry tomatoes in the olive oil for 2 minutes.","Pour in the eggs, scatter over the feta and cook until just set.","Fold in half, slide onto the toast and serve."], qty: ["6","80g","100g","160g","2 tsp","2 slices"], ingredients: ["Eggs","Feta","Spinach","Cherry tomatoes","Olive oil","Sourdough bread"] },
    { id: "greek-yogurt-bowl", name: "Greek Yogurt Berry Bowl", slot: "breakfast", kcal: 430, protein: 26, carbs: 42, fat: 16, fibre: 6, time: 5, prep: 5, cost: 1.35, servings: 1, health: 88, env: 82, steps: ["Spoon the yogurt into a bowl and swirl through half the honey.","Top with berries, granola and crushed walnuts.","Drizzle the rest of the honey over and eat straight away."], qty: ["200g","100g","35g","1 tsp","15g"], ingredients: ["Greek yogurt","Frozen berries","Granola","Honey","Walnuts"] },
    { id: "avocado-egg-toast", name: "Avocado & Egg Toast", slot: "breakfast", kcal: 360, protein: 17, carbs: 20, fat: 23, fibre: 7, time: 10, prep: 4, cost: 1.45, servings: 1, health: 84, env: 72, steps: ["Toast the sourdough until crisp.","Mash the avocado with lemon juice, salt and chilli flakes, then spread it on the toast.","Fry the eggs in a non-stick pan until the whites are set.","Pile the eggs on top, season and serve."], qty: ["1 slice","1/2","2","1/2","1 pinch"], ingredients: ["Sourdough bread","Avocado","Eggs","Lemon","Chilli flakes"] },
    { id: "breakfast-burrito", name: "Bean & Cheese Breakfast Burrito", slot: "breakfast", kcal: 460, protein: 26, carbs: 37, fat: 22, fibre: 8, time: 15, prep: 6, cost: 1.55, servings: 2, health: 80, env: 62, steps: ["Scramble the eggs in a non-stick pan until just soft.","Warm the beans and tortillas, then layer eggs, beans, cheddar and salsa down the middle.","Fold the sides in, roll tight and serve."], qty: ["2 large","4","200g","50g","60ml"], ingredients: ["Tortillas","Eggs","Black beans","Cheddar","Salsa"] },
    { id: "banana-peanut-smoothie", name: "Banana Peanut Butter Smoothie", slot: "breakfast", kcal: 430, protein: 18, carbs: 60, fat: 15, fibre: 6, time: 5, prep: 5, cost: 0.95, servings: 1, health: 82, env: 74, steps: ["Break the banana into a blender with the oats.","Add the milk, yogurt and peanut butter.","Blitz until smooth, pour into a tall glass and drink cold."], qty: ["1","250ml","30g","1 tbsp","80g"], ingredients: ["Banana","Milk","Oats","Peanut butter","Greek yogurt"] },
    { id: "apple-cinnamon-porridge", name: "Cinnamon Apple Porridge", slot: "breakfast", kcal: 490, protein: 15, carbs: 72, fat: 16, fibre: 7, time: 10, prep: 3, cost: 0.85, servings: 1, health: 87, env: 78, steps: ["Simmer the oats and milk in a small pan for 4 minutes, stirring.","Grate in half the apple and add the cinnamon.","Slice the rest of the apple and serve on top with the honey and walnuts."], qty: ["50g","250ml","1","1 tsp","10g","1 tsp"], ingredients: ["Oats","Milk","Apple","Cinnamon","Walnuts","Honey"] },
    { id: "tuna-pasta-salad", name: "Tuna Sweetcorn Pasta Salad", slot: "lunch", kcal: 430, protein: 27, carbs: 60, fat: 9, fibre: 5, time: 15, prep: 10, cost: 1.25, servings: 2, health: 84, env: 70, steps: ["Boil the pasta until al dente, drain and cool under cold water.","Flake in the tuna, then add sweetcorn, diced cucumber and lemon juice.","Stir through the mayonnaise, season and serve."], qty: ["150g","1 tin","100g","2 tbsp","1/2","1/2"], ingredients: ["Pasta","Tuna (tins)","Sweetcorn","Light mayo","Cucumber","Lemon"] },
    { id: "chicken-caesar-wrap", name: "Chicken Caesar Wrap", slot: "lunch", kcal: 410, protein: 32, carbs: 27, fat: 18, fibre: 3, time: 15, prep: 8, cost: 1.95, servings: 2, health: 78, env: 62, steps: ["Slice the cooked chicken into strips.","Toss the lettuce with the dressing, then fill the tortillas with chicken, lettuce and parmesan.","Roll up tightly and halve to serve."], qty: ["2 large","200g","100g","20g","3 tbsp"], ingredients: ["Tortillas","Chicken breast","Romaine lettuce","Parmesan","Caesar dressing"] },
    { id: "red-lentil-soup", name: "Red Lentil & Carrot Soup", slot: "lunch", kcal: 230, protein: 11, carbs: 33, fat: 5, fibre: 8, time: 30, prep: 8, cost: 0.55, servings: 4, health: 94, env: 92, steps: ["Soften the chopped onion and carrots in the oil for 5 minutes.","Add the lentils, stock and cumin, then simmer for 20 minutes.","Blend until smooth, season and serve hot."], qty: ["150g","3","1","1.2L","2 tsp","1 tbsp"], ingredients: ["Red lentils","Carrots","Onion","Vegetable stock","Cumin","Olive oil"] },
    { id: "falafel-pita", name: "Falafel Pita Pockets", slot: "lunch", kcal: 450, protein: 18, carbs: 56, fat: 17, fibre: 9, time: 15, prep: 10, cost: 1.45, servings: 2, health: 85, env: 86, steps: ["Warm the falafel and pita in a dry pan for 3 minutes.","Spread hummus inside each pita.","Fill with falafel, chopped cucumber, tomatoes and lettuce, then serve."], qty: ["8","2","4 tbsp","1/2","100g","50g"], ingredients: ["Falafel","Pita bread","Hummus","Cucumber","Cherry tomatoes","Lettuce"] },
    { id: "chicken-pesto-pasta", name: "Chicken Pesto Pasta", slot: "lunch", kcal: 520, protein: 34, carbs: 57, fat: 17, fibre: 5, time: 20, prep: 8, cost: 2.1, servings: 2, health: 80, env: 64, steps: ["Cook the fusilli until al dente and drain, reserving a splash of the water.","Pan-fry the sliced chicken until golden and cooked through.","Toss pasta, chicken, pesto and halved tomatoes together, loosening with the water.","Fold in the rocket and serve."], qty: ["150g","200g","3 tbsp","150g","40g"], ingredients: ["Fusilli","Chicken breast","Pesto","Cherry tomatoes","Rocket"] },
    { id: "bacon-avocado-blt", name: "Bacon & Avocado BLT", slot: "lunch", kcal: 520, protein: 20, carbs: 36, fat: 30, fibre: 7, time: 12, prep: 8, cost: 1.85, servings: 2, health: 66, env: 58, steps: ["Grill the bacon until crisp and toast the sourdough.","Mash the avocado and spread a little mayo on each slice.","Layer bacon, lettuce and sliced tomato between the toast slices.","Cut in half and serve."], qty: ["4 slices","4 rashers","60g","2","1","1 tbsp"], ingredients: ["Sourdough bread","Bacon","Lettuce","Tomato","Avocado","Mayo"] },
    { id: "bean-quesadilla", name: "Cheese & Bean Quesadilla", slot: "lunch", kcal: 440, protein: 21, carbs: 38, fat: 21, fibre: 7, time: 15, prep: 5, cost: 1.35, servings: 2, health: 74, env: 64, steps: ["Mash the beans with chopped spring onion.","Spread over half the tortilla, top with cheddar and fold.","Dry-fry for 2 minutes a side until golden and melty.","Slice and serve with salsa."], qty: ["2 large","100g","200g","2","60ml"], ingredients: ["Tortillas","Cheddar","Black beans","Spring onion","Salsa"] },
    { id: "prawn-linguine", name: "Lemon Garlic Prawn Linguine", slot: "dinner", kcal: 540, protein: 32, carbs: 63, fat: 17, fibre: 4, time: 20, prep: 8, cost: 2.45, servings: 2, health: 80, env: 58, steps: ["Cook the linguine until al dente and drain.","Melt the butter with garlic and chilli flakes for a minute.","Add the prawns and cook until pink, then squeeze in the lemon.","Toss with the pasta, scatter parsley and serve."], qty: ["180g","200g","3 cloves","30g","1","15g","1 pinch"], ingredients: ["Linguine","Prawns","Garlic","Butter","Lemon","Parsley","Chilli flakes"] },
    { id: "cottage-pie", name: "Cottage Pie", slot: "dinner", kcal: 450, protein: 34, carbs: 48, fat: 12, fibre: 7, time: 55, prep: 15, cost: 1.65, servings: 4, health: 82, env: 52, steps: ["Brown the mince, then stir in grated carrots, peas, stock and tomato purée and simmer 15 minutes.","Boil the potatoes until tender, then mash with the milk and butter.","Spoon the filling into a dish and top with the mash.","Bake at 200°C for 25 minutes until golden."], qty: ["500g","800g","3","150g","300ml","2 tbsp","50ml","20g"], ingredients: ["Beef mince","Potatoes","Carrots","Frozen peas","Beef stock","Tomato purée","Milk","Butter"] },
    { id: "thai-green-curry", name: "Thai Green Chicken Curry", slot: "dinner", kcal: 580, protein: 35, carbs: 62, fat: 21, fibre: 5, time: 35, prep: 10, cost: 2.1, servings: 4, health: 74, env: 46, steps: ["Fry the curry paste for a minute, then add the sliced chicken and coat.","Pour in the coconut milk and simmer for 15 minutes.","Add the green beans and fish sauce and cook 5 more minutes.","Serve over rice with torn basil."], qty: ["600g","3 tbsp","400ml","200g","300g","1 tbsp","20g"], ingredients: ["Chicken thigh","Green curry paste","Coconut milk","Green beans","Rice","Fish sauce","Thai basil"] },
    { id: "stuffed-peppers", name: "Mediterranean Stuffed Peppers", slot: "dinner", kcal: 380, protein: 15, carbs: 59, fat: 8, fibre: 10, time: 45, prep: 12, cost: 1.25, servings: 4, health: 90, env: 88, steps: ["Cook the rice and mix with beans, chopped tomatoes and paprika.","Halve and deseed the peppers, then fill with the rice mix.","Top with crumbled feta and bake at 190°C for 30 minutes."], qty: ["4 large","200g","400g","400g","100g","1 tsp"], ingredients: ["Peppers","Rice","Black beans","Chopped tomatoes","Feta","Smoked paprika"] },
    { id: "sausages-mash", name: "Sausages & Mash with Onion Gravy", slot: "dinner", kcal: 580, protein: 23, carbs: 50, fat: 29, fibre: 7, time: 40, prep: 10, cost: 1.85, servings: 4, health: 62, env: 48, steps: ["Boil the potatoes until tender, then mash with milk and butter.","Brown the sausages and sliced onion in a pan.","Add the stock and simmer for 10 minutes into a gravy.","Serve the sausages and gravy over the mash with the peas."], qty: ["6","800g","2","300ml","60ml","25g","150g"], ingredients: ["Pork sausages","Potatoes","Onion","Beef stock","Milk","Butter","Frozen peas"] },
    { id: "beef-tacos", name: "Beef & Black Bean Tacos", slot: "dinner", kcal: 490, protein: 38, carbs: 36, fat: 20, fibre: 9, time: 25, prep: 10, cost: 1.95, servings: 4, health: 74, env: 44, steps: ["Fry the mince with the taco seasoning until browned.","Warm the beans and taco shells.","Fill the shells with beef, beans, cheddar and shredded lettuce.","Top with salsa and serve."], qty: ["500g","12","400g","80g","100g","150ml","1 pack"], ingredients: ["Beef mince","Taco shells","Black beans","Cheddar","Lettuce","Salsa","Taco seasoning"] },
    { id: "cod-potatoes", name: "Lemon Herb Cod & Potatoes", slot: "dinner", kcal: 360, protein: 27, carbs: 44, fat: 8, fibre: 6, time: 30, prep: 8, cost: 2.35, servings: 2, health: 92, env: 68, steps: ["Toss the cubed potatoes with the garlic and half the oil, then roast at 200°C for 20 minutes.","Add the green beans and cod fillets, drizzle with the rest of the oil and season.","Bake 10 more minutes until the fish flakes, then finish with lemon and dill."], qty: ["2 fillets","400g","150g","1","1 tbsp","10g","2 cloves"], ingredients: ["Cod fillets","Potatoes","Green beans","Lemon","Olive oil","Dill","Garlic"] },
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
    ['Produce', /potato|lemon|lime|onion|garlic|spinach|ginger|broccoli|pepper|cucumber|tomato|carrot|celery|mushroom|banana|berries|apple|avocado|lettuce|rocket|parsley|dill|basil|corn|peas|green bean|veg/i],
    ['Bakery', /bread|tortilla|pappardelle|noodle|pasta|linguine|fusilli|pita|taco shell/i],
    ['Protein', /chicken|salmon|beef|tofu|egg|chickpea|beans|tuna|prawn|bacon|sausage|lentil|falafel|cod/i],
    ['Dairy', /yogurt|milk|cream|parmesan|butter|halloumi|feta/i],
    ['Pantry', /oil|oregano|rice|soy|honey|sesame|paprika|cumin|chocolate|oats|chia|seasoning|stock|passata|wine|bay|grains|hummus|cornflour|sriracha|curry|panko|protein powder|coconut|pesto|mayo|dressing|salsa|granola|walnut|peanut|chilli|fish sauce|purée|taco/i]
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
      minutes: recipe.time, servings: recipe.servings, steps: recipe.steps.slice(), ingredients: recipe.ingredients.slice(),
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
  function planFor(dateISO, variant, fridge, picks) {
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
      var picked = picks && picks[slot.key] ? RECIPES.filter(function (r) { return r.id === picks[slot.key] && r.slot === slot.key; })[0] : null;
      if (picked) pick = picked;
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

  function ingredientNames() {
    var seen = {}, out = [];
    RECIPES.forEach(function (r) {
      r.ingredients.forEach(function (n) {
        var k = norm(n);
        if (seen[k]) return;
        seen[k] = true;
        out.push(n);
      });
    });
    return out;
  }

  var AISLE_ORDER = ['Produce', 'Protein', 'Dairy', 'Bakery', 'Pantry', 'Other'];

  /* Every ingredient in the library, once, grouped by the same aisles as the shopping list. */
  function ingredientGroups() {
    var map = {};
    ingredientNames().forEach(function (n) {
      var a = aisleOf(n);
      (map[a] = map[a] || []).push(n);
    });
    return AISLE_ORDER.filter(function (a) { return map[a]; }).map(function (a) { return { aisle: a, items: map[a] }; });
  }

  function inPantry(pantry, name) {
    var set = listSet(pantry);
    return !!set[norm(name)];
  }

  /* Recipes you can cook now (0 missing) or nearly (1 missing): fewest missing first, then the healthiest. */
  function recipesFromPantry(pantry) {
    var set = listSet(pantry);
    return RECIPES.map(function (r) {
      var missing = r.ingredients.filter(function (n) { return !set[norm(n)]; });
      return {
        id: r.id, name: r.name, slot: r.slot, health: r.health, time: r.time,
        kcal: r.kcal, protein: r.protein, cost: r.cost,
        have: r.ingredients.length - missing.length, total: r.ingredients.length, missing: missing
      };
    }).filter(function (r) { return r.missing.length <= 1; })
      .sort(function (a, b) { return a.missing.length - b.missing.length || b.health - a.health || a.name.localeCompare(b.name); });
  }

  /* Quick-add keeps one recipe per slot per day: { 'YYYY-MM-DD': { dinner: 'recipe-id' } }. */
  function quickAdd(quick, dateISO, recipeId) {
    var r = RECIPES.filter(function (x) { return x.id === recipeId; })[0];
    var next = {};
    Object.keys(quick || {}).forEach(function (d) { next[d] = Object.assign({}, quick[d]); });
    if (!r) return next;
    var day = next[dateISO] || (next[dateISO] = {});
    day[r.slot] = r.id;
    return next;
  }

  function quickPicks(quick, dateISO) {
    return (quick && quick[dateISO]) || {};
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

  /* ---------- weekly grocery budget ---------- */
  var GROCERY_WEEK = DAILY.budget * 100;

  function parsePence(str) {
    var m = String(str == null ? '' : str).trim().replace(/^£/, '').match(/^(\d+)(?:[.,](\d{1,2}))?$/);
    if (!m) return null;
    var whole = parseInt(m[1], 10);
    var frac = m[2] ? parseInt((m[2] + '0').slice(0, 2), 10) : 0;
    var p = whole * 100 + frac;
    if (p <= 0 || p > 100000) return null;
    return p;
  }

  function weekStartOf(dateISO) {
    var d = new Date(String(dateISO) + 'T12:00:00Z');
    if (isNaN(d.getTime())) return '';
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  }

  function groceryBudget(spends, budget, weekStartISO) {
    var b = Number(budget);
    if (!isFinite(b) || b < 0) b = 0;
    var start = /^\d{4}-\d{2}-\d{2}$/.test(String(weekStartISO || '')) ? String(weekStartISO) : '';
    var byDay = [], index = {};
    for (var i = 0; i < 7; i++) {
      var iso = start ? isoShift(start, i) : '';
      if (iso) index[iso] = byDay.length;
      byDay.push({ date: iso, amount: 0, pct: 0 });
    }
    var spent = 0;
    (spends || []).forEach(function (s) {
      if (!s || !isFinite(s.amount) || s.amount <= 0) return;
      var k = index[String(s.date || '')];
      if (k == null) return;
      byDay[k].amount += s.amount;
      spent += s.amount;
    });
    byDay.forEach(function (r) { r.pct = b ? Math.round((r.amount / b) * 1000) / 10 : 0; });
    return { spent: spent, budget: b, left: b - spent, over: spent > b, pct: b ? Math.round((spent / b) * 100) : 0, byDay: byDay };
  }

  function addGrocerySpend(spends, entry) {
    var list = (spends || []).slice();
    var amount = Math.round(Number(entry && entry.amount) || 0);
    var date = String((entry && entry.date) || '');
    if (!(amount > 0) || amount > 100000 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return list;
    var n = 0;
    list.forEach(function (s) { var m = /^g(\d+)$/.exec(String((s && s.id) || '')); if (m) n = Math.max(n, +m[1]); });
    list.push({ id: 'g' + (n + 1), date: date, amount: amount, note: String((entry && entry.note) || '').trim().slice(0, 40) });
    return list;
  }

  function removeGrocerySpend(spends, id) {
    return (spends || []).filter(function (s) { return s && s.id !== id; });
  }


  var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* UK season table. Months are 1-12 and list when an item is British-grown
     and at its best. imported = shipped in year-round; allYear = grown here
     all year (glasshouse mushrooms). rank only orders the library strip. */
  var SEASON = {
    leeks:        { label: 'leeks', months: [1, 2, 3, 9, 10, 11, 12], rank: 1 },
    carrots:      { label: 'carrots', months: [1, 2, 6, 7, 8, 9, 10, 11, 12], rank: 2 },
    cabbage:      { label: 'cabbage', months: [1, 2, 3, 4, 9, 10, 11, 12], rank: 3 },
    strawberries: { label: 'strawberries', months: [6, 7, 8], rank: 3 },
    parsnips:     { label: 'parsnips', months: [1, 2, 10, 11, 12], rank: 4 },
    newPotatoes:  { label: 'new potatoes', months: [5, 6, 7, 8, 9], rank: 4 },
    sprouts:      { label: 'Brussels sprouts', months: [1, 2, 10, 11, 12], rank: 5 },
    berries:      { label: 'berries', months: [6, 7, 8, 9], rank: 5 },
    apples:       { label: 'apples', months: [1, 2, 9, 10, 11, 12], rank: 6 },
    peppers:      { label: 'peppers', months: [6, 7, 8, 9, 10], rank: 6 },
    tomatoes:     { label: 'tomatoes', months: [6, 7, 8, 9, 10], rank: 7 },
    celery:       { label: 'celery', months: [1, 2, 8, 9, 10, 11, 12], rank: 7 },
    onion:        { label: 'onions', months: [1, 2, 3, 7, 8, 9, 10, 11, 12], rank: 8 },
    potatoes:     { label: 'potatoes', months: [1, 2, 3, 7, 8, 9, 10, 11, 12], rank: 9 },
    broccoli:     { label: 'broccoli', months: [1, 2, 3, 6, 7, 8, 9, 10], rank: 10 },
    mushrooms:    { label: 'mushrooms', months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], allYear: true, rank: 10 },
    garlic:       { label: 'garlic', months: [7, 8, 9, 10, 11, 12], rank: 11 },
    cucumber:     { label: 'cucumber', months: [6, 7, 8, 9], rank: 12 },
    pears:        { label: 'pears', months: [1, 2, 9, 10, 11, 12], rank: 13 },
    kale:         { label: 'kale', months: [1, 2, 3, 9, 10, 11, 12], rank: 14 },
    cauliflower:  { label: 'cauliflower', months: [1, 2, 3, 4, 12], rank: 14 },
    spinach:      { label: 'spinach', months: [4, 5, 6, 7, 8, 9, 10], rank: 15 },
    lettuce:      { label: 'lettuce', months: [5, 6, 7, 8, 9], rank: 16 },
    courgettes:   { label: 'courgettes', months: [6, 7, 8, 9], rank: 16 },
    peas:         { label: 'peas', months: [6, 7, 8], rank: 17 },
    runnerBeans:  { label: 'runner beans', months: [7, 8, 9], rank: 18 },
    rhubarb:      { label: 'rhubarb', months: [4, 5, 6], rank: 18 },
    beetroot:     { label: 'beetroot', months: [6, 7, 8, 9, 10], rank: 19 },
    stirfryVeg:   { label: 'stir-fry veg', months: [6, 7, 8, 9, 10], rank: 20 },
    rocket:       { label: 'rocket', months: [4, 5, 6, 7, 8, 9, 10], rank: 21 },
    sweetcorn:    { label: 'sweetcorn', months: [8, 9, 10], rank: 22 },
    greenBeans:   { label: 'green beans', months: [7, 8, 9], rank: 23 },
    herbs:        { label: 'fresh herbs', months: [4, 5, 6, 7, 8, 9, 10], rank: 24 },
    avocado:      { label: 'avocados', months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], imported: true },
    lemon:        { label: 'lemons', months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], imported: true },
    lime:         { label: 'limes', months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], imported: true },
    ginger:       { label: 'ginger', months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], imported: true },
    bananas:      { label: 'bananas', months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], imported: true }
  };

  var SEASON_MOOD = {
    12: 'Roots and brassicas at their best', 1: 'Roots and brassicas at their best', 2: 'Roots and brassicas at their best',
    3: 'Spring greens and the first salads', 4: 'Spring greens and the first salads', 5: 'Spring greens and the first salads',
    6: 'Summer berries, tomatoes and salads', 7: 'Summer berries, tomatoes and salads', 8: 'Summer berries, tomatoes and salads',
    9: 'Harvest roots and orchard fruit', 10: 'Harvest roots and orchard fruit', 11: 'Harvest roots and orchard fruit'
  };

  var FRESH_RULES = [
    [/new potatoes?/i, 'newPotatoes'],
    [/\bpotatoes?\b/i, 'potatoes'],
    [/lemons?/i, 'lemon'],
    [/limes?/i, 'lime'],
    [/onions?/i, 'onion'],
    [/garlic/i, 'garlic'],
    [/peppers?/i, 'peppers'],
    [/spinach/i, 'spinach'],
    [/ginger/i, 'ginger'],
    [/broccoli/i, 'broccoli'],
    [/cucumber/i, 'cucumber'],
    [/tomatoes|tomato|passata/i, 'tomatoes'],
    [/carrots?/i, 'carrots'],
    [/celery/i, 'celery'],
    [/mushrooms?/i, 'mushrooms'],
    [/bananas?/i, 'bananas'],
    [/berries/i, 'berries'],
    [/stir-fry veg/i, 'stirfryVeg']
  ];

  var RECIPE_BY_ID = {};
  RECIPES.forEach(function (r) { RECIPE_BY_ID[r.id] = r; });

  function produceKey(name) {
    for (var i = 0; i < FRESH_RULES.length; i++) {
      if (FRESH_RULES[i][0].test(String(name))) return FRESH_RULES[i][1];
    }
    return null;
  }

  function monthOf(dateISO) {
    var m = parseInt(String(dateISO || '').slice(5, 7), 10);
    if (m >= 1 && m <= 12) return m;
    return new Date().getUTCMonth() + 1;
  }

  /* Fresh produce named in a recipe, deduped, in recipe order. */
  function freshItems(recipeOrId) {
    var recipe = typeof recipeOrId === 'string' ? RECIPE_BY_ID[recipeOrId] : recipeOrId;
    if (!recipe) return [];
    var seen = {}, out = [];
    recipe.ingredients.forEach(function (name) {
      var key = produceKey(name);
      if (!key || seen[key] || !SEASON[key]) return;
      seen[key] = true;
      out.push({ key: key, label: SEASON[key].label, ingredient: name });
    });
    return out;
  }

  /* What is in season, out of season or imported for one recipe in a month. */
  function seasonNote(recipeId, dateISO) {
    var month = monthOf(dateISO);
    var inSeason = [], outOfSeason = [], imported = [];
    freshItems(recipeId).forEach(function (it) {
      var s = SEASON[it.key];
      if (s.imported) imported.push(it.label);
      else if (s.months.indexOf(month) !== -1) inSeason.push(it.label);
      else outOfSeason.push(it.label);
    });
    var parts = [];
    if (inSeason.length) parts.push('In season now: ' + inSeason.join(', '));
    if (outOfSeason.length) parts.push((inSeason.length ? 'out: ' : 'Out of season: ') + outOfSeason.join(', '));
    if (imported.length) parts.push(((inSeason.length || outOfSeason.length) ? 'imported: ' : 'Imported: ') + imported.join(', '));
    var note = parts.length ? parts.join(' · ') : 'Store-cupboard recipe — nothing fresh to track';
    return { month: month, inSeason: inSeason, outOfSeason: outOfSeason, imported: imported, note: note };
  }

  /* Top British produce in season for a month, for the library header strip. */
  function seasonStrip(dateISO, n) {
    var month = monthOf(dateISO);
    var produce = Object.keys(SEASON).filter(function (k) {
      var s = SEASON[k];
      return !s.imported && s.months.indexOf(month) !== -1;
    }).map(function (k) { return SEASON[k]; })
      .sort(function (a, b) { return (a.rank || 99) - (b.rank || 99) || a.label.localeCompare(b.label); })
      .slice(0, n || 6)
      .map(function (s) { return s.label; });
    return { month: month, name: MONTH_NAMES[month - 1], mood: SEASON_MOOD[month], produce: produce };
  }

  function seasonLine(dateISO) {
    var st = seasonStrip(dateISO, 6);
    return st.mood + ' — in season in ' + st.name + ': ' + st.produce.join(', ');
  }


  return {
    SLOTS: SLOTS, RECIPES: RECIPES, FRIDGE: FRIDGE, PANTRY: PANTRY, VARIANTS: VARIANTS, ORDER_COUNT: ORDER_COUNT, DAILY: DAILY,
    planFor: planFor, totals: totals, shoppingList: shoppingList, orderFour: orderFour, missingFor: missingFor,
    sampleCooked: sampleCooked, topCooked: topCooked, bumpCooked: bumpCooked,
    isoShift: isoShift, planWeek: planWeek, weekTotals: weekTotals, weekShopping: weekShopping, aisleOf: aisleOf,
    GROCERY_WEEK: GROCERY_WEEK, parsePence: parsePence, weekStartOf: weekStartOf, groceryBudget: groceryBudget, addGrocerySpend: addGrocerySpend, removeGrocerySpend: removeGrocerySpend,
    scaleQty: scaleQty, scaledIngredients: scaledIngredients, costFor: costFor, filterRecipes: filterRecipes, recipeMeal: recipeMeal,
    SEASON: SEASON, produceKey: produceKey, freshItems: freshItems, seasonNote: seasonNote, seasonStrip: seasonStrip, seasonLine: seasonLine,
    ingredientNames: ingredientNames, ingredientGroups: ingredientGroups, inPantry: inPantry, recipesFromPantry: recipesFromPantry, quickAdd: quickAdd, quickPicks: quickPicks
  };
});
