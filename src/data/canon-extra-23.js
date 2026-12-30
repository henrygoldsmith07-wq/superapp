/* Canon extra courses — kitchen and everyday-food skills.
 * Appends to window.CANON; course shape: { id, strand, title, blurb, lessons: [{ title, body, quiz: { q, options: [3], a: 0..2 } }] }
 */
(function (root) {
  'use strict';
  var courses = [
    {
      id: 'cooking-fundamentals',
      strand: 'More',
      title: 'Cooking fundamentals',
      blurb: 'What cooks actually control: heat, salt, time and watching the food while it changes.',
      lessons: [
        {
          title: 'Read the whole recipe first',
          body: 'Read the recipe end to end before you turn on the heat. Note the prep that can be done ahead and the moments where things move fast, so you are not chopping while something burns.',
          quiz: { q: 'Why read the whole recipe before cooking?', options: ['To memorise every word', 'To see the order and timing before you start', 'It makes the food taste better'], a: 1 }
        },
        {
          title: 'Heat is an ingredient',
          body: 'A pan that is properly preheated browns food instead of steaming it. Wait until the oil shimmers and moves like water, then add the food and leave it alone until it releases from the pan.',
          quiz: { q: 'What happens when food goes into a cold pan?', options: ['It browns faster', 'It steams and sticks more', 'It loses all its water'], a: 1 }
        },
        {
          title: 'Salt early, taste late',
          body: 'Salting early gives salt time to move through the food, so a little goes a long way. Taste at the end anyway: seasoning is adjusted in layers, not once.',
          quiz: { q: 'The best habit with seasoning is to:', options: ['Salt once at the start and never taste', 'Salt in stages and taste before serving', 'Only salt at the table'], a: 1 }
        },
        {
          title: 'The done test: sight, sound, smell',
          body: 'Timers cover the average; the food tells you the truth. Look at the colour, listen to the sizzle quiet down, and smell for browning before you trust a clock.',
          quiz: { q: 'Which is the best sign a pan-fried item is nearly done?', options: ['The sizzle stops completely at once', 'Golden colour and a quieter sizzle', 'The timer has reached zero, whatever it looks like'], a: 1 }
        }
      ]
    },
    {
      id: 'knife-skills',
      strand: 'More',
      title: 'Knife skills',
      blurb: 'Grip, sharpness and a few repeatable cuts that make prep faster and fingers safer.',
      lessons: [
        {
          title: 'The claw and the pinch grip',
          body: 'Hold the knife with thumb and forefinger pinching the blade where it meets the handle. Curl the other hand so the knuckles guide the blade and the fingertips stay tucked behind.',
          quiz: { q: 'Why use the claw grip on the guiding hand?', options: ['It looks professional', 'The knuckle guides the blade and the fingertips stay out of the way', 'It lets you cut faster without looking'], a: 1 }
        },
        {
          title: 'Sharp beats fast',
          body: 'A dull blade crushes and slides off food, which is when it slips and cuts you. Hone the edge regularly and keep the knife sharp; a sharp knife is a safe knife.',
          quiz: { q: 'Why is a dull knife more dangerous than a sharp one?', options: ['It is heavier', 'It skids off the food surface', 'It rusts faster'], a: 1 }
        },
        {
          title: 'Three cuts worth knowing',
          body: 'The baton is a thick stick, the dice is a cube, and the julienne is a thin matchstick. Every cut is built from a slice, so get a flat, stable face on the food before you start.',
          quiz: { q: 'What do baton, dice and julienne all start from?', options: ['A round slice', 'A flat, stable face on the food', 'A fine dice'], a: 1 }
        },
        {
          title: 'Set the board up first',
          body: 'Stop the board sliding with a damp towel underneath and give yourself room on the side you cut from. A tidy station is faster than a crowded one, and less food ends up on the floor.',
          quiz: { q: 'What is the simplest way to stop a board slipping?', options: ['Stand on it', 'A damp towel underneath', 'Pile food on the edges'], a: 1 }
        }
      ]
    },
    {
      id: 'meal-prep',
      strand: 'More',
      title: 'Meal prep',
      blurb: 'A repeatable weekly system: batch the base, vary the finish, cool and store it properly.',
      lessons: [
        {
          title: 'Pick a prep window',
          body: 'Choose one or two fixed slots in the week and keep them short, around 90 minutes. A fixed window beats motivation: you shop before it and cook what you bought during it.',
          quiz: { q: 'What makes meal prep stick?', options: ['Cooking every night from scratch', 'A fixed, short prep window each week', 'Buying whatever looks good each day'], a: 1 }
        },
        {
          title: 'Batch the base, vary the finish',
          body: 'Cook neutral bases once — grains, roast vegetables, beans, a plain protein — and change the sauce or spice when you eat. You get variety without cooking twice.',
          quiz: { q: 'The point of batching base ingredients is to:', options: ['Eat the same meal five times', 'Change the finishing sauce or spice on the day', 'Avoid cooking vegetables'], a: 1 }
        },
        {
          title: 'Cool fast, don’t trap steam',
          body: 'Hot food in a deep container stays warm for hours, which is exactly when bacteria multiply. Spread it out or split it into smaller containers, then refrigerate within two hours of cooking.',
          quiz: { q: 'Why split hot food into shallow containers before refrigerating?', options: ['It looks tidier', 'It cools faster, out of the warm danger zone', 'It saves room in the fridge'], a: 1 }
        },
        {
          title: 'The three-day rotation',
          body: 'Plan prepped meals to be eaten within about three days, or freeze portions you will not reach in time. A short rotation keeps the fridge clear and the food at its best.',
          quiz: { q: 'What should you do with portions you won’t eat within about three days?', options: ['Leave them in the fridge', 'Freeze them', 'Add extra salt'], a: 1 }
        }
      ]
    },
    {
      id: 'food-safety',
      strand: 'More',
      title: 'Food safety',
      blurb: 'The handful of rules that prevent most food poisoning: temperature, cooling, safe reheating, and keeping raw and ready apart.',
      lessons: [
        {
          title: 'The temperature danger zone',
          body: 'Between about 5°C and 60°C is where bacteria on food multiply fastest. Keep cold food cold, hot food hot, and don’t leave anything sitting out in that range.',
          quiz: { q: 'What is the temperature danger zone for food?', options: ['-18°C to 0°C', 'About 5°C to 60°C', 'Above 80°C'], a: 1 }
        },
        {
          title: 'Cook to temperature',
          body: 'Colour is a poor guide on meat. Use a probe thermometer: poultry should reach 74°C, mince and sausages 71°C, and leftovers reheat to 74°C.',
          quiz: { q: 'Chicken is safely cooked when its internal temperature reaches:', options: ['60°C', '65°C', '74°C'], a: 2 }
        },
        {
          title: 'Cross-contamination: raw below, ready above',
          body: 'Keep raw meat below ready-to-eat food in the fridge so drips cannot fall onto it. Use a separate board or wash up properly between raw meat and anything you will eat uncooked.',
          quiz: { q: 'Where should raw meat sit in the fridge?', options: ['On the top shelf', 'On the bottom shelf, below ready-to-eat food', 'Next to the cooked leftovers'], a: 1 }
        },
        {
          title: 'Cool down, reheat once',
          body: 'Cool cooked food quickly and refrigerate within two hours. Reheat it once, piping hot all the way through, and do not keep reheating the same batch.',
          quiz: { q: 'How often should a portion of leftovers be reheated?', options: ['As many times as you like', 'Once', 'Every day until it is gone'], a: 1 }
        },
        {
          title: 'The two-hour, two-day rule',
          body: 'Food left out for more than about two hours should be thrown away, not put back. Leftovers kept in the fridge are best eaten within two days.',
          quiz: { q: 'Food has sat at room temperature for three hours. What should you do?', options: ['Refrigerate it and eat it later', 'Reheat it and eat it now', 'Throw it away'], a: 2 }
        }
      ]
    },
    {
      id: 'protein-and-macros',
      strand: 'More',
      title: 'Protein and macros',
      blurb: 'What protein, carbs and fat do, how much protein you need, and how to read a label without maths panic.',
      lessons: [
        {
          title: 'What the three macros do',
          body: 'Protein supplies the building blocks for muscle and tissue, carbohydrate is the quick fuel, and fat carries hormones, vitamins and energy. Every food is a mix of all three, not just one.',
          quiz: { q: 'Which macro is most directly used to build and repair tissue?', options: ['Carbohydrate', 'Protein', 'Fat'], a: 1 }
        },
        {
          title: 'Protein: a practical target',
          body: 'Research puts a good daily target at about 1.6 to 2.2 grams of protein per kilogram of bodyweight for most active people. Split it across meals — roughly 25 to 40 grams at each — rather than banking it all at dinner.',
          quiz: { q: 'A common daily protein target for active people is:', options: ['About 0.4 g per kg', 'About 1.6 to 2.2 g per kg', 'About 5 g per kg'], a: 1 }
        },
        {
          title: 'Calories set the direction',
          body: 'Whether you gain or lose weight depends on the balance of energy across the day. Protein matters most for keeping muscle while you are in a deficit, so keep it high when calories drop.',
          quiz: { q: 'Why keep protein high while eating fewer calories?', options: ['It stops you feeling full', 'It helps preserve muscle mass in a deficit', 'It speeds up digestion'], a: 1 }
        },
        {
          title: 'Reading labels without panic',
          body: 'Compare foods per 100 g for an honest swap, and per serving for what you actually eat. A label that shouts a number often hides the portion it refers to.',
          quiz: { q: 'What is the fairest way to compare two similar foods?', options: ['The big print on the front', 'Per 100 g', 'Which pack is bigger'], a: 1 }
        }
      ]
    },
    {
      id: 'hydration-science',
      strand: 'More',
      title: 'Hydration science',
      blurb: 'Why water needs vary, what electrolytes actually replace, and how caffeine and alcohol fit in.',
      lessons: [
        {
          title: 'Thirst is a real signal',
          body: 'Fluid needs change with body size, weather, activity and what you eat. Thirst plus a pale-yellow urine colour are decent everyday guides; no single “eight glasses” number fits everyone.',
          quiz: { q: 'Which is a reasonable everyday hydration check?', options: ['Counting exactly eight glasses', 'Thirst and pale-yellow urine', 'Weighing yourself hourly'], a: 1 }
        },
        {
          title: 'What sweat takes',
          body: 'Sweat is mostly water with sodium as the main electrolyte lost. After a long, sweaty session, replace both — water with a pinch of salt or an electrolyte drink — rather than water alone.',
          quiz: { q: 'Which electrolyte is lost in the greatest amount in sweat?', options: ['Potassium', 'Sodium', 'Calcium'], a: 1 }
        },
        {
          title: 'Caffeine and alcohol',
          body: 'Caffeine is a mild diuretic, but it still counts towards fluid intake. Alcohol suppresses a hormone that helps the kidneys hold water, so it tends to increase urine output.',
          quiz: { q: 'Which statement is accurate?', options: ['Caffeine does not count as fluid', 'Alcohol reduces the hormone that helps the kidneys retain water', 'Alcohol hydrates you better than water'], a: 1 }
        }
      ]
    },
    {
      id: 'grocery-budgeting',
      strand: 'More',
      title: 'Grocery budgeting',
      blurb: 'Spend less without eating worse: start from what you have, compare cost per portion, and keep a weekly number.',
      lessons: [
        {
          title: 'Plan from what you already have',
          body: 'Shop your cupboards first. List what needs using up and build the week’s meals around it, which cuts waste and the bill in the same move.',
          quiz: { q: 'What is the first step in planning a cheap shop?', options: ['Buy whatever is on offer', 'Check what you already have', 'Order a takeaway'], a: 1 }
        },
        {
          title: 'Cost per portion beats cost per pack',
          body: 'A bigger pack can be cheaper per portion, but only if you actually eat it. Compare the cost per serving, not the pack price, and remember that cheap food you throw away is not cheap.',
          quiz: { q: 'What is the better number to compare on the shelf?', options: ['The pack price', 'The cost per portion', 'The size of the label'], a: 1 }
        },
        {
          title: 'Keep a staples list',
          body: 'Eggs, oats, rice, dried or tinned beans, frozen vegetables and tinned tomatoes cover a lot of cheap meals. A short staples list you restock automatically keeps the cupboard useful.',
          quiz: { q: 'Why keep a standing staples list?', options: ['So you always have the bases for cheap meals', 'So you never cook anything new', 'To avoid fresh food'], a: 1 }
        },
        {
          title: 'Set a weekly number',
          body: 'Decide the cap before you shop, keep the receipt and compare each week. A target you can see makes the small swaps add up.',
          quiz: { q: 'When is the best time to set the weekly grocery cap?', options: ['After you have paid', 'Before you shop', 'Never'], a: 1 }
        }
      ]
    },
    {
      id: 'fermentation-basics',
      strand: 'More',
      title: 'Fermentation basics',
      blurb: 'How friendly microbes turn vegetables into sauerkraut and kimchi — and the salt, temperature and hygiene rules that keep it safe.',
      lessons: [
        {
          title: 'What fermentation is',
          body: 'Fermentation uses microbes to break down sugars into acids, gases or alcohol. In vegetable ferments, lactic acid bacteria convert sugars to lactic acid, which sours the food and helps keep spoilage organisms out.',
          quiz: { q: 'What do lactic acid bacteria mainly produce in a vegetable ferment?', options: ['Lactic acid', 'Caffeine', 'Gluten'], a: 0 }
        },
        {
          title: 'Salt and temperature keep it safe',
          body: 'Salt pulls water out of the vegetables and makes the brine hostile to unwanted microbes. For most vegetable ferments, roughly 2% salt by weight and a cool room temperature (about 18–22°C) are the safe starting point.',
          quiz: { q: 'What does the salt do in a vegetable ferment?', options: ['Makes it sweet', 'Draws out water and discourages unwanted microbes', 'Speeds up mould growth'], a: 1 }
        },
        {
          title: 'Your first jar: sauerkraut',
          body: 'Shred cabbage, weigh it, and add 2% of that weight in salt. Massage until it releases its own brine, pack it under the liquid and keep it submerged with a weight, covered loosely, for about a week to a fortnight.',
          quiz: { q: 'What is the key rule when packing the cabbage?', options: ['Leave it dry and exposed to air', 'Keep it under the brine, away from air', 'Seal it airtight while it ferments'], a: 1 }
        },
        {
          title: 'When to throw it out',
          body: 'A thin white film, bubbles and a sour smell are normal. Mould that is fuzzy or coloured, a putrid smell or a slimy texture are not — bin the batch and start again.',
          quiz: { q: 'Which sign means you should throw the ferment away?', options: ['Bubbles and a sour smell', 'Fuzzy, coloured mould or a putrid smell', 'The liquid turned cloudy'], a: 1 }
        }
      ]
    }
  ];
  root.CANON = root.CANON || [];
  for (var i = 0; i < courses.length; i++) root.CANON.push(courses[i]);
})(typeof window !== 'undefined' ? window : globalThis);
