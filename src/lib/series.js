/*
 * Dayward - Study: series of the day.
 *
 * One curated series a day: five short questions on a single idea, picked from
 * a fixed rotation by day of year. Progress lives in state.series = { date, done }
 * so a series is finished on the day it is served and starts fresh the next.
 * Pure functions, UMD, no DOM: the same file drives the app and the node tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardSeries = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAY_MS = 86400000;

  function toMs(iso) {
    var p = String(iso).split('-');
    return Date.UTC(+p[0], +p[1] - 1, +p[2]);
  }

  function dayOfYear(iso) {
    return Math.round((toMs(iso) - Date.UTC(+String(iso).slice(0, 4), 0, 1)) / DAY_MS) + 1;
  }

  var SERIES = [
    {
      id: 'cell-energy', subject: 'Biology', title: 'How a cell pays for work',
      lead: 'Five questions on ATP, respiration and why oxygen matters.',
      items: [
        { q: 'What is ATP, and why is it called the cell\u2019s energy currency?', a: 'A molecule that carries usable energy in its phosphate bonds. Cells spend it to power reactions and rebuild it continuously from respiration.' },
        { q: 'Where does most aerobic ATP production happen?', a: 'At the inner mitochondrial membrane, where oxidative phosphorylation uses the electron transport chain and ATP synthase.' },
        { q: 'What does glycolysis yield per glucose molecule, and where?', a: 'In the cytoplasm: a net 2 ATP and 2 NADH, plus two molecules of pyruvate.' },
        { q: 'What happens to pyruvate when oxygen is scarce?', a: 'It is converted to lactate. This uses NADH to regenerate NAD+, so glycolysis can keep running.' },
        { q: 'Why do mature red blood cells depend on glycolysis alone?', a: 'They have no mitochondria, so they cannot run the citric acid cycle or oxidative phosphorylation.' }
      ]
    },
    {
      id: 'derivatives', subject: 'Maths', title: 'The derivative as a rate',
      lead: 'Five prompts on gradients, the chain rule and concavity.',
      items: [
        { q: 'What does f\u2032(a) measure at x = a?', a: 'The instantaneous rate of change of f at a: the gradient of the tangent to y = f(x) at that point.' },
        { q: 'Differentiate y = x^5.', a: 'dy/dx = 5x^4. Bring the power down, then subtract one from it.' },
        { q: 'Differentiate y = e^x and y = ln x.', a: 'e^x stays e^x; ln x differentiates to 1/x.' },
        { q: 'Chain rule: differentiate y = (3x + 1)^5.', a: 'dy/dx = 5(3x + 1)^4 \u00d7 3 = 15(3x + 1)^4.' },
        { q: 'What does f\u2033(x) < 0 over an interval tell you?', a: 'The curve is concave down there: the gradient is decreasing as x increases.' }
      ]
    },
    {
      id: 'russia-1917', subject: 'History', title: 'Russia, 1917',
      lead: 'Five questions on the turning points from February to the NEP.',
      items: [
        { q: 'What did the February Revolution of 1917 achieve?', a: 'It ended Tsarist rule: Nicholas II abdicated, and a Provisional Government shared power with the Petrograd Soviet.' },
        { q: 'What did Lenin\u2019s April Theses call for?', a: 'No support for the Provisional Government, an end to the war, land to the peasants, and all power to the soviets.' },
        { q: 'What did the Treaty of Brest-Litovsk cost Russia in March 1918?', a: 'A quarter of its European territory, about a third of its population, and most of its coal and iron.' },
        { q: 'What was War Communism?', a: 'The Bolshevik policy of grain requisitioning and state control of industry, 1918\u201321.' },
        { q: 'What did the Kronstadt rising of March 1921 lead to?', a: 'Sailors had turned against Bolshevik rule; Lenin responded by replacing grain requisitioning with the New Economic Policy.' }
      ]
    },
    {
      id: 'memory', subject: 'Psychology', title: 'How memory sticks',
      lead: 'Five questions on retrieval, spacing and why rereading fails.',
      items: [
        { q: 'What is the testing effect?', a: 'Retrieving an answer from memory strengthens it more than rereading the same material.' },
        { q: 'Why does spacing out review beat cramming?', a: 'Each recall after partial forgetting is effortful, and effortful retrieval makes the memory more durable.' },
        { q: 'What is interleaving?', a: 'Mixing different problem types in one session, so you practise choosing the method as well as using it.' },
        { q: 'What does the forgetting curve show?', a: 'Without review, retention drops steeply within days; each well-timed review flattens the curve.' },
        { q: 'What makes feedback most useful for learning?', a: 'It is specific about the error and says what to do next, not just whether the answer was right.' }
      ]
    },
    {
      id: 'bonding', subject: 'Chemistry', title: 'What holds atoms together',
      lead: 'Five questions on ionic, covalent and hydrogen bonding.',
      items: [
        { q: 'Why does sodium chloride melt at 801 \u00b0C?', a: 'A giant ionic lattice: strong electrostatic attraction between Na+ and Cl\u2212 ions must be broken.' },
        { q: 'What is a covalent bond?', a: 'A shared pair of electrons, held between two nuclei.' },
        { q: 'What is electronegativity?', a: 'An atom\u2019s tendency to attract the shared electrons in a covalent bond.' },
        { q: 'Why is water\u2019s boiling point unusually high for its size?', a: 'Strong hydrogen bonds form between water molecules, far stronger than the London forces in similar-sized molecules.' },
        { q: 'Why does solid salt not conduct electricity, but molten salt does?', a: 'In the solid the ions are locked in place; when it melts they are free to move and carry charge.' }
      ]
    },
    {
      id: 'inflation', subject: 'Economics', title: 'Inflation in five questions',
      lead: 'Five prompts on price levels, real terms and interest rates.',
      items: [
        { q: 'What is inflation?', a: 'A sustained rise in the general price level, usually measured by the Consumer Prices Index (CPI).' },
        { q: 'What does \u201creal\u201d mean in real wages or real GDP?', a: 'Adjusted for inflation, so the figure shows purchasing power instead of just the number of pounds.' },
        { q: 'What is demand-pull inflation?', a: 'Prices rise because total demand grows faster than the economy can produce.' },
        { q: 'Why does a central bank raise interest rates?', a: 'To cool borrowing and spending, and to hold down expectations, when inflation is above target.' },
        { q: 'What is the Bank of England\u2019s inflation target?', a: '2% measured by the CPI, with an open letter to the Chancellor if it is missed by more than 1 percentage point.' }
      ]
    },
    {
      id: 'newton', subject: 'Physics', title: 'Newton in motion',
      lead: 'Five prompts on force, inertia and worked F = ma.',
      items: [
        { q: 'State Newton\u2019s first law.', a: 'An object stays at rest or moves at constant velocity unless a resultant force acts on it.' },
        { q: 'What is Newton\u2019s second law?', a: 'The resultant force on an object equals its mass times its acceleration: F = ma.' },
        { q: 'Why do you lurch forward when a bus brakes?', a: 'Inertia: your body keeps its forward velocity, while the bus slows beneath you.' },
        { q: 'When you push a wall, what is the Newton\u2019s third law pair?', a: 'The wall pushes you back with an equal force in the opposite direction.' },
        { q: 'A 1,200 kg car goes from 0 to 20 m/s in 8 s. What resultant force acts on it?', a: 'a = 20 \u00f7 8 = 2.5 m/s\u00b2, so F = 1,200 \u00d7 2.5 = 3,000 N.' }
      ]
    },
    {
      id: 'arguments', subject: 'Critical thinking', title: 'Spot the faulty argument',
      lead: 'Five questions on fallacies, evidence and proof.',
      items: [
        { q: 'What is an ad hominem argument?', a: 'Attacking the person making an argument instead of answering the argument itself.' },
        { q: 'What is a straw man?', a: 'Refuting a distorted, weaker version of an opponent\u2019s argument and claiming it is theirs.' },
        { q: 'Why is \u201ccorrelation is not causation\u201d a useful warning?', a: 'Because two things rising together may share a common cause, or run in reverse, rather than one causing the other.' },
        { q: 'What is a counterexample?', a: 'A single case where a claim is false. One is enough to disprove a universal claim.' },
        { q: 'What is a necessary condition?', a: 'Something that must hold for a claim to be true, though it may not be enough on its own.' }
      ]
    },
    {
      id: 'carbon', subject: 'Earth science', title: 'Following the carbon',
      lead: 'Five questions on where carbon lives and how it moves.',
      items: [
        { q: 'What are the main ways CO\u2082 leaves the atmosphere?', a: 'Photosynthesis by plants and algae, dissolving into the oceans, and being locked into carbonate rocks.' },
        { q: 'Where is most of Earth\u2019s carbon stored?', a: 'In the rocks and sediments of the crust \u2014 the lithosphere holds nearly all of it.' },
        { q: 'How does carbon return to the atmosphere from living things?', a: 'Respiration releases CO\u2082; so do decay and the burning of biomass and fossil fuels.' },
        { q: 'What is carbon sequestration?', a: 'Capturing CO\u2082 and storing it long term \u2014 in forests, soils or underground rock formations.' },
        { q: 'Why does ocean temperature affect how much CO\u2082 the sea holds?', a: 'Cold water dissolves more CO\u2082. A warming ocean can lose some of it back to the air.' }
      ]
    },
    {
      id: 'stats', subject: 'Statistics', title: 'Averages that tell the truth',
      lead: 'Five prompts on summarising data without being fooled.',
      items: [
        { q: 'When is the median better than the mean?', a: 'When the data is skewed: house prices or incomes, where a few very high values drag the mean above what is typical.' },
        { q: 'What does standard deviation measure?', a: 'How spread out the values are \u2014 roughly, the typical distance of a value from the mean.' },
        { q: 'What does a correlation of \u22120.8 tell you?', a: 'A strong negative linear relationship: as one variable rises, the other tends to fall.' },
        { q: 'What is the difference between a population and a sample?', a: 'The population is the whole group you want to know about; the sample is the smaller set you actually measure.' },
        { q: 'What is a 95% confidence interval?', a: 'A range that would contain the true value in about 95% of repeated samples taken the same way.' }
      ]
    }
  ];

  function indexFor(today) {
    var n = SERIES.length;
    return ((dayOfYear(today) - 1) % n + n) % n;
  }

  function forDay(today) {
    var i = indexFor(today);
    var s = SERIES[i];
    return {
      id: s.id, subject: s.subject, title: s.title, lead: s.lead, items: s.items,
      index: i, number: i + 1, count: SERIES.length, date: today
    };
  }

  function totalFor(today) { return SERIES[indexFor(today)].items.length; }

  function clean(raw, today) {
    var total = totalFor(today);
    var done = [];
    if (raw && raw.date === today && Array.isArray(raw.done)) {
      raw.done.forEach(function (n) {
        if (Number.isInteger(n) && n >= 0 && n < total && done.indexOf(n) === -1) done.push(n);
      });
      done.sort(function (a, b) { return a - b; });
    }
    return { date: today, done: done };
  }

  function progress(raw, today) {
    var entry = clean(raw, today);
    var total = totalFor(today);
    return {
      done: entry.done.length, total: total,
      pct: total ? Math.round(entry.done.length / total * 100) : 0,
      complete: entry.done.length === total
    };
  }

  function nextIndex(raw, today) {
    var entry = clean(raw, today);
    var total = totalFor(today);
    for (var i = 0; i < total; i++) if (entry.done.indexOf(i) === -1) return i;
    return -1;
  }

  function markDone(raw, index, today) {
    var entry = clean(raw, today);
    var total = totalFor(today);
    if (Number.isInteger(index) && index >= 0 && index < total && entry.done.indexOf(index) === -1) {
      entry.done.push(index);
      entry.done.sort(function (a, b) { return a - b; });
    }
    return entry;
  }

  function replay(today) { return { date: today, done: [] }; }

  return {
    all: SERIES, count: SERIES.length,
    dayOfYear: dayOfYear, indexFor: indexFor, forDay: forDay, totalFor: totalFor,
    clean: clean, progress: progress, nextIndex: nextIndex, markDone: markDone, replay: replay
  };
});
