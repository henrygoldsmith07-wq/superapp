/*
 * Deterministic sample data for the Dayward prototype (seed 20261229).
 * It is generated, not real: every screen that shows it labels it "sample".
 * The same dataset drives Today, the 7-day charts, Pulse findings, Supps and Wrapped,
 * so the numbers across screens agree with each other.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardDemo = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TODAY = '2026-12-29';

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function pad(n) { return String(n).padStart(2, '0'); }
  function isoFromIndex(i) {
    var d = new Date(Date.UTC(2026, 0, 1 + i));
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function dowFromIndex(i) { return new Date(Date.UTC(2026, 0, 1 + i)).getUTCDay(); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function buildHistory() {
    var rnd = mulberry32(20261229);
    var lightRnd = mulberry32(20260610);
    var foodRnd = mulberry32(20260317);
    var studyRnd = mulberry32(20260429);
    var days = [];
    var N = 363; // 1 Jan – 29 Dec 2026
    for (var i = 0; i < N; i++) {
      var dow = dowFromIndex(i);
      var weekend = dow === 0 || dow === 6;
      var p = 0.52 + 0.40 * (i / (N - 1));

      var trainedBefore10 = rnd() < (weekend ? p * 0.62 : p * 0.95);

      var screenMin = 132 + 60 * rnd() + (weekend ? 40 : 0) + 18 * Math.sin(i / 11);
      if (rnd() < 0.27) screenMin += 108;
      screenMin = Math.round(clamp(screenMin, 70, 370));

      var sleepMin = 447 - (screenMin >= 240 ? 42 : 0) + Math.round(((rnd() - 0.5) * 40) / 5) * 5;
      sleepMin = Math.round(clamp(sleepMin, 345, 525));

      var supps = [rnd() < p, rnd() < p, rnd() < p, rnd() < p];
      var suppsCount = supps.filter(Boolean).length;
      var suppsAll = suppsCount === 4;

      var moveDone = trainedBefore10 || rnd() < p * 0.35;
      var volumeKg = trainedBefore10
        ? 5200 + Math.round((1200 * rnd()) / 10) * 10
        : (moveDone ? 2200 + Math.round((900 * rnd()) / 10) * 10 : 0);

      var mood = 5.1 + (trainedBefore10 ? 1.5 : 0) + 0.45 * ((sleepMin - 420) / 60) + (suppsAll ? 0.3 : 0) + (rnd() - 0.5) * 1.4;
      mood = Math.round(clamp(mood, 1, 10) * 10) / 10;

      var bedtimeMin = 1380 + Math.round(((rnd() - 0.5) * 90) / 5) * 5;
      var lightMin = Math.round(clamp((weekend ? 20 : 2) + lightRnd() * 44 + 5 * Math.sin(i / 13), 0, 110));
      bedtimeMin -= Math.round(clamp((lightMin - 22) / 7, -1.5, 4)) * 5;
      var foodKcal = 1850 + Math.round(((foodRnd() * 650) + (trainedBefore10 ? 180 : 0) + (weekend ? 90 : 0)) / 10) * 10;
      var studyMin = Math.round(clamp((weekend ? 8 : 14) + studyRnd() * 28 + (trainedBefore10 ? 4 : 0), 0, 70));
      var wakeMin = ((bedtimeMin + sleepMin) % 1440 + 1440) % 1440;
      var wakeups = 1 + Math.floor(rnd() * 3);

      var screenOk = screenMin <= 180;
      var sleepOk = sleepMin >= 450;
      days.push({
        date: isoFromIndex(i),
        dow: dow,
        trainedBefore10: trainedBefore10,
        moveDone: moveDone,
        volumeKg: volumeKg,
        screenMin: screenMin,
        sleepMin: sleepMin,
        bedtimeMin: bedtimeMin,
        lightMin: lightMin,
        foodKcal: foodKcal,
        studyMin: studyMin,
        wakeMin: wakeMin,
        wakeups: wakeups,
        supps: supps,
        suppsCount: suppsCount,
        suppsAll: suppsAll,
        mood: mood,
        screenOk: screenOk,
        sleepOk: sleepOk,
        perfect: moveDone && screenOk && sleepOk && suppsAll,
        logged: moveDone || screenOk || sleepOk || suppsAll
      });
    }

    // Last 7 days (Wed 23 – Tue 29 Dec) pinned so charts, today's state and Wrapped agree.
    var pinned = {
      '2026-12-23': { trainedBefore10: false, moveDone: false, volumeKg: 0, screenMin: 168, sleepMin: 426, wakeups: 2, supps: [true, true, true, true], mood: 6.8, bedtimeMin: 1395, lightMin: 18 , studyMin: 18},
      '2026-12-24': { trainedBefore10: true, moveDone: true, volumeKg: 6210, screenMin: 138, sleepMin: 440, wakeups: 2, supps: [true, true, true, true], mood: 7.5, bedtimeMin: 1392, lightMin: 36 , studyMin: 27},
      '2026-12-25': { trainedBefore10: false, moveDone: false, volumeKg: 0, screenMin: 252, sleepMin: 402, wakeups: 3, supps: [true, true, false, true], mood: 6.4, bedtimeMin: 1400, lightMin: 6 , studyMin: 14},
      '2026-12-26': { trainedBefore10: true, moveDone: true, volumeKg: 5480, screenMin: 174, sleepMin: 438, wakeups: 2, supps: [true, true, true, true], mood: 7.6, bedtimeMin: 1390, lightMin: 34 , studyMin: 36},
      '2026-12-27': { trainedBefore10: false, moveDone: false, volumeKg: 0, screenMin: 114, sleepMin: 414, wakeups: 2, supps: [true, true, true, true], mood: 6.9, bedtimeMin: 1405, lightMin: 9 , studyMin: 22},
      '2026-12-28': { trainedBefore10: false, moveDone: false, volumeKg: 0, screenMin: 156, sleepMin: 480, wakeups: 1, supps: [true, true, true, true], mood: 7.0, bedtimeMin: 1355, lightMin: 26 , studyMin: 31},
      '2026-12-29': { trainedBefore10: true, moveDone: true, volumeKg: 6830, screenMin: 138, sleepMin: 440, wakeups: 2, supps: [true, true, true, false], mood: 7.4, bedtimeMin: 1392, lightMin: 24 , studyMin: 24}
    };
    days.forEach(function (d) {
      var p = pinned[d.date];
      if (!p) return;
      Object.keys(p).forEach(function (k) { d[k] = p[k]; });
      d.suppsCount = d.supps.filter(Boolean).length;
      d.suppsAll = d.suppsCount === 4;
      d.screenOk = d.screenMin <= 180;
      d.sleepOk = d.sleepMin >= 450;
      d.perfect = d.moveDone && d.screenOk && d.sleepOk && d.suppsAll;
      d.logged = d.moveDone || d.screenOk || d.sleepOk || d.suppsAll;
      d.wakeMin = ((d.bedtimeMin + d.sleepMin) % 1440 + 1440) % 1440;
    });
    return days;
  }

  var history = buildHistory();

  var exercises = [
    { id: 'bench', name: 'Bench press', sets: 4, reps: 8, weightKg: 70, equipment: 'barbell', perHand: false, bodyweight: false },
    { id: 'incline-db', name: 'Incline DB press', sets: 3, reps: 10, weightKg: 24, equipment: 'dumbbell', perHand: true, bodyweight: false },
    { id: 'dips', name: 'Dips', sets: 3, reps: 10, weightKg: 75, equipment: 'bodyweight', perHand: false, bodyweight: true },
    { id: 'lateral', name: 'Lateral raise', sets: 3, reps: 15, weightKg: 10, equipment: 'dumbbell', perHand: true, bodyweight: false }
  ];

  var supps = [
    { id: 'creatine', name: 'Creatine', dose: '5 g', note: 'with breakfast', time: '08:00', target: 7, why: '3 sessions this week · bench e1RM 88.7 kg' },
    { id: 'd3', name: 'Vitamin D3', dose: '2000 IU', note: 'with fat', time: '08:00', target: 7, why: 'Blood test 14 Nov: 34 nmol/L, below range' },
    { id: 'omega', name: 'Omega-3', dose: '1000 mg', note: 'with lunch', time: '13:00', target: 7, why: '3 of 4 days this week · no clear sleep signal yet' },
    { id: 'mag', name: 'Magnesium', dose: '300 mg', note: 'before bed', time: '21:00', target: 6, why: '4 of 5 nights 7h+ when taken before 21:30' }
  ];

  var blood = [
    { marker: 'Vitamin D', value: 34, unit: 'nmol/L', range: '50–150', status: 'low' },
    { marker: 'Ferritin', value: 48, unit: 'µg/L', range: '30–300', status: 'normal' },
    { marker: 'B12', value: 62, unit: 'pmol/L', range: '37–188', status: 'normal' },
    { marker: 'Magnesium', value: 0.76, unit: 'mmol/L', range: '0.70–1.00', status: 'normal' }
  ];

  var notes = {
    '2026-12-28': 'Walked 25 minutes at lunch and the afternoon cleared.',
    '2026-12-27': 'Screens off at 22:40. Slept straight through.',
    '2026-12-26': 'Boxing Day roast — no push day, one long walk.',
    '2026-12-25': 'Christmas Day. Early night for once.',
    '2026-12-24': 'Missed creatine, still slept eight hours.',
    '2026-12-23': 'Foggy until the lunchtime walk.',
    '2026-12-21': 'Longest sleep of the month.',
    '2026-12-14': 'Bench at 70 felt light.',
    '2026-11-30': 'Cold morning. Short walk, warm coat.',
    '2026-11-29': 'One month on: the 07:10 walk is a habit now.',
    '2026-11-14': 'First frost on the run.',
    '2026-10-02': 'Swim instead of the gym.',
    '2026-09-15': 'Started magnesium before bed again.',
    '2026-08-22': 'Camping — no screens for two days.',
    '2026-07-05': 'Early walk before the heat.',
    '2026-06-12': 'Late shift, short sleep.',
    '2026-06-29': 'Halfway through the year — 26 weeks logged.',
    '2026-05-20': 'First 5k in months.',
    '2026-03-11': 'Flu — rest day.'
  };

  // ---- Study (ported from revise): 9 decks, 56 cards, 18 due today ----
  var studyCards = [
    { id: 'bio', name: 'Biology \u00b7 cells', dueNow: 7, cards: [
      ['What does the mitochondrion release?', 'ATP \u00b7 aerobic respiration, made across the inner membrane'],
      ['Where does translation happen?', 'On the ribosome'],
      ['What does the cell membrane control?', 'What enters and leaves the cell'],
      ['What is osmosis?', 'Water crossing a partially permeable membrane to the more concentrated side'],
      ['What is a chromosome made of?', 'DNA wrapped around histone proteins'],
      ['What does the Golgi apparatus do?', 'Modifies, packages and sorts proteins'],
      ['What is the role of the nucleus?', 'Holds the DNA and controls the cell'],
      ['What is diffusion?', 'Net movement of particles from high to low concentration'],
      ['What is mitosis for?', 'Two genetically identical diploid cells'],
      ['What is ATP?', 'The cell\u2019s energy-carrying molecule']
    ] },
    { id: 'maths', name: 'Maths \u00b7 calculus', dueNow: 6, cards: [
      ['Differentiate sin x', 'cos x'],
      ['Differentiate cos x', '-sin x'],
      ['Differentiate e^x', 'e^x'],
      ['Differentiate ln x', '1 / x'],
      ['Differentiate x^n', 'n x^(n-1)'],
      ['Integrate 1 / x', 'ln|x| + C'],
      ['Chain rule for y = f(g(x))', 'dy/dx = f\u2032(g(x)) \u00b7 g\u2032(x)'],
      ['What does f\u2033(x) tell you?', 'Concavity: whether the gradient is rising or falling']
    ] },
    { id: 'hist', name: 'History \u00b7 Russia 1917-39', dueNow: 5, cards: [
      ['Who led the Bolsheviks in October 1917?', 'Lenin'],
      ['What was the Reds\u2019 secret police called?', 'The Cheka'],
      ['When was the Treaty of Brest-Litovsk signed?', '3 March 1918'],
      ['What was War Communism?', 'Grain requisitioning and state control of industry, 1918-21'],
      ['What did the Kronstadt rising show?', 'Sailors turned against Bolshevik rule, March 1921'],
      ['What replaced War Communism in 1921?', 'The New Economic Policy (NEP)'],
      ['When did Stalin launch the First Five-Year Plan?', '1928'],
      ['What was collectivisation?', 'Forced pooling of farms into kolkhozy, 1929-33']
    ] },
    { id: 'phys', name: 'Physics \u00b7 forces & energy', dueNow: 0, cards: [
      ['SI unit of force', 'Newton (N)'],
      ['What is Newton\u2019s second law?', 'F = ma'],
      ['Speed of light in vacuum', '3.00 \u00d7 10\u2078 m/s'],
      ['What is kinetic energy?', '\u00bd m v\u00b2'],
      ['What is the SI unit of resistance?', 'Ohm (\u03a9)']
    ] },
    { id: 'chem', name: 'Chemistry \u00b7 bonding & moles', dueNow: 0, cards: [
      ['What is the pH of pure water at 25 \u00b0C?', '7'],
      ['What is the Avogadro constant?', '6.02 \u00d7 10\u00b2\u00b3 mol\u207b\u00b9'],
      ['Which bond shares a pair of electrons?', 'A covalent bond'],
      ['What is the relative charge of an electron?', '\u22121'],
      ['What is the molar mass of H\u2082O?', '18 g/mol']
    ] },
    { id: 'geo', name: 'Geography \u00b7 rivers & coasts', dueNow: 0, cards: [
      ['What is a drainage basin?', 'The land drained by a river and its tributaries'],
      ['What is a meander?', 'A bend in a river\u2019s course'],
      ['What is longshore drift?', 'Sediment moved along a coast by waves'],
      ['What is an oxbow lake?', 'A crescent lake left where a meander was cut off'],
      ['What is hydraulic action?', 'Water forcing air into cracks to break rock']
    ] },
    { id: 'cs', name: 'Computer Science \u00b7 algorithms', dueNow: 0, cards: [
      ['What is the time complexity of binary search?', 'O(log n)'],
      ['Which data structure is first-in, first-out?', 'A queue'],
      ['What does Big-O notation describe?', 'How runtime grows with input size'],
      ['What is an algorithm?', 'A finite sequence of steps that solves a problem'],
      ['What is a Boolean?', 'A value that is either true or false']
    ] },
    { id: 'psych', name: 'Psychology \u00b7 memory', dueNow: 0, cards: [
      ['What is the spacing effect?', 'Spreading study over time gives better recall'],
      ['What is the testing effect?', 'Retrieving information strengthens memory more than re-reading'],
      ['What is chunking?', 'Grouping items into meaningful units in working memory'],
      ['Who proposed the multi-store model of memory?', 'Atkinson and Shiffrin'],
      ['What is proactive interference?', 'Older memories interfering with newer ones']
    ] },
    { id: 'eng', name: 'English \u00b7 language & poetry', dueNow: 0, cards: [
      ['What is an iamb?', 'An unstressed syllable followed by a stressed one'],
      ['What is a metaphor?', 'A direct comparison: saying one thing is another'],
      ['What is dramatic irony?', 'The audience knows something the characters do not'],
      ['What is sibilance?', 'Repetition of hissing s or sh sounds'],
      ['What is a caesura?', 'A pause within a line of poetry']
    ] }
  ];

  function addIsoDays(iso, n) {
    var d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + n));
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }

  function buildStudy() {
    var decks = studyCards.map(function (d) {
      return {
        id: d.id, name: d.name,
        cards: d.cards.map(function (pair, i) {
          var on = i < d.dueNow;
          return {
            id: d.id + '-' + (i + 1), deck: d.id, front: pair[0], back: pair[1],
            ease: Math.round((2.3 + ((i * 3) % 5) * 0.1) * 100) / 100,
            interval: on ? 1 + (i % 5) : 6,
            reps: on ? 1 + (i % 3) : 1,
            lapses: i % 4 === 0 ? 2 + (i % 3) : 0,
            due: on ? addIsoDays(TODAY, -(i % 3)) : addIsoDays(TODAY, 1 + ((i - d.dueNow) % 4))
          };
        })
      };
    });
    var seed = [
      ['2026-12-23', 'bio-2', 'good'], ['2026-12-23', 'maths-1', 'good'],
      ['2026-12-24', 'hist-1', 'again'], ['2026-12-24', 'bio-3', 'good'],
      ['2026-12-25', 'maths-2', 'easy'], ['2026-12-25', 'hist-2', 'good'],
      ['2026-12-26', 'bio-4', 'good'], ['2026-12-27', 'maths-3', 'again'],
      ['2026-12-27', 'hist-3', 'good'], ['2026-12-28', 'bio-5', 'good'],
      ['2026-12-28', 'maths-4', 'good'], ['2026-12-28', 'hist-4', 'good']
    ];
    var reviewLog = seed.map(function (r) {
      return { cardId: r[1], deckId: r[1].split('-')[0], grade: r[2], at: r[0], sec: 14 };
    });
    var words = [
      { w: 'perspicacious', pos: 'adjective', def: 'Having a ready insight into things; shrewd.', ex: 'A perspicacious reader spots the bias on the first page.' },
      { w: 'laconic', pos: 'adjective', def: 'Using very few words.', ex: 'His laconic reply ended the discussion.' },
      { w: 'ephemeral', pos: 'adjective', def: 'Lasting for a very short time.', ex: 'The ephemeral glow of the screen faded at dusk.' },
      { w: 'ubiquitous', pos: 'adjective', def: 'Present everywhere at once.', ex: 'Phones are ubiquitous in a modern lecture hall.' },
      { w: 'mitigate', pos: 'verb', def: 'To make less severe or serious.', ex: 'Sleep mitigates the cost of a long study day.' },
      { w: 'pragmatic', pos: 'adjective', def: 'Dealing with things practically rather than theoretically.', ex: 'She took a pragmatic route: revise the cards she kept failing.' },
      { w: 'candid', pos: 'adjective', def: 'Truthful and straightforward.', ex: 'He gave a candid account of what went wrong.' },
      { w: 'tenacious', pos: 'adjective', def: 'Holding firmly; persistent.', ex: 'A tenacious grip on the bar saved the lift.' },
      { w: 'obsolete', pos: 'adjective', def: 'No longer used or out of date.', ex: 'The floppy disk is obsolete.' },
      { w: 'lucid', pos: 'adjective', def: 'Clear and easy to understand.', ex: 'Her lucid explanation made the proof obvious.' },
      { w: 'arbitrate', pos: 'verb', def: 'To settle a dispute as a neutral judge.', ex: 'The teacher agreed to arbitrate the disagreement.' },
      { w: 'resilient', pos: 'adjective', def: 'Able to recover quickly from difficulty.', ex: 'Sleep makes the memory more resilient.' }
    ];
    return { decks: decks, minutes: [18, 27, 14, 36, 22, 31, 24], target: 30, reviewLog: reviewLog, words: words };
  }

  var templates = [
    {
      id: 'training', name: 'Training day', note: 'Lift first, screens late',
      morning: [
        { id: 't1', label: 'Daylight walk', area: 'move', min: 10 },
        { id: 't2', label: 'Creatine + D3', area: 'supps', min: 5 },
        { id: 't3', label: 'Warm-up drills', area: 'move', min: 10 },
        { id: 't4', label: 'Phone face down', area: 'screen', min: 5 }
      ],
      evening: [
        { id: 't5', label: 'Stretch', area: 'move', min: 10 },
        { id: 't6', label: 'Magnesium 300mg', area: 'supps', min: 5 },
        { id: 't7', label: 'Screens off', area: 'screen', min: 30 },
        { id: 't8', label: 'Read in bed', area: 'sleep', min: 20 }
      ]
    },
    {
      id: 'rest', name: 'Rest day', note: 'Slow down, still move',
      morning: [
        { id: 'r1', label: 'Slow walk outside', area: 'move', min: 20 },
        { id: 'r2', label: 'Creatine + D3', area: 'supps', min: 5 },
        { id: 'r3', label: 'Box breathing', area: 'sleep', min: 5 }
      ],
      evening: [
        { id: 'r4', label: 'Mobility', area: 'move', min: 15 },
        { id: 'r5', label: 'Magnesium 300mg', area: 'supps', min: 5 },
        { id: 'r6', label: 'Screens off', area: 'screen', min: 45 },
        { id: 'r7', label: 'Read in bed', area: 'sleep', min: 20 }
      ]
    },
    {
      id: 'travel', name: 'Travel day', note: 'Keep it small, keep it on',
      morning: [
        { id: 'v1', label: 'Water first', area: 'supps', min: 2 },
        { id: 'v2', label: 'Walk the terminal', area: 'move', min: 10 },
        { id: 'v3', label: 'Check the itinerary', area: 'screen', min: 5 }
      ],
      evening: [
        { id: 'v4', label: 'Hotel stretch', area: 'move', min: 8 },
        { id: 'v5', label: 'Magnesium 300mg', area: 'supps', min: 5 },
        { id: 'v6', label: 'Screens off', area: 'screen', min: 20 },
        { id: 'v7', label: 'Lights out', area: 'sleep', min: 10 }
      ]
    }
  ];

  var routines = {
    morning: [
      { id: 'm1', label: 'Daylight walk', area: 'move', min: 10, done: false },
      { id: 'm2', label: 'Creatine + D3', area: 'supps', min: 5, done: false },
      { id: 'm3', label: 'Phone stays face down', area: 'screen', min: 5, done: false },
      { id: 'm4', label: 'Box breathing', area: 'sleep', min: 5, done: false }
    ],
    evening: [
      { id: 'e1', label: 'Stretch', area: 'move', min: 10, done: false },
      { id: 'e2', label: 'Magnesium 300mg', area: 'supps', min: 5, done: false },
      { id: 'e3', label: 'Screens off', area: 'screen', min: 30, done: false },
      { id: 'e4', label: 'Read in bed', area: 'sleep', min: 20, done: false }
    ]
  };

  var checkins = {
    "2026-10-06": {
      "happened": "4h 41m on the phone, 6h 55m asleep, two of four supplements.",
      "assuming": "That a short night means the day is already lost.",
      "alternative": "",
      "next": "Walk at lunch; no lifting; lights out at 22:30.",
      "prediction": "",
      "probability": 60,
      "checkDate": null,
      "done": true
    },
    "2026-10-14": {
      "happened": "Push day at 07:00. Phone under 3 hours. All four supplements in.",
      "assuming": "That one good morning is enough to carry the rest of the week.",
      "alternative": "",
      "next": "Book Thursday 07:00 now.",
      "prediction": "Thursday will feel as easy as today.",
      "probability": 70,
      "checkDate": "2026-10-17",
      "done": true
    },
    "2026-11-06": {
      "happened": "Trained before 10:00, 7h 12m asleep, 4 of 4.",
      "assuming": "That good days need a big fix, not a small one.",
      "alternative": "",
      "next": "Keep the 07:00 slot.",
      "prediction": "",
      "probability": 60,
      "checkDate": null,
      "done": true
    },
    "2026-11-29": {
      "happened": "No session, 3h 29m of screens, 3 of 4 supplements.",
      "assuming": "That a rest day should feel better than this.",
      "alternative": "",
      "next": "Lay the gym clothes out tonight.",
      "prediction": "",
      "probability": 60,
      "checkDate": null,
      "done": true
    },
    "2026-11-30": {
      "happened": "Trained before 10:00, screen under 2h 10m, 4 of 4.",
      "assuming": "That the week is made on Monday.",
      "alternative": "",
      "next": "Same start tomorrow.",
      "prediction": "I will train again tomorrow morning.",
      "probability": 75,
      "checkDate": "2026-12-03",
      "done": true
    },
    "2026-12-03": {
      "happened": "Slept 7h 30m and took all four, but did not train.",
      "assuming": "That feeling flat means something is wrong.",
      "alternative": "",
      "next": "Ten minutes outside before the first meeting.",
      "prediction": "",
      "probability": 60,
      "checkDate": null,
      "done": true
    },
    "2026-12-10": {
      "happened": "4h 12m of screens and 6h 45m sleep.",
      "assuming": "That late scrolling is the only way to wind down.",
      "alternative": "",
      "next": "Phone on the kitchen counter at 22:00.",
      "prediction": "Screen time will drop by an hour tomorrow.",
      "probability": 60,
      "checkDate": "2026-12-13",
      "done": true
    },
    "2026-12-19": {
      "happened": "5h 13m of screens, 6h 25m sleep, 3 of 4 supplements.",
      "assuming": "That the weekend will fix the week.",
      "alternative": "",
      "next": "Phone away until 09:00.",
      "prediction": "",
      "probability": 60,
      "checkDate": null,
      "done": true
    }
  };

  var studyDeck = [
    { id: 'sd1', subject: 'Maths', q: 'd/dx of sin x', a: 'cos x' },
    { id: 'sd2', subject: 'Maths', q: '∫ 1/x dx', a: 'ln|x| + c' },
    { id: 'sd3', subject: 'Physics', q: 'SI unit of resistance', a: 'Ohm (Ω)' },
    { id: 'sd4', subject: 'Physics', q: 'Speed of light in vacuum', a: '3.00 × 10⁸ m/s' },
    { id: 'sd5', subject: 'Chemistry', q: 'Avogadro constant', a: '6.02 × 10²³ /mol' },
    { id: 'sd6', subject: 'Chemistry', q: 'pH of pure water at 25 °C', a: '7' },
    { id: 'sd7', subject: 'Biology', q: 'Where glycolysis happens', a: 'Cytoplasm' },
    { id: 'sd8', subject: 'Biology', q: 'Enzyme that unwinds DNA', a: 'Helicase' },
    { id: 'sd9', subject: 'History', q: 'Year the Berlin Wall fell', a: '1989' },
    { id: 'sd10', subject: 'History', q: 'Who painted the Sistine ceiling?', a: 'Michelangelo' },
    { id: 'sd11', subject: 'English', q: 'What is an iamb?', a: 'Unstressed + stressed syllable' },
    { id: 'sd12', subject: 'Psychology', q: 'The spacing effect', a: 'Spread study → better recall' }
  ];

  // Deterministic December sample spend: groceries, eating out, transport, supplements, other.
  // November entries give the month-over-month comparison a real baseline.
  var spend = {
    budget: 60000,
    entries: [
      { date: '2026-11-02', merchant: 'Tesco', category: 'groceries', amount: 2980 },
      { date: '2026-11-03', merchant: 'TfL', category: 'transport', amount: 840 },
      { date: '2026-11-05', merchant: 'Deliveroo', category: 'eating', amount: 3260 },
      { date: '2026-11-07', merchant: 'Boots', category: 'supplements', amount: 2299 },
      { date: '2026-11-09', merchant: 'Sainsbury\'s', category: 'groceries', amount: 4110 },
      { date: '2026-11-12', merchant: 'Nando\'s', category: 'eating', amount: 2480 },
      { date: '2026-11-14', merchant: 'Amazon', category: 'other', amount: 2899 },
      { date: '2026-11-16', merchant: 'Aldi', category: 'groceries', amount: 3650 },
      { date: '2026-11-19', merchant: 'TfL', category: 'transport', amount: 1120 },
      { date: '2026-11-21', merchant: 'MyProtein', category: 'supplements', amount: 3499 },
      { date: '2026-11-24', merchant: 'Pret', category: 'eating', amount: 1145 },
      { date: '2026-11-27', merchant: 'Tesco', category: 'groceries', amount: 2760 },
      { date: '2026-11-29', merchant: 'Uber', category: 'transport', amount: 1640 },
      { date: '2026-12-01', merchant: 'Tesco', category: 'groceries', amount: 2340 },
      { date: '2026-12-02', merchant: 'TfL', category: 'transport', amount: 280 },
      { date: '2026-12-03', merchant: 'Pret', category: 'eating', amount: 625 },
      { date: '2026-12-04', merchant: 'Boots', category: 'supplements', amount: 1299 },
      { date: '2026-12-05', merchant: 'Sainsbury\'s', category: 'groceries', amount: 1875 },
      { date: '2026-12-07', merchant: 'TfL', category: 'transport', amount: 560 },
      { date: '2026-12-08', merchant: 'Deliveroo', category: 'eating', amount: 1890 },
      { date: '2026-12-09', merchant: 'Tesco', category: 'groceries', amount: 2130 },
      { date: '2026-12-10', merchant: 'Amazon', category: 'other', amount: 1499 },
      { date: '2026-12-11', merchant: 'Pret', category: 'eating', amount: 420 },
      { date: '2026-12-12', merchant: 'Aldi', category: 'groceries', amount: 3160 },
      { date: '2026-12-13', merchant: 'TfL', category: 'transport', amount: 280 },
      { date: '2026-12-14', merchant: 'MyProtein', category: 'supplements', amount: 2499 },
      { date: '2026-12-15', merchant: 'Sainsbury\'s', category: 'groceries', amount: 1745 },
      { date: '2026-12-16', merchant: 'Nando\'s', category: 'eating', amount: 1650 },
      { date: '2026-12-17', merchant: 'Uber', category: 'transport', amount: 940 },
      { date: '2026-12-18', merchant: 'Tesco', category: 'groceries', amount: 2680 },
      { date: '2026-12-19', merchant: 'Vue Cinema', category: 'other', amount: 1150 },
      { date: '2026-12-20', merchant: 'Pret', category: 'eating', amount: 575 },
      { date: '2026-12-21', merchant: 'Waitrose', category: 'groceries', amount: 2210 },
      { date: '2026-12-22', merchant: 'TfL', category: 'transport', amount: 280 },
      { date: '2026-12-23', merchant: 'Holland & Barrett', category: 'supplements', amount: 1845 },
      { date: '2026-12-24', merchant: 'M&S', category: 'groceries', amount: 3465 },
      { date: '2026-12-27', merchant: 'Deliveroo', category: 'eating', amount: 2140 },
      { date: '2026-12-28', merchant: 'Tesco', category: 'groceries', amount: 1420 },
      { date: '2026-12-29', merchant: 'Pret', category: 'eating', amount: 540 }
    ]
  };

  // Sample price-drop checks on 29 Dec: two still claimable, one up in price, one out of its window.
  var pricedrops = [
    { id: 'pd1', merchant: 'MyProtein', item: 'Whey protein 1 kg', paid: 2499, now: 1999, date: '2026-12-14' },
    { id: 'pd2', merchant: 'Amazon', item: 'USB-C hub', paid: 1499, now: 1199, date: '2026-12-10' },
    { id: 'pd3', merchant: 'Boots', item: 'Electrolyte tabs', paid: 1299, now: 1499, date: '2026-12-04' },
    { id: 'pd4', merchant: 'Argos', item: 'Air fryer', paid: 8900, now: 6900, date: '2026-11-20' }
  ];

  // Deterministic reading shelf: two finished this year, one on the go, one to read next.
  var books = [
    { id: 'b1', title: 'The Pragmatic Programmer', author: 'Hunt & Thomas', total: 352, page: 352, status: 'finished', added: '2026-01-08', finished: '2026-03-14' },
    { id: 'b2', title: 'Deep Work', author: 'Cal Newport', total: 296, page: 296, status: 'finished', added: '2026-06-02', finished: '2026-09-21' },
    { id: 'b3', title: 'Why We Sleep', author: 'Matthew Walker', total: 368, page: 214, status: 'reading', added: '2026-11-30', finished: null },
    { id: 'b4', title: 'Meditations', author: 'Marcus Aurelius', total: 254, page: 0, status: 'want', added: '2026-12-20', finished: null }
  ];

  var saved = [
    { id: 's1', title: 'Sleep is Your Superpower — Matt Walker', url: 'https://www.ted.com/talks/matt_walker_sleep_is_your_superpower', note: 'Re-watch the memory section before Friday', type: 'watch', createdAt: '2026-12-21', done: false, doneAt: null },
    { id: 's2', title: 'NHS: Couch to 5K week 3', url: 'https://www.nhs.uk/live-well/exercise/couch-to-5k-week-by-week/', note: 'Swap in for the Tuesday walk', type: 'try', createdAt: '2026-12-23', done: false, doneAt: null },
    { id: 's3', title: 'Hip mobility — 10 minutes, no equipment', url: 'https://www.youtube.com/results?search_query=hip+mobility+stretch', note: 'For rest days after Push', type: 'watch', createdAt: '2026-12-24', done: false, doneAt: null },
    { id: 's4', title: 'Magnesium glycinate vs citrate', url: 'https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/', note: 'Check the dose before the next Boots order', type: 'read', createdAt: '2026-12-26', done: false, doneAt: null },
    { id: 's5', title: 'Phone on the dresser at 22:30', url: '', note: 'The curfew only works if the charger is in the hall', type: 'try', createdAt: '2026-12-18', done: true, doneAt: '2026-12-27' },
    { id: 's6', title: 'Dayward — the 7-day review template', url: 'https://github.com/henrygoldsmith07-wq/superapp', note: 'Steal the Sunday review layout for the journal', type: 'link', createdAt: '2026-12-15', done: true, doneAt: '2026-12-22' }
  ];

  var testHistory = [
    { date: '2026-06-21', bench5rmKg: 77.5, squat5rmKg: 115, run5kSec: 1510 },
    { date: '2026-09-27', bench5rmKg: 82.5, squat5rmKg: 125, run5kSec: 1428 }
  ];

  return {
    TODAY: TODAY,
    nowMin: 21 * 60 + 30,
    testHistory: testHistory,
    SAMPLE_NOTE: 'Sample data · deterministic prototype dataset',
    history: history,
    checkins: checkins,
    exercises: exercises,
    supps: supps,
    blood: blood,
    studyDeck: studyDeck,
    sleepPlan: { bedtimeMin: 1380, wakeMin: 390 }, // 23:00 → 06:30
    LIGHT_BEFORE10_MIN: 20,
    LIGHT_SCALE_MAX: 60,
    notes: notes,
    saved: saved,
    spend: spend,
    pricedrops: pricedrops,
    books: books,
    notePins: { '2026-12-25': true, '2026-05-20': true },
    water: [1250, 1750, 2000, 1500, 1250, 2000, 750],
    routines: routines,
    templates: templates,
    study: buildStudy()
  };
});
