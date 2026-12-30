/*
 * Dayward - Learn: 16 bite-size lessons, one per day, rotating by sector.
 * Topics are grounded in the app's own numbers (mood by training time, the
 * 4h+ screen -> sleep gap, magnesium days, the 7h 30m target, e1RM, SM-2).
 * Pure UMD, no DOM: the app and the node tests share this file.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardLearn = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAY_MS = 86400000;
  var SECTORS = ['move', 'screen', 'sleep', 'supps', 'study', 'food', 'mood', 'money'];
  var SECTOR_LABEL = { move: 'Move', screen: 'Screen', sleep: 'Sleep', supps: 'Supps', study: 'Study', food: 'Food', mood: 'Mood', money: 'Money' };

  var LESSONS = [
    { id: 'move-am', sector: 'move', title: 'Train before 10:00',
      body: 'Across 363 sample days, mornings you trained your mood averaged 6.8 against 5.3 on later or rest days - a +1.5 gap. The session is the lever, not the heroics.',
      tryThis: 'Put the session before your first scroll - even a 20-minute walk counts.', link: { tab: 'move', label: 'See the Move numbers' } },
    { id: 'move-e1rm', sector: 'move', title: 'What e1RM means',
      body: 'Your estimated one-rep max: the weight you could lift once. Epley: weight x (1 + reps / 30). Today\'s bench, 4 x 8 at 70 kg, gives 88.7 kg.',
      tryThis: 'Log the same lift next week. A rising e1RM is progress even when the weight looks the same.', link: { tab: 'move', label: 'See the Move numbers' } },
    { id: 'screen-4h', sector: 'screen', title: '4h+ screen days cost 41 minutes of sleep',
      body: 'Days with 4h or more on screen came with 7h 26m of sleep against 6h 45m under 4h - 41 minutes less, sampled over 363 days.',
      tryThis: 'Set the cap at 3h and let the curfew grayscale the phone at 22:30.', link: { tab: 'screen', label: 'See the Screen numbers' } },
    { id: 'screen-curfew', sector: 'screen', title: 'Why the curfew works',
      body: 'The last hour decides when you fall asleep. Grayscale takes the reward out of the phone without asking you to be disciplined at 22:30.',
      tryThis: 'Leave the phone charging in another room at your curfew tonight.', link: { tab: 'screen', label: 'See the Screen numbers' } },
    { id: 'sleep-target', sector: 'sleep', title: '7h 30m is the target',
      body: 'The sleep score counts duration 55%, consistency 25% and wake-ups 20%. The plan aims at 7h 30m a night, the point where the score climbs fastest.',
      tryThis: 'Move bedtime 15 minutes earlier with the moon dial and keep it for a week.', link: { tab: 'sleep', label: 'See the Sleep numbers' } },
    { id: 'sleep-light', sector: 'sleep', title: 'Why light before 10:00 matters',
      body: 'Morning light anchors your body clock. With a firm anchor the same bedtime lands earlier and sleep comes sooner at night.',
      tryThis: 'Ten minutes outside before your first screen.', link: { tab: 'sleep', label: 'See the Sleep numbers' } },
    { id: 'supps-mag', sector: 'supps', title: 'Magnesium days -> +3m sleep',
      body: 'On days you took magnesium, sleep averaged 7h 17m against 7h 14m without. Small, and not proof - a tendency across 363 days.',
      tryThis: 'Take it with your wind-down, not with breakfast. The streak counts days, not doses.', link: { tab: 'supps', label: 'See the Supps numbers' } },
    { id: 'supps-d3', sector: 'supps', title: 'Vitamin D in winter',
      body: 'Your 14 Nov blood test showed vitamin D at 34 nmol/L, below the 50-150 range. That is why D3 stays in the daily stack.',
      tryThis: 'Take D3 with a meal that contains fat - it is fat-soluble.', link: { tab: 'supps', label: 'See the Supps numbers' } },
    { id: 'study-srs', sector: 'study', title: 'Why spaced repetition works',
      body: 'Recalling a card just before you would forget it makes the memory harder to lose. SM-2 stretches the gap each time you say Good: 1 day, 6 days, then interval x ease.',
      tryThis: 'Clear today\'s cards instead of re-reading your notes.', link: { tab: 'study', label: 'See the Study numbers' } },
    { id: 'study-again', sector: 'study', title: 'Again is the most useful button',
      body: 'A card you miss is information, not failure. Again drops ease 0.20, resets the ladder to tomorrow, and the card comes back later in the same session.',
      tryThis: 'Be honest with Again - a guess counts as a miss.', link: { tab: 'study', label: 'See the Study numbers' } },
    { id: 'food-protein', sector: 'food', title: 'Protein target',
      body: 'Aim for 1.6-2.2 g of protein per kg of bodyweight a day to back up the lifting. At 75 kg that is 120-165 g, and it is easier spread over three meals.',
      tryThis: 'Anchor each meal with a palm-sized piece of protein first.', link: { tab: 'supps', label: 'See the Supps numbers' } },
    { id: 'food-fibre', sector: 'food', title: 'Fibre and the 80/20',
      body: 'Fibre slows a meal down and keeps you full. Hitting 30 g on most days beats one perfect day and a lost week.',
      tryThis: 'Add one fruit or a handful of beans to the meal you always skip it at.', link: { tab: 'week', label: 'See the 7-day numbers' } },
    { id: 'mood-name', sector: 'mood', title: 'Name the feeling',
      body: 'Picking a mood does two jobs: it records the day and re-routes the plan. The weather is easier to act on once it has a name.',
      tryThis: 'Check the mood before coffee rather than after.', link: { tab: 'today', label: 'See today\'s route' } },
    { id: 'mood-data', sector: 'mood', title: 'Moods are data, not verdicts',
      body: 'A Flat day is a reading, not a judgement. The route changes - shorter walk, lower cap - but the plan is built to flex around it.',
      tryThis: 'Log the mood even on the days you would rather not.', link: { tab: 'today', label: 'See today\'s route' } },
    { id: 'money-first', sector: 'money', title: 'Pay yourself first',
      body: 'Move a fixed slice of income to savings the day it arrives, before it gets a chance to be spent. 10% is a fine start; the habit matters more than the number.',
      tryThis: 'Set a standing transfer for the day after payday.', link: { tab: 'week', label: 'See the 7-day numbers' } },
    { id: 'money-3q', sector: 'money', title: 'The 3-question spend',
      body: 'Need it, want it, or replacing something that broke? Naming which one before you pay is most of the trick.',
      tryThis: 'Leave big baskets overnight before checking out.', link: { tab: 'week', label: 'See the 7-day numbers' } }
  ];

  function pad(n) { return String(n).padStart(2, '0'); }
  function addDays(iso, n) {
    var p = String(iso).split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function dayOfYear(iso) {
    var p = String(iso).split('-');
    return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(+p[0], 0, 1)) / DAY_MS) + 1;
  }

  var EPOCH = Date.UTC(2024, 0, 1);
  function dayIndex(iso) {
    var p = String(iso).split('-');
    return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - EPOCH) / DAY_MS);
  }

  /* The day's sector rotates through the eight sectors (continuous across
     year ends); within a sector the next lesson is used each full cycle. */
  function lessonFor(date, lessons) {
    var list = lessons || LESSONS;
    var n = dayIndex(date);
    var sector = SECTORS[((n % SECTORS.length) + SECTORS.length) % SECTORS.length];
    var pool = list.filter(function (l) { return l.sector === sector; });
    if (!pool.length) pool = list;
    if (!pool.length) return null;
    var cycle = Math.floor(n / SECTORS.length);
    return pool[((cycle % pool.length) + pool.length) % pool.length];
  }

  function isDone(learned, date) { return !!(learned && learned[date]); }

  function markDone(learned, date, id) {
    var next = Object.assign({}, learned || {});
    next[date] = id;
    return next;
  }

  /* Consecutive days with a lesson read, counting back from today (or from
     yesterday if today is not done yet). */
  function streak(learned, today) {
    var n = 0;
    var d = today;
    if (!isDone(learned, d)) d = addDays(today, -1);
    while (isDone(learned, d)) { n += 1; d = addDays(d, -1); }
    return n;
  }

  return {
    SECTORS: SECTORS, SECTOR_LABEL: SECTOR_LABEL, LESSONS: LESSONS,
    dayOfYear: dayOfYear, dayIndex: dayIndex, addDays: addDays, lessonFor: lessonFor,
    isDone: isDone, markDone: markDone, streak: streak
  };
});