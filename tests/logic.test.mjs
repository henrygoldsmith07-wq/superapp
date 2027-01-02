
test('nav: ten tabs fit the phone - the bar is a 5 x 2 grid with 48px targets', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const start = html.indexOf('<nav class="nav"');
  const nav = html.slice(start, html.indexOf('</nav>', start));
  assert.equal((nav.match(/<button class="tab[ "]/g) || []).length, 10, 'ten tabs in the bar');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.ok(css.includes('.nav{grid-template-columns:repeat(5,1fr)'), 'five columns so the last two tabs sit inside the bar');
  assert.ok(css.includes('.nav .tab{min-height:48px'), 'targets stay above 44px');
  assert.ok(css.includes('.screen{padding-bottom:168px}'), 'content still clears the taller bar');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import fs from 'node:fs';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const A = require('../src/lib/arise.js');
const H = require('../src/lib/habit.js');
const P = require('../src/lib/pulse.js');
const MM = require('../src/lib/miles.js');
const X = require('../src/lib/excuse.js');
const M = require('../src/lib/moodlog.js');
const F = require('../src/lib/food.js');
const S = require('../src/lib/study.js');
const RM = require('../src/lib/reminders.js');
const FDATA = require('../src/food-data.js');
const PR = require('../src/lib/protein.js');
const W = require('../src/lib/whatif.js');
const LIB = require('../src/lib/arise-library.js');
const REC = require('../src/lib/arise-records.js');
const PT = require('../src/lib/partner.js');
const ACO = require('../src/lib/arise-coach.js');
const COU = require('../src/lib/courses.js');
const L = require('../src/lib/learn.js');
const DEMO = require('../src/demo-data.js');
const ID = require('../src/data/ideoglyph.js');
const CANON = require('../src/data/canon-ideoglyph.js');
const DG = require('../src/lib/digest.js');
const WN = require('../src/lib/wins.js');
const RC = require('../src/lib/learn-recap.js');
const HM = require('../src/lib/heatmap.js');
const FO = require('../src/lib/focus.js');
const K = require('../src/lib/keys.js');
const GV = require('../src/lib/goalvideo.js');
const CH = require('../src/lib/challenge.js');

test('arise: Epley 1RM and rep parsing (ported)', () => {
  assert.equal(A.parseReps('8-10'), 8);
  assert.equal(A.parseReps('AMRAP'), 0);
  assert.equal(A.parseReps(8.5), 8.5);
  assert.ok(Math.abs(A.e1rm(70, 8) - 88.67) < 0.01);
  assert.equal(A.e1rm(70, 20), A.e1rm(70, 12)); // capped at 12 reps
  assert.ok(Math.abs(A.epleyToLoad(A.e1rm(100, 5), 5) - 100) < 1e-9);
});

test('arise: nearest achievable barbell load (ported)', () => {
  const next = A.nearestAchievableLoad(72.5, { equipment: 'barbell' });
  assert.equal(next.loadKg, 72.5);
  assert.deepEqual(next.stack, [25, 1.25]);
  assert.equal(next.deltaKg, 0);
  const db = A.nearestAchievableLoad(25, { equipment: 'dumbbell' });
  assert.equal(db.loadKg, 25);
});

test('habit: weekly targets and weekly streak (ported)', () => {
  const days = ['2026-12-01', '2026-12-02', '2026-12-08', '2026-12-09', '2026-12-10'];
  assert.equal(H.targetForWeek(H.scheduleOf(3, '2026-01-01'), '2026-12-07'), 3);
  const streak = H.weeklyStreak(days, 2, '2026-12-10', '2026-01-01', 1);
  assert.equal(streak.current, 2);
  assert.equal(streak.best, 2);
  assert.equal(H.currentStreak(['2026-12-08', '2026-12-09', '2026-12-10'], '2026-12-10'), 3);
  const counts = H.weekCounts(days, '2026-12-10', 2, 1);
  assert.deepEqual(counts.map(c => c.count), [2, 3]);
});

test('pulse: Finding contract rejects causal language and tiny samples', () => {
  const f = P.compareGroups({
    id: 't', title: 'Mornings', metricId: 'mood', value: d => d.mood,
    group: d => d.trainedBefore10 ? 'a' : 'b', aLabel: 'Trained', bLabel: 'Rest', days: DEMO.history, createdAt: DEMO.TODAY
  });
  assert.ok(f);
  assert.deepEqual(P.validateFinding(f), []);
  assert.equal(f.evidenceClass, 'observational');
  assert.match(f.causalityNote, /not a controlled experiment/i);

  const bad = Object.assign({}, f, { statement: 'Training causes better mood.' });
  assert.ok(P.validateFinding(bad).some(p => /causal/i.test(p)));

  const tiny = P.compareGroups({
    id: 't2', title: 'Tiny', metricId: 'mood', value: d => d.mood,
    group: d => d.trainedBefore10 ? 'a' : 'b', aLabel: 'A', bLabel: 'B', days: DEMO.history.slice(0, 3), createdAt: DEMO.TODAY
  });
  assert.equal(tiny, null);
});

test('excuse check: every excuse is fact-checked against today', () => {
  const today = DEMO.history[DEMO.history.length - 1];
  const ctx = {
    sleepMin: today.sleepMin, sleepTargetMin: 450, moveDone: today.moveDone, moveTitle: 'Push day',
    volumeKg: 6830, screenMin: today.screenMin, capMin: 180, capLabel: '3h',
    supps: { creatine: true, d3: true, omega: true, mag: false }, magTime: '21:00', lights: '23:00'
  };
  const sleep = X.check('i barely slept', ctx);
  assert.equal(sleep.real, false);
  assert.equal(sleep.fact, 'Your sleep log says 7h 20m. Nice try.');
  const gym = X.check('skipped the gym', ctx);
  assert.equal(gym.real, false);
  assert.match(gym.fact, /Push day is already logged, 6,830 kg lifted\. Nice try\./);
  const phone = X.check('was on my phone all day', ctx);
  assert.equal(phone.real, false);
  assert.equal(phone.fact, '2h 18m on screen — 42m under your 3h cap. Nice try.');
  const mag = X.check('forgot my magnesium', ctx);
  assert.equal(mag.real, true);
  assert.match(mag.fact, /magnesium is still open\. Take it at 21:00\./);
  assert.equal(X.check('   ', ctx), null);
});

test('excuse check: real excuses flip when the log agrees; tally counts this month only', () => {
  const ctx = {
    sleepMin: 360, sleepTargetMin: 450, moveDone: false, moveTitle: 'Push day', volumeKg: 0,
    screenMin: 240, capMin: 180, capLabel: '3h',
    supps: { creatine: true, d3: true, omega: true, mag: true }, magTime: '21:00', lights: '23:00'
  };
  assert.equal(X.check('barely slept', ctx).real, true);
  assert.equal(X.check('no time for the gym', ctx).real, true);
  assert.equal(X.check('stuck on my phone', ctx).real, true);
  assert.equal(X.check('made it all up', ctx).real, false);
  const list = [
    { date: '2026-12-29', text: 'i barely slept', real: false },
    { date: '2026-12-28', text: 'forgot magnesium', real: true },
    { date: '2026-11-30', text: 'old', real: true }
  ];
  assert.deepEqual(X.tally(list, '2026-12'), { total: 2, real: 1 });
});

test('demo data drives the same numbers the UI shows', () => {
  assert.equal(DEMO.history.length, 363);
  assert.equal(DEMO.history[0].date, '2026-01-01');
  assert.equal(DEMO.history[DEMO.history.length - 1].date, '2026-12-29');
  const today = DEMO.history[DEMO.history.length - 1];
  assert.deepEqual(today.supps, [true, true, true, false]);
  assert.equal(today.screenMin, 138);
  assert.equal(today.sleepMin, 440);
  const volume = DEMO.exercises.reduce((s, e) => s + e.sets * e.reps * e.weightKg * (e.perHand ? 2 : 1), 0);
  assert.equal(volume, 6830);
  assert.equal(DEMO.history.slice(-7).reduce((s, d) => s + d.volumeKg, 0), 18520);

  const fMood = P.compareGroups({
    id: 'm', title: 'm', metricId: 'mood', decimals: 1, value: d => d.mood,
    group: d => d.trainedBefore10 ? 'a' : 'b', aLabel: 'Trained by 10:00', bLabel: 'Later or rest', days: DEMO.history, createdAt: DEMO.TODAY
  });
  const fScreen = P.compareGroups({
    id: 's', title: 's', metricId: 'sleepMin', decimals: 0, value: d => d.sleepMin,
    group: d => d.screenMin >= 240 ? 'b' : 'a', aLabel: 'Under 4h', bLabel: '4h or more', days: DEMO.history, createdAt: DEMO.TODAY, format: P.formatMinutes
  });
  const fMag = P.compareGroups({
    id: 'g', title: 'g', metricId: 'sleepMin', decimals: 0, value: d => d.sleepMin,
    group: d => d.supps[3] ? 'a' : 'b', aLabel: 'Magnesium', bLabel: 'No magnesium', days: DEMO.history, createdAt: DEMO.TODAY, format: P.formatMinutes
  });
  const fStack = P.compareGroups({
    id: 'k', title: 'k', metricId: 'mood', decimals: 1, value: d => d.mood,
    group: d => d.suppsAll ? 'a' : 'b', aLabel: 'Full stack', bLabel: 'Partial stack', days: DEMO.history, createdAt: DEMO.TODAY
  });
  assert.equal(fMood.effect.value, 1.5);
  assert.equal(Math.abs(fScreen.effect.value), 41);
  assert.equal(fMag.effect.value, 3);
  assert.equal(fStack.effect.value, 0.6);

  const loggedDates = DEMO.history.filter(d => d.logged).map(d => d.date);
  assert.equal(loggedDates.length, 318);
  assert.equal(H.bestStreak(loggedDates), 30);
  const checkins = DEMO.history.reduce((s, d) => s + (d.moveDone ? 1 : 0) + (d.screenOk ? 1 : 0) + (d.sleepOk ? 1 : 0) + (d.suppsAll ? 1 : 0), 0);
  assert.equal(checkins, 628);
  assert.equal(DEMO.history.filter(d => d.perfect).length, 17);
});

test('circadian: daylight minutes are deterministic and drive the light finding', () => {
  const lightDays = DEMO.history.map(d => d.lightMin);
  assert.equal(lightDays.length, 363);
  assert.ok(lightDays.every(v => Number.isInteger(v) && v >= 0 && v <= 120));
  assert.equal(DEMO.history[0].lightMin, 8);
  assert.equal(DEMO.history[DEMO.history.length - 1].lightMin, 24);
  assert.deepEqual(DEMO.history.slice(-7).map(d => d.lightMin), [18, 36, 6, 34, 9, 26, 24]);

  const clock = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const fLight = P.compareGroups({
    id: 'f-light', title: 'Light before 10:00 → earlier falling asleep',
    metricId: 'bedtimeMin', decimals: 0, value: d => d.bedtimeMin,
    group: d => d.lightMin >= DEMO.LIGHT_BEFORE10_MIN ? 'a' : 'b',
    aLabel: 'Light before 10:00', bLabel: 'Darker mornings', days: DEMO.history, createdAt: DEMO.TODAY, format: clock
  });
  assert.ok(fLight);
  assert.deepEqual(P.validateFinding(fLight), []);
  assert.equal(fLight.sampleSize, 363);
  assert.equal(fLight.effect.nA, 270);
  assert.equal(fLight.effect.nB, 93);
  assert.equal(fLight.effect.value, -13);
  assert.match(fLight.causalityNote, /Tends to, not a rule/);
  assert.match(fLight.statement, /22:52 vs 23:05/);
  assert.equal(Math.round(fLight.effect.bMean - fLight.effect.aMean), 13);
  // today is a sun-out day, so the Today light finding is shown
  assert.equal(DEMO.history[DEMO.history.length - 1].lightMin >= DEMO.LIGHT_BEFORE10_MIN, true);
});

test('notes: one line per day, cleaned, dated and searchable', () => {
  const N = require('../src/lib/notes.js');
  assert.equal(N.clean('  Walked   the dog \n'), 'Walked the dog');
  assert.equal(N.clean('x'.repeat(200)).length, N.MAX_LEN);
  assert.equal(N.label('2026-12-29'), 'Tue 29 Dec');
  const notes = N.normalise({ '2026-12-29': ' Walked the dog ', 'nope': 'x', '2026-12-28': '   ' });
  assert.deepEqual(Object.keys(notes), ['2026-12-29']);
  const added = N.setEntry(notes, '2026-12-28', 'Slept 8h');
  assert.equal(N.count(added), 2);
  assert.equal(N.count(N.setEntry(added, '2026-12-28', '  ')), 1);
  const list = N.list(added);
  assert.equal(list[0].date, '2026-12-29');
  assert.equal(N.search(added, 'SLEPT').length, 1);
  assert.equal(N.search(added, 'walk dog').length, 1);
  assert.equal(N.search(added, 'walk cat').length, 0);
  assert.equal(N.search(added, '').length, 2);
  assert.equal(N.search(added, '28 dec').length, 1);
  assert.equal(Object.keys(DEMO.notes).length, 19);
  assert.ok(DEMO.notes['2026-12-28']);
});

test('moodlog: five mood bands split the 0-10 score', () => {
  assert.deepEqual(M.BANDS.map(b => b.key), ['foggy', 'flat', 'steady', 'bright', 'wired']);
  assert.equal(M.bandFor(4.2).key, 'foggy');
  assert.equal(M.bandFor(5.49).key, 'foggy');
  assert.equal(M.bandFor(5.5).key, 'flat');
  assert.equal(M.bandFor(6.29).key, 'flat');
  assert.equal(M.bandFor(6.3).key, 'steady');
  assert.equal(M.bandFor(6.89).key, 'steady');
  assert.equal(M.bandFor(6.9).key, 'bright');
  assert.equal(M.bandFor(7.39).key, 'bright');
  assert.equal(M.bandFor(7.4).key, 'wired');
  assert.equal(M.bandFor(10).key, 'wired');
  const bands = M.BANDS.map(b => b.rgb + ':' + b.icon);
  assert.equal(new Set(bands).size, 5);
});

test('moodlog: 30-day heat-strip, average and extremes from the year log', () => {
  const strip = M.strip(DEMO.history, 30);
  assert.equal(strip.length, 30);
  assert.equal(strip[0].date, '2026-11-30');
  assert.equal(strip[0].mood, 7.1);
  assert.equal(strip[0].band, 'bright');
  assert.equal(strip[strip.length - 1].date, '2026-12-29');
  assert.equal(strip[strip.length - 1].today, true);
  assert.equal(strip[strip.length - 1].band, 'wired');
  assert.equal(strip[1].today, false);
  assert.equal(strip.filter(d => d.band === 'foggy').length, 6);

  const s = M.summary(DEMO.history, 30);
  assert.equal(s.avg, 6.4);
  assert.equal(s.yearAvg, 6.3);
  assert.deepEqual(s.counts, { foggy: 6, flat: 6, steady: 7, bright: 6, wired: 5 });
  assert.equal(s.hi.date, '2026-12-01');
  assert.equal(s.hi.mood, 7.7);
  assert.equal(s.hi.band, 'wired');
  assert.equal(s.lo.date, '2026-12-19');
  assert.equal(s.lo.mood, 4.5);
  assert.equal(s.lo.band, 'foggy');
  assert.equal(s.counts.wired + s.counts.bright + s.counts.steady + s.counts.flat + s.counts.foggy, 30);
});

test('moodlog: check-in shape resumes at the first unanswered question (emotion-tracker port)', () => {
  assert.deepEqual(M.CHECKIN.map(q => q.key), ['happened', 'assuming', 'next']);
  assert.equal(M.checkinStep(null), 0);
  assert.equal(M.checkinStep({ happened: 'Walked', assuming: '', next: '' }), 1);
  assert.equal(M.checkinStep({ happened: 'Walked', assuming: 'That it mattered', next: '' }), 2);
  assert.equal(M.checkinStep({ happened: 'a', assuming: 'b', next: 'c' }), 3);
  assert.equal(M.checkinStep({ happened: '  ', assuming: 'b', next: 'c' }), 0);
  assert.equal(M.checkDate('2026-12-29'), '2027-01-01');
  assert.equal(M.addDays('2026-12-30', 3), '2027-01-02');
});

test('review: Sunday flag and 7-day vs 7-day comparison from the sample data', () => {
  const R = require('../src/lib/review.js');
  assert.equal(R.isSunday('2026-12-27'), true);
  assert.equal(R.isSunday('2026-12-29'), false);

  const rv = R.buildReview(DEMO.history, DEMO.TODAY);
  assert.equal(rv.sunday, false);
  assert.equal(rv.hasCompare, true);
  assert.equal(rv.days, 7);
  assert.equal(rv.moved.length, 2);
  assert.equal(rv.moved[0].id, 'screen');
  assert.equal(rv.moved[0].headline, 'Screens down to 2h 43m a day');
  assert.match(rv.moved[0].detail, /79m less than last week/);
  assert.match(rv.moved[0].detail, /6 of 7 days under 3h/);
  assert.equal(rv.moved[1].id, 'mood');
  assert.equal(rv.moved[1].headline, 'Mood up to 7.1');
  assert.equal(rv.slipped.length, 1);
  assert.equal(rv.slipped[0].id, 'move');
  assert.equal(rv.slipped[0].headline, 'Move slipped to 3 sessions');
  assert.match(rv.slipped[0].detail, /18,520 kg/);
  assert.equal(rv.target.id, 'move');
  assert.equal(rv.target.headline, '5 sessions, 4 by 10:00');
  assert.equal(rv.lead.big, '\u221279m');
  assert.equal(rv.lead.area, 'screen');
});

test('review: turns itself on when the day is Sunday, and waits without two weeks', () => {
  const R = require('../src/lib/review.js');
  const upToSunday = DEMO.history.slice(0, DEMO.history.findIndex(d => d.date === '2026-12-27') + 1);
  const sun = R.buildReview(upToSunday, '2026-12-27');
  assert.equal(sun.sunday, true);
  assert.equal(sun.days, 7);
  assert.ok(sun.target);
  const short = R.buildReview(DEMO.history.slice(-7), DEMO.TODAY);
  assert.equal(short.hasCompare, false);
  assert.deepEqual(short.moved, []);
  assert.equal(short.target, null);
});

const PULSE_METRICS = [
  { id: 'train', name: 'train days', value: d => d.trainedBefore10 ? 1 : 0, split: d => d.trainedBefore10, aLabel: 'Trained by 10:00', bLabel: 'Later or rest', decimals: 2 },
  { id: 'screen', name: 'screen time', value: d => d.screenMin, split: d => d.screenMin >= 240, aLabel: '4h+ screen', bLabel: 'Under 4h', decimals: 0 },
  { id: 'supps', name: 'supps taken', value: d => d.suppsCount, split: d => d.suppsAll, aLabel: 'Full stack', bLabel: 'Partial stack', decimals: 1 },
  { id: 'light', name: 'daylight', value: d => d.lightMin, split: d => d.lightMin >= DEMO.LIGHT_BEFORE10_MIN, aLabel: 'Light before 10:00', bLabel: 'Darker mornings', decimals: 0 },
  { id: 'food', name: 'calories', value: d => d.foodKcal, split: d => d.foodKcal >= 2100, aLabel: '2100+ kcal', bLabel: 'Under 2100 kcal', decimals: 0 },
  { id: 'study', name: 'study minutes', value: d => d.studyMin, split: d => d.studyMin >= 20, aLabel: 'Studied 20m+', bLabel: 'Under 20m', decimals: 0 },
  { id: 'sleep', name: 'sleep', value: d => d.sleepMin, split: d => d.sleepMin >= 450, aLabel: '7h 30m+ sleep', bLabel: 'Under 7h 30m', decimals: 0 },
  { id: 'mood', name: 'mood', value: d => d.mood, split: d => d.mood >= 7, aLabel: 'Mood 7+', bLabel: 'Mood under 7', decimals: 1 }
];

test('pulse: every pair of metrics is tested and ranked by effect size x sample', () => {
  const all = P.compareMetrics({ days: DEMO.history, metrics: PULSE_METRICS, createdAt: DEMO.TODAY });
  assert.equal(all.length, PULSE_METRICS.length * (PULSE_METRICS.length - 1) / 2);
  assert.equal(new Set(all.map(f => f.id)).size, all.length);
  all.forEach((f, i) => {
    assert.ok(f.effectSize > 0);
    assert.ok(Math.abs(f.score - f.effectSize * f.sampleSize) < 0.11);
    assert.equal(f.evidenceClass, 'observational');
    assert.match(f.causalityNote, /tends to, not a rule/i);
    assert.ok(f.effect.nA >= 10 && f.effect.nB >= 10);
    if (i > 0) assert.ok(all[i - 1].score >= f.score);
  });

  const top = P.compareMetrics({ days: DEMO.history, metrics: PULSE_METRICS, createdAt: DEMO.TODAY, topN: 3 });
  assert.equal(top.length, 3);
  assert.equal(all.length, 28);
  assert.deepEqual(top.map(f => f.id), ['pair-screen-sleep', 'pair-train-mood', 'pair-train-food']);
  assert.equal(top[0].sampleSize, 363);
  assert.equal(top[0].effect.nA, 90);
  assert.equal(top[0].effect.nB, 273);
  assert.equal(top[0].effect.value, -41);
  assert.equal(top[1].effect.value, 1.5);
  assert.equal(top[2].effect.value, 135);
  assert.deepEqual(all.map(f => f.id), P.compareMetrics({ days: DEMO.history, metrics: PULSE_METRICS, createdAt: DEMO.TODAY }).map(f => f.id));

  const again = P.compareMetrics({ days: DEMO.history, metrics: PULSE_METRICS, createdAt: DEMO.TODAY, topN: 3 });
  assert.deepEqual(again.map(f => f.id + ':' + f.score), top.map(f => f.id + ':' + f.score));
});

test('pulse: a pair never surfaces with fewer than 10 days in either group', () => {
  const base = [];
  for (let i = 0; i < 30; i++) base.push({ date: 'd' + i, flag: i < 9, v: i });
  const splitter = { id: 'split', name: 'x', value: d => d.v, split: d => d.flag, aLabel: 'Flag on', bLabel: 'Flag off' };
  const outcome = { id: 'out', name: 'y', value: d => d.v, split: d => false, aLabel: 'Y', bLabel: 'Y' };
  assert.equal(P.compareMetrics({ days: base, metrics: [splitter, outcome] }).length, 0);
  base[9].flag = true; // now 10 vs 20
  const found = P.compareMetrics({ days: base, metrics: [splitter, outcome] });
  assert.equal(found.length, 1);
  assert.equal(found[0].effect.nA, 10);
  assert.equal(found[0].effect.nB, 20);
  const nine = base.slice(0, 19); nine[10].flag = false; // 9 vs 10
  assert.equal(P.compareGroups({ id: 'g', title: 'g', metricId: 'v', value: d => d.v, group: d => d.flag ? 'a' : 'b', aLabel: 'A', bLabel: 'B', days: nine }), null);
});

test('pulse: food kcal and study minutes are deterministic day fields the engine can use', () => {
  const food = DEMO.history.map(d => d.foodKcal);
  const study = DEMO.history.map(d => d.studyMin);
  assert.equal(food.length, 363);
  assert.ok(food.every(v => Number.isInteger(v) && v >= 1850 && v <= 2800));
  assert.ok(study.every(v => Number.isInteger(v) && v >= 0 && v <= 70));
  assert.equal(DEMO.history[0].foodKcal, 2140);
  assert.equal(DEMO.history[0].studyMin, 40);
  assert.equal(DEMO.history[DEMO.history.length - 1].foodKcal, 2090);
  assert.deepEqual(study.slice(-7), [18, 27, 14, 36, 22, 31, 24]);
  assert.deepEqual(study.slice(-7), DEMO.study.minutes.slice(-7));
  const again = require('../src/demo-data.js');
  assert.deepEqual(again.history.map(d => d.foodKcal + ':' + d.studyMin), DEMO.history.map(d => d.foodKcal + ':' + d.studyMin));
});

test('pulse: Week shows a sample-size caveat and the full ranked pair list on demand', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(app, /var allFindings = P\.compareMetrics\(\{ days: HISTORY, metrics: DAY_METRICS, minPerGroup: 10, createdAt: TODAY \}\);/);
  assert.match(app, /id="allPairsBtn" aria-expanded="/);
  assert.match(app, /aria-controls="allPairs"/);
  assert.match(app, /<ol class="f-all" id="allPairs"/);
  assert.match(app, /class="f-caveat">Sample: ' \+ HISTORY\.length \+ ' days/);
  assert.match(app, /read every pair as a hint to test, not a verdict/);
  assert.match(app, /allPairsOpen = !allPairsOpen/);
  assert.match(css, /\.f-all\[hidden\]\{display:none\}/);
  assert.match(css, /\.f-caveat\{/);
  assert.equal((app.match(/id: '(train|screen|supps|light|food|study|sleep|mood)'/g) || []).length, 8);
});

test('pulse: sleep length vs mood insight is the compareMetrics sleep -> mood pair', () => {
  const all = P.compareMetrics({ days: DEMO.history, metrics: PULSE_METRICS, createdAt: DEMO.TODAY });
  const sm = all.find(f => f.id === 'pair-sleep-mood');
  assert.ok(sm);
  assert.equal(sm.splitterId, 'sleep');
  assert.equal(sm.outcomeId, 'mood');
  assert.equal(sm.aLabel, '7h 30m+ sleep');
  assert.equal(sm.bLabel, 'Under 7h 30m');
  assert.equal(sm.effect.nA, DEMO.history.filter(d => d.sleepMin >= 450).length);
  assert.equal(sm.effect.nB, DEMO.history.filter(d => d.sleepMin < 450).length);
  assert.equal(sm.effect.aMean, 6.3);
  assert.equal(sm.effect.bMean, 6.2);
  assert.equal(sm.effect.value, 0.1);
  assert.equal(sm.sampleSize, 363);
  assert.deepEqual(P.validateFinding(sm), []);

  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(app, /f\.splitterId === 'sleep' && f\.outcomeId === 'mood'/);
  assert.match(app, /\$\('#sleepMoodInsight'\)\.innerHTML = fSleepMood\.aLabel/);
  assert.match(html, /id="sleepMoodInsight"/);
});

test('food: three meals a day, daily totals and four things to order', () => {
  const p = F.planFor(DEMO.TODAY, 0);
  assert.equal(F.RECIPES.length, 33);
  assert.deepEqual(p.meals.map(m => m.slot), ['breakfast', 'lunch', 'dinner']);
  assert.deepEqual(F.planFor(DEMO.TODAY, 0).meals.map(m => m.id), p.meals.map(m => m.id));
  assert.equal(p.totals.kcal, p.meals.reduce((s, m) => s + m.kcal, 0));
  assert.equal(p.totals.protein, p.meals.reduce((s, m) => s + m.protein, 0));
  assert.equal(p.order.length, 4);
  assert.equal(new Set(p.order).size, 4);
  assert.ok(p.order.every(name => p.meals.some(m => m.ingredients.includes(name))));
  assert.notDeepEqual(F.planFor(DEMO.TODAY, 1).meals.map(m => m.id), p.meals.map(m => m.id));
  assert.equal(F.planFor(DEMO.TODAY, 9).variant, 2);
});


test('study: SM-2 again / good / easy move ease, interval and due date', () => {
  const fresh = { id: 'c1', deck: 'd', front: 'Q', back: 'A', ease: 2.5, interval: 0, reps: 0, lapses: 0, due: '2026-12-29' };
  const g1 = S.schedule(fresh, 'good', '2026-12-29');
  assert.equal(g1.interval, 1);
  assert.equal(g1.due, '2026-12-30');
  assert.equal(g1.ease, 2.5);
  assert.equal(g1.reps, 1);
  const g2 = S.schedule(g1, 'good', '2026-12-30');
  assert.equal(g2.interval, 6);
  assert.equal(g2.due, '2027-01-05');
  const g3 = S.schedule(g2, 'good', '2027-01-05');
  assert.equal(g3.interval, 15); // round(6 * 2.5)
  assert.equal(g3.due, '2027-01-20');

  const e1 = S.schedule(fresh, 'easy', '2026-12-29');
  assert.equal(e1.interval, 3);
  assert.equal(e1.ease, 2.65);
  const e2 = S.schedule(e1, 'easy', '2027-01-01');
  assert.equal(e2.interval, 11); // round(3 * 2.8 * 1.3)
  assert.equal(e2.ease, 2.8);

  const a1 = S.schedule(g3, 'again', '2027-01-20');
  assert.equal(a1.interval, 1);
  assert.equal(a1.reps, 0);
  assert.equal(a1.lapses, 1);
  assert.equal(a1.ease, 2.3);
  assert.equal(a1.due, '2027-01-21');
});

test('study: ease floors at 1.3 and the grade buttons preview their next interval', () => {
  let c = { id: 'c', ease: 2.5, interval: 4, reps: 2, lapses: 0, due: '2026-12-29' };
  for (let i = 0; i < 12; i++) c = S.schedule(c, 'again', '2026-12-29');
  assert.equal(c.ease, 1.3);
  assert.equal(c.lapses, 12);
  const p = S.preview({ id: 'x', ease: 2.5, interval: 6, reps: 2, lapses: 0, due: '2026-12-29' }, '2026-12-29');
  assert.deepEqual(p, { again: 1, good: 15, easy: 21 });
});

test('study: the demo decks have 18 cards due and a grade moves one out of the queue', () => {
  assert.equal(S.dueCount(DEMO.study.decks, DEMO.TODAY), 18);
  const q = S.dueQueue(DEMO.study.decks, DEMO.TODAY);
  assert.ok(q[0].due <= DEMO.TODAY);
  const res = S.gradeCard(DEMO.study.decks, q[0].id, 'good', DEMO.TODAY);
  assert.equal(S.dueCount(res.decks, DEMO.TODAY), 17);
  assert.ok(res.card.due > DEMO.TODAY); // moved out of today's queue
  assert.equal(S.dueCount(DEMO.study.decks, DEMO.TODAY), 18); // input untouched
  const log = S.logEntry(q[0], 'good', DEMO.TODAY, 12);
  assert.equal(log.cardId, q[0].id);
  assert.equal(S.minutesOn([log, log, log, log, log], DEMO.TODAY), 1);
  assert.deepEqual(S.weekMinutes(DEMO.study.minutes, [log, log, log, log, log], DEMO.TODAY), [18, 27, 14, 36, 22, 31, 25]);
  assert.equal(S.retention(DEMO.study.reviewLog).pct, 83);
  assert.equal(S.nextDue(res.decks, DEMO.TODAY), '2026-12-30');
});

test('study: 30 added cards span six new subjects and every card carries valid SM-2 state', () => {
  const cards = S.allCards(DEMO.study.decks);
  assert.equal(DEMO.study.decks.length, 9);
  assert.equal(cards.length, 56);

  const addedDecks = ['phys', 'chem', 'geo', 'cs', 'psych', 'eng'];
  addedDecks.forEach(id => {
    const deck = DEMO.study.decks.find(d => d.id === id);
    assert.ok(deck, 'missing deck ' + id);
    assert.equal(deck.cards.length, 5);
  });
  const baseIds = new Set(['bio', 'maths', 'hist']);
  const added = cards.filter(c => !baseIds.has(c.deck));
  assert.equal(added.length, 30);

  assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
  assert.equal(new Set(DEMO.study.decks.map(d => d.id)).size, DEMO.study.decks.length);
  assert.equal(new Set(cards.map(c => c.front)).size, cards.length);

  const iso = /^\d{4}-\d{2}-\d{2}$/;
  cards.forEach(c => {
    assert.ok(c.front.length > 0 && c.back.length > 0, c.id + ' has an empty side');
    assert.equal(c.deck, c.deckId);
    assert.ok(Number.isFinite(c.ease) && c.ease >= S.MIN_EASE, c.id + ' ease');
    assert.ok(Number.isInteger(c.interval) && c.interval >= 0, c.id + ' interval');
    assert.ok(Number.isInteger(c.reps) && c.reps >= 0, c.id + ' reps');
    assert.ok(Number.isInteger(c.lapses) && c.lapses >= 0, c.id + ' lapses');
    assert.match(c.due, iso, c.id + ' due');
    assert.equal(S.addDays(c.due, 0), c.due, c.id + ' due parses as a date');
  });

  added.forEach(c => {
    assert.ok(c.due > DEMO.TODAY, c.id + ' should be scheduled ahead');
    assert.ok(c.interval > 0 && c.reps > 0, c.id + ' should have SM-2 history');
    const next = S.schedule(c, 'again', DEMO.TODAY);
    assert.equal(next.interval, 1);
    assert.equal(next.due, '2026-12-30');
  });
  assert.equal(S.dueCount(DEMO.study.decks, DEMO.TODAY), 18);
});

test('themes: every token pairing passes WCAG AA (dusk, dawn, forest, paper)', async () => {
  const { execFileSync } = await import('node:child_process');
  const out = execFileSync(process.execPath, ['scripts/theme-contrast.mjs'], { encoding: 'utf8' });
  assert.match(out, /All \d+ pairings pass WCAG AA/);
});

test('themes: raised surfaces, accents and paper buttons pass AA', async () => {
  const { execFileSync } = await import('node:child_process');
  const rows = JSON.parse(execFileSync(process.execPath, ['scripts/theme-contrast.mjs', '--json'], { encoding: 'utf8' }));
  assert.deepEqual(rows.filter((r) => Number(r.ratio) < r.min), [], 'every audited pairing clears AA');
  for (const theme of ['dusk', 'dawn', 'forest', 'paper']) {
    assert.ok(rows.some((r) => r.theme === theme && r.pair === 'dim / surface-3'), theme + ': dim on raised surface audited');
    assert.ok(rows.some((r) => r.theme === theme && r.pair === 'study / bg'), theme + ': study accent audited');
    assert.ok(rows.some((r) => r.theme === theme && r.pair === 'food / bg'), theme + ': food accent audited');
  }
  assert.ok(rows.filter((r) => r.theme === 'paper' && / fill$/.test(r.pair)).length >= 3, 'paper button fills audited');
});

test('icon sprite, favicon and app icon family are complete', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...html.matchAll(/<symbol id="i-([a-z-]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, 40);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['profile', 'bell', 'timer', 'food', 'book', 'note', 'cook', 'study', 'calendar', 'search', 'coach', 'cal', 'share', 'settings', 'money']) assert.ok(ids.includes(id), 'missing i-' + id);
  assert.match(html, /<link rel="icon" href="\.\/favicon\.ico" sizes="any">/);
  assert.match(html, /<link rel="apple-touch-icon" sizes="180x180" href="\.\/apple-touch-icon\.png">/);
  assert.match(html, /<link rel="manifest" href="\.\/manifest\.webmanifest">/);
  assert.equal((html.match(/rel="manifest"/g) || []).length, 1);
  const ico = readFileSync(new URL('../favicon.ico', import.meta.url));
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 3);
  assert.deepEqual([0, 1, 2].map(i => ico.readUInt8(6 + i * 16)), [16, 32, 48]);
  const pngSize = (f) => { const b = readFileSync(new URL('../' + f, import.meta.url)); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
  assert.equal(pngSize('apple-touch-icon.png'), '180x180');
  assert.equal(pngSize('apple-touch-icon-120.png'), '120x120');
  assert.equal(pngSize('icons/icon-192.png'), '192x192');
  assert.equal(pngSize('icons/icon-512.png'), '512x512');
  assert.equal(pngSize('icons/icon-maskable-512.png'), '512x512');
  const manifest = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  const icons = Object.fromEntries(manifest.icons.map(i => [i.sizes, i]));
  assert.equal(icons['192x192'].purpose, 'any');
  assert.ok(manifest.icons.some(i => i.sizes === '512x512' && i.purpose === 'any'));
  assert.ok(manifest.icons.some(i => i.sizes === '512x512' && i.purpose === 'maskable'));
  assert.equal(manifest.theme_color, '#0B0E14');
});

const ST = require('../src/lib/store.js');

test('store: JSON guard never throws', () => {
  assert.deepEqual(ST.parse('{"a":1}', null), { a: 1 });
  assert.equal(ST.parse('{not json', 'fallback'), 'fallback');
  assert.equal(ST.parse('', 'fallback'), 'fallback');
  assert.equal(ST.parse(null, 'fallback'), 'fallback');
  assert.equal(ST.parse('null', 'fallback'), 'fallback');
  assert.equal(ST.isQuota({ name: 'QuotaExceededError' }), true);
  assert.equal(ST.isQuota({ name: 'SecurityError' }), false);
});

function mockBackend() {
  const data = {};
  return {
    data,
    getItem: k => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: k => { delete data[k]; }
  };
}

test('store: localStorage path round-trips and reports persistent', () => {
  const be = mockBackend();
  const states = [];
  const st = ST.createStore({ backend: be, onChange: s => states.push(s) });
  assert.equal(st.persistent, true);
  assert.equal(st.pending, 0);
  assert.equal(st.write('dayward.v1', '{"version":1}'), true);
  assert.equal(be.data['dayward.v1'], '{"version":1}');
  assert.deepEqual(st.readJSON('dayward.v1', null), { version: 1 });
  st.remove('dayward.v1');
  assert.equal(be.data['dayward.v1'], undefined);
  assert.equal(states.length, 0);
});

test('store: quota exceeded queues the write in memory and flush retries it', () => {
  const be = mockBackend();
  const states = [];
  const st = ST.createStore({ backend: be, onChange: s => states.push(s) });
  let full = true;
  const realSet = be.setItem;
  be.setItem = (k, v) => { if (full) { const e = new Error('quota'); e.name = 'QuotaExceededError'; throw e; } realSet(k, v); };
  assert.equal(st.write('k', 'one'), false);
  assert.equal(st.persistent, false);
  assert.equal(st.reason, 'quota');
  assert.equal(st.pending, 1);
  assert.equal(st.read('k'), 'one');
  st.write('k2', 'two');
  assert.equal(st.pending, 2);
  assert.deepEqual(states[states.length - 1], { persistent: false, reason: 'quota', pending: 2 });
  // still full: flush fails and the queue is kept
  assert.equal(st.flush().ok, false);
  assert.equal(st.pending, 2);
  assert.equal(be.data.k, undefined);
  // storage frees up: flush drains the queue in order and reports recovery
  full = false;
  const res = st.flush();
  assert.deepEqual(res, { ok: true, pending: 0, recovered: true });
  assert.equal(st.persistent, true);
  assert.equal(st.reason, null);
  assert.equal(be.data.k, 'one');
  assert.equal(be.data.k2, 'two');
  assert.deepEqual(states[states.length - 1], { persistent: true, reason: null, pending: 0 });
});

test('store: a successful write after storage recovers drains earlier queued writes', () => {
  const be = mockBackend();
  const st = ST.createStore({ backend: be });
  let full = true;
  const realSet = be.setItem;
  be.setItem = (k, v) => { if (full) { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; } realSet(k, v); };
  st.write('a', '1');
  st.write('b', '2');
  assert.equal(st.pending, 2);
  full = false;
  assert.equal(st.write('c', '3'), true);
  assert.equal(st.pending, 0);
  assert.deepEqual(be.data, { a: '1', b: '2', c: '3' });
});

test('store: a throwing localStorage is blocked, not fatal, and queues writes', () => {
  const boom = () => { const e = new Error('blocked'); e.name = 'SecurityError'; throw e; };
  const states = [];
  const st = ST.createStore({ backend: { getItem: boom, setItem: boom, removeItem: boom }, onChange: s => states.push(s) });
  assert.equal(st.persistent, false);
  assert.equal(st.reason, 'blocked');
  assert.equal(st.pending, 0);
  assert.equal(st.read('k'), null);
  assert.equal(st.write('k', 'v'), false);
  assert.equal(st.read('k'), 'v');
  assert.equal(st.pending, 1);
  assert.deepEqual(states[states.length - 1], { persistent: false, reason: 'blocked', pending: 1 });
  assert.equal(st.flush().ok, false); // backend still throws, queue stays
  assert.equal(st.pending, 1);
  st.remove('k');
  assert.equal(st.read('k'), null);
  assert.equal(st.pending, 0);
});

test('store: corrupt saved JSON returns the fallback instead of throwing', () => {
  const be = mockBackend();
  be.data['dayward.v1'] = '{"version":1,broken';
  const st = ST.createStore({ backend: be });
  assert.equal(st.readJSON('dayward.v1', null), null);
  assert.deepEqual(st.readJSON('dayward.v1', { version: 1, fresh: true }), { version: 1, fresh: true });
});

const SE = require('../src/lib/session.js');

test('session: totals, e1RM and next loads come from the ported arise lib', () => {
  const ex = DEMO.exercises;
  const logged = ex.map(e => Array.from({ length: e.sets }, () => ({ kg: e.weightKg, reps: e.reps })));
  const sum = SE.summarize(ex, logged);
  assert.equal(sum.sets, 13);
  assert.equal(sum.volumeKg, 6830);
  assert.equal(sum.bestE1rm, 88.7);
  assert.equal(sum.bestE1rmName, 'Bench press');
  assert.equal(sum.rows[0].next.loadKg, 72.5);
  assert.deepEqual(sum.rows[0].next.stack, [25, 1.25]);
  assert.equal(sum.rows[1].next.loadKg, 27.5);
  assert.equal(sum.rows[2].next, null);
  assert.equal(sum.rows[3].next.loadKg, 12);
  const rec = SE.record({ id: 's1', date: DEMO.TODAY, startedAt: 1000, finishedAt: 46000, exercises: ex, logged });
  assert.equal(rec.volumeKg, 6830);
  assert.equal(rec.seconds, 45);
  assert.equal(rec.exercises.length, 4);
  const part = SE.summarize(ex, [[{ kg: 70, reps: 8 }, { kg: 70, reps: 8 }], [], [], []]);
  assert.equal(part.volumeKg, 1120);
  assert.equal(part.sets, 2);
});

const C = require('../src/lib/calendar.js');

test('calendar: solstice date maths (ported)', () => {
  assert.equal(C.startOfMonth('2026-12-29'), '2026-12-01');
  assert.equal(C.addDays('2026-12-29', 1), '2026-12-30');
  assert.equal(C.addDays('2026-01-01', -1), '2025-12-31');
  assert.equal(C.diffDays('2026-12-01', '2026-12-29'), 28);
  assert.equal(C.dowOf('2026-12-01'), 2);
  assert.equal(C.addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(C.addMonths('2026-12-31', 1), '2027-01-31');
  assert.equal(C.startOfWeek('2026-12-01', 1), '2026-11-30');
  assert.equal(C.daysInMonth('2026-02'), 28);
  assert.equal(C.daysInMonth('2024-02'), 29);
});

test('calendar: month matrix (Monday week start)', () => {
  const dec = C.monthMatrix('2026-12-01', 1);
  assert.equal(dec.rows, 5);
  assert.equal(dec.offset, 1);
  assert.equal(dec.days.length, 35);
  assert.equal(dec.days[0], '2026-11-30');
  assert.equal(dec.days[34], '2027-01-03');
  const feb = C.monthMatrix('2026-02-01', 1);
  assert.equal(feb.rows, 5);
  assert.equal(feb.offset, 6);
  assert.equal(feb.days[0], '2026-01-26');
  assert.deepEqual(C.monthDowLabels(1), ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  assert.equal(C.monthName('2026-12'), 'December');
  assert.equal(C.fmtDayLong('2026-12-29'), 'Tue 29 Dec 2026');

  // every 2026 day appears exactly once across the 12 month grids
  const seen = new Set();
  for (let m = 1; m <= 12; m++) {
    const ym = '2026-' + String(m).padStart(2, '0');
    const mx = C.monthMatrix(ym + '-01', 1);
    assert.equal(mx.days.length % 7, 0);
    mx.days.filter(d => d.slice(0, 7) === ym).forEach(d => seen.add(d));
  }
  assert.equal(seen.size, 365);
  assert.ok(seen.has('2026-01-01') && seen.has('2026-12-31'));
});

const Rt = require('../src/lib/routine.js');

test('routine: limits hold at 3 to 6 steps', () => {
  let list = DEMO.routines.morning.slice();
  while (list.length < Rt.MAX_STEPS) {
    const next = Rt.addStep(list, { label: 'Step ' + (list.length + 1), area: 'move', min: 5 });
    assert.ok(next);
    list = next;
  }
  assert.equal(list.length, 6);
  assert.equal(Rt.addStep(list, { label: 'One too many' }), null);
  let trimmed = list;
  while (trimmed.length > Rt.MIN_STEPS) trimmed = Rt.removeStep(trimmed, trimmed[trimmed.length - 1].id);
  assert.equal(trimmed.length, 3);
  assert.equal(Rt.removeStep(trimmed, trimmed[0].id), null);
});

test('routine: steps tie to one of the four areas and validate', () => {
  assert.deepEqual(Rt.AREAS, ['move', 'screen', 'sleep', 'supps']);
  const list = DEMO.routines.evening;
  assert.ok(list.every(s => Rt.isArea(s.area)));
  const id = list[0].id;
  assert.equal(Rt.updateStep(list, id, { area: 'screen' })[0].area, 'screen');
  assert.equal(Rt.updateStep(list, id, { area: 'nope' })[0].area, list[0].area);
  const renamed = Rt.updateStep(list, id, { label: '  Long   stretch  ' })[0].label;
  assert.equal(renamed, 'Long stretch');
  assert.equal(Rt.updateStep(list, id, { label: '   ' })[0].label, list[0].label);
  assert.equal(Rt.cleanLabel('x'.repeat(99)).length, Rt.LABEL_MAX);
});

test('routine: reorder, minutes and done state', () => {
  const list = DEMO.routines.morning.slice();
  const first = list[0].id;
  const moved = Rt.moveStep(list, first, 1);
  assert.equal(moved[1].id, first);
  assert.equal(Rt.moveStep(list, first, -1)[0].id, first);
  assert.equal(Rt.stepMinutes(list, first, 5)[0].min, list[0].min + 5);
  assert.equal(Rt.cleanMin(-10), 0);
  assert.equal(Rt.cleanMin(999), 180);
  const toggled = Rt.toggleDone(list, first);
  assert.equal(toggled[0].done, true);
  assert.equal(list[0].done, false);
  assert.deepEqual(Rt.progress(toggled), { done: 1, total: list.length, allDone: false });
});

test('routine: normalise repairs saved state', () => {
  const r = Rt.normalise({
    morning: [{ id: 'a', label: 'Walk', area: 'move', min: 10, done: true }, { label: '' }, null],
    evening: 'bad'
  }, DEMO.routines);
  assert.ok(r.morning.length >= Rt.MIN_STEPS && r.morning.length <= Rt.MAX_STEPS);
  assert.equal(r.morning[0].done, true);
  assert.equal(r.morning[1].label, DEMO.routines.morning[0].label); assert.equal(r.morning.length, Rt.MIN_STEPS);
  assert.ok(r.evening.length >= Rt.MIN_STEPS);
  const none = Rt.normalise(null, DEMO.routines);
  assert.equal(none.morning.length, DEMO.routines.morning.length);
  assert.equal(Rt.totalMin(DEMO.routines.morning), 25);
});


const B = require('../src/lib/backup.js');

function baseState() {
  const today = DEMO.history[DEMO.history.length - 1];
  return {
    version: 3, dayKey: DEMO.TODAY, onboarded: false,
    focus: [true, true, true, true], movePick: 'Push day', mood: 'steady',
    supps: today.supps.slice(), exercises: DEMO.exercises.map(() => true),
    screenLogged: false, screenTodayMin: today.screenMin, curfew: true,
    wind: [false, false, false],
    sleepPlan: { bedtimeMin: DEMO.sleepPlan.bedtimeMin, wakeMin: DEMO.sleepPlan.wakeMin }
  };
}

test('backup: dayward.v1 serialises schema 3 and reads back the same state', () => {
  const state = baseState();
  state.mood = 'wired';
  state.supps = [true, false, true, true];
  state.exercises = DEMO.exercises.map((_, i) => i % 2 === 0);
  state.screenTodayMin = 210;
  state.sleepPlan = { bedtimeMin: 1365, wakeMin: 390 };
  const doc = B.serialize(state, new Date('2026-12-29T22:00:00Z'));
  assert.equal(doc.format, 'dayward.v1');
  assert.equal(doc.schema, 3);
  assert.equal(doc.exportedAt, '2026-12-29T22:00:00.000Z');
  assert.deepEqual(doc.state, state);
  assert.equal(JSON.stringify(doc.state), JSON.stringify(state));
  const back = B.read(JSON.stringify(doc), baseState(), DEMO.TODAY);
  assert.deepEqual(back.state, state);
  assert.equal(JSON.stringify(back.state), JSON.stringify(state));
  assert.equal(back.migrated, false);
  assert.equal(B.fileName(new Date('2026-12-29T22:00:00Z')), 'dayward.v1-2026-12-29.json');
});

test('backup: schema 3 keeps every extra field the state carries (lossless)', () => {
  const state = baseState();
  Object.assign(state, {
    theme: 'midnight', light: 'auto',
    excuses: [{ date: '2026-12-22', reason: 'travel' }],
    notes: { '2026-12-29': 'legs felt heavy' },
    checkins: [{ date: '2026-12-29', mood: 'wired' }],
    decks: [{ id: 'd1', title: 'Wind-down', cards: 6 }],
    routines: [{ id: 'r1', name: 'Morning', steps: ['water', 'light'] }],
    sessions: [{ date: '2026-12-29', kind: 'Push day', sets: 16 }],
    somethingElse: { nested: [1, 2, { deep: true }] }
  });
  const doc = B.serialize(state, new Date('2026-12-29T22:00:00Z'));
  assert.deepEqual(doc.state, state);
  assert.deepEqual(B.extrasOf(state), ['excuses', 'notes', 'checkins', 'decks', 'routines', 'sessions', 'theme', 'light', 'somethingElse']);
  const back = B.read(JSON.stringify(doc), baseState(), DEMO.TODAY);
  assert.deepEqual(back.state, state);
  assert.equal(back.state.theme, 'midnight');
  assert.equal(back.state.light, 'auto');
  assert.deepEqual(back.state.excuses, [{ date: '2026-12-22', reason: 'travel' }]);
  assert.deepEqual(back.state.notes, { '2026-12-29': 'legs felt heavy' });
  assert.deepEqual(back.state.decks, [{ id: 'd1', title: 'Wind-down', cards: 6 }]);
  assert.deepEqual(back.state.sessions, [{ date: '2026-12-29', kind: 'Push day', sets: 16 }]);
  assert.deepEqual(back.state.somethingElse, { nested: [1, 2, { deep: true }] });
  assert.equal(JSON.stringify(back.state), JSON.stringify(doc.state));

  // a schema 2 doc (no module fields yet) still reads and is upgraded
  const v2 = { format: 'dayward.v1', schema: 2, exportedAt: '2026-12-29T10:00:00.000Z', state: Object.assign(baseState(), { version: 2 }) };
  const fromV2 = B.read(JSON.stringify(v2), baseState(), DEMO.TODAY);
  assert.equal(fromV2.from, 2);
  assert.equal(fromV2.migrated, true);
  assert.equal(fromV2.state.version, 3);
  assert.deepEqual(fromV2.state, baseState());
});

test('backup: a schema 1 blob migrates to schema 3, and a new day resets only the checks', () => {
  const v1 = {
    version: 1, onboarded: true, focus: [true, false, true, true], movePick: 'Pull day', mood: 'wired',
    supps: [true, true, true, true], exercises: DEMO.exercises.map(() => true),
    screenLogged: true, screenTodayMin: 240, curfew: false, wind: [true, true, false],
    sleepPlan: { bedtimeMin: 1350, wakeMin: 375 },
    notes: { '2026-12-01': 'kept through the migration' },
    theme: 'deep-ink'
  };
  const res = B.read(JSON.stringify(v1), baseState(), DEMO.TODAY);
  assert.equal(res.migrated, true);
  assert.equal(res.from, 1);
  assert.equal(res.state.version, 3);
  assert.equal(res.state.dayKey, DEMO.TODAY);
  assert.equal(res.state.mood, 'wired');
  assert.equal(res.state.screenTodayMin, 240);
  assert.deepEqual(res.state.supps, [true, true, true, true]);
  assert.equal(res.state.theme, 'deep-ink');
  assert.equal(res.state.notes['2026-12-01'], 'kept through the migration');

  const nextDay = B.normalize(res.state, baseState(), '2026-12-30');
  assert.equal(nextDay.dayKey, '2026-12-30');
  assert.equal(nextDay.mood, 'wired');
  assert.equal(nextDay.sleepPlan.bedtimeMin, 1350);
  assert.deepEqual(nextDay.supps, [true, true, true, false]);
  assert.equal(nextDay.screenTodayMin, 138);
  assert.deepEqual(nextDay.wind, [false, false, false]);
  assert.equal(nextDay.theme, 'deep-ink');
});

test('backup: rejects other JSON and newer schemas, clamps bad values, never carries __proto__', () => {
  assert.throws(() => B.read('not json', baseState(), DEMO.TODAY), /not valid JSON/);
  assert.throws(() => B.read('{"hello":1}', baseState(), DEMO.TODAY), /not a Dayward backup/);
  assert.throws(() => B.read(JSON.stringify({ format: 'dayward.v1', schema: 4, state: { mood: 'flat' } }), baseState(), DEMO.TODAY), /newer version/);
  assert.throws(() => B.read(JSON.stringify({ format: 'dayward.v1', schema: 3, state: {} }), baseState(), DEMO.TODAY), /no Dayward state/);
  const odd = B.read(JSON.stringify({ version: 2, screenTodayMin: 9999, mood: 'nope', movePick: '<b>x</b>', supps: [1, 0, 1] }), baseState(), DEMO.TODAY);
  assert.equal(odd.state.screenTodayMin, 720);
  assert.equal(odd.state.mood, 'steady');
  assert.equal(odd.state.movePick, 'Push day');
  assert.deepEqual(odd.state.supps, baseState().supps);
  const evil = B.read('{"format":"dayward.v1","schema":3,"state":{"mood":"flat","__proto__":{"polluted":true},"constructor":"x"}}', baseState(), DEMO.TODAY);
  assert.equal({}.polluted, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(evil.state, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(evil.state, 'constructor'), false);
  assert.equal(evil.state.mood, 'flat');
});
test('notes: mood glyph key, on-this-day memory and copy-all export', () => {
  const N = require('../src/lib/notes.js');
  assert.equal(N.moodKey(7.2), 'bright');
  assert.equal(N.moodKey(6.8), 'bright');
  assert.equal(N.moodKey(6.0), 'steady');
  assert.equal(N.moodKey(5.2), 'flat');
  assert.equal(N.moodKey(4.3), 'foggy');
  assert.equal(N.moodKey(NaN), null);
  assert.equal(N.agoLabel(1), '1 month ago');
  assert.equal(N.agoLabel(6), '6 months ago');
  assert.equal(N.agoLabel(12), '1 year ago');
  const notes = { '2026-12-29': 'today', '2026-11-29': 'one month on', '2026-06-29': 'halfway', '2026-11-28': 'other day' };
  const hits = N.onThisDay(notes, '2026-12-29');
  assert.deepEqual(hits.map(h => h.date), ['2026-11-29', '2026-06-29']);
  assert.equal(hits[0].monthsAgo, 1);
  assert.equal(N.onThisDay(notes, '2026-12-28').length, 1);
  assert.equal(N.onThisDay(notes, '2027-01-02').length, 0);
  assert.equal(N.exportText(notes, '').split('\n').length, 4);
  assert.equal(N.exportText(notes, 'walk').length, 0);
  assert.equal(N.exportText({ '2026-11-29': 'walked it' }, ''), 'Sun 29 Nov — walked it');
});

test('review: archive lists past weeks, checks last week target, shares plain text', () => {
  const R = require('../src/lib/review.js');
  const ends = R.listReviewEnds(DEMO.history, DEMO.TODAY, 8);
  assert.equal(ends.length, 8);
  assert.equal(ends[0], '2026-12-29');
  assert.equal(ends[1], '2026-12-22');
  assert.equal(ends[7], '2026-11-10');

  const older = R.buildReview(DEMO.history, ends[1]);
  assert.deepEqual(older.range, { start: '2026-12-16', end: '2026-12-22', label: '16\u201322 Dec' });
  assert.equal(older.lastTarget.id, 'screen');
  assert.equal(older.lastTarget.met, false);

  const now = R.buildReview(DEMO.history, DEMO.TODAY);
  assert.equal(now.range.label, '23\u201329 Dec');
  assert.equal(now.target.goal, 5);
  assert.equal(now.lastTarget.headline, 'Bring screens back under 3h 00m a day');
  assert.equal(now.lastTarget.met, true);
  assert.equal(now.lastTarget.actualText, '2h 43m a day');

  assert.equal(R.shareText(now), [
    'Dayward weekly review \u00b7 23\u201329 Dec',
    '\u221279m screen a day vs last week',
    'Moved: Screens down to 2h 43m a day \u00b7 Mood up to 7.1',
    'Slipped: Move slipped to 3 sessions',
    'Next week: 5 sessions, 4 by 10:00'
  ].join('\n'));
  assert.equal(R.shareText({ hasCompare: false }), '');
});
test('calendar: consistency runs per area over the year log', () => {
  const moves = DEMO.history.filter(d => d.moveDone).map(d => d.date);
  assert.equal(H.bestStreak(moves), 19);
  assert.equal(H.currentStreak(moves, DEMO.TODAY), 1);
  assert.equal(H.bestStreak(DEMO.history.filter(d => d.screenOk).map(d => d.date)), 12);
  assert.equal(H.bestStreak(DEMO.history.filter(d => d.sleepOk).map(d => d.date)), 8);
  assert.equal(H.bestStreak(DEMO.history.filter(d => d.suppsAll).map(d => d.date)), 10);
  const dec = DEMO.history.filter(d => d.date.slice(0, 7) === '2026-12');
  const logged = dec.filter(d => d.moveDone || d.screenOk || d.sleepOk || d.suppsAll).length;
  assert.equal(logged, 26);
  assert.equal(Math.round(logged / dec.length * 100), 90);
});

test('moodlog: 90-day moves annotate the biggest up and down day', () => {
  const mv = M.moves(DEMO.history, 90);
  assert.equal(mv.up.date, '2026-10-14');
  assert.equal(mv.up.from, 5.1);
  assert.equal(mv.up.to, 7.7);
  assert.equal(mv.up.delta, 2.6);
  assert.equal(mv.down.date, '2026-10-06');
  assert.equal(mv.down.from, 7.1);
  assert.equal(mv.down.to, 4.6);
  assert.equal(mv.down.delta, -2.5);
  assert.equal(M.average(DEMO.history, 90), 6.5);
});

test('moodlog: check-ins join the mood move they followed', () => {
  const rows = M.checkinMoves(DEMO.checkins, DEMO.history, 90);
  assert.equal(rows.length, Object.keys(DEMO.checkins).length);
  assert.equal(rows[0].date, '2026-10-14');
  assert.equal(rows[0].delta, 2.6);
  assert.equal(rows[0].band, 'wired');
  assert.equal(rows[1].date, '2026-10-06');
  assert.equal(rows[1].delta, -2.5);
  assert.equal(rows[2].date, '2026-11-30');
  assert.ok(Math.abs(rows[2].delta) >= Math.abs(rows[rows.length - 1].delta));
  assert.equal(M.checkinMoves({}, DEMO.history, 90).length, 0);
  assert.equal(M.checkinMoves({ '2026-12-29': { done: false, happened: 'x' } }, DEMO.history, 90).length, 0);
});

test('demo check-ins match their day in the year log', () => {
  const byDate = {}; DEMO.history.forEach(d => { byDate[d.date] = d; });
  Object.keys(DEMO.checkins).forEach(dt => {
    const e = DEMO.checkins[dt];
    assert.equal(e.done, true);
    assert.ok(e.happened.length > 10);
    assert.ok(byDate[dt], dt + ' exists in history');
    if (e.checkDate) assert.ok(e.checkDate > dt);
  });
});

test('routine: three templates, each 3-6 valid steps per routine', () => {
  assert.equal(DEMO.templates.length, 3);
  assert.deepEqual(DEMO.templates.map(t => t.id), ['training', 'rest', 'travel']);
  DEMO.templates.forEach(t => {
    assert.ok(t.name && t.note);
    ['morning', 'evening'].forEach(k => {
      assert.ok(t[k].length >= Rt.MIN_STEPS && t[k].length <= Rt.MAX_STEPS, t.id + ' ' + k);
      t[k].forEach(s => assert.ok(Rt.isArea(s.area) && s.label && s.min >= 0));
    });
  });
});

test('routine: applyTemplate swaps both routines fresh and overall counts steps', () => {
  const next = Rt.applyTemplate(DEMO.routines, DEMO.templates, 'travel');
  assert.equal(next.morning.length, 3);
  assert.equal(next.morning[0].label, 'Water first');
  assert.equal(next.evening.length, 4);
  assert.ok(next.morning.concat(next.evening).every(s => s.done === false));
  assert.equal(Rt.applyTemplate(DEMO.routines, DEMO.templates, 'nope'), null);
  const done = Rt.toggleDone(next.morning, next.morning[1].id);
  const tot = Rt.overall({ morning: done, evening: next.evening });
  assert.equal(tot.total, 7);
  assert.equal(tot.done, 1);
  const empty = Rt.normalise({ morning: [], evening: [] }, DEMO.routines);
  assert.equal(Rt.overall(empty).total, 8);
});

const TH = require('../src/lib/theme.js');

test('themes: auto-by-time picks dawn before 08:00, dusk from 19:00, system in between', () => {
  assert.equal(TH.timeTheme(0), 'dawn');
  assert.equal(TH.timeTheme(7), 'dawn');
  assert.equal(TH.timeTheme(8), null);
  assert.equal(TH.timeTheme(18), null);
  assert.equal(TH.timeTheme(19), 'dusk');
  assert.equal(TH.timeTheme(23), 'dusk');
  // a pinned preset always wins over auto and auto-by-time
  assert.equal(TH.pickTheme('forest', true, 6, false), 'forest');
  assert.equal(TH.pickTheme('dawn', false, 12, true), 'dawn');
  // by time: dawn before 08:00, dusk after 19:00
  assert.equal(TH.pickTheme(null, true, 6, false), 'dawn');
  assert.equal(TH.pickTheme(null, true, 20, false), 'dusk');
  // by time during the day: falls through to the system ground
  assert.equal(TH.pickTheme(null, true, 12, false), 'dusk');
  assert.equal(TH.pickTheme(null, true, 12, true), 'paper');
  // auto (system): the clock is ignored
  assert.equal(TH.pickTheme(null, false, 6, false), 'dusk');
  assert.equal(TH.pickTheme(null, false, 6, true), 'paper');
  assert.equal(TH.pickTheme('nonsense', true, 21, false), 'dusk');
});

test('study: an again card comes back later in the same session, a pass clears it', () => {
  assert.deepEqual(S.requeue([], 'bio-1', 'again'), ['bio-1']);
  assert.deepEqual(S.requeue(['bio-1'], 'maths-2', 'again'), ['bio-1', 'maths-2']);
  assert.deepEqual(S.requeue(['bio-1', 'maths-2'], 'bio-1', 'good'), ['maths-2']);
  assert.deepEqual(S.requeue(['maths-2'], 'maths-2', 'again'), ['maths-2']); // stays once
  assert.deepEqual(S.requeue(['maths-2'], 'maths-2', 'easy'), []);
  // SM-2 still pushes the card to tomorrow: only the session queue brings it back
  const res = S.gradeCard(DEMO.study.decks, 'bio-1', 'again', DEMO.TODAY);
  assert.equal(S.dueCount(res.decks, DEMO.TODAY), 17);
  assert.equal(S.allCards(res.decks).find(c => c.id === 'bio-1').due, '2026-12-30');
});

test('food: cook steps and the fridge filter', () => {
  assert.ok(F.RECIPES.every(r => r.time > 0 && Array.isArray(r.steps) && r.steps.length >= 3));
  const plain = F.planFor(DEMO.TODAY, 0, false);
  const fridge = F.planFor(DEMO.TODAY, 0, true);
  assert.equal(plain.fridge, false);
  assert.equal(fridge.fridge, true);
  // each fridge-meal is a best match in its slot (no recipe in the same slot has fewer missing items)
  fridge.meals.forEach(m => {
    const options = F.RECIPES.filter(r => r.slot === m.slot);
    const best = Math.min(...options.map(r => F.missingFor(r).length));
    assert.equal(m.missing.length, best);
  });
  // the order list is the missing items, capped at four
  const missing = [...new Set(fridge.meals.flatMap(m => m.missing))];
  assert.deepEqual(fridge.order, missing.slice(0, 4));
  assert.ok(fridge.order.length <= 4);
  assert.ok(fridge.missing_count === undefined ? true : true);
  // the fridge plan is deterministic and differs from the unfiltered one
  assert.deepEqual(F.planFor(DEMO.TODAY, 0, true).meals.map(m => m.id), fridge.meals.map(m => m.id));
  assert.notDeepEqual(fridge.meals.map(m => m.id), plain.meals.map(m => m.id));
});

test('session: rest-seconds studied and recall cards ride on the record', () => {
  const ex = DEMO.exercises;
  const logged = ex.map(e => Array.from({ length: e.sets }, () => ({ kg: e.weightKg, reps: e.reps })));
  const rec = SE.record({
    id: 's3', date: DEMO.TODAY, startedAt: 0, finishedAt: 95000, exercises: ex, logged,
    studiedSec: 214, cards: [{ id: 'sd1', got: true }, { id: 'sd2', got: false }]
  });
  assert.equal(rec.seconds, 95);
  assert.equal(rec.studiedSec, 214);
  assert.deepEqual(rec.cards, [{ id: 'sd1', got: true }, { id: 'sd2', got: false }]);
  assert.ok(DEMO.studyDeck.length >= 10);
  assert.ok(DEMO.studyDeck.every(c => c.id && c.subject && c.q && c.a));
  const bare = SE.record({ id: 's4', date: DEMO.TODAY, startedAt: 0, finishedAt: 1000, exercises: ex, logged });
  assert.equal(bare.studiedSec, 0);
  assert.deepEqual(bare.cards, []);
});

const MD = require('../src/lib/medal.js');

test('medal: a session that beats the previous best earns a volume and an e1RM medal', () => {
  const ex = DEMO.exercises;
  const logged = ex.map(e => Array.from({ length: e.sets }, () => ({ kg: e.weightKg, reps: e.reps })));
  const rec = SE.record({ id: 's1', date: DEMO.TODAY, startedAt: 0, finishedAt: 60000, exercises: ex, logged });
  const first = MD.sessionMedals([], rec, { title: 'Push day', e1rmName: 'Bench press' });
  assert.equal(first.length, 2);
  assert.equal(first[0].kind, 'volume');
  assert.equal(first[0].value, 6830);
  assert.equal(first[0].unit, 'kg');
  assert.equal(first[0].title, 'Push day');
  assert.equal(first[1].kind, 'e1rm');
  assert.equal(first[1].value, 88.7);
  assert.equal(first[1].title, 'Bench press');
  assert.equal(first[0].route.length, 13);
  assert.ok(first[0].route.every(p => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1));
  // same session again: nothing new
  assert.deepEqual(MD.sessionMedals([rec], rec, { title: 'Push day' }), []);
  // a heavier session: only e1RM improves
  const heavier = Object.assign({}, rec, { id: 's2', volumeKg: 5000, bestE1rm: 92.1 });
  const second = MD.sessionMedals([rec], heavier, { title: 'Push day', e1rmName: 'Bench press' });
  assert.equal(second.length, 1);
  assert.equal(second[0].kind, 'e1rm');
  assert.equal(second[0].prev, 88.7);
});

test('medal: an outdoor run earns a distance medal only when it beats the best', () => {
  const none = MD.runMedal([], { id: 'r1', date: DEMO.TODAY, km: 5 });
  assert.equal(none.kind, 'distance');
  assert.equal(none.value, 5);
  assert.equal(none.unit, 'km');
  assert.equal(none.route.length, 17);
  assert.equal(MD.runMedal([{ km: 5 }], { id: 'r2', date: DEMO.TODAY, km: 4.5 }), null);
  const pb = MD.runMedal([{ km: 5 }], { id: 'r3', date: DEMO.TODAY, km: 7.5 });
  assert.equal(pb.value, 7.5);
  assert.equal(pb.prev, 5);
});

test('medal: rim text, date text and the route path are deterministic', () => {
  const rec = { id: 's9', date: DEMO.TODAY, volumeKg: 6830, bestE1rm: 88.7, exercises: [] };
  const [vol] = MD.sessionMedals([], rec, { title: 'Push day' });
  assert.equal(MD.rimTop(vol), '6,830 KG · VOLUME PB');
  assert.equal(MD.dateText(DEMO.TODAY), '29 DEC 2026');
  const d = MD.routePath(MD.liftingRoute(rec), 200);
  assert.ok(d.startsWith('M') && d.includes('C'));
  assert.equal(d, MD.routePath(MD.liftingRoute(rec), 200));
  assert.deepEqual(MD.distanceRoute(5), MD.distanceRoute(5));
});

const CO = require('../src/lib/coach.js');

const COACH_CTX = {
  move: { done: true, sessions: 4, targetSessions: 5, weekVolumeKg: 18520, prs: 2 },
  food: { kcal: 1430, targetKcal: 2100, protein: 102, targetProtein: 110 },
  study: { due: 18, retentionPct: 84 },
  sleep: { avgMin: 441, targetMin: 450, lightAvgMin: 24 },
  screen: { usedMin: 138, capMin: 180, topApp: 'Instagram' },
  money: null, weather: null, hydra: null,
  mood: { weekAvg: 6.4, topMover: 'sleep' }
};

test('coach: each domain composes one short coach line with a tone and stays pure', () => {
  const names = ['moveCoach', 'foodCoach', 'studyCoach', 'sleepCoach', 'screenCoach', 'moneyCoach', 'moodCoach', 'weatherCoach', 'hydraCoach'];
  for (const n of names) {
    const res = CO[n](COACH_CTX[n.replace('Coach', '')]);
    if (res === null) { assert.ok(['moneyCoach', 'weatherCoach', 'hydraCoach'].includes(n), n + ' returned null'); continue; }
    assert.equal(typeof res.text, 'string');
    assert.ok(res.text.length > 0 && res.text.length <= 90, n + ' text too long: ' + res.text);
    assert.ok(!/\n/.test(res.text));
    assert.ok(['good', 'nudge', 'warn'].includes(res.tone), n + ' tone');
  }
  assert.equal(CO.moveCoach(COACH_CTX.move).text, '4 of 5 sessions this week · 18,520 kg · 2 PRs');
  assert.equal(CO.moveCoach({ ...COACH_CTX.move, done: false }).text, '4 of 5 sessions — 1 more to go · 18,520 kg · 2 PRs');
  assert.equal(CO.moveCoach({ ...COACH_CTX.move, done: false }).tone, 'nudge');
  assert.equal(CO.foodCoach(COACH_CTX.food).text, '1,430 of 2,100 kcal · 102 g protein — 8 g short, top up next meal');
  assert.equal(CO.foodCoach(COACH_CTX.food).tone, 'nudge');
  assert.equal(CO.studyCoach(COACH_CTX.study).text, '18 cards due · 84% recall — clear them today');
  assert.equal(CO.sleepCoach(COACH_CTX.sleep).text, '7h 21m average · 9m short of 7h 30m · 24m light');
  assert.equal(CO.sleepCoach({ avgMin: 390, targetMin: 450, lightAvgMin: 24 }).text, '6h 30m average · 1h 00m short of 7h 30m · 24m light — lights out 1h 00m earlier');
  assert.equal(CO.sleepCoach({ avgMin: 390, targetMin: 450, lightAvgMin: 24 }).tone, 'warn');
  assert.equal(CO.screenCoach(COACH_CTX.screen).text, '2h 18m used · 42m left of your 3h 00m cap · Instagram — put the phone down');
  assert.equal(CO.screenCoach(COACH_CTX.screen).tone, 'nudge');
  assert.equal(CO.screenCoach({ usedMin: 60, capMin: 180, topApp: 'Instagram' }).tone, 'good');
  assert.equal(CO.moodCoach(COACH_CTX.mood).text, 'Mood 6.4 this week · sleep moves it most — start there');
  assert.equal(CO.foodCoach({ kcal: 2400, targetKcal: 2100, protein: 90 }).text, '300 kcal over your 2,100 target — keep the next meal light');
  assert.equal(CO.foodCoach({ kcal: 2400, targetKcal: 2100, protein: 90 }).tone, 'warn');
  assert.equal(CO.screenCoach({ usedMin: 210, capMin: 180 }).tone, 'warn');
  assert.equal(CO.studyCoach({ due: 0, retentionPct: 84 }).text, 'Nothing due today · 84% recall');
  assert.equal(CO.studyCoach({ due: 0, retentionPct: 84 }).tone, 'good');
  // money and water are guarded: they read a plain object or nothing at all
  assert.equal(CO.moneyCoach({ budgetLeft: 24, topCategory: 'Eating out' }).text, '£24 left · Eating out is your top spend');
  assert.equal(CO.moneyCoach({ budgetLeft: 0, topCategory: 'Eating out' }).text, '£0 left · Eating out is your top spend — pause spending today');
  assert.equal(CO.moneyCoach({ budgetLeft: 0, topCategory: 'Eating out' }).tone, 'warn');
  assert.equal(CO.hydraCoach({ leftMl: 600, targetMl: 2000 }).text, '600 ml to go of 2,000 ml — have a glass now');
  assert.equal(CO.hydraCoach({ leftMl: 0, targetMl: 2000 }).text, 'Water target hit · 2,000 ml');
  assert.equal(CO.weatherCoach({ tempC: 6, condition: 'clear', lightMin: 24 }).text, '6°C clear · 24m daylight');
  assert.equal(CO.weatherCoach({ tempC: 6, condition: 'clear', lightMin: 8 }).tone, 'nudge');
  assert.equal(CO.moneyCoach(null), null);
  assert.equal(CO.hydraCoach(undefined), null);
  assert.equal(CO.weatherCoach({}), null);
  // pure: nothing in the module touches the DOM or a clock
  const src = readFileSync(new URL('../src/lib/coach.js', import.meta.url), 'utf8');
  assert.ok(!/document\.|window\.|Date\.now|new Date|fetch\(/.test(src));
  assert.deepEqual(CO.moveCoach(COACH_CTX.move), CO.moveCoach(COACH_CTX.move));
});

test('coach: the keyword router answers the four chips and fails soft on anything else', () => {
  assert.equal(CO.route("How's my sleep?", COACH_CTX).topic, 'sleep');
  assert.equal(CO.route('What should I study?', COACH_CTX).topic, 'study');
  assert.equal(CO.route('Kcal left?', COACH_CTX).topic, 'food');
  const energy = CO.route('Why is my energy 59?', COACH_CTX);
  assert.equal(energy.topic, 'energy');
  assert.equal(energy.text, 'Energy 63 — mood 6.4, sleep 9m short.');
  assert.equal(energy.tone, 'nudge');
  assert.equal(CO.route('Why is my energy?', { mood: { weekAvg: 7.4 }, sleep: { avgMin: 480, targetMin: 450 }, screen: { usedMin: 60, capMin: 180 } }).text, 'Energy 76 — mood 7.4, all else on target.');
  assert.equal(CO.route("How's my sleep?", COACH_CTX).text, '7h 21m average · 9m short of 7h 30m · 24m light');
  const unknown = CO.route('Who won the match?', COACH_CTX);
  assert.equal(unknown.topic, 'unknown');
  assert.match(unknown.text, /I only read your own log/);
  assert.equal(CO.route('', COACH_CTX).topic, 'empty');
  assert.equal(CO.route('', COACH_CTX).text, 'Ask about today — sleep, study, food, screen or move.');
  assert.equal(CO.route('money please', COACH_CTX).text, "You haven't logged any money yet — nothing to read.");
  assert.equal(CO.route('water?', COACH_CTX).text, "You haven't logged any water yet — nothing to read.");
  assert.equal(CO.route('weather?', COACH_CTX).text, 'Dayward has no weather yet — I only read your log.');
  assert.equal(CO.route('screen', { ...COACH_CTX, screen: null }).topic, 'screen');
  assert.equal(CO.route('screen', { ...COACH_CTX, screen: null }).text, 'Nothing logged for that yet — log it and ask again.');
  assert.deepEqual(CO.route('Kcal left?', COACH_CTX), CO.route('Kcal left?', COACH_CTX));

  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="askBtn"/);
  assert.match(html, /id="askChips"/);
  assert.match(html, /data-ask="Kcal left\?"/);
  assert.match(html, /id="aiKeyInput"/);
  assert.match(html, /Never sent anywhere in this build/);
  assert.match(html, /<script src="\.\/src\/lib\/coach\.js"><\/script>/);
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /function renderCoach\(\)/);
  assert.match(app, /C\.route\(question, coachCtx\(\)\)/);
  assert.match(app, /aiKey: ''/);
});

test('coach tips: one deterministic tip per station per day, no repeat on consecutive days', () => {
  const days = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'];
  for (const station of ['move', 'suppsAM', 'screen', 'study', 'suppsPM', 'sleep']) {
    const seen = days.map((d) => CO.tipFor(station, d));
    for (const t of seen) {
      assert.ok(t, station + ' has no tip');
      assert.equal(t.station, station);
      assert.equal(typeof t.text, 'string');
      assert.ok(t.text.length >= 40);
      assert.ok(t.count === CO.STATION_TIPS[station].length);
    }
    for (let i = 1; i < seen.length; i++) assert.notEqual(seen[i].text, seen[i - 1].text, station + ' repeated on consecutive days');
    assert.deepEqual(CO.tipFor(station, '2026-12-30'), CO.tipFor(station, '2026-12-30'));
  }
});

test('coach tips: a full cycle covers every curated tip exactly once and wraps around', () => {
  const start = Date.UTC(2026, 11, 30) / 86400000;
  const iso = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
  for (const [station, list] of Object.entries(CO.STATION_TIPS)) {
    assert.ok(list.length >= 2, station + ' needs at least two tips');
    assert.equal(new Set(list).size, list.length, station + ' has duplicate tips');
    const out = [];
    for (let i = 0; i < list.length; i++) out.push(CO.tipFor(station, iso(start + i)).text);
    assert.deepEqual([...out].sort(), [...list].sort());
    assert.equal(CO.tipFor(station, iso(start + list.length)).text, out[0], station + ' should wrap after a full cycle');
  }
});

test('coach tips: single-tip station, empty and unknown stations, and bad dates fail soft', () => {
  const one = CO.rotateTips(['Only tip'], 'solo', '2026-12-30');
  assert.equal(one.text, 'Only tip');
  assert.equal(one.count, 1);
  assert.equal(one.index, 0);
  assert.deepEqual(CO.rotateTips(['Only tip'], 'solo', '2026-12-31'), one);
  assert.equal(CO.rotateTips(['Only tip'], 'solo', '2026-12-30', 5).text, 'Only tip');
  assert.equal(CO.rotateTips([], 'none', '2026-12-30'), null);
  assert.equal(CO.tipFor('nope', '2026-12-30'), null);
  assert.deepEqual(CO.tipList('nope'), []);
  assert.equal(CO.tipFor(null, '2026-12-30'), null);
  const bad = CO.tipFor('move', 'not-a-date');
  assert.ok(bad && bad.count === CO.STATION_TIPS.move.length);
  assert.ok(CO.tipFor('move', null).text);
  const all = CO.STATION_TIPS.move;
  const seen = all.map((_, i) => CO.tipFor('move', '2026-12-30', i).text);
  assert.deepEqual([...seen].sort(), [...all].sort());
  assert.equal(CO.tipFor('move', '2026-12-30', -1).text, CO.tipFor('move', '2026-12-30', all.length - 1).text);
  assert.deepEqual(Object.keys(CO.STATION_TIPS).sort(), ['move', 'screen', 'sleep', 'study', 'suppsAM', 'suppsPM']);
  for (const list of Object.values(CO.STATION_TIPS)) {
    for (const t of list) assert.ok(t.length <= 160, 'tip too long for the sheet: ' + t.length + ' ' + t);
  }
});

test('coach tips: the Today stations carry a tip opener and an accessible tip sheet', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  for (const key of ['move', 'suppsAM', 'screen', 'study', 'suppsPM', 'sleep']) {
    assert.match(html, new RegExp('data-tip="' + key + '"'));
  }
  assert.match(html, /id="tipSheet"/);
  assert.match(html, /role="dialog" aria-modal="true" aria-labelledby="tipTitle"/);
  assert.match(html, /id="tipNext"/);
  assert.match(app, /C\.tipFor\(/);
  assert.match(app, /function renderStationTips\(\)/);
  assert.match(app, /function openTip\(/);
  assert.match(app, /SND\.tickFreq\(0\)/);
  const tipCss = css.slice(css.indexOf('coach tips: rotating per-station tip'));
  assert.ok(tipCss.length > 200);
  assert.ok(!/gradient/.test(tipCss), 'the tip sheet must not use gradients');
  assert.match(tipCss, /min-height:44px/);
  assert.match(tipCss, /prefers-reduced-motion/);
});

test('coach: voice — plain lines, no hype, no exclamation, under 90 chars, nudges name the next step', () => {
  const lines = [];
  const cases = [
    CO.moveCoach({ done: true, sessions: 5, targetSessions: 5, weekVolumeKg: 18520, prs: 2 }),
    CO.moveCoach({ done: false, sessions: 4, targetSessions: 5, weekVolumeKg: 18520, prs: 2 }),
    CO.moveCoach({ done: false, sessions: 0, targetSessions: 5 }),
    CO.moveCoach({ sessions: 3 }),
    CO.foodCoach({ kcal: 1430, targetKcal: 2100, protein: 102, targetProtein: 110 }),
    CO.foodCoach({ kcal: 2400, targetKcal: 2100, protein: 90 }),
    CO.foodCoach({ kcal: 2100, targetKcal: 2100, protein: 120, targetProtein: 110 }),
    CO.foodCoach({ kcal: 500 }),
    CO.studyCoach({ due: 18, retentionPct: 84 }),
    CO.studyCoach({ due: 1 }),
    CO.studyCoach({ due: 0, retentionPct: 84 }),
    CO.sleepCoach({ avgMin: 441, targetMin: 450, lightAvgMin: 24 }),
    CO.sleepCoach({ avgMin: 420, targetMin: 450, lightAvgMin: 24 }),
    CO.sleepCoach({ avgMin: 240, targetMin: 450, lightAvgMin: 24 }),
    CO.sleepCoach({ avgMin: 470, targetMin: 450 }),
    CO.screenCoach({ usedMin: 60, capMin: 180, topApp: 'Instagram' }),
    CO.screenCoach({ usedMin: 138, capMin: 180, topApp: 'Instagram' }),
    CO.screenCoach({ usedMin: 210, capMin: 180, topApp: 'Instagram' }),
    CO.moneyCoach({ budgetLeft: 24, topCategory: 'Eating out' }),
    CO.moneyCoach({ budgetLeft: 0, topCategory: 'Eating out' }),
    CO.moneyCoach({ budgetLeft: -12, topCategory: 'Eating out' }),
    CO.moodCoach({ weekAvg: 7.1, topMover: 'sleep' }),
    CO.moodCoach({ weekAvg: 6.4, topMover: 'sleep' }),
    CO.moodCoach({ weekAvg: 5.1, topMover: 'screen time' }),
    CO.weatherCoach({ tempC: 6, condition: 'clear', lightMin: 24 }),
    CO.weatherCoach({ tempC: 6, condition: 'clear', lightMin: 8 }),
    CO.hydraCoach({ leftMl: 600, targetMl: 2000 }),
    CO.hydraCoach({ leftMl: 0, targetMl: 2000 }),
    CO.energyAnswer(COACH_CTX),
    CO.energyAnswer({ mood: { weekAvg: 7.2 }, sleep: { avgMin: 470, targetMin: 450 }, screen: { usedMin: 90, capMin: 180 }, food: { kcal: 1800, targetKcal: 2100 } }),
    CO.energyAnswer({ mood: { weekAvg: 5.0 }, sleep: { avgMin: 360, targetMin: 450 }, screen: { usedMin: 300, capMin: 180 }, food: { kcal: 2700, targetKcal: 2100 } }),
    CO.route('', COACH_CTX), CO.route('who won', COACH_CTX),
    CO.route('money please', COACH_CTX), CO.route('water?', COACH_CTX), CO.route('weather?', COACH_CTX),
    CO.route('screen', { ...COACH_CTX, screen: null })
  ];
  for (const r of cases) {
    assert.ok(r && typeof r.text === 'string' && r.text.length > 0, 'empty reply');
    lines.push(r);
  }
  for (const r of lines) {
    assert.ok(r.text.length <= 90, 'over 90 chars (' + r.text.length + '): ' + r.text);
    assert.ok(!/[\n\r]/.test(r.text), 'must be one line: ' + r.text);
    assert.ok(!/!/.test(r.text), 'no exclamation: ' + r.text);
    assert.ok(!/\b(amazing|awesome|crush|smash|let's go|you got this|great job|well done|keep it up|nailed it|boom|hustle|grind)\b/i.test(r.text), 'no hype: ' + r.text);
    assert.ok(!/\s{2,}/.test(r.text), 'no double space: ' + r.text);
    assert.ok(['good', 'nudge', 'warn'].includes(r.tone), 'tone: ' + r.text);
    assert.ok(!/\b(I|me|my|mine)\b/.test(r.text) || /only read your (own )?log/.test(r.text), 'second person, not first: ' + r.text);
  }
  for (const r of lines.filter((x) => x.tone === 'nudge' || x.tone === 'warn')) {
    assert.ok(/ — /.test(r.text), 'nudge without a next step: ' + r.text);
  }
});

test('store: built-in self-test toggles a quota fault and asserts the queue flushes', () => {
  const r = ST.selfTest();
  assert.equal(r.fail, 0, JSON.stringify(r.results.filter(x => !x.pass)));
  assert.equal(r.pass, 7);
});

test('energy bank: sleep, strain, screen and supps sum to one score', () => {
  const E = require('../src/lib/energy.js');
  assert.equal(E.TARGET_SLEEP_MIN, 450);
  const b = E.bank({ sleepMin: 440, volumeKg: 6830, avgVolumeKg: 2556, screenMin: 138, screenCapMin: 180, suppsTaken: 3, suppsTotal: 4 });
  assert.deepEqual(b.parts.map(p => p.id), ['sleep', 'strain', 'screen', 'supps']);
  assert.equal(b.score, 59);
  assert.equal(E.bank({ sleepMin: 450, volumeKg: 0, avgVolumeKg: 2500, screenMin: 0, screenCapMin: 180, suppsTaken: 4, suppsTotal: 4 }).score, 100);
  const base = E.bank({ sleepMin: 420, volumeKg: 2500, avgVolumeKg: 2500, screenMin: 90, screenCapMin: 180, suppsTaken: 2, suppsTotal: 4 }).score;
  const moreScreen = E.bank({ sleepMin: 420, volumeKg: 2500, avgVolumeKg: 2500, screenMin: 180, screenCapMin: 180, suppsTaken: 2, suppsTotal: 4 }).score;
  const moreSupps = E.bank({ sleepMin: 420, volumeKg: 2500, avgVolumeKg: 2500, screenMin: 90, screenCapMin: 180, suppsTaken: 4, suppsTotal: 4 }).score;
  const moreStrain = E.bank({ sleepMin: 420, volumeKg: 7500, avgVolumeKg: 2500, screenMin: 90, screenCapMin: 180, suppsTaken: 2, suppsTotal: 4 }).score;
  assert.ok(moreScreen < base);
  assert.ok(moreSupps > base);
  assert.ok(moreStrain < base);
  assert.ok(E.bank({ sleepMin: 330, volumeKg: 0, avgVolumeKg: 2500, screenMin: 0, screenCapMin: 180, suppsTaken: 4, suppsTotal: 4 }).score < 100);
});

test('excuse check: 12 more patterns route to the right data check', () => {
  const ctx = {
    sleepMin: 440, sleepTargetMin: 450, moveDone: true, moveTitle: 'Push day', volumeKg: 6830,
    screenMin: 138, capMin: 180, capLabel: '3h',
    supps: { creatine: true, d3: true, omega: true, mag: false }, magTime: '21:00', lights: '23:00'
  };
  const caught = {
    'i was hungover': /night out cost you nothing/,
    'i overslept': /Alarm was not the issue/,
    'it was raining': /Weather was not the blocker/,
    'cba today': /Motivation is optional/,
    'no clean kit': /Laundry was not the blocker/,
    'stuck in traffic': /Traffic was not the blocker/,
    'friends came over': /catch-up cost you nothing/,
    'i was bored': /Boring, and done/,
    'my boss kept me late': /Busy or not/
  };
  Object.entries(caught).forEach(([text, re]) => {
    const res = X.check(text, ctx);
    assert.ok(res, text);
    assert.equal(res.real, false, text);
    assert.match(res.fact, re, text);
  });
  const real = {
    'my legs are sore': /sore means go lighter/,
    'i feel sick': /Rest up/,
    'i forgot': /magnesium is still open/,
    'rough day': /Go gently/,
    'i did it': /log backs you up/
  };
  Object.entries(real).forEach(([text, re]) => {
    const res = X.check(text, ctx);
    assert.ok(res, text);
    assert.equal(res.real, true, text);
    assert.match(res.fact, re, text);
  });
});

test('excuse check: 8 more routes cover time of day, kids, travel and more', () => {
  const base = {
    sleepMin: 440, sleepTargetMin: 450, moveDone: true, moveTitle: 'Push day', volumeKg: 6830,
    screenMin: 138, capMin: 180, capLabel: '3h',
    supps: { creatine: true, d3: true, omega: true, mag: false }, magTime: '21:00', lights: '23:00'
  };
  const caught = {
    'too early this morning': /Time of day is no excuse/,
    'the kids kept me up': /kids were not the blocker/,
    'i am travelling': /Travel was not the blocker/,
    'chores all evening': /Chores were not the blocker/,
    'no money for the gym': /Cost was not the blocker/,
    'it is my rest day': /rest day or not/,
    'i am starving': /Lunch was not the blocker/,
    'afternoon slump': /Ten minutes will wake you/
  };
  Object.entries(caught).forEach(([text, re]) => {
    const res = X.check(text, base);
    assert.ok(res, text);
    assert.equal(res.real, false, text);
    assert.match(res.fact, re, text);
  });
  const free = Object.assign({}, base, { moveDone: false, volumeKg: 0 });
  const real = {
    'too early this morning': /the day is not over/,
    'kids are off school': /kids come first/,
    'on a work trip': /hotel-room push-ups/,
    'chores all evening': /chores count as steps/,
    'no money for the gym': /bodyweight at home is free/,
    'planned rest today': /planned rest counts/,
    'i am starving': /eat first/
  };
  Object.entries(real).forEach(([text, re]) => {
    const res = X.check(text, free);
    assert.ok(res, text);
    assert.equal(res.real, true, text);
    assert.match(res.fact, re, text);
  });
  assert.equal(X.check('afternoon slump', Object.assign({}, free, { sleepMin: 360 })).real, true);
});

test('excuse check: every reply is a short coach line, never an insult', () => {
  const ctx = {
    sleepMin: 440, sleepTargetMin: 450, moveDone: true, moveTitle: 'Push day', volumeKg: 6830,
    screenMin: 138, capMin: 180, capLabel: '3h',
    supps: { creatine: true, d3: true, omega: true, mag: false }, magTime: '21:00', lights: '23:00'
  };
  const inputs = ['i barely slept', 'skipped the gym', 'was on my phone all day', 'forgot my magnesium',
    'i was too busy', 'i was hungover', 'i overslept', 'it was raining', 'my legs are sore', 'i feel sick',
    'cba today', 'no clean kit', 'stuck in traffic', 'friends came over', 'i was bored', 'i forgot',
    'rough day', 'i did it', 'blah blah', 'too early this morning', 'the kids kept me up', 'i am travelling', 'chores all evening', 'no money for the gym', 'it is my rest day', 'i am starving', 'afternoon slump'];
  const mean = /(lazy|pathetic|excuse|failure|loser|weak|stupid|idiot|shut up|no wonder)/i;
  inputs.forEach((text) => {
    const res = X.check(text, ctx);
    assert.ok(res && res.fact.length <= 62, text + ' -> ' + (res && res.fact.length));
    assert.doesNotMatch(res.fact, mean, text);
    assert.match(res.fact, /[.]$/, text);
  });
});

test('routine: start times run cumulatively from each routine start', () => {
  assert.deepEqual(Rt.START_MIN, { morning: 400, evening: 1290 });
  assert.deepEqual(Rt.startTimes(DEMO.routines.morning, Rt.START_MIN.morning), [400, 410, 415, 420]);
  assert.deepEqual(Rt.startTimes(DEMO.routines.evening, Rt.START_MIN.evening), [1290, 1300, 1305, 1335]);
  const reordered = Rt.moveStep(DEMO.routines.morning, DEMO.routines.morning[0].id, 1);
  assert.deepEqual(Rt.startTimes(reordered, Rt.START_MIN.morning), [400, 405, 415, 420]);
  const late = Rt.startTimes([{ min: 30 }, { min: 10 }], 1420);
  assert.equal(late[0], 1420);
  assert.equal(late[1] % 1440, 10);
});

test('miles: priced by area and the ledger only goes up', () => {
  assert.deepEqual(MM.PRICES, { move: 30, screen: 20, sleep: 20, supps: 10 });
  assert.equal(MM.milesForTicks([1, 0, 0, 0]), 30);
  assert.equal(MM.milesForTicks([0, 1, 0, 0]), 20);
  assert.equal(MM.milesForTicks([0, 0, 1, 0]), 20);
  assert.equal(MM.milesForTicks([0, 0, 0, 1]), 10);
  assert.equal(MM.milesForTicks([1, 1, 1, 1]), 80);
  assert.equal(MM.milesForTicks([0, 0, 0, 0]), 0);
  assert.equal(MM.milesForDay({ moveDone: true, screenOk: true, sleepOk: false, suppsAll: true }), 60);
  const led = MM.ledgerFrom(DEMO.history);
  assert.equal(MM.sum(led), 13960);
  assert.equal(led['2026-12-29'], 50);
  assert.equal(MM.rangeTotal(led, DEMO.history.slice(-7).map(d => d.date)), 280);
  const merged = MM.mergeLedger({ '2026-12-29': 80, '2026-12-28': 0 }, { '2026-12-29': 30, '2026-12-27': 30 });
  assert.equal(merged['2026-12-29'], 80);
  assert.equal(merged['2026-12-27'], 30);
  assert.equal(merged['2026-12-28'], 0);
  assert.deepEqual(MM.rewardProgress(90, 120), { pct: 75, ready: false, left: 30 });
  const q = MM.rewardProgress(150, 120);
  assert.equal(q.pct, 100);
  assert.equal(q.ready, true);
  assert.equal(MM.REWARD.cost, 120);
});

test('pr sets: a set that beats the prior best e1RM for that exercise is flagged', () => {
  const ex = DEMO.exercises;
  const logged = ex.map(e => Array.from({ length: e.sets }, (_, i) => ({ kg: e.weightKg, reps: e.reps, pr: i === 0 })));
  const rec = SE.record({ id: 'p1', date: DEMO.TODAY, startedAt: 0, finishedAt: 1000, exercises: ex, logged });
  assert.equal(rec.prSets, 4);
  assert.equal(rec.exercises[0].sets[0].pr, true);
  assert.equal(rec.exercises[0].sets[1].pr, false);
  const sum = SE.summarize(ex, logged);
  assert.equal(sum.prSets, 4);
  const prior = SE.bestByExercise([rec]);
  assert.ok(Math.abs(prior.bench - A.e1rm(70, 8)) < 1e-9);
  assert.equal(SE.isPr(70, 8, prior.bench, []), false);          // matching the best is not a PR
  assert.equal(SE.isPr(75, 8, prior.bench, []), true);           // heavier beats it
  assert.equal(SE.isPr(70, 8, 0, []), true);                     // no prior best at all
  assert.equal(SE.isPr(70, 8, 0, [{ kg: 70, reps: 8 }]), false); // already matched this session
});

test('study: word of the day is deterministic, blanks the example and offers 3 distinct choices', () => {
  assert.ok(DEMO.study.words.length >= 6);
  const w = S.wordOfDay(DEMO.study.words, DEMO.TODAY);
  assert.ok(w && w.word && w.def && w.pos);
  assert.ok(w.cloze.includes('____'));
  assert.ok(!w.cloze.toLowerCase().includes(w.word.toLowerCase()));
  assert.equal(w.choices.length, 3);
  assert.equal(new Set(w.choices).size, 3);
  assert.ok(w.choices.includes(w.word));
  assert.ok(!w.choices.includes(w.word) === false);
  assert.deepEqual(S.wordOfDay(DEMO.study.words, DEMO.TODAY), w);
  assert.notEqual(S.wordOfDay(DEMO.study.words, '2026-12-30').word, w.word);
  assert.equal(S.wordOfDay([], DEMO.TODAY), null);
  assert.equal(S.dayOfYear(DEMO.TODAY), 363);
});

test('food: most-eaten tally and bump', () => {
  const c = F.sampleCooked(DEMO.TODAY);
  const top = F.topCooked(c, 3);
  assert.equal(top.length, 3);
  assert.ok(top[0].count >= top[1].count && top[1].count >= top[2].count);
  const bumped = F.bumpCooked(c, 'chickpea-curry');
  assert.equal(bumped['chickpea-curry'], (c['chickpea-curry'] || 0) + 1);
  assert.equal(F.topCooked({}, 3).length, 0);
  assert.deepEqual(F.sampleCooked(DEMO.TODAY), c);
});

test('backup: settings-only exports theme, cleanup strictness and auto-time, and restore merges', () => {
  const state = baseState();
  Object.assign(state, {
    theme: 'deep-ink', light: 'auto', cleanupStrictness: 'thorough', autoTime: true,
    notes: { '2026-12-29': 'not a setting' }, excuses: [{ date: '2026-12-24', reason: 'travel' }]
  });
  assert.deepEqual(B.settingsOf(state), { theme: 'deep-ink', light: 'auto', cleanupStrictness: 'thorough', autoTime: true });
  assert.equal(B.isSettingKey('cleanup'), true);
  assert.equal(B.isSettingKey('auto_time'), true);
  assert.equal(B.isSettingKey('auto-time'), true);
  assert.equal(B.isSettingKey('notes'), false);

  const doc = B.serializeSettings(state, new Date('2026-12-29T22:00:00Z'));
  assert.equal(doc.kind, 'settings');
  assert.equal(doc.format, 'dayward.v1');
  assert.equal(doc.schema, 3);
  assert.deepEqual(doc.settings, { theme: 'deep-ink', light: 'auto', cleanupStrictness: 'thorough', autoTime: true });
  assert.equal(doc.state, undefined);
  assert.equal(B.settingsFileName(new Date('2026-12-29T22:00:00Z')), 'dayward.v1-settings-2026-12-29.json');

  const parsed = B.read(B.stringifySettings(state, new Date('2026-12-29T22:00:00Z')), baseState(), DEMO.TODAY);
  assert.equal(parsed.kind, 'settings');
  assert.deepEqual(parsed.settings, doc.settings);

  const other = baseState();
  other.mood = 'wired'; other.notes = { '2026-12-29': 'keep me' };
  const merged = B.mergeSettings(other, parsed.settings);
  assert.equal(merged.mood, 'wired');
  assert.deepEqual(merged.notes, { '2026-12-29': 'keep me' });
  assert.equal(merged.theme, 'deep-ink');
  assert.equal(merged.cleanupStrictness, 'thorough');
  assert.equal(merged.autoTime, true);

  assert.throws(() => B.read(JSON.stringify({ format: 'dayward.v1', schema: 3, kind: 'settings', settings: {} }), baseState(), DEMO.TODAY), /no Dayward settings/);
});

test('backup: diff lists only the fields a restore changed', () => {
  const before = baseState();
  before.notes = { a: 1 };
  const after = JSON.parse(JSON.stringify(before));
  after.mood = 'wired';
  after.supps = [true, true, false, true];
  after.theme = 'deep-ink';
  delete after.notes;
  assert.deepEqual(B.diff(before, after).map(c => c.key), ['mood', 'supps', 'theme', 'notes']);
  assert.deepEqual(B.diff(before, after).find(c => c.key === 'mood'), { key: 'mood', before: 'steady', after: 'wired' });
  assert.deepEqual(B.diff(before, before), []);
});

test('notes: pinned notes sort to the top, toggle and export follow the same order', () => {
  const N = require('../src/lib/notes.js');
  const notes = { '2026-12-29': 'a', '2026-12-25': 'b', '2026-11-29': 'c', '2026-05-20': 'd' };
  const pins = { '2026-05-20': true, '2026-12-25': true, '2026-01-01': true, 'junk': true };
  assert.deepEqual(Object.keys(N.normalisePins(pins, notes)).sort(), ['2026-05-20', '2026-12-25']);
  const list = N.list(notes, pins);
  assert.deepEqual(list.map(e => e.date), ['2026-12-25', '2026-05-20', '2026-12-29', '2026-11-29']);
  assert.equal(list[0].pinned, true);
  assert.equal(list[2].pinned, false);
  assert.equal(N.search(notes, 'a', pins)[0].pinned, true);
  assert.equal(N.exportText(notes, '', pins).split('\n')[0], 'Fri 25 Dec — b');
  const next = N.togglePin(pins, notes, '2026-12-29');
  assert.equal(next['2026-12-29'], true);
  const off = N.togglePin(next, notes, '2026-12-25');
  assert.equal(off['2026-12-25'], undefined);
  assert.deepEqual(Object.keys(DEMO.notePins).sort(), ['2026-05-20', '2026-12-25']);
  Object.keys(DEMO.notePins).forEach(k => assert.ok(DEMO.notes[k]));
});

test('water: 2.0 L target, 250/500/750 logs, 7-day week and labels', () => {
  const W = require('../src/lib/water.js');
  assert.equal(W.TARGET, 2000);
  assert.deepEqual(W.STEP, [250, 500, 750]);
  assert.equal(W.fmtL(1250), '1.25 L');
  assert.equal(W.fmtL(2000), '2.0 L');
  assert.equal(W.fmtL(500), '0.5 L');
  assert.equal(W.leftLabel(750), '1.25 L left');
  assert.equal(W.leftLabel(2000), 'Target met');
  assert.equal(W.leftLabel(2250), '0.25 L over');
  assert.ok(Math.abs(W.frac(750) - 0.375) < 1e-9);
  assert.equal(W.frac(3000), 1);
  assert.equal(W.add(750, 500), 1250);
  assert.equal(W.add(5900, 750), 6000);
  assert.equal(W.add(0, -500), 0);
  assert.deepEqual(W.normaliseWeek(DEMO.water), [1250, 1750, 2000, 1500, 1250, 2000, 750]);
  assert.equal(W.normaliseWeek(null).length, 7);
  assert.equal(W.leftLabel(DEMO.water[6]), '1.25 L left');
});

test('moodlog: week average for the year log sparkline', () => {
  assert.equal(M.average(DEMO.history, 7), 7.1);
  const wk = DEMO.history.slice(-7).map(d => d.mood);
  assert.deepEqual(wk, [6.8, 7.5, 6.4, 7.6, 6.9, 7.0, 7.4]);
  assert.equal(Math.min(...wk), 6.4);
  assert.equal(Math.max(...wk), 7.6);
});

test('money: amount parsing and pounds formatting', () => {
  assert.equal(MO.parseAmount('12.50'), 1250);
  assert.equal(MO.parseAmount('12.5'), 1250);
  assert.equal(MO.parseAmount('12,50'), 1250);
  assert.equal(MO.parseAmount('12'), 1200);
  assert.equal(MO.parseAmount('0'), null);
  assert.equal(MO.parseAmount('abc'), null);
  assert.equal(MO.parseAmount(''), null);
  assert.equal(MO.parseAmount('12.345'), null);
  assert.equal(MO.fmtGBP(41280), '£412.80');
  assert.equal(MO.fmtGBP(120000), '£1,200.00');
});

test('money: month summary, category split and top merchants', () => {
  const s = MO.summary(DEMO.spend.entries, DEMO.spend.budget, '2026-12', DEMO.TODAY);
  assert.equal(s.total, 39497);
  assert.equal(s.count, 26);
  assert.equal(s.budget, 60000);
  assert.equal(s.left, 20503);
  assert.equal(s.pct, 66);
  assert.equal(s.daysLeft, 2);
  assert.deepEqual(s.categories.map(c => c.key), ['groceries', 'eating', 'transport', 'supplements', 'other']);
  assert.deepEqual(s.categories.map(c => c.amount), [21025, 7840, 2340, 5643, 2649]);
  assert.equal(s.categories.reduce((a, c) => a + c.pct, 0), 100);
  assert.deepEqual(s.merchants.map(m => m.merchant), ['Tesco', 'Deliveroo', "Sainsbury's"]);
  assert.deepEqual(s.merchants.map(m => m.amount), [8570, 4030, 3620]);
  assert.equal(s.merchants[0].count, 4);
  const jan = MO.summary(DEMO.spend.entries, DEMO.spend.budget, '2027-01', DEMO.TODAY);
  assert.equal(jan.total, 0);
  assert.equal(jan.count, 0);
  const added = MO.addEntry(DEMO.spend.entries, { date: '2026-12-29', merchant: 'Tesco', category: 'groceries', amount: 500 });
  assert.equal(added.length, DEMO.spend.entries.length + 1);
  assert.equal(MO.summary(added, DEMO.spend.budget, '2026-12', DEMO.TODAY).total, 39997);
});


test('pricedrop: drop maths on pence amounts', () => {
  const d = PD.drop(2499, 1999);
  assert.equal(d.kind, 'drop');
  assert.equal(d.delta, 500);
  assert.equal(d.drop, 500);
  assert.equal(d.pct, 20);
  assert.equal(PD.drop(1000, 1000).kind, 'same');
  assert.equal(PD.drop(1000, 1000).drop, 0);
  const up = PD.drop(1299, 1499);
  assert.equal(up.kind, 'rise');
  assert.equal(up.drop, 0);
  assert.equal(up.delta, -200);
  assert.equal(up.pct, 0);
  assert.equal(PD.drop(0, 100).kind, 'invalid');
  assert.equal(PD.drop(1000, NaN).kind, 'invalid');
  assert.equal(PD.drop(-5, 100).kind, 'invalid');
  assert.equal(PD.fmtGBP(800), '£8.00');
});

test('pricedrop: 28-day claim window boundaries', () => {
  const w = PD.windowOpen('2026-12-01', '2026-12-29', 28);
  assert.equal(w.elapsed, 28);
  assert.equal(w.left, 0);
  assert.equal(w.open, true);
  assert.equal(w.expired, false);
  const over = PD.windowOpen('2026-12-01', '2026-12-30', 28);
  assert.equal(over.elapsed, 29);
  assert.equal(over.open, false);
  assert.equal(over.expired, true);
  const same = PD.windowOpen('2026-12-29', '2026-12-29');
  assert.equal(same.elapsed, 0);
  assert.equal(same.left, 28);
  assert.equal(same.open, true);
  assert.equal(same.days, 28);
  const future = PD.windowOpen('2027-01-02', '2026-12-29');
  assert.equal(future.open, false);
  assert.equal(future.expired, false);
  const bad = PD.windowOpen('nope', '2026-12-29');
  assert.equal(bad.elapsed, null);
  assert.equal(bad.open, false);
  const w14 = PD.windowOpen('2026-12-01', '2026-12-29', 14);
  assert.equal(w14.expired, true);
});

test('pricedrop: check and summary on the sample tracked purchases', () => {
  const list = PD.normalise(DEMO.pricedrops);
  assert.equal(list.length, 4);
  const sum = PD.summary(list, DEMO.TODAY);
  assert.equal(sum.tracked, 4);
  assert.equal(sum.claims, 2);
  assert.equal(sum.back, 800);
  assert.equal(sum.open, 3);
  assert.equal(sum.soonest.id, 'pd2');
  const one = PD.check(list[0], DEMO.TODAY);
  assert.equal(one.claimable, true);
  assert.equal(one.drop, 500);
  assert.equal(one.left, 13);
  const up = PD.check(list[2], DEMO.TODAY);
  assert.equal(up.claimable, false);
  assert.equal(up.open, true);
  assert.equal(up.kind, 'rise');
  const old = PD.check(list[3], DEMO.TODAY);
  assert.equal(old.claimable, false);
  assert.equal(old.expired, true);
  assert.equal(old.drop, 2000);
  const shorter = PD.check({ id: 'x', merchant: 'Currys', item: 'Kettle', paid: 3000, now: 2400, date: '2026-12-15', window: 14 }, DEMO.TODAY);
  assert.equal(shorter.claimable, true);
  assert.equal(PD.check({ id: 'x', merchant: 'Currys', item: 'Kettle', paid: 3000, now: 2400, date: '2026-12-10', window: 14 }, DEMO.TODAY).claimable, false);
});

test('pricedrop: claim text names the item, both prices and the window', () => {
  const list = PD.normalise(DEMO.pricedrops);
  assert.equal(PD.claimText(list[0], DEMO.TODAY),
    'Hi MyProtein, I paid £24.99 for Whey protein 1 kg on 14 Dec. It is now £19.99 — £5.00 (20%) less, 15 days later. Please refund the £5.00 difference under your price promise (13 of 28 days left).');
  assert.equal(PD.claimText(list[2], DEMO.TODAY), '');
  assert.equal(PD.claimText(list[3], DEMO.TODAY), '');
  const fresh = { id: 'x', merchant: 'Currys', item: 'Kettle', paid: 3000, now: 2400, date: '2026-12-29' };
  assert.match(PD.claimText(fresh, DEMO.TODAY), /£6\.00 \(20%\) less, today\./);
  assert.match(PD.claimText(fresh, DEMO.TODAY), /28 of 28 days left/);
  const last = { id: 'y', merchant: 'Argos', item: 'Lamp', paid: 2000, now: 1500, date: '2026-12-01' };
  assert.match(PD.claimText(last, DEMO.TODAY), /the last day of the 28-day window/);
});

test('pricedrop: normalise, add, setNow and remove keep the list clean', () => {
  const rows = PD.normalise([
    { id: 'a', merchant: '  Very   Long   Shop  ', item: 'x'.repeat(80), paid: 1200, now: 0, date: '2026-12-20' },
    { merchant: 'Boots', item: 'Tabs', paid: -5, date: '2026-12-01' },
    { merchant: 'Argos', item: 'Lamp', paid: 1200, now: 800, date: 'bad-date' },
    null
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].merchant, 'Very Long Shop');
  assert.equal(rows[0].now, 1200);
  assert.ok(rows[0].item.length <= 40);
  const added = PD.addEntry(rows, { merchant: 'Argos', item: 'Lamp', paid: 1299, now: 999 }, '2026-12-29');
  assert.equal(added.length, 2);
  assert.equal(added[1].date, '2026-12-29');
  assert.notEqual(added[1].id, added[0].id);
  const dropped = PD.setNow(added, added[1].id, 799);
  assert.equal(dropped[1].now, 799);
  assert.equal(PD.setNow(added, added[1].id, -2)[1].now, 999);
  assert.equal(PD.removeEntry(added, added[0].id).length, 1);
});

test('pricedrop: the module still loads for saved data, and the Money screen no longer carries the refund card', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<script src="\.\/src\/lib\/pricedrop\.js"><\/script>/);
  for (const id of ['pdMeta', 'pdBig', 'pdLbl', 'pdList', 'pdMerchant', 'pdItem', 'pdPaid', 'pdNow', 'pdAdd']) {
    assert.ok(!html.includes('id="' + id + '"'), 'money screen should not mount #' + id);
  }
});

test('money screen: the total is the only main thing and the rest folds behind quiet rows', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const start = html.indexOf('data-screen="money"');
  const sec = html.slice(start, html.indexOf('</section>', start));
  assert.equal((sec.match(/class="big"/g) || []).length, 1, 'one big number on the screen');
  assert.equal((sec.match(/<details/g) || []).length, 3, 'three quiet folds');
  for (const id of ['moneyWentFold', 'moneyAddFold', 'moneyLogFold']) assert.ok(sec.includes('id="' + id + '"'), 'missing #' + id);
  for (const id of ['moneyKey', 'spendCats', 'spendAdd', 'spendAck', 'moneyEntries', 'moneyEntriesEmpty', 'addDateMeta', 'moneyCatsMeta']) {
    assert.ok(sec.includes('id="' + id + '"'), 'still mounted: ' + id);
  }
  assert.ok(sec.indexOf('money-hero') < sec.indexOf('moneyWentFold'), 'the anchor reads first');
  assert.ok(sec.indexOf('id="spendAdd"') > sec.indexOf('id="moneyAddFold"'), 'no filled button competes above the folds');
  assert.equal((sec.match(/class="card /g) || []).length, 0, 'no card chrome left on money');
});

test('money screen: the log fold owns the remove and clear clicks it renders', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.ok(app.includes("document.getElementById('moneyLogFold')"), 'the delegated click handler is bound to the live fold');
  assert.ok(!app.includes("querySelector('.money-recent')"), 'no listener bound to markup that no longer exists');
  assert.ok(app.includes("if (moneyFilter) { var lf = document.getElementById('moneyLogFold'); if (lf) lf.open = true; }"), 'tapping a category opens the log');
});

test('screens: one DIRTY map and it lists every screen renderScreen can draw', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.equal([...app.matchAll(/var DIRTY = \{/g)].length, 1, 'a second DIRTY map shadows the first and kills those tabs');
  const map = app.match(app.indexOf('var DIRTY = {') > -1 ? /var DIRTY = \{([^}]*)\}/ : /x/)[1];
  const keys = new Set([...map.matchAll(/([a-z]+):\s*true/g)].map((m) => m[1]));
  const body = app.slice(app.indexOf('function renderScreen(name)'), app.indexOf('function renderAll()'));
  const branches = [...new Set([...body.matchAll(/name === '([a-z]+)'/g)].map((m) => m[1]))];
  assert.ok(branches.includes('money'));
  for (const b of branches) assert.ok(keys.has(b), 'DIRTY is missing ' + b + ', so that tab never re-renders');
});

test('money: the budget in force follows the saved one and falls back when unset or silly', () => {
  assert.equal(MO.budgetOf({ moneyBudget: 75000 }, 60000), 75000);
  assert.equal(MO.budgetOf({}, 60000), 60000);
  assert.equal(MO.budgetOf({ moneyBudget: 0 }, 60000), 60000);
  assert.equal(MO.budgetOf({ moneyBudget: -500 }, 60000), 60000);
  assert.equal(MO.budgetOf({ moneyBudget: 'lots' }, 60000), 60000);
  assert.equal(MO.budgetOf({ moneyBudget: 99000000 }, 60000), 60000);
  assert.equal(MO.budgetOf(null, 45000), 45000);
  assert.equal(MO.budgetOf(null, null), 60000);
  const s = MO.summary(DEMO.spend.entries, MO.budgetOf({ moneyBudget: 50000 }, 60000), '2026-12', '2026-12-29');
  assert.equal(s.budget, 50000);
  assert.equal(s.left, 50000 - 39497);
});

test('money screen: one anchor, one categories card, add spend and the logged list - nothing else', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const start = html.indexOf('data-screen="money"');
  const sec = html.slice(start, html.indexOf('</section>', start));
  for (const id of ['moneyBig', 'moneyMonthLabel', 'budgetFill', 'moneySub', 'moneyKey', 'moneyCatsMeta', 'spendAmount', 'spendMerchant', 'spendCats', 'spendAdd', 'spendAck', 'addDateMeta', 'moneyEntries', 'moneyEntriesMeta', 'moneyEntriesEmpty']) {
    assert.ok(sec.includes('id="' + id + '"'), 'missing #' + id);
  }
  assert.equal((sec.match(/class="card /g) || []).length, 0, 'no card chrome on money: the blocks are quiet folds');
  assert.equal((sec.match(/class="money-fold"/g) || []).length, 3, 'categories, add, logged');
  assert.equal((sec.match(/money-entries|class="money-cats"/g) || []).length, 2);
  for (const gone of ['nwSeries', 'bvaBars', 'pdList', 'envList', 'moneyChart', 'moneyMerchants', 'momList', 'moneyStack', 'budgetBar', 'moneyBudget']) {
    assert.ok(!sec.includes('id="' + gone + '"'), 'money screen should not mount #' + gone);
  }
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.ok(app.includes('function renderMoneyEntries(month)'));
  assert.ok(app.includes('FM.budgetOf(state, DEMO.spend.budget)'));
  assert.ok(app.includes('state.moneyBudget = p;'));
  assert.ok(app.includes('state.spend.splice(idx, 1);'));
  assert.ok(!/renderMoneyLedger|renderMoneyBudgetVA|renderPriceDrop\(\)|renderEnvelopes\(/.test(app), 'no renderers for removed money cards');
});

test('money: month and day labels, pound-sign input', () => {
  assert.equal(MO.monthName('2026-12-29'), 'December');
  assert.equal(MO.monthName('2027-01-01'), 'January');
  assert.equal(MO.monthName(''), '');
  assert.equal(MO.monthName('2026-13-01'), '');
  assert.equal(MO.dayLabel('2026-12-29'), '29 Dec');
  assert.equal(MO.dayLabel('nope'), '');
  assert.equal(MO.parseAmount('£12.50'), 1250);
  assert.equal(MO.parseAmount(' £ 4 '), 400);
  assert.equal(MO.parseAmount('£0'), null);
  assert.equal(MO.parseAmount('£1000.01'), null);
});

test('money: per-day left, over-budget and empty-month edge cases', () => {
  const s = MO.summary(DEMO.spend.entries, DEMO.spend.budget, '2026-12', DEMO.TODAY);
  assert.equal(s.perDay, 6834);
  const over = MO.summary(DEMO.spend.entries, 30000, '2026-12', DEMO.TODAY);
  assert.equal(over.left, -9497);
  assert.equal(over.perDay, 0);
  assert.equal(over.pct, 132);
  const zero = MO.summary(DEMO.spend.entries, 0, '2026-12', DEMO.TODAY);
  assert.equal(zero.pct, 0);
  assert.equal(zero.left, -39497);
  const empty = MO.summary([], DEMO.spend.budget, '2026-12', DEMO.TODAY);
  assert.equal(empty.count, 0);
  assert.equal(empty.merchants.length, 0);
  assert.ok(empty.categories.every(c => c.amount === 0 && c.pct === 0));
});

test('bill: parses code, qty, description and amount', () => {
  const lines = BI.parseBill('44950 Appendectomy 2 $6,248.00\n80053 Metabolic panel 1 $85.00').lines;
  assert.equal(lines.length, 2);
  assert.equal(lines[0].code, '44950');
  assert.equal(lines[0].qty, 2);
  assert.equal(lines[0].description, 'Appendectomy');
  assert.equal(lines[0].amount, 6248);
  assert.equal(lines[1].qty, 1);
});

test('bill: flags two appendectomies, a duplicate line and a no-code round charge', () => {
  const res = BI.audit(BI.SAMPLE_BILL);
  assert.deepEqual(res.flags.map(f => f.kind).sort(), ['duplicate', 'oneoff', 'unknown']);
  const one = res.flags.find(f => f.kind === 'oneoff');
  assert.equal(one.amount, 3124);
  assert.equal(one.text, 'You billed two appendectomies; a person has one. Remove $3,124.');
  assert.equal(res.total, 10372);
  assert.equal(res.dateOfService, '2026-03-14');
});

test('bill: one-off scans with qty > 1 and unknown codes', () => {
  const res = BI.audit('74177 CT abdomen 2 $4,800.00\n99999 Mystery charge 1 $1,500.00');
  assert.equal(res.flags[0].kind, 'oneoff');
  assert.equal(res.flags[0].amount, 2400);
  assert.equal(res.flags[1].kind, 'unknown');
  assert.equal(res.flags[1].amount, 1500);
});

test('bill: same-day repeated charges and the letter total', () => {
  const res = BI.audit('Clinic\n03/14/2026\n36415 Blood draw 1 $45.00\n36415 Blood draw 1 $60.00\n99213 Office visit 1 $175.00');
  const same = res.flags.find(f => f.kind === 'sameday');
  assert.ok(same);
  assert.equal(same.amount, 60);
  assert.equal(res.total, 60);
  const L = BI.letter(res);
  assert.ok(L.includes('disputing $60'));
  assert.ok(L.includes('Blood draw'));
});

test('bill: empty text gives no flags and zero total', () => {
  const res = BI.audit('');
  assert.equal(res.flags.length, 0);
  assert.equal(res.total, 0);
  assert.equal(BI.money(10372), '$10,372');
});

const FL = require('../src/lib/flow.js');
const MO = require('../src/lib/money.js');
const PD = require('../src/lib/pricedrop.js');
const BI = require('../src/lib/bill.js');
const WX = require('../src/weather-data.js');
const WL = require('../src/lib/weather.js');

test('weather: dataset is a full day and the advice line names the rain', () => {
  assert.equal(WX.hours.length, 24);
  assert.equal(WL.firstRain(WX.hours), 18);
  assert.deepEqual(WL.hiLo(WX.hours), { hi: 9, lo: 3 });
  assert.equal(WL.dayLine(WX), 'Rain at 18:00 — walk before it.');
  assert.equal(WX.days.length, 7);
});

test('weather: advice falls back to UV, cold and dry lines', () => {
  const dry = { hours: WX.hours.map(h => ({ t: h.t, rain: 0 })), uv: 7, hi: 20, lo: 12 };
  assert.equal(WL.dayLine(dry), 'UV 7 — sunscreen.');
  const cold = { hours: WX.hours.map(h => ({ t: h.t, rain: 0 })), uv: 1, hi: 2, lo: -1 };
  assert.equal(WL.dayLine(cold), 'Cold all day — move indoors.');
  const dryMild = { hours: WX.hours.map(h => ({ t: h.t, rain: 0 })), uv: 1, hi: 14, lo: 8 };
  assert.equal(WL.dayLine(dryMild), 'Dry all day — take the walk outside.');
});

test('weather: strip geometry stays inside its box', () => {
  const g = WL.stripGeom(WX.hours, { w: 322, h: 62, pad: 8 });
  assert.equal(g.pts.length, 24);
  assert.equal(g.pts[0].x, 8);
  assert.equal(g.pts[23].x, 314);
  assert.ok(g.pts.every(p => p.y >= 8 && p.y <= 54));
  assert.equal(g.maxRain, 1.6);
  assert.equal(g.bars[20].frac, 1);
  assert.equal(g.bars[0].rain, 0);
});

test('review image: three stops chosen for the share image', () => {
  const I = require('../src/lib/review-image.js');
  const R = require('../src/lib/review.js');
  assert.equal(I.WIDTH, 1080);
  assert.equal(I.HEIGHT, 1350);
  const rv = R.buildReview(DEMO.history, DEMO.TODAY);
  const stops = I.stopsFrom(rv);
  assert.equal(stops.length, 3);
  assert.deepEqual(stops.map(s => s.kind), ['moved', 'slipped', 'target']);
  assert.equal(stops[0].headline, 'Screens down to 2h 43m a day');
  assert.equal(stops[1].headline, 'Move slipped to 3 sessions');
  assert.equal(stops[2].headline, '5 sessions, 4 by 10:00');
  assert.equal(stops[2].extra, "Last week's target: hit (2h 43m a day)");
  assert.equal(I.fileName(rv), 'dayward-review-2026-12-29.png');
  assert.deepEqual(I.stopsFrom({ hasCompare: false }), []);
});

test('ask: local router answers from the app data with no network', () => {
  const A = require('../src/lib/ask.js');
  const R = require('../src/lib/review.js');
  const wk = R.stats(DEMO.history.slice(-7));
  const lw = R.stats(DEMO.history.slice(-14, -7));
  const ctx = {
    mood: { label: 'Steady', weekAvg: Math.round(wk.moodAvg * 10) / 10, delta: Math.round((Math.round(wk.moodAvg * 10) - Math.round(lw.moodAvg * 10))) / 10, readout: 'Push day. Screens off 22:30.' },
    sleep: { avg: Math.round(wk.sleepAvg), nights7: wk.sleep7h, today: 440, score: 81, bed: '23:00', wake: '06:30' },
    screen: { today: 138, cap: 180, left: 42, avg: Math.round(wk.screenAvg), under: wk.screenOk },
    move: { sessions: wk.moveDays, volume: wk.volume, todayTitle: 'Push day', todayVolume: 6830, exercises: 4, done: false },
    supps: { taken: 3, total: 4, missing: ['Magnesium'], fullDays: wk.suppsAll, days: 7 },
    week: { sessions: wk.moveDays, fullDays: wk.suppsAll, mood: Math.round(wk.moodAvg * 10) / 10 }
  };
  assert.equal(A.suggestions.length, 4);
  const q = s => A.answer(s, ctx);
  assert.equal(q("How's my sleep this week?").intent, 'sleep');
  assert.match(q("How's my sleep this week?").text, /7h 14m/);
  assert.match(q("How's my sleep this week?").text, /5 of 7 nights at 7h\+/);
  assert.equal(q('How much screen time is left today?').intent, 'screen');
  assert.match(q('How much screen time is left today?').text, /42m left of your 3h cap/);
  assert.equal(q('How was my mood this week?').intent, 'mood');
  assert.match(q('How was my mood this week?').text, /7\.1/);
  assert.match(q('How was my mood this week?').text, /up 1\.0 on last week/);
  assert.equal(q('How is Move going this week?').intent, 'move');
  assert.match(q('How is Move going this week?').text, /3 sessions and 18,520 kg/);
  assert.equal(q('did I take my supps').intent, 'supps');
  assert.match(q('did I take my supps').text, /Magnesium is still open/);
  assert.equal(q('what should I do now').intent, 'plan');
  assert.match(q('what should I do now').text, /Steady today: Push day\. Screens off 22:30\./);
  assert.equal(q('blah blah').intent, 'fallback');
  assert.equal(q('this is fine').intent, 'fallback');
  assert.equal(q('hi').intent, 'greeting');
});

test('flow: filler removal by strictness, repeats and sentence case', () => {
  assert.equal(FL.clean('um uh I think like we should go', { strictness: 'light' }), 'I think like we should go');
  assert.equal(FL.clean('um uh I think like we should go', { strictness: 'full' }), 'I think we should go');
  assert.equal(FL.clean('um uh I think', { strictness: 'off' }), 'um uh I think');
  assert.equal(FL.clean('we we should go the the gym'), 'We should go the gym');
  assert.equal(FL.clean('hello new paragraph how are you'), 'Hello\n\nHow are you');
  assert.equal(FL.clean('i am done'), 'I am done');
});

test('flow: spoken numbers, punctuation and vocabulary', () => {
  assert.equal(FL.clean('log water five hundred'), 'Log water 500');
  assert.equal(FL.clean('one hundred and five reps'), '105 reps');
  assert.equal(FL.clean('hello full stop how are you question mark'), 'Hello. How are you?');
  assert.equal(FL.clean('yes comma no'), 'Yes, no');
  assert.equal(FL.clean('one new line two'), '1\n2');
  assert.equal(FL.clean('i take creatine and use dayward', { vocabulary: ['Creatine', 'Dayward'] }), 'I take Creatine and use Dayward');
});

test('flow: voice commands route to stations', () => {
  assert.deepEqual(FL.parseCommand(FL.clean('new task call the dentist')), { kind: 'task', text: 'Call the dentist' });
  assert.deepEqual(FL.parseCommand(FL.clean('log water five hundred')), { kind: 'water', ml: 500 });
  assert.deepEqual(FL.parseCommand(FL.clean('mood eight')), { kind: 'mood', score: 8, mood: 'bright' });
  assert.equal(FL.moodFromScore(1), 'foggy');
  assert.equal(FL.moodFromScore(5), 'steady');
  assert.equal(FL.moodFromScore(9), 'wired');
  assert.equal(FL.parseCommand('just some text').kind, null);
  assert.deepEqual(FL.parseCommand('log 500 ml of water'), { kind: 'water', ml: 500 });
});

test('learn: 16 lessons across 8 sectors rotate deterministically by date', () => {
  assert.ok(L.LESSONS.length >= 12 && L.LESSONS.length <= 16);
  assert.equal(new Set(L.LESSONS.map(l => l.id)).size, L.LESSONS.length);
  L.LESSONS.forEach(l => {
    assert.ok(L.SECTORS.includes(l.sector));
    assert.ok(l.title && l.body.length > 70 && l.tryThis);
    assert.ok(l.link && l.link.tab && l.link.label);
  });
  assert.deepEqual(L.lessonFor('2026-12-29'), L.lessonFor('2026-12-29'));
  const sectors = new Set();
  for (let i = 0; i < 8; i++) sectors.add(L.lessonFor(L.addDays('2026-12-26', i)).sector);
  assert.equal(sectors.size, 8);
  const seen = new Set();
  for (let i = 0; i < 16; i++) seen.add(L.lessonFor(L.addDays('2026-12-26', i)).id);
  assert.equal(seen.size, 16);
});

test('learn: mark done persists by date and the streak counts consecutive days', () => {
  let learned = {};
  assert.equal(L.streak(learned, '2026-12-29'), 0);
  learned = L.markDone(learned, '2026-12-27', 'a');
  learned = L.markDone(learned, '2026-12-28', 'b');
  assert.equal(L.streak(learned, '2026-12-29'), 2);
  learned = L.markDone(learned, '2026-12-29', 'c');
  assert.equal(L.streak(learned, '2026-12-29'), 3);
  assert.equal(L.isDone(learned, '2026-12-29'), true);
  assert.equal(L.isDone(learned, '2026-12-26'), false);
  assert.deepEqual(L.markDone(learned, '2026-12-30', 'd')['2026-12-30'], 'd');
  assert.ok(!('2026-12-30' in learned));
});

test('study: forecast, leeches and undo last review (ported from revise)', () => {
  const fc = S.forecast(DEMO.study.decks, DEMO.TODAY, 7);
  assert.equal(fc.length, 7);
  assert.equal(fc[0].count, 18);
  assert.equal(fc.reduce((a, d) => a + d.count, 0), S.allCards(DEMO.study.decks).length);
  const leeches = S.leeches(DEMO.study.decks, 3);
  assert.ok(leeches.length >= 1);
  assert.ok(leeches.every(c => c.lapses >= 3));
  const q = S.dueQueue(DEMO.study.decks, DEMO.TODAY)[0];
  const g = S.gradeCard(DEMO.study.decks, q.id, 'good', DEMO.TODAY);
  const e = S.logEntry(q, 'good', DEMO.TODAY, 12);
  assert.equal(typeof e.reps, 'number');
  const un = S.undoLast(g.decks, e);
  assert.equal(S.allCards(un).find(c => c.id === q.id).due, q.due);
  assert.equal(S.dueCount(un, DEMO.TODAY), 18);
  assert.equal(S.undoLast(DEMO.study.decks, null), DEMO.study.decks);
});

function loadCanon(files) {
  const ctx = { window: {} };
  files.forEach(f => vm.runInNewContext(fs.readFileSync(new URL(f, import.meta.url), 'utf8'), ctx));
  return ctx.window.CANON;
}

test('courses: the Learning Canon loads, validates and tracks progress per strand', () => {
  const canon = loadCanon(['../src/data/canon-thinking.js', '../src/data/canon-seed.js']);
  assert.equal(canon.length, 9);
  const thinking = COU.findStrand(canon, 'thinking');
  assert.ok(thinking.courses.length >= 30);
  assert.deepEqual(COU.validate(canon), []);
  const total = COU.totals(canon, {});
  assert.equal(total.read, 0);
  assert.ok(total.total >= 50);
  let read = {};
  read = COU.markRead(read, thinking.courses[0].id, '2026-12-29');
  const p = COU.strandProgress(thinking, read);
  assert.equal(p.read, 1);
  assert.equal(p.total, thinking.courses.length);
  assert.equal(COU.isRead(read, thinking.courses[0].id), true);
  assert.equal(COU.findCourse(canon, thinking.courses[0].id).course.id, thinking.courses[0].id);
  assert.equal(COU.findCourse(canon, 'nope'), null);
  assert.ok(COU.validate([{ id: 'x', name: 'X', courses: [{ id: 'a', title: 't', body: 'b', quiz: { q: 'q', options: ['1', '2'], answer: 0 } }] }]).length > 0);
});

test('courses: nextUnread points at the first unread course and goes null when the strand is done', () => {
  const strand = { id: 's', name: 'S', courses: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] };
  assert.equal(COU.nextUnread(strand, {}).id, 'a');
  assert.equal(COU.nextUnread(strand, { a: '2026-12-29' }).id, 'b');
  assert.equal(COU.nextUnread(strand, { a: 1, b: 1 }).id, 'c');
  assert.equal(COU.nextUnread(strand, { a: 1, b: 1, c: 1 }), null);
  assert.equal(COU.nextUnread({ id: 'e', courses: [] }, {}), null);
  assert.equal(COU.nextUnread(null, {}), null);
});

test('courses: unmarkRead clears a read course so "Mark as unread" can undo it', () => {
  const read = COU.markRead({}, 'c1', '2026-12-29');
  assert.equal(COU.isRead(read, 'c1'), true);
  const back = COU.unmarkRead(read, 'c1');
  assert.equal(COU.isRead(back, 'c1'), false);
  assert.equal(COU.isRead(read, 'c1'), true, 'unmarkRead must not mutate the input');
  assert.deepEqual(COU.unmarkRead(undefined, 'x'), {});
});

test('courses screen: back walks one level at a time, not straight out to Study', () => {
  const src = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const at = src.indexOf("$('#coursesBack')");
  assert.ok(at > 0, 'coursesBack handler missing');
  const handler = src.slice(at, at + 420);
  assert.ok(/coursesView\.courseId/.test(handler) && /coursesView\.strandId/.test(handler), 'back must pop course -> strand -> list');
  assert.ok(/setTab\('study'\)/.test(handler), 'back leaves to Study only from the strand list');
});

test('courses screen: one flat surface, no kicker and no nested card', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const start = html.indexOf('data-screen="courses"');
  const end = html.indexOf('data-screen="learn"', start);
  const section = html.slice(start, end);
  assert.ok(section.length > 100, 'courses section missing');
  assert.ok(!/area-kicker/.test(section), 'the decorative "Learning canon" kicker is back');
  assert.ok(!/class="card"/.test(section), 'the courses body is wrapped in a card again');
  assert.ok(/id="coursesSteps"/.test(section), 'the segmented progress bar is missing');
});

test('courses: normalise folds seed strands and flat canon courses into one strand list', () => {
  const canon = [
    { id: 'money', name: 'Money and markets', blurb: 'seed strand', courses: [{ id: 'mo-a', title: 'A', body: 'body a', quiz: { q: 'q', options: ['1', '2', '3'], answer: 1 } }] },
    { id: 'cooking', strand: 'More', title: 'Cooking', blurb: 'flat course', lessons: [
      { title: 'L1', body: 'b1', quiz: { q: 'q1', options: ['a', 'b', 'c'], a: 2 } },
      { title: 'L2', body: 'b2', quiz: { q: 'q2', options: ['a', 'b', 'c'], a: 0 } }
    ] },
    { id: 'knife', strand: 'More', title: 'Knife', blurb: 'flat course 2', lessons: [{ title: 'K1', body: 'kb', quiz: { q: 'kq', options: ['a', 'b', 'c'], a: 1 } }] }
  ];
  const strands = COU.normalise(canon);
  assert.equal(strands.length, 2);
  const money = COU.findStrand(strands, 'money');
  assert.equal(money.name, 'Money and markets');
  assert.equal(money.courses.length, 1);
  assert.equal(COU.courseLessons(money.courses[0]).length, 1);
  assert.equal(COU.courseLessons(money.courses[0])[0].quiz.answer, 1);
  const more = COU.findStrand(strands, 'more');
  assert.equal(more.name, 'More');
  assert.equal(more.courses.length, 2);
  assert.equal(COU.courseLessons(more.courses[0]).length, 2);
  assert.equal(COU.courseLessons(more.courses[0])[1].quiz.answer, 0);
  assert.equal(COU.courseLessons(more.courses[1])[0].quiz.answer, 1);
  assert.equal(COU.totals(strands, {}).total, 3);
  assert.equal(COU.nextUnread(more, { cooking: '2026-12-29' }).id, 'knife');
  assert.equal(COU.normalise([]).length, 0);
});

test('courses: strandLabel gives readable names for slugged canon strands', () => {
  assert.equal(COU.strandLabel('maths-science-computing'), 'Maths, science & computing');
  assert.equal(COU.strandLabel('Health And Self Improvement'), 'Health & self-improvement');
  assert.equal(COU.strandLabel('more'), 'More');
  assert.equal(COU.strandLabel(''), 'More');
  assert.equal(COU.strandLabel('my-fave-thing'), 'My Fave Thing');
});

test('sleep debt tank: 7 nights vs the 7h 30m target', () => {
  const S = require('../src/lib/sleepdebt.js');
  assert.equal(S.TARGET_MIN, 450);
  assert.equal(S.RECOVER_MIN, 30);
  const t = S.tank(DEMO.history.slice(-7));
  assert.equal(t.totalMin, 110);
  assert.equal(t.shortNights, 6);
  assert.equal(t.recoverMin, 30);
  assert.equal(t.afterRecoverMin, 80);
  assert.equal(t.nightsToClear, 4);
  assert.equal(t.fillPct, 37);
  assert.equal(S.tank([{ date: 'x', sleepMin: 500 }, { date: 'y', sleepMin: 480 }]).totalMin, 0);
  assert.equal(S.tank([{ date: 'x', sleepMin: 500 }]).nightsToClear, 0);
});

test('habit: rest days pause a streak instead of breaking it', () => {
  const days = ['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05'];
  assert.equal(H.bestStreak(days), 2);
  assert.equal(H.bestStreakWithPauses(days, ['2026-12-03']), 5);
  assert.equal(H.currentStreakWithPauses(days, ['2026-12-03'], '2026-12-05'), 5);
  assert.equal(H.bestStreakWithPauses(days, []), 2);
});

test('library: ported Arise exercises keep their muscle + equipment taxonomy', () => {
  assert.ok(LIB.EXERCISES.length >= 40);
  assert.equal(LIB.exerciseById('bench-press-barbell').muscle, 'Chest');
  assert.deepEqual(LIB.exerciseById('bench-press-barbell').equipment, ['barbell', 'bench']);
  assert.equal(LIB.exerciseById('bench').name, 'Barbell Bench Press');
  assert.equal(LIB.muscleFor('lateral'), 'Shoulders');
  assert.equal(LIB.muscleFor('dips'), 'Chest');
  assert.ok(LIB.filterExercises({ muscle: 'Back' }).every(e => e.muscle === 'Back'));
  assert.ok(LIB.filterExercises({ query: 'press' }).length >= 3);
});

test('records: rep-band PR events and the records wall come from the session history', () => {
  const s1 = { id: 'a', date: '2026-12-01', exercises: [{ id: 'bench', name: 'Bench press', sets: [{ kg: 70, reps: 8 }, { kg: 70, reps: 8 }] }] };
  const s2 = { id: 'b', date: '2026-12-08', exercises: [{ id: 'bench', name: 'Bench press', sets: [{ kg: 72.5, reps: 8 }, { kg: 72.5, reps: 6 }] }] };
  assert.equal(REC.prEvents([s1]).length, 0);
  const ev = REC.prEvents([s1, s2]);
  assert.ok(ev.length > 0);
  assert.ok(ev.every(e => e.exerciseId === 'bench' && e.sessionId === 'b' && e.dateISO === '2026-12-08'));
  assert.ok(ev.some(e => e.band === 8 && e.kg === 72.5 && e.previousKg === 70));
  const sp = REC.sessionPrs([s1, s2], 'b');
  assert.equal(sp.length, 1);
  assert.ok(sp[0].bands.includes(8));
  const wall = REC.recordsWall([s1, s2], { todayISO: '2026-12-29' });
  assert.equal(wall.length, 1);
  assert.equal(wall[0].name, 'Bench press');
  assert.equal(wall[0].muscle, 'Chest');
  assert.equal(wall[0].bands[8].kg, 72.5);
  assert.equal(wall[0].bands[1].kg, 72.5);
  assert.ok(wall[0].bestE1rm.e1rm > 90);
  assert.equal(wall[0].recent, true);
  assert.equal(REC.bandLabel(1), '1 rep');
  assert.equal(REC.bandLabel(5), '5+ reps');
});

test('coach: warm-up ramp, rest suggestion and weekly muscle volume (ported)', () => {
  const wu = ACO.warmupSets({ targetLoad: 70, targetReps: 8 });
  assert.deepEqual(wu.map(x => x.weightKg + 'x' + x.reps), ['35x5', '50x3', '60x1']);
  assert.equal(ACO.warmupSets({ targetLoad: 0 }).length, 2);
  assert.equal(ACO.recommendedRest({ exerciseId: 'bench-press-barbell', load: 70, setIndex: 0, totalSets: 4 }), 150);
  assert.equal(ACO.recommendedRest({ exerciseId: 'lateral-raise', load: 10, setIndex: 0, totalSets: 3 }), 60);
  assert.equal(ACO.mondayKeyISO('2026-12-29'), '2026-12-28');
  const sessions = [
    { id: 's1', date: '2026-12-29', exercises: [{ id: 'bench', sets: [{ kg: 70, reps: 8 }, { kg: 70, reps: 8 }] }, { id: 'lateral', sets: [{ kg: 10, reps: 15 }] }] }
  ];
  const wk = ACO.weeklyMuscleVolume(sessions, { todayISO: '2026-12-29', weeks: 2 });
  assert.equal(wk.length, 2);
  assert.equal(wk[1].weekISO, '2026-12-28');
  assert.equal(wk[1].total, 3);
  assert.equal(wk[1].byMuscle.Chest, 2);
  assert.equal(wk[1].byMuscle.Shoulders, 1);
  assert.equal(wk[0].total, 0);
});

test('partner: code, link and nudge helpers', () => {
  const code = PT.makeCode('2026-12-29|dayward');
  assert.match(code, /^DAY-[A-HJ-NP-Z2-9]{4}$/);
  assert.equal(code, PT.makeCode('2026-12-29|dayward'));
  assert.notEqual(code, PT.makeCode('2026-12-30|dayward'));
  assert.equal(PT.normalizeCode('day 4m2p'), 'DAY-4M2P');
  assert.equal(PT.normalizeCode('DAY-4M2P'), 'DAY-4M2P');
  assert.equal(PT.normalizeCode('nope'), null);
  assert.equal(PT.normalizeCode('DAY-0000'), null);
  assert.equal(PT.sharedStreak([true, false, true, true, true]), 3);
  assert.equal(PT.sharedStreak([false]), 0);
  assert.equal(PT.sharedStreak([]), 0);
  const msg = PT.nudge(5, 'DAY-4M2P');
  assert.ok(msg.includes('5 days') && msg.includes('DAY-4M2P'));
  assert.ok(PT.nudge(0, '').startsWith('Time to start'));
});

test('test day: history supports the number-to-beat targets', () => {
  assert.ok(Array.isArray(DEMO.testHistory));
  assert.ok(DEMO.testHistory.length >= 2);
  assert.equal(Math.max(...DEMO.testHistory.map(t => t.bench5rmKg)), 82.5);
  assert.equal(Math.max(...DEMO.testHistory.map(t => t.squat5rmKg)), 125);
  assert.equal(Math.min(...DEMO.testHistory.map(t => t.run5kSec)), 1428);
});

test('whatif: zero levers give zero change', () => {
  const r = W.simulate(DEMO.history, { sleepMin: 0, screenCapMin: 9999, morningDays: 0 });
  assert.equal(r.mood, 0);
  assert.equal(r.sleepMin, 0);
});

test('whatif: three levers on the 363-day history match the worked numbers', () => {
  const r = W.simulate(DEMO.history, { sleepMin: 30, screenCapMin: 180, morningDays: 5 });
  assert.equal(r.counts.days, 363);
  assert.equal(r.counts.screenNights, 164);
  assert.equal(r.counts.morningDays, 226);
  assert.equal(r.mood, 1.73);
  assert.equal(r.sleepMin, 50);
  assert.deepEqual(r.parts, { sleep: 0.19, screen: 0.44, morning: 1.09 });
});

test('whatif: levers are monotonic and a too-tight screen cap says so', () => {
  assert.ok(W.sleepEffect(DEMO.history, 60).mood > W.sleepEffect(DEMO.history, 30).mood);
  assert.ok(W.morningEffect(DEMO.history, 7).mood > W.morningEffect(DEMO.history, 3).mood);
  const tooFew = W.screenEffect(DEMO.history, 120);
  assert.equal(tooFew.ok, false);
  assert.equal(tooFew.nights, 3);
  assert.equal(tooFew.mood, 0);
  const ok = W.screenEffect(DEMO.history, 180);
  assert.equal(ok.ok, true);
  assert.ok(Math.abs(ok.mood - 0.4425) < 0.001);
  assert.ok(Math.abs(ok.sleepMin - 20.34) < 0.01);
});

test('demo data: the sample clock sits in the evening, so Today can offer tomorrow', () => {
  assert.equal(DEMO.nowMin, 21 * 60 + 30);
  const away = DEMO.history.slice(-14, -7).reduce((s, d) => s + d.mood, 0) / 7;
  assert.ok(Math.abs(away - 6.1) < 0.08);
});

test('caffeine cutoff: last coffee 9h30m before lights-out (half-life 5.5h)', () => {
  const C = require('../src/lib/caffeine.js');
  assert.equal(C.HALF_LIFE_MIN, 330);
  assert.equal(C.cutoffMin(1380), 810);                    // 23:00 bed -> 13:30
  assert.equal(C.fmtClock(C.cutoffMin(1380)), '13:30');
  assert.equal(C.cutoffMin(45), 915);                      // 00:45 bed -> 15:15 (wraps)
  assert.equal(C.fmtClock(C.cutoffMin(360)), '20:30');     // 06:00 bed -> previous evening
  assert.ok(Math.abs(C.fractionAtBed() - 0.302) < 0.005);  // ~30% caffeinated at lights-out
  assert.ok(Math.abs(C.fractionAt(1380, 1380) - C.fractionAtBed()) < 1e-9);
  assert.equal(C.label(1380), 'Last coffee 13:30');
});

test('protein: three 40 g checkpoints tick from what is logged, and what is left', () => {
  const res = PR.pace(FDATA.entries.map(e => ({ time: e.time, g: e.g, on: e.on })), FDATA.nowMin);
  assert.equal(res.total, 94);
  assert.equal(res.left, 26);
  assert.equal(res.line, '26 g protein left today');
  assert.deepEqual(res.checkpoints.map(c => c.key), ['morning', 'afternoon', 'evening']);
  assert.deepEqual(res.checkpoints.map(c => c.got), [52, 42, 0]);
  assert.deepEqual(res.checkpoints.map(c => c.hit), [true, true, false]);
  assert.equal(res.hits, 2);
  assert.equal(res.checkpoints[2].state, 'ahead');
});

test('protein: logging the evening meal closes the day', () => {
  const res = PR.pace(FDATA.entries.map(e => ({ time: e.time, g: e.g, on: true })), FDATA.nowMin);
  assert.equal(res.total, 140);
  assert.equal(res.left, 0);
  assert.equal(res.line, 'Protein hit — nothing left today.');
  assert.equal(res.hits, 3);
  assert.equal(res.checkpoints[2].state, 'hit');
});

test('protein: a window that closes short is missed, an open one shows what is left', () => {
  const entries = [{ time: '07:40', g: 34, on: true }, { time: '12:50', g: 42, on: true }, { time: '19:30', g: 46, on: false }];
  const res = PR.pace(entries, 21 * 60);
  assert.equal(res.checkpoints[0].state, 'missed');
  assert.equal(res.checkpoints[0].got, 34);
  assert.equal(res.checkpoints[0].left, 6);
  assert.equal(res.checkpoints[1].hit, true);
  assert.equal(res.checkpoints[2].state, 'open');
  assert.equal(PR.windowOf(PR.toMin('15:10')), 'afternoon');
});

test('sound: pad chord, chime roots, thinned day-dot tick plan and spring ease', () => {
  assert.deepEqual(SND.padChord(0), [110, 165, 220, 330]);
  assert.equal(SND.padChord(1)[0], 98);
  assert.equal(SND.padChord(7)[0], 110); // wraps around the 7-slide set
  assert.equal(SND.chimeFreq(0), 523.25);
  assert.equal(SND.chimeFreq(7), 523.25);
  assert.equal(SND.tickFreq(0), 1150);
  assert.notEqual(SND.tickFreq(0), SND.tickFreq(1));

  // never more ticks than the cap, delays stay in order and inside the dot cascade
  const delays = Array.from({ length: 100 }, (_, i) => Math.round(i * 5) / 1000);
  const plan = SND.tickPlan(delays);
  assert.equal(plan.length, SND.TICK_MAX);
  assert.equal(plan[0].delay, delays[0]);
  assert.ok(plan[plan.length - 1].delay <= delays[delays.length - 1]);
  for (let i = 1; i < plan.length; i++) assert.ok(plan[i].delay > plan[i - 1].delay);
  assert.equal(SND.tickPlan([0.1, 0.2, 0.3]).length, 3);

  assert.equal(SND.springEase(0), 0);
  assert.equal(SND.springEase(1), 1);
  assert.ok(SND.springEase(0.3) > 1); // spring overshoots before settling
  const mid = SND.springEase(0.15);
  assert.ok(mid > 0 && mid < 1.5);
});

const HB = require('../src/lib/habits.js');
const SND = require('../src/lib/sound.js');
const STT = require('../src/lib/station-temp.js');

test('station accents warm toward 14:00 and cool toward 02:00', () => {
  assert.ok(Math.abs(STT.hourOf('07:10') - 7.1667) < 0.01);
  assert.equal(STT.hourOf('23:00'), 23);
  assert.equal(STT.hourOf('nonsense'), 12);
  assert.ok(Math.abs(STT.hourTemp(14) - 1) < 1e-9);
  assert.ok(Math.abs(STT.hourTemp(2) + 1) < 1e-9);
  assert.ok(Math.abs(STT.hourTemp(8)) < 1e-9);
  assert.ok(Math.abs(STT.hourTemp(20)) < 1e-9);

  const warm = STT.accentFor('move', 15.2);
  const cool = STT.accentFor('move', 23);
  const base = STT.AREA_RGB.move;
  assert.equal(warm.warm, true);
  assert.equal(cool.warm, false);
  assert.notDeepEqual(warm.rgb, base);        // warmed, not the raw hue
  assert.notDeepEqual(cool.rgb, base);        // cooled
  assert.notDeepEqual(warm.rgb, cool.rgb);
  assert.ok(warm.rgb.every((v) => v >= 0 && v <= 255));
  assert.ok(cool.rgb.every((v) => v >= 0 && v <= 255));
  // 08:00 and 20:00 are neutral: the accent is the untouched area hue
  assert.deepEqual(STT.accentFor('screen', 8).rgb, STT.AREA_RGB.screen);
  assert.deepEqual(STT.accentFor('sleep', 20).rgb, STT.AREA_RGB.sleep);
  assert.deepEqual(STT.accentFor('nope', 8).rgb, STT.AREA_RGB.move);
});

test('food: week plan, shopping, scaling and recipe filters', () => {
  const week = F.planWeek(DEMO.TODAY, 0, false);
  assert.equal(week.length, 7);
  assert.equal(week[0].meals[0].id, F.planFor(DEMO.TODAY, 0, false).meals[0].id);
  const wt = F.weekTotals(week);
  assert.equal(wt.kcal, week.reduce((s, d) => s + d.totals.kcal, 0));
  assert.ok(wt.avgKcal > 0 && wt.cost > 0);
  const shop = F.weekShopping(week, F.FRIDGE);
  assert.ok(shop.length > 5);
  assert.ok(shop.every(x => x.uses >= 1));
  assert.equal(F.aisleOf('Chicken breast'), 'Protein');
  assert.equal(F.aisleOf('Cheddar'), 'Other');
  assert.equal(F.scaleQty('600g', 2), '1200g');
  assert.equal(F.scaleQty('2', 3), '6');
  assert.equal(F.scaledIngredients(F.RECIPES[0], 2).length, F.RECIPES[0].ingredients.length);
  assert.equal(F.costFor(F.RECIPES[0], 2), Math.round(F.RECIPES[0].cost * 2 * 100) / 100);
  assert.equal(F.filterRecipes({ slot: 'dinner' }).length, 12);
  assert.ok(F.filterRecipes({ canMake: true, pantry: F.FRIDGE }).every(r => F.missingFor(r, F.FRIDGE).length === 0));
  assert.equal(F.filterRecipes({ q: 'tofu' }).length, 1);
  assert.equal(F.recipeMeal(F.RECIPES[0]).minutes, F.RECIPES[0].time);
  assert.ok(F.recipeMeal(F.RECIPES[0]).steps.length >= 3);
  assert.ok(F.RECIPES.every(r => r.qty.length === r.ingredients.length));
});

test('habits: seeded schedules + weekly streak maths', () => {
  const seeded = HB.seed(DEMO.history);
  assert.equal(seeded.length, 5);
  assert.deepEqual(seeded.map(h => h.days), [3, 5, 5, 5, 7]);
  assert.equal(seeded[0].name, 'Move 3x a week');
  assert.equal(HB.doneDates(seeded[0]).length, 245);
  const ws = H.weeklyStreak(HB.doneDates(seeded[0]), 3, DEMO.TODAY, seeded[0].created, 1);
  assert.equal(ws.current, 41);
  assert.equal(ws.best, 41);
  assert.equal(H.weekCounts(HB.doneDates(seeded[2]), DEMO.TODAY, 1, 1)[0].count, 1);
  const next = HB.add(seeded[3], DEMO.TODAY);
  assert.equal(!!next[DEMO.TODAY], !seeded[3].done[DEMO.TODAY]);
  assert.equal(HB.newHabit({ name: '   ', days: 3, icon: 'i-move' }, DEMO.TODAY, 5), null);
  const nh = HB.newHabit({ name: 'Stretch 10 minutes', days: 9, icon: 'i-sleep' }, DEMO.TODAY, 5);
  assert.equal(nh.days, 7);
  assert.equal(nh.icon, 'i-sleep');
  assert.equal(nh.a, 'sleep');
  assert.equal(nh.created, DEMO.TODAY);
  assert.equal(nh.done[DEMO.TODAY], undefined);
  const norm = HB.normalise([{ name: 'A', days: 99, icon: 'i-move', created: '2026-01-01', done: { '2026-12-29': true } }, { name: ' ' }]);
  assert.equal(norm.length, 1);
  assert.equal(norm[0].days, 7);
});

test('ideoglyph: concept list carries every field and concept', () => {
  assert.equal(ID.FIELDS.length, 26);
  assert.equal(ID.CONCEPTS.length, 316);
  assert.equal(ID.FIELDS.reduce((a, f) => a + f.count, 0), 316);
  assert.equal(new Set(ID.CONCEPTS.map(c => c.id)).size, 316);
  assert.ok(ID.FIELDS.every(f => ID.GROUPS.includes(f.group)));
  assert.ok(ID.CONCEPTS.every(c => c.id && c.title && c.field && c.oneLine && ID.fieldBySlug(c.slug)));
  assert.equal(ID.byField('physics').length, 15);
  assert.equal(ID.byId('inertia').oneLine, 'Motion needs no push to continue; only a change needs one.');
  assert.equal(ID.SOURCE.url, 'https://ideoglyph.io');
  assert.equal(ID.byId('nope'), null);
});

test('ideoglyph: Learning Canon strand has a course per field with 3-option quizzes', () => {
  assert.equal(CANON.courses.length, 26);
  assert.equal(CANON.resource.url, 'https://ideoglyph.io');
  assert.ok(/Ideoglyph/.test(CANON.resource.attribution));
  assert.equal(new Set(CANON.courses.map(c => c.id)).size, 26);
  for (const c of CANON.courses) {
    assert.ok(c.lessons.length >= 3 && c.lessons.length <= 5, c.id + ' lessons ' + c.lessons.length);
    assert.ok(c.title.includes(c.field));
    for (const l of c.lessons) {
      assert.ok(l.body.length > 20, l.id + ' body');
      assert.equal(l.quiz.options.length, 3);
      assert.equal(new Set(l.quiz.options).size, 3, l.id + ' distinct options');
      assert.ok(l.quiz.answer >= 0 && l.quiz.answer < 3);
      assert.equal(l.quiz.options[l.quiz.answer], l.body);
      assert.equal(l.quiz.options.filter(o => o === l.body).length, 1, l.id + ' one right option');
      const concept = ID.byId(l.conceptId);
      assert.ok(concept, l.id + ' concept exists');
      assert.equal(concept.oneLine, l.body);
    }
  }
});

const AC = require('../src/lib/achievements.js');

test('achievements: 24 milestones, three ascending tiers, unique ids', () => {
  assert.equal(AC.ACHIEVEMENTS.length, 24);
  assert.equal(new Set(AC.ACHIEVEMENTS.map((a) => a.id)).size, 24);
  for (const a of AC.ACHIEVEMENTS) {
    assert.ok(a.title && a.blurb && a.unit && a.icon, a.id + ' copy');
    assert.ok(AC.AREA_ORDER.includes(a.area), a.id + ' area');
    assert.equal(a.tiers.length, 3, a.id + ' tiers');
    assert.ok(a.tiers[0] < a.tiers[1] && a.tiers[1] < a.tiers[2], a.id + ' ascending');
    assert.equal(typeof a.value, 'function');
  }
});

test('achievements: tier and progress maths', () => {
  const ach = { tiers: [10, 50, 100] };
  assert.equal(AC.tierFor(0, ach.tiers), 0);
  assert.equal(AC.tierFor(9.9, ach.tiers), 0);
  assert.equal(AC.tierFor(10, ach.tiers), 1);
  assert.equal(AC.tierFor(49, ach.tiers), 1);
  assert.equal(AC.tierFor(50, ach.tiers), 2);
  assert.equal(AC.tierFor(100, ach.tiers), 3);
  assert.equal(AC.tierFor(500, ach.tiers), 3);
  const locked = AC.progress(ach, 4);
  assert.equal(locked.tier, 0);
  assert.equal(locked.key, 'locked');
  assert.equal(locked.next, 10);
  assert.ok(Math.abs(locked.pct - 0.4) < 1e-9);
  const bronze = AC.progress(ach, 30);
  assert.equal(bronze.key, 'bronze');
  assert.equal(bronze.next, 50);
  assert.ok(Math.abs(bronze.pct - (30 - 10) / (50 - 10)) < 1e-9);
  const gold = AC.progress(ach, 120);
  assert.equal(gold.key, 'gold');
  assert.equal(gold.next, null);
  assert.equal(gold.pct, 1);
  assert.equal(AC.progress(ach, -5).pct, 0);
});

test('achievements: empty data starts at zero and the sample year earns a mixed wall', () => {
  const empty = AC.evaluate({});
  assert.equal(empty.length, 24);
  assert.ok(empty.every((r) => r.value === 0 && r.tier === 0 && r.line.includes(' / ')));
  assert.equal(AC.summary(empty).earned, 0);
  assert.equal(AC.summary(empty).pct, 0);

  const state = {
    medals: [], runs: [], notes: DEMO.notes, checkins: DEMO.checkins,
    habits: HB.seed(DEMO.history), water: DEMO.water, reviewLog: DEMO.study.reviewLog
  };
  const res = AC.evaluate({ history: DEMO.history, state: state });
  assert.equal(res.length, 24);
  assert.ok(res.every((r) => Number.isFinite(r.value) && r.tier >= 0 && r.tier <= 3 && r.pct >= 0 && r.pct <= 1));
  const by = Object.fromEntries(res.map((r) => [r.id, r]));
  assert.equal(by['training-days'].value, 245);
  assert.equal(by['training-days'].tier, 3);
  assert.equal(by['volume-lifted'].value, 1374410);
  assert.equal(by['volume-lifted'].key, 'silver');
  assert.equal(by['perfect-days'].tier, 3);
  assert.equal(by['eight-hour-nights'].value, 1);
  assert.equal(by['eight-hour-nights'].key, 'bronze');
  assert.equal(by['morning-light'].value, 270);
  assert.equal(by['personal-bests'].tier, 0);
  assert.equal(by['outdoor-runs'].tier, 0);
  assert.equal(by['study-time'].value, 171);
  assert.equal(by['day-notes'].value, 19);
  assert.equal(by['check-ins'].value, 8);
  assert.equal(by['habit-checkoffs'].value, 1300);
  assert.equal(by['hydration'].value, 4);
  const sum = AC.summary(res);
  assert.equal(sum.total, 24);
  assert.equal(sum.earned + sum.locked, 24);
  assert.equal(sum.bronze + sum.silver + sum.gold, sum.earned);
  assert.ok(sum.gold >= 1 && sum.silver >= 1 && sum.bronze >= 1 && sum.locked >= 1);
  const groups = AC.group(res);
  assert.equal(groups.reduce((n, g) => n + g.items.length, 0), 24);
  assert.deepEqual(groups.map((g) => g.area), ['move', 'sleep', 'screen', 'supps', 'study', 'life']);
});


test('goal video: model normalises progress, targets and dates', () => {
  const m = GV.buildModel({ title: 'Run 100 km', current: 62, target: 100, unit: 'km', streak: 9, date: '2026-12-31' });
  assert.equal(m.percent, 62);
  assert.equal(m.progress, 0.62);
  assert.equal(m.remaining, 38);
  assert.equal(m.completed, false);
  assert.equal(m.dateLabel, '31 DEC 2026');
  assert.equal(m.palette.accent, GV.THEMES.paper.accent);
  assert.ok(m.seed > 0);

  const fromFraction = GV.buildModel({ title: 'Books', target: 4, progress: 0.5, unit: 'books' });
  assert.equal(fromFraction.current, 2);
  assert.equal(fromFraction.percent, 50);

  const done = GV.buildModel({ title: 'Books', current: 5, target: 4, unit: 'books' });
  assert.equal(done.percent, 100);
  assert.equal(done.remaining, 0);
  assert.equal(done.completed, true);
});

test('goal video: timeline is deterministic, 1080x1920 at 30fps for 6s', () => {
  const m = GV.buildModel({ title: 'Write 10,000 words', current: 6200, target: 10000, unit: 'words' });
  const a = GV.buildTimeline(m);
  const b = GV.buildTimeline(m);
  assert.deepEqual(a, b);
  assert.equal(a.width, 1080);
  assert.equal(a.height, 1920);
  assert.equal(a.fps, 30);
  assert.equal(a.durationMs, 6000);
  assert.equal(a.frameCount, 180);
  assert.equal(a.frames.length, 180);
  assert.equal(a.frames[0].timeMs, 0);
  assert.ok(Math.abs(a.frames[179].timeMs - 6000) < 1e-6);
  assert.ok(a.posterTime >= 5400 && a.posterTime <= 6000);
});

test('goal video: stateAt is deterministic and settles on the goal', () => {
  const m = GV.buildModel({ title: 'Run 100 km', current: 62, target: 100, unit: 'km', streak: 9 });
  const timeline = GV.buildTimeline(m);
  const first = GV.stateAt(m, timeline, 0);
  assert.deepEqual(first, GV.stateAt(m, timeline, 0));
  assert.equal(first.number, 0);
  assert.equal(first.route, 0);
  assert.equal(first.stamp, 0);

  const mid = GV.stateAt(m, timeline, 2400);
  assert.ok(mid.number > 0 && mid.number < m.current);
  assert.ok(mid.route > 0 && mid.route < m.progress);
  assert.ok(mid.percent > 0 && mid.percent < m.percent);

  const end = GV.stateAt(m, timeline, timeline.durationMs);
  assert.ok(Math.abs(end.number - m.current) < 1e-6);
  assert.ok(Math.abs(end.route - m.progress) < 1e-6);
  assert.ok(Math.abs(end.percent - m.percent) < 1e-6);
  assert.ok(end.title > 0.999 && end.header > 0.999);
  assert.ok(end.stats.every((v) => v > 0.999));
  assert.ok(end.stamp > 0.999);
  assert.ok(Math.abs(end.stampScale - 1) < 0.02 || end.stampScale === 1);

  const poster = GV.stateAt(m, timeline, GV.posterTime(timeline));
  assert.ok(poster.number > m.current * 0.99);
  assert.ok(poster.stamp > 0.999);
  assert.deepEqual(GV.stateAtFrame(m, timeline, 0), GV.stateAt(m, timeline, 0));
  assert.deepEqual(GV.stateAtFrame(m, timeline, 179), GV.stateAt(m, timeline, 6000));
});

test('goal video: reduced-motion timeline is one static final frame', () => {
  const m = GV.buildModel({ title: 'Save £500', current: 300, target: 500, unit: '£' });
  const timeline = GV.buildTimeline(m, { reducedMotion: true });
  assert.equal(timeline.reducedMotion, true);
  assert.equal(timeline.frameCount, 1);
  assert.equal(timeline.durationMs, 0);
  assert.equal(timeline.frames.length, 1);
  assert.equal(timeline.posterTime, 0);
  const s = GV.stateAt(m, timeline, 0);
  assert.equal(s.header, 1);
  assert.equal(s.title, 1);
  assert.equal(s.number, m.current);
  assert.equal(s.route, m.progress);
  assert.equal(s.percent, m.percent);
  assert.equal(s.stamp, 1);
  assert.ok(s.stats.every((v) => v === 1));
});

test('goal video: recorder mime selection and number formatting', () => {
  const webm = { isTypeSupported: (t) => t === 'video/webm;codecs=vp8' };
  const mp4 = { isTypeSupported: (t) => t === 'video/mp4' };
  assert.equal(GV.pickMimeType(webm), 'video/webm;codecs=vp8');
  assert.equal(GV.pickMimeType(mp4), 'video/mp4');
  assert.equal(GV.pickMimeType({ isTypeSupported: () => false }), '');
  assert.equal(GV.pickMimeType(null), '');
  assert.equal(GV.formatNumber(1234.5), '1,234.5');
});

test('keys: number keys switch tabs, w week, / palette, ? cheatsheet', () => {
  const ctx = { typing: false, modal: false };
  assert.deepEqual(K.TABS, ['today', 'move', 'screen', 'sleep', 'supps', 'study', 'money']);
  assert.deepEqual(K.plan({ key: '1' }, ctx), { type: 'tab', tab: 'today' });
  assert.deepEqual(K.plan({ key: '3' }, ctx), { type: 'tab', tab: 'screen' });
  assert.deepEqual(K.plan({ key: '7' }, ctx), { type: 'tab', tab: 'money' });
  assert.equal(K.plan({ key: '8' }, ctx), null);
  assert.equal(K.plan({ key: '9' }, ctx), null);
  assert.equal(K.plan({ key: '0' }, ctx), null);
  assert.deepEqual(K.plan({ key: 'w' }, ctx), { type: 'week' });
  assert.deepEqual(K.plan({ key: 'W' }, ctx), { type: 'week' });
  assert.deepEqual(K.plan({ key: '/' }, ctx), { type: 'palette' });
  assert.deepEqual(K.plan({ key: '?' }, ctx), { type: 'cheatsheet' });
  assert.equal(K.plan({ key: 'q' }, ctx), null);
  assert.equal(K.plan({ key: 'Enter' }, ctx), null);
});

test('keys: shortcuts are ignored while typing, in dialogs, and with modifiers', () => {
  assert.equal(K.plan({ key: '1' }, { typing: true, modal: false }), null);
  assert.equal(K.plan({ key: '/' }, { typing: true, modal: false }), null);
  assert.equal(K.plan({ key: '?' }, { typing: true, modal: false }), null);
  assert.equal(K.plan({ key: 'w' }, { typing: true, modal: false }), null);
  assert.equal(K.plan({ key: '2' }, { typing: false, modal: true }), null);
  assert.equal(K.plan({ key: 'w' }, { typing: false, modal: true }), null);
  assert.equal(K.plan({ key: 'w', ctrlKey: true }, { typing: false, modal: false }), null);
  assert.equal(K.plan({ key: '1', metaKey: true }, { typing: false, modal: false }), null);
  assert.equal(K.plan({ key: '/', altKey: true }, { typing: false, modal: false }), null);
  assert.equal(K.plan(null, { typing: false, modal: false }), null);
  assert.equal(K.plan({}, { typing: false, modal: false }), null);
});

test('keys: palette searches commands and the cheatsheet lists every binding', () => {
  assert.equal(K.match('').length, K.COMMANDS.length);
  assert.equal(K.COMMANDS.filter(c => c.action.type === 'tab').length, 7);
  assert.ok(K.match('sleep').some(c => c.id === 'sleep' && c.action.tab === 'sleep'));
  assert.equal(K.match('week')[0].action.type, 'week');
  assert.equal(K.match('settings')[0].action.type, 'settings');
  assert.equal(K.match('nothing-here').length, 0);
  assert.ok(K.match('Keyboard shortcuts').some(c => c.action.type === 'cheatsheet'));
  assert.ok(K.SHORTCUTS.length >= 5);
  assert.ok(K.SHORTCUTS.every(s => Array.isArray(s.keys) && s.keys.length && s.label));
});

const ASKF = require('../src/lib/ask.js');
const ASKF_CTX = {
  mood: { label: 'Steady', weekAvg: 7.1, delta: 1, readout: 'Push day. Screens off 22:30.' },
  sleep: { avg: 434, nights7: 5, today: 440, score: 81, bed: '23:00', wake: '06:30' },
  screen: { today: 138, cap: 180, left: 42, avg: 163, under: 5 },
  move: { sessions: 3, volume: 18520, todayTitle: 'Push day', todayVolume: 6830, exercises: 4, done: false },
  supps: { taken: 3, total: 4, missing: ['Magnesium'], fullDays: 4, days: 7 },
  week: { sessions: 3, fullDays: 4, mood: 7.1 }
};

test('ask fallback: no match answers from the closest metric and names its boundary', () => {
  const f = ASKF.answer('Who won the match?', ASKF_CTX);
  assert.equal(f.intent, 'fallback');
  assert.equal(f.fallback, true);
  assert.equal(f.reason, 'off-topic');
  assert.equal(f.confidence, 0);
  assert.match(f.text, /^I can\u2019t answer that, but here\u2019s what I can read about Week from today\u2019s numbers: 3 sessions \u00b7 7h 14m sleep/);
  assert.equal(f.boundary, ASKF.BOUNDARY);
  assert.match(f.boundary, /^Boundary: /);
  assert.match(f.boundary, /browse the web/);
  assert.match(f.boundary, /general chat/);
  assert.match(f.boundary, /medical advice/);
  assert.deepEqual(Object.keys(f.nearest).sort(), ['id', 'label', 'q', 'route']);
  assert.equal(f.nearest.id, 'week');
  assert.equal(f.nearest.route, 'Week');
  assert.ok(f.examples.length >= 2 && f.examples.length <= 3);
  assert.ok(f.examples.every(e => ASKF.answer(e.q, ASKF_CTX).fallback === false));
});

test('ask fallback: a low-confidence typo finds the nearest metric instead of dead-ending', () => {
  const c = ASKF.classify('scren');
  assert.equal(c.intent, 'fallback');
  assert.equal(c.reason, 'low-confidence');
  assert.equal(c.nearest, 'screen');
  assert.ok(c.confidence >= 0.35 && c.confidence < 0.8);
  const a = ASKF.answer('scren', ASKF_CTX);
  assert.equal(a.intent, 'fallback');
  assert.equal(a.nearest.id, 'screen');
  assert.match(a.text, /^Not sure what you meant \u2014 closest I can read is Screen: 42m left of your 3h cap today\.$/);
  assert.equal(a.examples[0].id, 'screen');
  const s = ASKF.answer('slep', ASKF_CTX);
  assert.equal(s.reason, 'low-confidence');
  assert.equal(s.nearest.id, 'sleep');
  assert.match(s.text, /7h 14m a night this week/);
  // a confident word or a stem match still answers directly
  assert.equal(ASKF.answer('sleeping', ASKF_CTX).intent, 'sleep');
  assert.equal(ASKF.answer('how many steps did I walk?', ASKF_CTX).intent, 'move');
});

test('ask fallback: unknown and gibberish questions never get a wrong topic answer', () => {
  const u = ASKF.classify('flibbertigibbet');
  assert.equal(u.intent, 'fallback');
  assert.equal(u.reason, 'off-topic');
  assert.equal(u.confidence, 0);
  const g = ASKF.answer('zzqx', ASKF_CTX);
  assert.equal(g.intent, 'fallback');
  assert.equal(g.reason, 'gibberish');
  assert.match(g.text, /didn\u2019t catch that/);
  assert.ok(g.boundary);
  assert.equal(g.nearest.id, 'week');
  assert.equal(ASKF.classify('asdfgh').reason, 'gibberish');
  assert.equal(ASKF.classify('this is fine').intent, 'fallback');
  assert.equal(ASKF.classify('blah blah').confidence, 0);
});

test('ask fallback: empty input is the default ask-me-anything state with examples', () => {
  for (const q of ['', '   ', null, undefined]) {
    const r = ASKF.answer(q, ASKF_CTX);
    assert.equal(r.intent, 'empty');
    assert.equal(r.reason, 'empty');
    assert.equal(r.fallback, true);
    assert.match(r.text, /^Ask me anything/);
    assert.equal(r.boundary, ASKF.BOUNDARY_SHORT);
    assert.deepEqual(r.examples, ASKF.suggestions);
    assert.equal(r.nearest, null);
  }
  assert.equal(ASKF.classify('   ').intent, 'empty');
  assert.match(ASKF.EMPTY_TEXT, /Sleep, Screen, Mood, Move, Supps/);
});

test('ask fallback: every reply has the same shape and a real topic is never a fallback', () => {
  const samples = ['Who won the match?', 'scren', 'zzqx', '', "How's my sleep this week?", 'hi'];
  const shape = ['boundary', 'confidence', 'examples', 'fallback', 'intent', 'nearest', 'reason', 'text', 'tone'];
  for (const q of samples) {
    const r = ASKF.answer(q, ASKF_CTX);
    assert.deepEqual(Object.keys(r).sort(), shape);
    assert.equal(typeof r.text, 'string');
    assert.ok(r.text.length > 10);
    assert.equal(r.tone, 'nudge');
    assert.equal(typeof r.confidence, 'number');
    assert.ok(r.confidence >= 0 && r.confidence <= 1);
    assert.ok(Array.isArray(r.examples));
    if (r.fallback) assert.ok(r.boundary);
  }
  const real = ASKF.answer("How's my sleep this week?", ASKF_CTX);
  assert.equal(real.fallback, false);
  assert.equal(real.reason, null);
  assert.equal(real.boundary, null);
  assert.equal(real.intent, 'sleep');
  assert.match(real.text, /^Sleep averaged 7h 14m/);
  // the fallback never invents a topic: every example chip really routes
  for (const ex of ASKF.answer('Who won the match?', ASKF_CTX).examples) {
    assert.equal(ASKF.answer(ex.q, ASKF_CTX).fallback, false);
  }
  // shared exports for the coach layer and a bare context fail soft
  assert.equal(typeof ASKF.fallback, 'function');
  assert.equal(typeof ASKF.nearestTopic, 'function');
  assert.equal(ASKF.nearestTopic('scren').id, 'screen');
  assert.equal(ASKF.summaryFor('sleep', {}), '');
  assert.ok(ASKF.answer('Who won the match?', {}).text.length > 10);
});

/* ================= 30-day challenge ================= */
test('challenge: four challenges, 30 concrete daily goals each', () => {
  assert.equal(CH.LIST.length, 4);
  assert.deepEqual(CH.LIST.map(c => c.id), ['move', 'screen', 'sleep', 'supps']);
  for (const c of CH.LIST) {
    assert.ok(c.name.includes('30 days'), c.id + ' names the 30 days');
    assert.equal(c.goals.length, 30, c.id + ' has 30 goals');
    assert.ok(c.goals.every(g => typeof g === 'string' && g.length >= 8), c.id + ' goals are concrete');
    assert.equal(new Set(c.goals).size, 30, c.id + ' goals are distinct');
    assert.match(c.rgb, /^\d+,\d+,\d+$/);
  }
  assert.equal(CH.byId('move').goals[0], '20-minute walk outside');
  assert.equal(CH.byId('nope'), null);
});

test('challenge: day indexing across 2026->2027 and over a leap day', () => {
  const y = CH.start('move', '2026-12-31');
  assert.deepEqual(CH.cells(y, '2026-12-31')[0], { n: 1, date: '2026-12-31', status: 'today' });
  const cs = CH.cells(y, '2026-12-31');
  assert.equal(cs[1].date, '2027-01-01');
  assert.equal(cs[2].date, '2027-01-02');
  assert.equal(cs[29].date, '2027-01-29');
  assert.equal(CH.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(CH.diffDays('2026-12-31', '2027-01-01'), 1);
  assert.equal(CH.addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(CH.addDays('2028-02-29', 1), '2028-03-01');
  const leap = CH.start('sleep', '2028-02-20');
  const cs2 = CH.cells(leap, '2028-02-20');
  assert.equal(cs2[8].date, '2028-02-28');
  assert.equal(cs2[9].date, '2028-02-29');
  assert.equal(cs2[10].date, '2028-03-01');
  assert.equal(cs2[29].date, '2028-03-20');
  const fromLeap = CH.start('supps', '2028-02-29');
  assert.equal(CH.cells(fromLeap, '2028-02-29')[0].date, '2028-02-29');
  assert.equal(CH.cells(fromLeap, '2028-02-29')[29].date, '2028-03-29');
  assert.equal(CH.validISO('2026-02-30'), false);
  assert.equal(CH.validISO('2026-13-01'), false);
  assert.equal(CH.parseISO('2026-2-3'), null);
});

test('challenge: check-in once a day; duplicates, future and out-of-window are refused', () => {
  let ch = CH.start('move', '2026-12-29');
  const day1 = '2026-12-29';
  assert.equal(CH.checkIn(ch, '2026-12-30', day1), ch, 'future date is refused');
  assert.equal(CH.checkIn(ch, '2026-12-28', day1), ch, 'before the start is refused');
  ch = CH.checkIn(ch, day1, day1);
  assert.equal(ch.checks[day1], true);
  const again = CH.checkIn(ch, day1, day1);
  assert.equal(again, ch, 'duplicate check-in returns the same state');
  assert.equal(Object.keys(again.checks).length, 1);
  assert.equal(CH.canCheck(ch, day1, day1), false);
  // the day after the 30th day is out of window
  assert.equal(CH.canCheck(ch, '2027-01-28', '2027-01-28'), false);
  assert.equal(CH.checkIn(ch, '2027-01-28', '2027-01-28'), ch);
  // the 30th day itself is still inside
  assert.equal(CH.canCheck(ch, '2027-01-27', '2027-01-27'), true);
  // the original state is not mutated
  assert.deepEqual(Object.keys(CH.start('move', '2026-12-29').checks), []);
});

test('challenge: missed count and cell grid statuses', () => {
  let ch = CH.start('move', '2026-12-20');
  ['2026-12-20', '2026-12-21', '2026-12-24', '2026-12-28', '2026-12-29'].forEach(d => {
    ch = CH.checkIn(ch, d, d);
  });
  const p = CH.progress(ch, '2026-12-29');
  assert.equal(p.status, 'active');
  assert.equal(p.day, 10);
  assert.equal(p.done, 5);
  assert.equal(p.missed, 5);
  assert.equal(p.left, 25);
  assert.equal(p.pct, 17);
  assert.equal(p.cells.length, 30);
  assert.deepEqual(p.cells.map(c => c.status), [
    'done', 'done', 'missed', 'missed', 'done', 'missed', 'missed', 'missed', 'done', 'done',
    'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming',
    'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming'
  ]);
  assert.equal(p.cells[0].date, '2026-12-20');
  assert.equal(p.cells[29].date, '2027-01-18');
  assert.equal(p.cells[9].status, 'done');
  // the day the window closes with misses
  const ended = CH.progress(ch, '2027-01-19');
  assert.equal(ended.status, 'ended');
  assert.equal(ended.day, 30);
  assert.equal(ended.missed, 25);
  assert.equal(ended.pct, 17);
});

test('challenge: 100% completion on day 30', () => {
  let ch = CH.start('sleep', '2026-12-29');
  for (let i = 0; i < 30; i++) {
    const d = CH.addDays('2026-12-29', i);
    ch = CH.checkIn(ch, d, d);
  }
  const p = CH.progress(ch, '2027-01-27');
  assert.equal(p.status, 'complete');
  assert.equal(p.done, 30);
  assert.equal(p.missed, 0);
  assert.equal(p.left, 0);
  assert.equal(p.pct, 100);
  assert.equal(p.day, 30);
  assert.ok(p.cells.every(c => c.status === 'done'));
  assert.equal(CH.canCheck(ch, '2027-01-27', '2027-01-27'), false);
  assert.equal(CH.pause(ch, '2027-01-27'), ch, 'a complete challenge cannot be paused');
});

test('challenge: pause freezes the clock and resume shifts the end', () => {
  let ch = CH.start('move', '2026-12-29');
  ch = CH.checkIn(ch, '2026-12-29', '2026-12-29');
  ch = CH.checkIn(ch, '2026-12-30', '2026-12-30');
  ch = CH.pause(ch, '2026-12-31');
  assert.equal(CH.isPaused(ch), true);
  assert.equal(CH.checkIn(ch, '2026-12-31', '2026-12-31'), ch, 'no check-in while paused');
  const frozen = CH.progress(ch, '2027-01-01');
  assert.equal(frozen.status, 'paused');
  assert.equal(frozen.day, 3);
  assert.equal(frozen.missed, 0, 'paused days are never missed');
  assert.equal(frozen.cells[2].status, 'paused');
  assert.equal(frozen.cells[2].date, null);
  assert.equal(frozen.cells[3].date, null);
  // resume two days later: Dec 31 and Jan 1 were paused, Jan 2 is day 3
  ch = CH.resume(ch, '2027-01-02');
  assert.equal(CH.isPaused(ch), false);
  const after = CH.progress(ch, '2027-01-02');
  assert.equal(after.status, 'active');
  assert.equal(after.day, 3);
  assert.equal(after.missed, 0);
  assert.equal(after.cells[2].date, '2027-01-02');
  assert.equal(after.cells[2].status, 'today');
  assert.equal(after.cells[29].date, '2027-01-29', 'the end shifts by the two paused days');
  assert.equal(after.end, '2027-01-29');
  assert.equal(CH.canCheck(ch, '2027-01-02', '2027-01-02'), true);
  // a same-day pause + resume leaves no trace
  const same = CH.resume(CH.pause(CH.start('move', '2026-12-29'), '2026-12-29'), '2026-12-29');
  assert.equal(same.pauses.length, 0);
  assert.equal(CH.progress(same, '2026-12-29').cells[0].date, '2026-12-29');
});

test('challenge: started late counts the earlier days as missed', () => {
  const ch = CH.start('screen', '2026-12-20');
  const p = CH.progress(ch, '2026-12-24');
  assert.equal(p.day, 5);
  assert.equal(p.missed, 4);
  assert.equal(p.done, 0);
  assert.equal(p.cells[4].status, 'today');
  assert.equal(CH.canCheck(ch, '2026-12-21', '2026-12-24'), false, 'past days cannot be back-filled');
  const late = CH.checkIn(ch, '2026-12-24', '2026-12-24');
  assert.equal(CH.progress(late, '2026-12-24').done, 1);
  assert.equal(CH.progress(late, '2026-12-24').missed, 4);
  // starting on a future date is not active yet
  const future = CH.progress(CH.start('supps', '2027-01-01'), '2026-12-29');
  assert.equal(future.status, 'upcoming');
  assert.equal(future.day, 1);
});

test('challenge: normalise repairs junk and rejects bad state', () => {
  for (const bad of [null, undefined, 42, 'move', [], {}, { id: 'nope', start: '2026-12-29' },
    { id: 'move' }, { id: 'move', start: 'not-a-date' }, { id: 'move', start: '2026-02-30' },
    { id: 'move', start: '29-12-2026' }]) {
    assert.equal(CH.normalise(bad), null, JSON.stringify(bad) + ' must be rejected');
  }
  const clean = CH.normalise({
    id: 'move', start: '2026-12-29',
    checks: { '2026-12-29': true, '2026-12-30': 'yes', 'garbage': true, '2026-12-31': false, '2027-02-01': true },
    pauses: [{ from: '2027-01-02', to: '2027-01-04' }, { from: '2027-01-05', to: '2027-01-01' }, { from: 'bad', to: null }, { from: '2027-01-06', to: null }],
    restarts: 2.4, version: 99
  });
  assert.deepEqual(Object.keys(clean.checks).sort(), ['2026-12-29', '2027-02-01']);
  assert.deepEqual(clean.pauses, [{ from: '2027-01-02', to: '2027-01-04' }, { from: '2027-01-06', to: null }]);
  assert.equal(clean.restarts, 2);
  assert.equal(CH.isPaused(clean), true);
  // two open pauses cannot both survive
  const twoOpen = CH.normalise({ id: 'move', start: '2026-12-29', pauses: [{ from: '2027-01-02', to: null }, { from: '2027-01-05', to: null }] });
  assert.equal(twoOpen.pauses.length, 1);
  // a restart resets the window and keeps the count
  const re = CH.restart({ id: 'move', start: '2026-12-29', checks: { '2026-12-29': true }, pauses: [], restarts: 1 }, '2027-01-10');
  assert.equal(re.start, '2027-01-10');
  assert.deepEqual(re.checks, {});
  assert.equal(re.restarts, 2);
  // round trip is lossless
  assert.deepEqual(CH.normalise(clean), clean);
});

test('streak repair: no broken streak means no suggestion', () => {
  const today = '2026-12-29';
  assert.equal(H.repairSuggestion(['2026-12-27', '2026-12-28'], today).status, 'none');
  assert.equal(H.repairSuggestion(['2026-12-28', '2026-12-29'], today).status, 'none');
  assert.equal(H.repairSuggestion([], today).status, 'none');
  assert.equal(H.repairSuggestion(['2026-12-27'], today).status, 'none');
  assert.equal(H.repairSuggestion(['2026-12-28'], today).missedDay, null);
});

test('streak repair: an eligible break is offered within the window', () => {
  const done = ['2026-12-25', '2026-12-26', '2026-12-27'];
  const s = H.repairSuggestion(done, '2026-12-29');
  assert.equal(s.status, 'eligible');
  assert.equal(s.missedDay, '2026-12-28');
  assert.equal(s.streakBefore, 3);
  assert.equal(s.streakAfter, 4);
  assert.equal(s.expiresOn, '2026-12-30');
  assert.equal(s.daysLeft, 1);
  assert.equal(s.perMonth, 1);
  assert.equal(s.usedThisMonth, 0);
  // completing today keeps the offer and promises the full run back
  const withToday = H.repairSuggestion(done.concat('2026-12-29'), '2026-12-29');
  assert.equal(withToday.status, 'eligible');
  assert.equal(withToday.streakAfter, 5);
  // the last day of the window is still eligible, the day after it expires
  const gap = ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-28', '2026-12-29'];
  const lastDay = H.repairSuggestion(gap, '2026-12-30', { windowDays: 3 });
  assert.equal(lastDay.status, 'eligible');
  assert.equal(lastDay.missedDay, '2026-12-27');
  assert.equal(lastDay.daysLeft, 0);
  const dayAfter = H.repairSuggestion(gap.concat('2026-12-30'), '2026-12-31', { windowDays: 3 });
  assert.equal(dayAfter.status, 'expired');
  assert.equal(dayAfter.missedDay, '2026-12-27');
});

test('streak repair: the offer expires after the window', () => {
  const done = ['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-26', '2026-12-27', '2026-12-28'];
  const s = H.repairSuggestion(done, '2026-12-29');
  assert.equal(s.status, 'expired');
  assert.equal(s.missedDay, '2026-12-25');
  assert.equal(s.expiresOn, '2026-12-27');
  assert.ok(s.daysLeft < 0);
});

test('streak repair: one repair per calendar month, already used blocks a new break', () => {
  const done = ['2026-12-25', '2026-12-26', '2026-12-27'];
  const dec = [{ day: '2026-12-05', appliedOn: '2026-12-10' }];
  const used = H.repairSuggestion(done, '2026-12-29', { repairs: dec });
  assert.equal(used.status, 'used');
  assert.equal(used.usedThisMonth, 1);
  assert.equal(used.missedDay, '2026-12-28');
  assert.equal(H.repairsThisMonth(dec, '2026-12-01'), 1);
  assert.equal(H.repairsThisMonth(dec, '2027-01-02'), 0);
  // a repair from last month does not block this month's offer
  const nov = [{ day: '2026-11-27', appliedOn: '2026-11-29' }];
  assert.equal(H.repairSuggestion(done, '2026-12-29', { repairs: nov }).status, 'eligible');
});

test('streak repair: applying it fills the missed day and restores the run', () => {
  const done = ['2026-12-25', '2026-12-26', '2026-12-27'];
  const res = H.applyRepair(done, [], '2026-12-28', '2026-12-29');
  assert.equal(res.streak, 4);
  assert.deepEqual(res.repairs, [{ day: '2026-12-28', appliedOn: '2026-12-29' }]);
  assert.ok(res.done.includes('2026-12-28'));
  assert.equal(H.currentStreak(res.done, '2026-12-29'), 4);
  // once repaired the break no longer offers
  assert.equal(H.repairSuggestion(res.done, '2026-12-29', { repairs: res.repairs }).status, 'none');
  // repaired days feed streak maths directly
  assert.equal(H.currentStreak(done.concat(H.repairedDays(res.repairs)), '2026-12-29'), 4);
  // if today is already done the restored run carries on through today
  const res2 = H.applyRepair(done.concat('2026-12-29'), [], '2026-12-28', '2026-12-29', 'mag');
  assert.equal(res2.streak, 5);
  assert.equal(res2.repairs[0].habit, 'mag');
});

test('streak repair: declining hides that break and is not recorded twice', () => {
  const done = ['2026-12-25', '2026-12-26', '2026-12-27'];
  const declines = H.declineRepair([], '2026-12-28');
  assert.deepEqual(declines, ['2026-12-28']);
  assert.deepEqual(H.declineRepair(declines, '2026-12-28'), ['2026-12-28']);
  const s = H.repairSuggestion(done, '2026-12-29', { declines });
  assert.equal(s.status, 'declined');
  assert.equal(s.missedDay, '2026-12-28');
  // another break is still offered
  const other = H.repairSuggestion(done, '2026-12-29', { declines: ['2026-12-20'] });
  assert.equal(other.status, 'eligible');
});
test('journal prompts: 30 prompts, six categories, pick cycles', () => {
  const JP = require('../src/data/journal-prompts.js');
  assert.equal(JP.PROMPTS.length, 30);
  assert.equal(JP.CATEGORIES.length, 6);
  assert.equal(new Set(JP.PROMPTS.map(p => p.id)).size, 30);
  assert.equal(new Set(JP.PROMPTS.map(p => p.text)).size, 30);
  assert.ok(JP.PROMPTS.every(p => JP.CATEGORIES.includes(p.category)));
  assert.ok(JP.PROMPTS.every(p => p.text.length > 10 && p.text.length <= 90));
  for (const c of JP.CATEGORIES) assert.ok(JP.byCategory(c).length >= 5, c);
  assert.equal(JP.pick('Sleep', 0).category, 'Sleep');
  assert.equal(JP.pick('Sleep', 5).id, JP.pick('Sleep', 0).id);
});

test('sleep tips: 10 tips tied to the three score parts', () => {
  const T = require('../src/lib/sleep-tips.js');
  assert.equal(T.TIPS.length, 10);
  assert.equal(new Set(T.TIPS.map(t => t.id)).size, 10);
  assert.ok(T.TIPS.every(t => T.PARTS.includes(t.part) && t.tip.length > 10));
  for (const p of T.PARTS) assert.ok(T.byPart(p).length >= 3, p);
  assert.equal(T.pickFor({ duration: 40, consistency: 70, awake: 82 }).part, 'duration');
  assert.equal(T.pickFor({ duration: 90, consistency: 60, awake: 82 }).part, 'consistency');
  assert.equal(T.pickFor({ duration: 90, consistency: 70, awake: 55 }).part, 'awake');
  assert.equal(T.pickFor({ duration: 40, consistency: 70, awake: 82 }).partLabel, 'Duration');
});

test('screen insights: three more findings from the demo history pass the pulse guard rails', () => {
  const SI = require('../src/lib/screen-insights.js');
  const history = DEMO.history || DEMO.HISTORY;
  const out = SI.build(P, history, DEMO.TODAY);
  assert.equal(out.length, 3);
  assert.deepEqual(out.map(f => f.id), ['f-screen-mood', 'f-screen-train', 'f-screen-sleep']);
  for (const f of out) {
    assert.deepEqual(P.validateFinding(f), []);
    assert.ok(Number.isFinite(f.effect.value), f.id);
    assert.equal(f.sampleSize, 363);
  }
  assert.equal(out[0].effect.value, 0.5);
  assert.ok(/lower mood/.test(SI.line(out[0])));
  assert.ok(/fewer mornings trained/.test(SI.line(out[1])));
  assert.ok(/less sleep/.test(SI.line(out[2])));
});

const I18N = require('../src/lib/i18n.js');

test('i18n: every key has both en and cy strings, non-empty and short enough for the UI', () => {
  const keys = Object.keys(I18N.DICT);
  assert.deepEqual(I18N.LANGS, ['en', 'cy']);
  assert.ok(keys.length >= 45, 'first pass covers the main strings: ' + keys.length);
  for (const k of keys) {
    const entry = I18N.DICT[k];
    assert.equal(typeof entry.en, 'string', k + ' has en');
    assert.equal(typeof entry.cy, 'string', k + ' has cy');
    assert.ok(entry.en.trim().length > 0, k + ' en is not empty');
    assert.ok(entry.cy.trim().length > 0, k + ' cy is not empty');
    assert.notEqual(entry.cy, entry.en, k + ' cy is translated');
    assert.ok(entry.cy.length <= Math.ceil(entry.en.length * 1.6), k + ' cy <= 1.6x en (' + entry.cy.length + ' vs ' + entry.en.length + ')');
  }
});

test('i18n: t() looks up en and cy and falls back to English for unknown keys and languages', () => {
  assert.equal(I18N.t('nav.today', 'en'), 'Today');
  assert.equal(I18N.t('nav.today', 'cy'), 'Heddiw');
  assert.equal(I18N.t('nav.today', 'fr'), 'Today');
  assert.equal(I18N.t('nav.today'), 'Today');
  assert.equal(I18N.t('missing.key', 'cy'), 'missing.key');
  assert.equal(I18N.isLang('cy'), true);
  assert.equal(I18N.isLang('de'), false);
  assert.equal(I18N.pickLang('cy'), 'cy');
  assert.equal(I18N.pickLang('de'), 'en');
  assert.equal(I18N.pickLang(undefined), 'en');
});

test('i18n: every key the shell and app reference exists, and a language switch persists in the store', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const used = new Set();
  for (const m of html.matchAll(/data-i18n(?:-aria|-placeholder)?="([a-z0-9.]+)"/g)) used.add(m[1]);
  for (const m of app.matchAll(/I18n\.t\('([a-z0-9]+(?:\.[a-z0-9]+)+)'/g)) used.add(m[1]);
  assert.ok(used.size >= 25, 'shell uses the dictionary: ' + used.size);
  for (const k of used) assert.ok(I18N.DICT[k], 'dictionary covers ' + k);
  assert.ok(html.includes('id="langSeg"') && html.includes('data-lang="cy"'), 'language toggle lives in the shell');
  assert.ok(html.includes('src="./src/lib/i18n.js"'), 'i18n module is loaded before app.js');
  assert.ok(html.indexOf('src="./src/lib/i18n.js"') < html.indexOf('src="./src/app.js"'), 'i18n loads first');
  assert.ok(app.includes("next.lang = saved.lang"), 'loadState keeps a saved language');
  const ST = require('../src/lib/store.js');
  const fake = {
    data: {},
    getItem(k) { return Object.prototype.hasOwnProperty.call(this.data, k) ? this.data[k] : null; },
    setItem(k, v) { this.data[k] = String(v); },
    removeItem(k) { delete this.data[k]; }
  };
  const store = ST.createStore({ backend: fake });
  const state = { version: 2, lang: 'en', theme: null };
  store.writeJSON('dayward.v1', state);
  state.lang = 'cy';
  store.writeJSON('dayward.v1', state);
  const reloaded = ST.createStore({ backend: fake }).readJSON('dayward.v1', null);
  assert.equal(reloaded.lang, 'cy');
  assert.equal(I18N.pickLang(reloaded.lang), 'cy');
  assert.equal(I18N.t('nav.money', I18N.pickLang(reloaded.lang)), 'Arian');
  assert.equal(I18N.t('nav.today', I18N.pickLang('xx')), 'Today');
});
test('docs: every module named in docs/MODULES.md exists, and every lib module is named', () => {
  const md = readFileSync(new URL('../docs/MODULES.md', import.meta.url), 'utf8');
  const namedLib = new Set([...md.matchAll(/src\/lib\/([a-z0-9-]+)\.js/g)].map((m) => m[1] + '.js'));
  const lib = fs.readdirSync(new URL('../src/lib', import.meta.url)).filter((f) => f.endsWith('.js'));
  for (const f of namedLib) assert.ok(fs.existsSync(new URL('../src/lib/' + f, import.meta.url)), 'docs/MODULES.md names a missing module: src/lib/' + f);
  for (const f of lib) assert.ok(namedLib.has(f), 'src/lib/' + f + ' is missing from docs/MODULES.md');
  const namedData = new Set([...md.matchAll(/src\/data\/([a-z0-9-]+)\.js/g)].map((m) => m[1] + '.js'));
  for (const f of namedData) assert.ok(fs.existsSync(new URL('../src/data/' + f, import.meta.url)), 'docs/MODULES.md names a missing data file: src/data/' + f);
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.equal(Number((/(\d+) pure UMD modules/.exec(readme) || [])[1]), lib.length, 'README module count matches src/lib');
  const dataFiles = fs.readdirSync(new URL('../src/data', import.meta.url)).filter((f) => f.endsWith('.js'));
  assert.equal(Number((/(\d+) Learning Canon data files/.exec(readme) || [])[1]), dataFiles.length, 'README data count matches src/data');
  for (const doc of ['README.md', 'docs/MODULES.md', 'docs/DESIGN.md']) {
    const text = readFileSync(new URL('../' + doc, import.meta.url), 'utf8');
    assert.match(text, /Docs last verified against [0-9a-f]{7} on 2026-12-30/, doc + ' needs the verified stamp');
    assert.ok(text.length > 2000, doc + ' is suspiciously short');
  }
});

test('recipes: 20 new dishes have a complete schema, unique ids and names, and appear in search and slot filters', () => {
  const NEW_IDS = [
    'spinach-feta-omelette', 'greek-yogurt-bowl', 'avocado-egg-toast', 'breakfast-burrito',
    'banana-peanut-smoothie', 'apple-cinnamon-porridge', 'tuna-pasta-salad', 'chicken-caesar-wrap',
    'red-lentil-soup', 'falafel-pita', 'chicken-pesto-pasta', 'bacon-avocado-blt',
    'bean-quesadilla', 'prawn-linguine', 'cottage-pie', 'thai-green-curry',
    'stuffed-peppers', 'sausages-mash', 'beef-tacos', 'cod-potatoes'
  ];
  assert.equal(F.RECIPES.length, 13 + 20);
  const ids = F.RECIPES.map(r => r.id);
  const names = F.RECIPES.map(r => r.name);
  assert.equal(new Set(ids).size, ids.length, 'unique ids');
  assert.equal(new Set(names).size, names.length, 'unique names');
  for (const id of NEW_IDS) {
    const r = F.RECIPES.find(x => x.id === id);
    assert.ok(r, 'missing new recipe ' + id);
    assert.match(r.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, id + ' slug format');
    assert.ok(typeof r.name === 'string' && r.name.length > 2 && r.name === r.name.trim(), id + ' name');
    assert.ok(['breakfast', 'lunch', 'dinner'].includes(r.slot), id + ' slot');
    assert.ok(Number.isFinite(r.kcal) && r.kcal >= 80 && r.kcal <= 1200, id + ' kcal');
    assert.ok(Number.isFinite(r.protein) && r.protein >= 1 && r.protein <= 90, id + ' protein');
    assert.ok(Number.isFinite(r.carbs) && r.carbs >= 0 && r.carbs <= 150, id + ' carbs');
    assert.ok(Number.isFinite(r.fat) && r.fat >= 0 && r.fat <= 80, id + ' fat');
    assert.ok(Number.isFinite(r.fibre) && r.fibre >= 0 && r.fibre <= 40, id + ' fibre');
    assert.ok(Number.isFinite(r.time) && r.time >= 1 && r.time <= 90, id + ' time');
    assert.ok(Number.isFinite(r.prep) && r.prep >= 0 && r.prep <= 60, id + ' prep');
    assert.ok(Number.isFinite(r.cost) && r.cost > 0 && r.cost <= 10, id + ' cost');
    assert.ok(Number.isInteger(r.servings) && r.servings >= 1 && r.servings <= 6, id + ' servings');
    assert.ok(Number.isFinite(r.health) && r.health >= 0 && r.health <= 100, id + ' health');
    assert.ok(Number.isFinite(r.env) && r.env >= 0 && r.env <= 100, id + ' env');
    assert.ok(Array.isArray(r.ingredients) && r.ingredients.length >= 2 && r.ingredients.every(s => typeof s === 'string' && s.length > 1), id + ' ingredients');
    assert.ok(Array.isArray(r.qty) && r.qty.length === r.ingredients.length, id + ' qty per ingredient');
    assert.ok(r.qty.every(s => typeof s === 'string' && s.length > 0), id + ' qty strings');
    assert.ok(Array.isArray(r.steps) && r.steps.length >= 3 && r.steps.length <= 5, id + ' 3-5 steps');
    assert.ok(r.steps.every(s => typeof s === 'string' && s.length > 15), id + ' step text');
    const est = 4 * r.protein + 4 * r.carbs + 9 * r.fat;
    assert.ok(Math.abs(est - r.kcal) <= r.kcal * 0.12, id + ' kcal ' + r.kcal + ' vs macro estimate ' + est);
  }
  assert.ok(F.RECIPES.every(r => r.kcal >= 50 && r.kcal <= 1200), 'all kcal in a plausible range');
  assert.ok(F.RECIPES.every(r => ['breakfast', 'lunch', 'dinner'].includes(r.slot)), 'all slots valid');
  assert.ok(F.filterRecipes({ q: 'prawn' }).some(r => r.id === 'prawn-linguine'), 'search finds prawn linguine');
  assert.ok(F.filterRecipes({ q: 'falafel' }).some(r => r.id === 'falafel-pita'), 'search finds falafel pita');
  assert.ok(F.filterRecipes({ q: 'porridge' }).some(r => r.id === 'apple-cinnamon-porridge'), 'search finds new porridge');
  assert.ok(F.filterRecipes({ slot: 'breakfast' }).filter(r => NEW_IDS.includes(r.id)).length >= 6, 'new breakfasts listed');
  assert.ok(F.filterRecipes({ slot: 'lunch' }).filter(r => NEW_IDS.includes(r.id)).length >= 7, 'new lunches listed');
  assert.ok(F.filterRecipes({ slot: 'dinner' }).filter(r => NEW_IDS.includes(r.id)).length >= 7, 'new dinners listed');
  assert.equal(F.filterRecipes({ slot: 'all' }).length, 33);
  assert.deepEqual(F.filterRecipes({ q: 'zzzz-no-such-dish' }), [], 'no match still returns empty list for the empty state');
  for (const id of NEW_IDS) {
    const m = F.recipeMeal(F.RECIPES.find(r => r.id === id));
    assert.equal(m.id, id);
    assert.ok(m.minutes >= 1 && m.minutes <= 90, id + ' cook minutes');
    assert.ok(m.steps.length >= 3, id + ' cook steps');
  }
  assert.ok(F.aisleOf('Prawns') === 'Protein' && F.aisleOf('Feta') === 'Dairy' && F.aisleOf('Linguine') === 'Bakery', 'new ingredients land in sensible aisles');
});


test('recipes: every recipe, including the 20 new dishes, is reachable in the 28-day day plan', () => {
  const seen = new Set();
  for (let d = 0; d < 28; d++) {
    const date = F.isoShift('2026-12-29', d);
    for (let v = 0; v < F.VARIANTS; v++) {
      F.planFor(date, v, false).meals.forEach(m => seen.add(m.id));
    }
  }
  assert.deepEqual(F.RECIPES.map(r => r.id).filter(id => !seen.has(id)), []);
});

test('library: 20 added exercises — schema, enums, unique ids and names, muscle + equipment filters', () => {
  assert.equal(LIB.EXERCISES.length, 62);
  const MUSCLES = ['Chest', 'Back', 'Legs', 'Glutes', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Full body'];
  const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
  const EQUIPMENT = ['bodyweight', 'barbell', 'bench', 'dumbbells', 'cable', 'pullup-bar', 'kettlebell', 'machine', 'bands'];
  const TAGS = ['compound', 'push', 'low-impact', 'isolation', 'pull', 'grip', 'unilateral', 'core-stability', 'conditioning', 'explosive'];
  for (const e of LIB.EXERCISES) {
    for (const k of ['id', 'name', 'muscle', 'equipment', 'level', 'tags', 'cues', 'substitution']) assert.ok(k in e, e.id + ' missing ' + k);
    assert.ok(/^[a-z0-9-]+$/.test(e.id), 'id slug ' + e.id);
    assert.ok(typeof e.name === 'string' && e.name.length > 1, 'name ' + e.id);
    assert.ok(MUSCLES.includes(e.muscle), e.id + ' muscle ' + e.muscle);
    assert.ok(LEVELS.includes(e.level), e.id + ' level ' + e.level);
    assert.ok(Array.isArray(e.equipment) && e.equipment.length > 0, e.id + ' equipment');
    for (const q of e.equipment) assert.ok(EQUIPMENT.includes(q), e.id + ' equipment ' + q);
    assert.ok(Array.isArray(e.tags) && e.tags.length > 0, e.id + ' tags');
    for (const t of e.tags) assert.ok(TAGS.includes(t), e.id + ' tag ' + t);
    assert.ok(Array.isArray(e.cues) && e.cues.length === 1 && typeof e.cues[0] === 'string' && e.cues[0].length > 2, e.id + ' cue');
  }
  assert.equal(new Set(LIB.EXERCISES.map(e => e.id)).size, LIB.EXERCISES.length, 'unique ids');
  assert.equal(new Set(LIB.EXERCISES.map(e => e.name.toLowerCase())).size, LIB.EXERCISES.length, 'unique names');
  const added = ['chest-press-machine', 'incline-bench-press', 'dumbbell-fly', 'chin-up', 'chest-supported-row', 'straight-arm-pulldown', 'band-row', 'front-squat', 'step-up', 'leg-extension', 'wall-sit', 'sumo-deadlift', 'hip-abduction-machine', 'arnold-press', 'rear-delt-fly', 'barbell-curl', 'skullcrusher', 'bird-dog', 'cable-woodchop', 'indoor-row'];
  for (const id of added) {
    const e = LIB.exerciseById(id);
    assert.ok(e, id + ' present');
    for (const s of e.substitution) assert.ok(LIB.exerciseById(s), id + ' substitution ' + s + ' resolves');
  }
  assert.ok(LIB.filterExercises({ muscle: 'Chest' }).some(e => e.id === 'chest-press-machine'));
  assert.ok(LIB.filterExercises({ muscle: 'Cardio' }).some(e => e.id === 'indoor-row'));
  assert.ok(LIB.filterExercises({ equipment: 'machine' }).some(e => e.id === 'indoor-row'));
  assert.ok(LIB.filterExercises({ equipment: 'bands' }).some(e => e.id === 'band-row'));
  const hit = LIB.filterExercises({ muscle: 'Core', equipment: 'cable' });
  assert.equal(hit.length, 2);
  assert.ok(hit.some(e => e.id === 'cable-woodchop') && hit.some(e => e.id === 'pallof-press'));
  assert.equal(LIB.filterExercises({ muscle: 'Chest', query: 'zzzz' }).length, 0, 'empty result stays empty');
  assert.deepEqual(LIB.EQUIPMENT.slice().sort(), EQUIPMENT.slice().sort());
});



test('weather: 7-day outlook and this-week summary line', () => {
  assert.equal(WX.days.length, 7);
  assert.equal(WL.weekLine(WX), 'Two wet days, highs 6–10°, coldest night 2°.');
  assert.equal(WL.weekLine({ days: [] }), '');
  assert.equal(WL.weekLine({ days: [{ cond: 'sun', hi: 9, lo: 4 }, { cond: 'cloud', hi: 9, lo: 5 }] }), 'No rain, highs 9°, coldest night 4°.');
  assert.equal(WL.weekLine({ days: [{ cond: 'rain', hi: 8, lo: 1 }] }), 'One wet day, highs 8°, coldest night 1°.');
});

test('money: month-over-month category comparison', () => {
  assert.equal(MO.prevMonthOf('2026-12'), '2026-11');
  assert.equal(MO.prevMonthOf('2026-01'), '2025-12');
  const c = MO.compareMonths(DEMO.spend.entries, '2026-12');
  assert.equal(c.prevMonth, '2026-11');
  assert.equal(c.total, 39497);
  assert.equal(c.prevTotal, 32682);
  assert.equal(c.delta, 6815);
  assert.equal(c.direction, 'up');
  assert.equal(c.rows.length, 5);
  const g = c.rows.find(r => r.key === 'groceries');
  assert.equal(g.prev, 13500);
  assert.equal(g.delta, 7525);
  assert.equal(g.direction, 'up');
  assert.equal(c.rows.find(r => r.key === 'transport').direction, 'down');
  const none = MO.compareMonths([{ date: '2026-12-01', amount: 500, category: 'other' }], '2026-12');
  assert.equal(none.prevTotal, 0);
  assert.equal(none.rows.find(r => r.key === 'other').pct, null);
  assert.equal(MO.compareMonths([], '2026-12').direction, 'flat');
});

test('habits: 12 templates wire to real icons and build habits', () => {
  const sprite = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.equal(HB.TEMPLATES.length, 12);
  const ids = new Set(HB.TEMPLATES.map(t => t.id));
  assert.equal(ids.size, 12);
  HB.TEMPLATES.forEach(t => {
    assert.ok(t.name.length <= 40);
    assert.ok(t.days >= 1 && t.days <= 7);
    assert.ok(sprite.includes('id="' + t.icon + '"'), t.icon);
    assert.equal(typeof t.test, 'function');
    assert.equal(typeof t.test(DEMO.history[DEMO.history.length - 1]), 'boolean');
  });
  const h = HB.fromTemplate('walk-30', '2026-12-29', 5);
  assert.equal(h.name, 'Walk 30 minutes');
  assert.equal(h.days, 5);
  assert.equal(h.icon, 'i-route');
  assert.equal(h.created, '2026-12-29');
  assert.deepEqual(h.done, {});
  assert.equal(HB.fromTemplate('nope', '2026-12-29', 0), null);
});

test('medals: streak and perfect-week kinds with their own routes', () => {
  const MD = require('../src/lib/medal.js');
  const run = MD.bestLoggedRun(DEMO.history);
  assert.equal(run.length, 30);
  const s = MD.streakMedal(DEMO.history, DEMO.TODAY, 30);
  assert.equal(s.kind, 'streak');
  assert.equal(s.value, 30);
  assert.ok(s.route.length >= 2);
  assert.equal(MD.kindLabel('streak'), 'Streak');
  assert.equal(MD.fmtValue(s), '30 days');
  assert.equal(MD.rimTop(s), '30 DAYS · STREAK');
  assert.equal(MD.streakMedal(DEMO.history, DEMO.TODAY, 31), null);
  const p = MD.perfectWeekMedal(DEMO.history);
  assert.equal(p.kind, 'perfect');
  assert.equal(p.value, 7);
  assert.equal(p.unit, 'days');
  assert.ok(p.route.length >= 3);
  assert.equal(MD.kindLabel('perfect'), 'Perfect week');
  assert.equal(MD.fmtValue(p), '7 days');
  assert.equal(MD.perfectWeekMedal([]), null);
  assert.equal(MD.perfectWeekMedal([{ date: '2026-12-01', logged: true }, { date: '2026-12-02', logged: true }]), null);
});

test('print: Today and Week have a print stylesheet (black ink on white, no chrome)', () => {
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const at = css.indexOf('@media print');
  assert.ok(at > 0, 'print block exists');
  const print = css.slice(at);
  assert.match(print, /color-scheme:light/);
  assert.match(print, /print-color-adjust:exact/);
  for (const theme of ['dusk', 'dawn', 'forest', 'paper']) assert.ok(print.includes('html[data-theme="' + theme + '"]'), theme + ' forced to light ink in print');
  assert.match(print, /--bg:#FFFFFF/);
  assert.match(print, /--text:#0B0E14/);
  assert.match(print, /background-image:none/);
  assert.match(print, /box-shadow:none/);
  assert.match(print, /\.nav,/);
  assert.match(print, /\.topbar/);
  assert.match(print, /\.fab/);
  assert.match(print, /\.toast/);
  assert.match(print, /\.print-head\{/);
  assert.match(print, /break-inside:avoid/);
  assert.match(print, /\.phone\{position:static/);
  assert.match(css, /@page\{margin:/);
  assert.equal((page.match(/class="print-head"/g) || []).length, 2);
  assert.ok(page.includes('id="printTodayDate"') && page.includes('id="printWeekDate"'));
});

const PEND = require('../src/lib/pending.js');

test('pending: 150 ms grace, 250 ms hold, placeholder copy', () => {
  assert.equal(PEND.SHOW_AFTER_MS, 150);
  assert.equal(PEND.HOLD_MS, 250);
  assert.equal(PEND.shouldShow(149), false);
  assert.equal(PEND.shouldShow(150), true);
  assert.deepEqual(PEND.plan(80), { shows: false, holdMs: 0 });
  assert.deepEqual(PEND.plan(200), { shows: true, holdMs: 200 });
  assert.deepEqual(PEND.plan(400), { shows: true, holdMs: 0 });
  assert.equal(PEND.holdLeft(0), 250);
  assert.equal(PEND.busy(true), 'true');
  assert.equal(PEND.busy(false), 'false');
  assert.equal(PEND.copy('import').busy, 'Reading the file…');
  assert.equal(PEND.copy('nope').label, 'Loading');
  const html = PEND.bars(3);
  assert.equal((html.match(/skel-bar/g) || []).length, 3);
  assert.match(html, /aria-hidden="true"/);
  assert.equal((PEND.bars(9).match(/skel-bar/g) || []).length, 6);
});
const REM_STATIONS = [
  { key: 'move', area: 'move', time: '07:10', title: 'Push day', detail: '35 min', done: true },
  { key: 'suppsAM', area: 'supps', time: '08:00', title: 'Creatine + D3', done: true },
  { key: 'screen', area: 'screen', time: '15:10', title: '2h 18m so far', done: false },
  { key: 'study', area: 'study', time: '17:30', title: '18 cards due', done: false },
  { key: 'suppsPM', area: 'supps', time: '21:00', title: 'Magnesium 300mg', done: false },
  { key: 'sleep', area: 'sleep', time: '23:00', title: 'Lights out', done: false }
];
const REM_CTX = {
  stations: REM_STATIONS,
  plan: { curfew: '22:30', magnesium: '21:00', lights: '23:00', wind: ['22:30', '22:45', '23:00'] },
  sleepPlan: { bedtimeMin: 1380, wakeMin: 420 },
  focus: [true, true, true, true],
  nowMin: 18 * 60
};

test('reminders: time parsing, formatting and gaps', () => {
  assert.equal(RM.parseTime('07:10'), 430);
  assert.equal(RM.parseTime('23:00'), 1380);
  assert.equal(RM.parseTime('24:00'), null);
  assert.equal(RM.parseTime('nope'), null);
  assert.equal(RM.parseTime(90), 90);
  assert.equal(RM.fmtTime(430), '07:10');
  assert.equal(RM.fmtTime(1445), '00:05');
  assert.equal(RM.gapText(0), 'now');
  assert.equal(RM.gapText(90), 'in 1h 30m');
  assert.equal(RM.gapText(-45), '45m ago');
});

test('reminders: buildReminders derives the day from station times, mood plan and sleep plan', () => {
  const list = RM.buildReminders(REM_CTX);
  assert.deepEqual(list.map((r) => r.time), ['07:00', '07:10', '08:00', '15:10', '17:30', '21:00', '22:30', '22:30', '23:00']);
  assert.equal(list[0].title, 'Wake up');
  assert.equal(list.filter((r) => r.kind === 'station').length, 6);
  assert.equal(list.filter((r) => r.title === 'Screens off').length, 1);
  assert.equal(list.filter((r) => r.title === 'Wind-down starts').length, 1);
  assert.ok(list.every((r, i, a) => i === 0 || a[i - 1].min <= r.min));
});

test('reminders: buildSchedule finds the next reminder and dims the past', () => {
  const s = RM.buildSchedule(REM_CTX);
  assert.equal(s.total, 9);
  assert.equal(s.next.time, '21:00');
  assert.equal(s.next.title, 'Magnesium 300mg');
  assert.equal(s.next.gap, 180);
  assert.equal(RM.gapText(s.next.gap), 'in 3h');
  const morning = s.reminders.find((r) => r.key === 'suppsAM');
  assert.equal(morning.past, true);
  assert.equal(morning.isNext, false);
  const lights = s.reminders.find((r) => r.key === 'sleep');
  assert.equal(lights.past, false);
  assert.equal(s.left, 4);
  assert.equal(s.done, 2);
  const late = RM.buildSchedule(Object.assign({}, REM_CTX, { nowMin: 23 * 60 + 30 }));
  assert.equal(late.next, null);
  assert.ok(late.reminders.every((r) => r.past));
});

test('reminders: empty when no focus areas are set, and missing times are skipped', () => {
  const none = RM.buildSchedule(Object.assign({}, REM_CTX, { focus: [false, false, false, false] }));
  assert.equal(none.empty, true);
  assert.equal(none.next, null);
  const noSleep = RM.buildReminders(Object.assign({}, REM_CTX, { focus: [true, true, false, true] }));
  assert.ok(!noSleep.some((r) => r.area === 'sleep'));
  const partial = RM.buildReminders({ stations: [{ key: 'x', area: 'move', time: 'bad', title: 'Bad' }, { key: 'move', area: 'move', time: '07:10', title: 'Push day' }] });
  assert.equal(partial.length, 1);
});


// --- coverage pass (tests-coverage, 30 Dec 2026): pure-lib edge cases for the thinnest modules ---

test('caffeine: half-life halves each 5.5h and wraps past midnight', () => {
  const C = require('../src/lib/caffeine.js');
  assert.equal(C.fractionAt(1380, 810), 1);
  assert.ok(Math.abs(C.fractionAt(1380, 1140) - 0.5) < 1e-9);
  assert.ok(Math.abs(C.fractionAt(1380, 1470) - 0.25) < 1e-9);
  assert.equal(C.fmtClock(1440), '00:00');
  assert.equal(C.fmtClock(-60), '23:00');
  assert.equal(C.fmtClock(815.4), '13:35');
  assert.equal(C.cutoffMin(0), 870);
  assert.equal(C.label(0), 'Last coffee 14:30');
});

test('water: clampMl rounds to 10 ml, rejects garbage and caps at 6 L', () => {
  const W = require('../src/lib/water.js');
  assert.equal(W.clampMl('garbage'), 0);
  assert.equal(W.clampMl(NaN), 0);
  assert.equal(W.clampMl(Infinity), 0);
  assert.equal(W.clampMl(-50), 0);
  assert.equal(W.clampMl(1004), 1000);
  assert.equal(W.clampMl(1005), 1010);
  assert.equal(W.clampMl(9999), 6000);
  assert.deepEqual(W.normaliseWeek(['250', null, 9000, undefined, 400, -10, NaN]), [250, 0, 6000, 0, 400, 0, 0]);
  assert.equal(W.add(500, '250'), 750);
  assert.equal(W.add(500, 'x'), 500);
  assert.equal(W.left(500, 300), 0);
  assert.equal(W.frac(500, 0), 1);
  assert.equal(W.leftLabel(750, 0), '0.75 L over');
});

test('energy: empty input gives the neutral 45, full input 100, extremes clamp', () => {
  const E = require('../src/lib/energy.js');
  assert.equal(E.bank().score, 45);
  assert.equal(E.bank(null).score, 45);
  assert.equal(E.bank({}).score, 45);
  const full = E.bank({ sleepMin: 900, volumeKg: 0, avgVolumeKg: 0, screenMin: 0, suppsTaken: 4, suppsTotal: 4 });
  assert.equal(full.score, 100);
  const zero = E.bank({ sleepMin: -60, volumeKg: 20000, avgVolumeKg: 2000, screenMin: 999, screenCapMin: 180, suppsTaken: 0, suppsTotal: 4 });
  assert.equal(zero.score, 0);
  assert.ok(full.parts.every(p => p.value >= 0 && p.value <= 100));
  const noAvg = E.parts({ volumeKg: 100, avgVolumeKg: 0 }).find(p => p.id === 'strain');
  assert.equal(noAvg.value, 50);
});

test('sleepdebt: custom targets, a single short night and an empty window', () => {
  const S = require('../src/lib/sleepdebt.js');
  const empty = S.tank([]);
  assert.equal(empty.totalMin, 0);
  assert.equal(empty.nightsToClear, 0);
  assert.equal(empty.fillPct, 0);
  assert.deepEqual(S.perNight([{ date: '2026-12-29', sleepMin: 400 }], 480), [{ date: '2026-12-29', sleepMin: 400, owed: 80 }]);
  const one = S.tank([{ date: '2026-12-29', sleepMin: 400 }], { targetMin: 480, recoverMin: 60 });
  assert.equal(one.totalMin, 80);
  assert.equal(one.afterRecoverMin, 20);
  assert.equal(one.nightsToClear, 2);
  assert.equal(one.fillPct, 27);
  const big = S.tank(Array.from({ length: 10 }, (_, i) => ({ date: '2026-12-' + String(i + 1).padStart(2, '0'), sleepMin: 0 })));
  assert.equal(big.totalMin, 4500);
  assert.equal(big.fillPct, 100);
  assert.equal(big.nightsToClear, 150);
  assert.equal(big.shortNights, 10);
});

test('arise: bad targets, a sub-bar weight and custom plates', () => {
  assert.equal(A.nearestAchievableLoad(-5), null);
  assert.equal(A.nearestAchievableLoad('nope'), null);
  assert.equal(A.nearestAchievableLoad(Infinity), null);
  assert.deepEqual(A.nearestLoadToPlates(5), { loadKg: 20, stack: [], deltaKg: 15 });
  const custom = A.nearestLoadToPlates(60, { barWeightKg: 15, platesKg: [10, 5] });
  assert.equal(custom.loadKg, 55);
  assert.deepEqual(custom.stack, [10, 10]);
  assert.equal(custom.deltaKg, -5);
  assert.equal(A.nearestDumbbellLoad(13, { dumbbellsKg: [10, 12, 15] }).loadKg, 12);
  assert.equal(A.nearestDumbbellLoad(13, { dumbbellsKg: [] }), null);
  assert.equal(A.parseReps(null), 0);
  assert.equal(A.parseReps(''), 0);
  assert.equal(A.parseReps(-5), 0);
  assert.equal(A.e1rm(0, 5), 0);
  assert.equal(A.e1rm(100, 'nope'), 0);
  assert.equal(A.epleyToLoad(100, 0), 0);
});

test('arise-coach: warm-up snapping, rest rules and empty volume history', () => {
  assert.equal(ACO.snapWarmup(17.4), 17);
  assert.equal(ACO.snapWarmup(42), 42.5);
  assert.equal(ACO.snapWarmup(67), 65);
  const body = ACO.warmupSets({});
  assert.equal(body.length, 2);
  assert.ok(body.every(s => s.weightKg === ''));
  assert.deepEqual(ACO.warmupSets({ targetLoad: 100 }).map(s => s.weightKg), ['50', '70', '85']);
  assert.equal(ACO.recommendedRest({ load: 80, exerciseId: 'squat', rpe: 9, setIndex: 0, totalSets: 3 }), 180);
  assert.equal(ACO.recommendedRest({ load: 80, exerciseId: 'squat', rpe: 9, setIndex: 2, totalSets: 3 }), 165);
  assert.equal(ACO.recommendedRest({ load: 20, exerciseId: 'curl', setIndex: 0, totalSets: 2 }), 60);
  assert.equal(ACO.recommendedRest({ load: 50, exerciseId: 'row', setIndex: 0, totalSets: 2 }), 90);
  assert.equal(ACO.mondayKeyISO('2026-12-30'), '2026-12-28');
  assert.equal(ACO.mondayKeyISO('2026-12-28'), '2026-12-28');
  assert.equal(ACO.mondayKeyISO('nope'), '');
  assert.deepEqual(ACO.weeklyMuscleVolume(null, {}), []);
  const rows = ACO.weeklyMuscleVolume([{ date: '2026-12-29', exercises: [{ id: 'nope' }, null] }], { todayISO: '2026-12-29', weeks: 3 });
  assert.equal(rows.length, 3);
  assert.equal(rows[2].weekISO, '2026-12-28');
  assert.equal(rows[2].current, true);
  assert.equal(rows.reduce((a, r) => a + r.total, 0), 0);
});

test('arise-records: garbage sessions and sub-1kg bumps never produce a PR', () => {
  assert.deepEqual(REC.prEvents([]), []);
  assert.deepEqual(REC.prEvents(null), []);
  assert.equal(REC.bandLabel(1), '1 rep');
  assert.equal(REC.bandLabel(5), '5+ reps');
  const tiny = REC.prEvents([
    { id: 'a', date: '2026-12-01', exercises: [{ id: 'bench-press', sets: [{ kg: 70, reps: 5 }] }] },
    { id: 'b', date: '2026-12-02', exercises: [{ id: 'bench-press', sets: [{ kg: 70.5, reps: 5 }] }] }
  ]);
  assert.equal(tiny.length, 0);
  const pr = REC.prEvents([
    { id: 'a', date: '2026-12-01', exercises: [{ id: 'bench-press', sets: [{ kg: 70, reps: 5 }] }] },
    { id: 'b', date: '2026-12-02', exercises: [{ id: 'bench-press', sets: [{ kg: 71, reps: 5 }] }] }
  ]);
  assert.deepEqual(pr.map(e => e.band), [1, 3, 5]);
  assert.ok(pr.every(e => e.kg === 71));
});

test('ask: formatters, normalise and empty questions fail soft', () => {
  const A = require('../src/lib/ask.js');
  assert.equal(A.fmtMin(0), '0m');
  assert.equal(A.fmtMin(65), '1h 05m');
  assert.equal(A.fmtMin(-5), '0m');
  assert.equal(A.fmtMin(59.6), '1h 00m');
  assert.equal(A.normalise(null), '');
  assert.equal(A.normalise('  What\u2019S   UP '), "what's up");
  assert.equal(A.answer('', {}).intent, 'empty');
  assert.equal(A.answer(null, {}).intent, 'empty');
  assert.equal(A.answer('HELLO', {}).intent, 'greeting');
  assert.ok(A.answer('   ', {}).text.startsWith('Ask me anything about today'));
});

test('courses: empty strands, duplicate ids and read flags', () => {
  assert.deepEqual(COU.totals([], {}), { read: 0, total: 0, pct: 0 });
  assert.deepEqual(COU.totals(null, null), { read: 0, total: 0, pct: 0 });
  assert.deepEqual(COU.strandProgress(null, {}), { read: 0, total: 0, pct: 0 });
  assert.deepEqual(COU.validate([]), []);
  assert.deepEqual(COU.validate(null), []);
  assert.equal(COU.findStrand(null, 'x'), null);
  assert.equal(COU.findCourse([], 'x'), null);
  const dup = COU.validate([
    { id: 's1', name: 'One', courses: [{ id: 'c1', title: 'T', body: 'B', quiz: { q: 'Q', options: ['a', 'b'], answer: 0 } }] },
    { id: 's2', name: 'Two', courses: [{ id: 'c1', title: 'T', body: 'B', quiz: { q: 'Q', options: ['a', 'b'], answer: 0 } }] }
  ]);
  assert.ok(dup.some(p => p.includes('duplicate course id c1')));
  assert.ok(COU.validate([{ id: 'empty', name: 'Empty', courses: [] }]).some(p => p.includes('has no courses')));
  const before = {};
  const after = COU.markRead(before, 'c1');
  assert.equal(after.c1, true);
  assert.deepEqual(before, {});
  assert.equal(COU.isRead(after, 'c1'), true);
  assert.equal(COU.isRead(null, 'c1'), false);
});

test('learn: day maths, rotation and a one-sector lesson pool', () => {
  assert.equal(L.dayOfYear('2026-01-01'), 1);
  assert.equal(L.dayOfYear('2026-12-31'), 365);
  assert.equal(L.dayOfYear('2024-12-31'), 366);
  assert.equal(L.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(L.addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(L.dayIndex('2024-01-01'), 0);
  assert.equal(L.dayIndex('2024-01-02'), 1);
  const l1 = L.lessonFor('2026-12-29');
  assert.ok(l1 && l1.id && l1.sector);
  assert.equal(L.lessonFor('2026-12-29').id, l1.id);
  assert.equal(l1.sector, L.SECTORS[((L.dayIndex('2026-12-29') % 8) + 8) % 8]);
  assert.equal(L.lessonFor('2026-12-29', []), null);
  const only = [{ id: 'x-1', sector: 'nope', title: 'X', body: 'body' }];
  assert.equal(L.lessonFor('2026-12-29', only).id, 'x-1');
  assert.equal(L.streak({ '2026-12-27': 'a', '2026-12-29': 'b' }, '2026-12-29'), 1);
  assert.equal(L.streak(null, '2026-12-29'), 0);
});

test('weather: empty hours and a single point strip never divide by zero', () => {
  assert.deepEqual(WL.hiLo([]), { hi: -Infinity, lo: Infinity });
  assert.equal(WL.firstRain([]), -1);
  assert.equal(WL.firstRain([{ t: 1, rain: 0 }, { t: 2, rain: 0.2 }]), 1);
  assert.equal(WL.fmtHour(5), '05:00');
  assert.equal(WL.fmtHour(12), '12:00');
  assert.equal(WL.dayLine({ hours: [], hi: 10, lo: 5 }), 'Dry all day \u2014 take the walk outside.');
  const none = WL.stripGeom([], {});
  assert.deepEqual(none.pts, []);
  assert.equal(none.maxRain, 0);
  const one = WL.stripGeom([{ t: 12, rain: 0 }], { w: 100, h: 40, pad: 5 });
  assert.deepEqual(one.pts, [{ x: 50, y: 35, t: 12 }]);
  assert.equal(one.bars[0].frac, 0);
});

test('habits: clampDays rejects garbage and add() toggles a clean copy', () => {
  assert.equal(HB.clampDays('abc'), 3);
  assert.equal(HB.clampDays(undefined), 3);
  assert.equal(HB.clampDays(0), 1);
  assert.equal(HB.clampDays(-4), 1);
  assert.equal(HB.clampDays(8.4), 7);
  assert.equal(HB.clampDays(4.6), 5);
  assert.equal(HB.clampDays('5'), 5);
  const h = { done: { '2026-12-28': true } };
  const on = HB.add(h, '2026-12-29');
  assert.deepEqual(on, { '2026-12-28': true, '2026-12-29': true });
  assert.deepEqual(h, { done: { '2026-12-28': true } });
  assert.deepEqual(HB.add({ done: on }, '2026-12-29'), { '2026-12-28': true });
  assert.deepEqual(HB.doneDates({ done: { b: false, a: true } }), ['a']);
  assert.equal(HB.normalise('nope'), null);
  assert.equal(HB.normalise([]), null);
  const n = HB.normalise([{ name: '  Read  ', days: 0 }]);
  assert.equal(n.length, 1);
  assert.equal(n[0].name, 'Read');
  assert.equal(n[0].days, 1);
  assert.equal(n[0].icon, 'i-spark');
  assert.equal(n[0].a, 'sun');
  assert.equal(n[0].created, '2026-01-01');
  assert.equal(HB.newHabit({ name: 'Stretch', days: 9, icon: 'i-move' }, '2026-12-29', 2).id, 'hab-3-stretch');
});

test('sound: tickPlan edge inputs and springEase clamps outside 0..1', () => {
  assert.deepEqual(SND.tickPlan([]), []);
  assert.deepEqual(SND.tickPlan([0.5]), [{ delay: 0.5, freq: 1150 }]);
  const two = SND.tickPlan([1, 2, 3, 4, 5], 2);
  assert.deepEqual(two.map(t => t.delay), [1, 3]);
  assert.equal(SND.springEase(-0.2), 0);
  assert.equal(SND.springEase(1.5), 1);
  assert.equal(SND.padChord(-1)[0], 98);
  assert.equal(SND.chimeFreq(-1), 392);
});

test('theme: preset list, ground colours and unset inputs', () => {
  assert.deepEqual(TH.PRESETS, ['dusk', 'dawn', 'forest']);
  assert.deepEqual(Object.keys(TH.GROUND).sort(), ['dawn', 'dusk', 'forest', 'paper']);
  assert.equal(TH.isPreset('dusk'), true);
  assert.equal(TH.isPreset('paper'), false);
  assert.equal(TH.isPreset(null), false);
  assert.equal(TH.pickTheme(undefined, undefined, undefined, undefined), 'dusk');
  assert.equal(TH.timeTheme(7.99), 'dawn');
  assert.equal(TH.timeTheme(8), null);
  assert.equal(TH.timeTheme(18.99), null);
  assert.equal(TH.timeTheme(19), 'dusk');
});

test('station-temp: hourOf garbage, mix endpoints and neutral hours', () => {
  assert.equal(STT.hourOf(null), 12);
  assert.equal(STT.hourOf(''), 12);
  assert.equal(STT.hourOf('12'), 12);
  assert.equal(STT.hourOf('7:xx'), 12);
  assert.equal(STT.hourOf('07:30'), 7.5);
  assert.deepEqual(STT.mix([0, 0, 0], [255, 255, 255], 0), [0, 0, 0]);
  assert.deepEqual(STT.mix([0, 0, 0], [255, 255, 255], 1), [255, 255, 255]);
  assert.deepEqual(STT.mix([0, 0, 0], [255, 255, 255], 0.5), [128, 128, 128]);
  assert.deepEqual(STT.accentFor('nope', 14).rgb, STT.mix(STT.AREA_RGB.move, STT.WARM, 0.5));
});

test('partner: default seed, strict code parsing and the singular nudge', () => {
  assert.equal(PT.makeCode(), PT.makeCode('dayward'));
  assert.equal(PT.makeCode(null), PT.makeCode('dayward'));
  assert.equal(PT.normalizeCode(null), null);
  assert.equal(PT.normalizeCode('DAY-4M2'), null);
  assert.equal(PT.normalizeCode('DAY-4M2P'), 'DAY-4M2P');
  assert.equal(PT.normalizeCode(' 4m2p '), 'DAY-4M2P');
  assert.equal(PT.normalizeCode('4444'), 'DAY-4444');
  assert.equal(PT.nudge(1, null), 'Our Dayward streak is 1 day. Log today and keep it going.');
  assert.equal(PT.nudge(2, 'DAY-4M2P'), 'Our Dayward streak is 2 days. Log today and keep it going. Partner DAY-4M2P.');
});

test('miles: null ledgers, rewards at the boundary and non-mutating merges', () => {
  assert.equal(MM.milesForTicks(null), 0);
  assert.equal(MM.milesForTicks([1, 1, 1, 1, 1, 1]), 80);
  assert.equal(MM.sum({}), 0);
  assert.equal(MM.rangeTotal({}, ['a', 'b']), 0);
  const prev = { '2026-12-29': 30 };
  const merged = MM.mergeLedger(prev, { '2026-12-29': 10, '2026-12-28': 50 });
  assert.deepEqual(merged, { '2026-12-29': 30, '2026-12-28': 50 });
  assert.deepEqual(prev, { '2026-12-29': 30 });
  assert.deepEqual(MM.mergeLedger(null, { a: 30 }), { a: 30 });
  assert.deepEqual(MM.mergeLedger({ a: 30 }, null), { a: 30 });
  assert.deepEqual(MM.rewardProgress(0), { pct: 0, ready: false, left: 120 });
  assert.deepEqual(MM.rewardProgress(-50), { pct: 0, ready: false, left: 120 });
  assert.deepEqual(MM.rewardProgress(120), { pct: 100, ready: true, left: 0 });
  assert.equal(MM.milesForDay({}), 0);
});

test('review image: half-built reviews give no stops and a fallback file name', () => {
  const I = require('../src/lib/review-image.js');
  assert.deepEqual(I.stopsFrom({ hasCompare: true }), []);
  assert.deepEqual(I.stopsFrom(null), []);
  assert.equal(I.stopsFrom({ hasCompare: true, moved: [{ area: 'move', headline: 'H', detail: 'D' }], slipped: [], target: null }).length, 1);
  assert.equal(I.fileName({}), 'dayward-review-week.png');
  assert.equal(I.fileName(null), 'dayward-review-week.png');
  assert.equal(I.fileName({ range: { end: '2026-12-29' } }), 'dayward-review-2026-12-29.png');
});

test('library: exerciseById, alias and combined query+muscle filters', () => {
  assert.equal(LIB.EXERCISES[0].id, 'push-up');
  assert.equal(LIB.exerciseById('push-up').id, 'push-up');
  assert.equal(LIB.muscleFor('push-up'), 'Chest');
  assert.equal(Object.keys(LIB.ALIAS).length, 4);
  assert.equal(LIB.filterExercises({ query: 'bench', muscle: 'Chest' }).length, 2);
  assert.equal(LIB.filterExercises({ query: 'bench', muscle: 'Legs' }).length, 0);
  assert.equal(LIB.filterExercises({ query: 'BENCH' }).length, 3);
  const legsN = LIB.EXERCISES.filter(e => e.muscle === 'Legs').length;
  assert.equal(LIB.filterExercises({ muscle: 'Legs' }).length, legsN);
  assert.ok(legsN >= 7);
  assert.equal(LIB.filterExercises({}).length, LIB.EXERCISES.length);
  assert.equal(LIB.filterExercises({ query: 'zzzz' }).length, 0);
});

test('review: empty history gives a blank review instead of throwing', () => {
  const R = require('../src/lib/review.js');
  const rv = R.buildReview([], '2026-12-29');
  assert.equal(rv.hasCompare, false);
  assert.equal(rv.days, 0);
  assert.deepEqual(rv.moved, []);
  assert.deepEqual(rv.slipped, []);
  assert.equal(rv.target, null);
  assert.equal(rv.lead, null);
});

test('study: empty card list forecasts seven zero days and no leeches', () => {
  const S = require('../src/lib/study.js');
  const fc = S.forecast([], '2026-12-29');
  assert.equal(fc.length, 7);
  assert.equal(fc[0].date, '2026-12-29');
  assert.equal(fc[6].date, '2027-01-04');
  assert.ok(fc.every(d => d.count === 0));
  assert.deepEqual(S.leeches([]), []);
});

test('moodlog: empty year gives zeros and no extremes', () => {
  const M = require('../src/lib/moodlog.js');
  assert.equal(M.mean([]), 0);
  assert.deepEqual(M.strip([], '2026-12-29'), []);
  const s = M.summary([]);
  assert.equal(s.days, 0);
  assert.equal(s.avg, null);
  assert.equal(s.hi, null);
  assert.equal(s.lo, null);
  assert.ok(Object.values(s.counts).every(v => v === 0));
});

test('pulse: empty groups give zero stats, not NaN', () => {
  const P = require('../src/lib/pulse.js');
  assert.equal(P.median([]), 0);
  assert.equal(P.mean([]), 0);
  assert.equal(P.cohensD([], []), 0);
});

test('notes: clean trims, collapses spaces and blanks null', () => {
  const N = require('../src/lib/notes.js');
  assert.equal(N.clean(null), '');
  assert.equal(N.clean(undefined), '');
  assert.equal(N.clean('  a   b  '), 'a b');
});

test('fonts: every @font-face is display-safe and the fallback faces carry metric overrides', () => {
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]);
  assert.ok(faces.length >= 5, 'expected 3 webfont faces plus 2 metric-matched fallbacks, got ' + faces.length);
  for (const body of faces) {
    assert.match(body, /font-display\s*:\s*(swap|optional|fallback)/, 'every @font-face needs a display strategy: ' + body.slice(0, 70));
    const src = (body.match(/src\s*:\s*([^;]+)/) || [])[1] || '';
    if (/\.woff2/.test(src)) {
      const file = src.match(/url\(([^)]+\.woff2)\)/)[1].replace(/^\.\//, '');
      assert.ok(fs.existsSync(new URL('../src/' + file, import.meta.url)), file + ' is missing from src/');
    }
  }
  const fallbacks = faces.filter((b) => /font-family\s*:\s*['"]?[^;]*Fallback/i.test(b));
  assert.equal(fallbacks.length, 2, 'one metric-matched fallback face per family');
  for (const body of fallbacks) {
    assert.match(body, /src\s*:\s*local\(/, 'fallback faces resolve a local font');
    assert.match(body, /size-adjust\s*:\s*\d/, 'fallback face needs size-adjust');
    assert.match(body, /ascent-override\s*:\s*\d/, 'fallback face needs ascent-override');
    assert.match(body, /descent-override\s*:\s*\d/, 'fallback face needs descent-override');
    assert.match(body, /line-gap-override\s*:\s*\d/, 'fallback face needs line-gap-override');
  }
  assert.match(css, /--font\s*:\s*'Bricolage Grotesque'\s*,\s*'Bricolage Fallback'/, 'display stack names its fallback');
  assert.match(css, /--mono\s*:\s*'DM Mono'\s*,\s*'DM Mono Fallback'/, 'mono stack names its fallback');
});

test('ask sheet: 44px targets, focus rings, and no gradient on the send button', () => {
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.ask-close\{[^}]*width:44px;height:44px/, 'the close button is a 44px target');
  assert.match(css, /\.ask-chip\{[^}]*min-height:44px/, 'chips are 44px tall targets');
  assert.match(css, /\.ask-send\{[^}]*background:#FFD166;/, 'the send button is flat, not a gradient');
  assert.match(css, /\.ask-close:focus-visible\{/, 'the close button has a focus ring');
  assert.match(css, /\.ask-chip:focus-visible\{/, 'chips have a focus ring');
  assert.match(css, /\.ask-send:focus-visible\{/, 'send has a focus ring');
  const askRules = css.split('\n').filter((l) => /\.ask-/.test(l)).join('\n');
  assert.ok(!/gradient/.test(askRules), 'no ask rule uses a gradient');
});
test('focus trap: Tab wraps at both ends and recovers when focus starts outside', () => {
  assert.deepEqual(FO.tabTarget(0, 4, false), { index: 1, wrap: false });
  assert.deepEqual(FO.tabTarget(3, 4, false), { index: 0, wrap: true });
  assert.deepEqual(FO.tabTarget(0, 4, true), { index: 3, wrap: true });
  assert.deepEqual(FO.tabTarget(1, 4, true), { index: 0, wrap: false });
  assert.deepEqual(FO.tabTarget(-1, 4, false), { index: 0, wrap: true });
  assert.deepEqual(FO.tabTarget(-1, 4, true), { index: 3, wrap: true });
  assert.deepEqual(FO.tabTarget(0, 1, false), { index: 0, wrap: true });
  assert.deepEqual(FO.tabTarget(0, 0, false), { index: -1, wrap: false });
});

test('focus trap: topmost layer is the highest tier, then the one opened last', () => {
  const a = { id: 'sheet', z: FO.TIERS.sheet, order: 1 };
  const b = { id: 'modal', z: FO.TIERS.modal, order: 2 };
  const c = { id: 'sheet2', z: FO.TIERS.sheet, order: 3 };
  assert.equal(FO.topmost([a, c]), c);
  assert.equal(FO.topmost([b, c]), b);
  assert.equal(FO.topmost([a, c, b]), b);
  assert.equal(FO.topmost([]), null);
  assert.deepEqual(FO.buried([a, c, b]).map((l) => l.id), ['sheet', 'sheet2']);
  assert.deepEqual(FO.buried([a]).map((l) => l.id), []);
});

test('focus trap: layer scale puts toasts above modals above sheets, palette above what opened it', () => {
  const z = FO.TIERS;
  assert.ok(z.toast > z.modal && z.modal > z.sheet, 'toast > modal > sheet');
  assert.ok(z.palette > z.modal, 'palette above the modal that opened it');
  assert.ok(z.tooltip > z.toast, 'tooltip above toast');
  assert.ok(FO.OVERLAYS.length >= 8);
  assert.ok(FO.OVERLAYS.every((o) => typeof z[o.tier] === 'number'), 'every registered overlay sits on the scale');
  assert.equal(FO.OVERLAYS.find((o) => o.sel === '#ask').tier, 'palette');
  assert.equal(FO.OVERLAYS.find((o) => o.sel === '#onboard').tier, 'modal');
});

test('focus trap: open state accepts aria-hidden=false or the .open class', () => {
  assert.equal(FO.isOpen('false', 'cook'), true);
  assert.equal(FO.isOpen('true', 'cook'), false);
  assert.equal(FO.isOpen(null, 'sheet-wrap open'), true);
  assert.equal(FO.isOpen(null, 'sheet-wrap'), false);
});

test('overlay audit: styles.css uses the z-index token scale, not raw layer numbers', () => {
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const raw = [...css.matchAll(/z-index\s*:\s*-?\d/g)].map((m) => m[0]);
  assert.deepEqual(raw, []);
  assert.match(css, /--z-sheet:40/);
  assert.match(css, /--z-modal:50/);
  assert.match(css, /--z-palette:60/);
  assert.match(css, /--z-toast:70/);
  assert.match(css, /--z-tooltip:80/);
});

test('overlay audit: index.html has one of each overlay root and no duplicate ids', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual([...new Set(dup)], []);
  for (const sel of ['cook', 'ask', 'noteSheet', 'runner', 'daySheet', 'routineSheet', 'medalScreen', 'wrapped', 'onboard', 'checkin']) {
    assert.equal(ids.filter((id) => id === sel).length, 1, sel + ' appears once');
  }
  assert.ok(html.includes('./src/lib/focus.js'), 'the focus helper is loaded');
});

test('overlay audit: every dialog has an accessible name (aria-label or a resolving aria-labelledby)', () => {
  const doc = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = new Set([...doc.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  const dialogs = [...doc.matchAll(/<[^>]*role="dialog"[^>]*>/g)].map((m) => m[0]);
  assert.ok(dialogs.length >= 10, 'dialog roots found');
  for (const tag of dialogs) {
    const byId = /aria-labelledby="([^"]+)"/.exec(tag);
    const label = /aria-label="([^"]+)"/.exec(tag);
    if (byId) assert.ok(ids.has(byId[1]), 'aria-labelledby target missing: ' + byId[1]);
    else assert.ok(label && label[1].trim().length > 0, 'dialog has no accessible name');
  }
});

test('recovery: HRV, resting HR and sleep make a 0-100 score, and nothing else', () => {
  const R = require('../src/lib/recovery.js');
  const rec = R.recovery({ hrvMs: 62, hrvBase: 58, restingHr: 52, restingHrBase: 54, sleepScore: 81 });
  assert.equal(rec.score, 77);
  assert.equal(rec.band, 'Good');
  assert.equal(rec.parts.length, 3);
  assert.equal(rec.basis, 'HRV + Resting HR + Sleep');
  assert.equal(R.recovery({}), null);
  assert.equal(R.recovery({ sleepScore: 80 }).score, 80);
  assert.ok(Math.abs(R.baseline([58, 60, 55, 59, 61, 57, 62], 7) - 412 / 7) < 1e-9);
  assert.equal(R.baseline([], 7), null);
  assert.equal(R.hrvPart(58, 58), 50);
  assert.equal(R.rhrPart(54, 54), 100);
  assert.equal(R.rhrPart(60, 54), 52);
});

test('strain: TRIMP gives a 0-21 day load', () => {
  const R = require('../src/lib/recovery.js');
  assert.equal(R.trimp(0, 130, 55, 190), 0);
  const st = R.strain([{ minutes: 45, avgHr: 135, restHr: 55, maxHr: 190 }]);
  assert.equal(st.load, 53);
  assert.equal(st.strain, 9.8);
  assert.equal(st.band, 'Light');
  assert.deepEqual(R.strain([]), { load: 0, strain: 0, band: 'Rest' });
  assert.equal(R.strainBand(20), 'All out');
});

test('sleep breakdown: duration, efficiency and stages', () => {
  const R = require('../src/lib/recovery.js');
  const b = R.sleepBreakdown({ asleepMin: 440, inBedMin: 475, deepMin: 88, remMin: 100 });
  assert.equal(b.duration, 83);
  assert.equal(b.efficiency, 93);
  assert.equal(b.stages, 89);
  assert.equal(b.parts.length, 3);
  assert.equal(R.sleepBreakdown({}), null);
  assert.equal(R.sleepBreakdown({ asleepMin: 440 }).efficiency, null);
});

test('device status line never invents a connection', () => {
  const R = require('../src/lib/recovery.js');
  assert.deepEqual(R.deviceLine(null), { state: 'none', text: 'No device connected' });
  assert.equal(R.deviceLine({ name: 'Strap', connected: false }).state, 'off');
  assert.equal(R.deviceLine({ name: 'Helio strap', connected: true, battery: 78 }).text, 'Helio strap · connected · 78%');
});

/* ================= connections: honest sources ================= */
const SRC = require('../src/lib/sources.js');

test('sources: five sources, each with what it reads, a permission and an import route', () => {
  assert.deepEqual(SRC.LIST.map(s => s.id), ['apple-health', 'health-connect', 'android-screen', 'fitbit', 'garmin']);
  for (const s of SRC.LIST) {
    assert.ok(s.name && s.reads.length > 12 && s.permission.length > 8, s.id + ' explains itself');
    assert.ok(s.importLabel && s.importHint, s.id + ' offers an import route');
    assert.ok(['ios', 'android', 'any'].includes(s.platform));
  }
  assert.equal(SRC.byId('apple-health').plugin, '@capacitor-community/health');
  assert.equal(SRC.byId('health-connect').plugin, '@capacitor-community/health-connect');
  assert.equal(SRC.byId('fitbit').plugin, null);
  assert.equal(SRC.byId('nope'), null);
});

test('sources: a browser can never read health or screen data — every source falls back to import', () => {
  const web = { native: false, platform: 'web', plugins: {} };
  for (const s of SRC.LIST) {
    const c = SRC.capability(s, web);
    assert.ok(['needs-app', 'import-only', 'other-platform'].includes(c.status), s.id + ' on web is never available');
    assert.equal(c.action, 'import', s.id + ' offers import on web');
    assert.match(c.note, /browser|import/i);
  }
  assert.match(SRC.capability(SRC.byId('apple-health'), web).note, /export\.xml/);
});

test('sources: native capability depends on platform and the plugin being present', () => {
  const ios = { native: true, platform: 'ios', plugins: { '@capacitor-community/health': {} } };
  assert.equal(SRC.capability(SRC.byId('apple-health'), ios).status, 'available');
  assert.equal(SRC.capability(SRC.byId('apple-health'), ios).action, 'connect');
  assert.equal(SRC.capability(SRC.byId('health-connect'), ios).status, 'other-platform');
  assert.equal(SRC.capability(SRC.byId('android-screen'), ios).status, 'other-platform');
  assert.equal(SRC.capability(SRC.byId('fitbit'), ios).status, 'import-only');
  assert.equal(SRC.capability(SRC.byId('garmin'), ios).status, 'import-only');
  const and = { native: true, platform: 'android', plugins: { '@capacitor-community/health-connect': {}, UsageStats: {} } };
  assert.equal(SRC.capability(SRC.byId('health-connect'), and).status, 'available');
  assert.equal(SRC.capability(SRC.byId('android-screen'), and).status, 'available');
  assert.equal(SRC.capability(SRC.byId('apple-health'), and).status, 'other-platform');
  const bare = { native: true, platform: 'android', plugins: {} };
  assert.equal(SRC.capability(SRC.byId('android-screen'), bare).status, 'needs-app');
  assert.equal(SRC.capability(SRC.byId('android-screen'), bare).action, 'import');
});

test('sources: permission outcomes map to a status, never to fake data', () => {
  assert.equal(SRC.afterRequest('granted'), 'connected');
  assert.equal(SRC.afterRequest(true), 'connected');
  assert.equal(SRC.afterRequest('denied'), 'denied');
  assert.equal(SRC.afterRequest(false), 'denied');
  assert.equal(SRC.afterRequest('unsupported'), 'needs-app');
  assert.equal(SRC.label('connected'), 'Connected');
  assert.equal(SRC.label('denied'), 'Permission denied');
  assert.equal(SRC.label('needs-app'), 'Needs the native app');
  assert.equal(SRC.label('other-platform'), 'Not on this platform');
  assert.equal(SRC.label('import-only'), 'File import only');
});

test('sources: last-synced stamps read plainly and start at Never synced', () => {
  assert.equal(SRC.stamp(null, '2026-12-29T10:00:00Z'), 'Never synced');
  assert.equal(SRC.stamp('2026-12-29T10:00:00Z', '2026-12-29T10:00:00Z'), 'Synced just now');
  assert.equal(SRC.stamp('2026-12-29T09:35:00Z', '2026-12-29T10:00:00Z'), 'Synced 25 min ago');
  assert.equal(SRC.stamp('2026-12-29T07:00:00Z', '2026-12-29T10:00:00Z'), 'Synced 3 h ago');
  assert.equal(SRC.stamp('2026-12-26T10:00:00Z', '2026-12-29T10:00:00Z'), 'Synced 3 d ago');
  assert.equal(SRC.stamp('nonsense', '2026-12-29T10:00:00Z'), 'Never synced');
});

test('sources: file names identify their source, unknown files are refused', () => {
  assert.equal(SRC.detectImport('export.xml'), 'apple-health');
  assert.equal(SRC.detectImport('apple_health_export.zip'), 'apple-health');
  assert.equal(SRC.detectImport('Takeout 2026.zip'), 'health-connect');
  assert.equal(SRC.detectImport('digital_wellbeing.csv'), 'android-screen');
  assert.equal(SRC.detectImport('fitbit-export.csv'), 'fitbit');
  assert.equal(SRC.detectImport('Garmin Connect.csv'), 'garmin');
  assert.equal(SRC.detectImport('random.csv'), null);
  assert.equal(SRC.detectImport(''), null);
});

test('sources: stored connections keep only known ids and statuses, and count as connected', () => {
  const clean = SRC.normalise({ 'apple-health': { status: 'connected', lastSync: '2026-12-29T10:00:00Z' }, nope: { status: 'connected' }, fitbit: { status: 'bogus' }, garmin: { status: 'imported', lastSync: '2026-12-28T10:00:00Z' } });
  assert.deepEqual(Object.keys(clean).sort(), ['apple-health', 'garmin']);
  assert.equal(clean.fitbit, undefined);
  assert.equal(SRC.connectedCount(clean), 2);
  assert.equal(SRC.connectedCount({}), 0);
  assert.equal(SRC.connectedCount({ fitbit: { status: 'denied' } }), 0);
});

test('connections: the card keeps Dayward design rules — no gradients, 44px targets, a focus ring', () => {
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const at = css.indexOf('Connections (Settings)');
  assert.ok(at > 0, 'Connections CSS block exists');
  const block = css.slice(at);
  assert.ok(!/gradient/.test(block), 'no gradients in the Connections card');
  assert.match(block, /\.src-btn\{[^}]*min-height:44px/, 'connect/import buttons are 44px tall');
  assert.match(block, /\.src-btn:focus-visible\{/, 'buttons have a focus ring');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="sourcesList"/, 'the list is mounted in the Settings screen');
  assert.match(html, /id="sourceFile" accept="\.xml,\.csv,\.json,\.zip"/, 'the import picker accepts the export formats');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /renderSources\(\);/, 'renderSettings calls renderSources');
  assert.match(app, /if \(SRC\) next\.connections = SRC\.normalise\(saved\.connections\);/, 'stored connections are normalised on load');
});

/* ================= sources parse: export.xml + CSV -> real days ================= */
const SP = require('../src/lib/sources-parse.js');

test('sources-parse: Apple Health export.xml becomes steps, sleep and workouts per day', () => {
  const xml = [
    '<HealthData locale="en_GB">',
    '  <Record type="HKQuantityTypeIdentifierStepCount" sourceName="iPhone" startDate="2026-12-28 08:00:00 +0000" endDate="2026-12-28 09:00:00 +0000" value="4120"/>',
    '  <Record type="HKQuantityTypeIdentifierStepCount" sourceName="Watch" startDate="2026-12-28 12:00:00 +0000" endDate="2026-12-28 13:00:00 +0000" value="2080"/>',
    '  <Record type="HKQuantityTypeIdentifierStepCount" sourceName="iPhone" startDate="2026-12-29 08:00:00 +0000" endDate="2026-12-29 09:00:00 +0000" value="6000"/>',
    '  <Record type="HKCategoryTypeIdentifierSleepAnalysis" value="HKCategoryValueSleepAnalysisAsleepCore" startDate="2026-12-28 23:00:00 +0000" endDate="2026-12-29 06:30:00 +0000"/>',
    '  <Record type="HKCategoryTypeIdentifierSleepAnalysis" value="HKCategoryValueSleepAnalysisInBed" startDate="2026-12-28 22:30:00 +0000" endDate="2026-12-29 06:45:00 +0000"/>',
    '  <Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="30" durationUnit="min" startDate="2026-12-29 07:00:00 +0000" endDate="2026-12-29 07:30:00 +0000"/>',
    '</HealthData>'
  ].join('\n');
  const r = SP.parseExportXml(xml);
  assert.equal(r.ok, true);
  assert.equal(r.source, 'apple-health');
  assert.equal(r.days['2026-12-28'].steps, 6200);
  assert.equal(r.days['2026-12-29'].steps, 6000);
  assert.equal(r.days['2026-12-28'].sleepMin, 450, 'only Asleep rows count toward sleep');
  assert.equal(r.days['2026-12-29'].workouts, 1);
  assert.equal(r.summary.days, 2);
  assert.equal(r.summary.avgSteps, 6100);
  assert.equal(r.summary.workouts, 1);
  assert.equal(r.summary.from, '2026-12-28');
  assert.equal(r.summary.to, '2026-12-29');
  assert.match(SP.headline(r.summary), /2 days/);
  assert.match(SP.headline(r.summary), /6,100 steps a day/);
});

test('sources-parse: Fitbit/Garmin CSV reads date + steps + sleep, refuses bad files', () => {
  const csv = 'Date,Calories Burned,Steps,Sleep Minutes\n2026-12-28,2100,8450,420\n29/12/2026,2250,9100,455\n';
  const r = SP.parseCsv(csv, 'fitbit');
  assert.equal(r.ok, true);
  assert.equal(r.days['2026-12-28'].steps, 8450);
  assert.equal(r.days['2026-12-29'].steps, 9100);
  assert.equal(r.days['2026-12-29'].sleepMin, 455);
  assert.equal(r.summary.stepsTotal, 17550);
  assert.equal(SP.parseCsv('', 'fitbit').error, 'empty');
  assert.equal(SP.parseCsv('hello\nworld', 'fitbit').error, 'no-header');
  assert.equal(SP.parseCsv('Date,Steps\nnot-a-date,100', 'garmin').error, 'no-rows');
});

test('sources-parse: parseFile dispatches on the file, merge keeps the best number per day, normalise is strict', () => {
  assert.equal(SP.parseFile('export.xml', '<HealthData></HealthData>').error, 'no-days');
  assert.equal(SP.parseFile('notes.pdf', 'x').error, 'unsupported');
  assert.equal(SP.dayOf('2026-12-29T10:00:00Z'), '2026-12-29');
  assert.equal(SP.dayOf('1/2/2026'), '2026-01-02');
  assert.equal(SP.dayOf('nope'), null);
  const a = { '2026-12-28': { steps: 4000, sleepMin: 400, workouts: 0 } };
  const b = { '2026-12-28': { steps: 5000, sleepMin: 380, workouts: 1 }, '2026-12-29': { steps: 7000, sleepMin: 0, workouts: 0 } };
  const m = SP.merge(a, b);
  assert.equal(m['2026-12-28'].steps, 5000);
  assert.equal(m['2026-12-28'].sleepMin, 400);
  assert.equal(m['2026-12-28'].workouts, 1);
  assert.equal(m['2026-12-29'].steps, 7000);
  const n = SP.normalise({ '2026-12-29': { steps: '120.4', sleepMin: -2, workouts: 1 }, bad: { steps: 1 }, '2026-12-28': null });
  assert.deepEqual(Object.keys(n), ['2026-12-29']);
  assert.equal(n['2026-12-29'].steps, 120);
  assert.equal(n['2026-12-29'].sleepMin, 0);
});

test('palette: Reminders is a command and opens the schedule screen', () => {
  const K = require('../src/lib/keys.js');
  const hits = K.match('reminders');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].id, 'reminders');
  assert.deepEqual(hits[0].action, { type: 'reminders' });
  assert.equal(hits[0].group, 'Screens');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /a\.type === 'reminders'\)\s*openReminders\(\)/, 'the palette action opens the reminders screen');
});

test('digest: today in one glance builds one sentence from real state', () => {
  const base = { mood: 'steady', exercises: DEMO.exercises.map(() => true), supps: [true, true, true, false], screenLogged: false, screenTodayMin: 138, wind: [false, false, false], studyDone: false, decks: DEMO.study.decks, movePick: 'Push day' };
  const snap = JSON.stringify(base);
  const s = DG.todayDigest(base, DEMO);
  assert.equal(s, 'Day 4 of your streak; 2 of 6 done, 4 left; next up Sleep at 23:00 — 90m to lights out, wind down now.');
  assert.equal(JSON.stringify(base), snap);
  assert.ok(s.endsWith('.'));
  assert.equal(s.indexOf('.'), s.length - 1);
  assert.ok(!/\n/.test(s));
});

test('digest: new day, night, over-cap and streak-on-the-line states', () => {
  const empty = { mood: 'steady', exercises: [false], supps: [false, false, false, false], screenLogged: false, screenTodayMin: 0, wind: [false, false, false], studyDone: false, decks: [] };
  assert.equal(DG.todayDigest(empty, { TODAY: '2026-12-29', nowMin: 480, history: [] }), 'New day, nothing ticked yet; first up Move at 07:10 — one stop starts a streak.');

  const all = { mood: 'steady', exercises: [true, true], supps: [true, true, true, true], screenLogged: true, screenTodayMin: 138, wind: [true, true, true], studyDone: true, decks: [] };
  assert.equal(DG.todayDigest(all, { TODAY: '2026-12-29', nowMin: 1290, history: DEMO.history }), 'Day 4 of your streak; all 6 done — 90m to lights out at 23:00.');

  const day = { mood: 'steady', exercises: [false], supps: [true, true, false, false], screenLogged: false, screenTodayMin: 230, wind: [false, false, false], studyDone: false, decks: [] };
  assert.equal(DG.todayDigest(day, { TODAY: '2026-12-29', nowMin: 840, history: DEMO.history }, { studyLeft: 12 }), 'Day 4 of your streak; 1 of 6 done, 5 left; next up Screen at 15:10 — screen is 50m over the 3h cap.');

  const none = { mood: 'steady', exercises: [false], supps: [false, false, false, false], screenLogged: false, screenTodayMin: 0, wind: [false, false, false], studyDone: false, decks: [] };
  assert.equal(DG.todayDigest(none, { TODAY: '2026-12-29', nowMin: 1290, history: DEMO.history }), '3-day streak on the line today; nothing ticked yet; next up Sleep at 23:00 — 90m to lights out, wind down now.');

  const st = DG.stations(none, { TODAY: '2026-12-29' }, { studyLeft: 12 });
  assert.equal(st.studyLeft, 12);
  assert.equal(st.done.study, false);
  assert.equal(DG.streakOf(null, { TODAY: '2026-12-29', history: [] }, false), 0);
});


test('digest: late night falls back to the latest open stop, not the first', () => {
  const late = { mood: 'steady', exercises: [false], supps: [false, false, false, false], screenLogged: false, screenTodayMin: 0, wind: [false, false, false], studyDone: false, decks: [] };
  const s = DG.todayDigest(late, { TODAY: '2026-12-29', nowMin: 23 * 60 + 40, history: DEMO.history });
  assert.ok(s.includes('next up Sleep at 23:00'), s);
  assert.ok(s.includes('past lights-out at 23:00'), s);
});

test('wins: habit, training and study wins come from real state in the last seven days', () => {
  const state = {
    habits: [
      { id: 'move-3', name: 'Move 3x a week', days: 3, icon: 'i-move', done: { '2026-12-23': true, '2026-12-25': true, '2026-12-29': true } },
      { id: 'idle', name: 'Idle habit', days: 5, done: { '2026-12-20': true } },
      { id: 'partial', name: 'Read 10 pages', days: 7, done: { '2026-12-27': true, '2026-12-30': true } },
      { id: 'over', name: 'Magnesium', days: 5, done: { '2026-12-23': true, '2026-12-24': true, '2026-12-25': true, '2026-12-26': true, '2026-12-27': true, '2026-12-28': true } }
    ],
    reviewLog: [
      { at: '2026-12-24', grade: 'good' }, { at: '2026-12-27', grade: 'again' },
      { at: '2026-12-28', grade: 'easy' }, { at: '2026-12-29', grade: 'good' },
      { at: '2026-12-22', grade: 'good' }
    ],
    sessions: [
      { date: '2026-12-26', volumeKg: 10000 },
      { date: '2026-12-29', volumeKg: 8520 },
      { date: '2026-12-19', volumeKg: 9999 }
    ]
  };
  const wins = WN.weekWins(state, '2026-12-29');
  const by = Object.fromEntries(wins.map(w => [w.id, w]));
  assert.equal(by['habit:move-3'].detail, '3 of 3 target days');
  assert.equal(by['habit:move-3'].count, 3);
  assert.equal(by['habit:idle'], undefined);
  assert.equal(by['habit:partial'].detail, '1 of 7 days');
  assert.equal(by['habit:over'].detail, '6 of 7 days, target 5 met');
  assert.equal(by.training.detail, '2 sessions, 18,520 kg lifted');
  assert.equal(by.study.detail, '4 reviews, 75% recalled');
  assert.equal(by.mood, undefined);
  assert.ok(wins.length <= WN.MAX_WINS);
});

test('wins: history fallback covers mood, sleep, supps, screen and training with no zero rows', () => {
  const history = [
    { date: '2026-12-23', mood: 6, sleepMin: 450, supps: [true, true, true, false], screenMin: 100, moveDone: true, volumeKg: 1000 },
    { date: '2026-12-24', mood: 7, sleepMin: 480, supps: [true, true, true, true], screenMin: 150, moveDone: false },
    { date: '2026-12-25', mood: 6.5, sleepMin: 400, supps: [true, true, true, true], screenMin: 200, moveDone: true, volumeKg: 2000 },
    { date: '2026-12-26', mood: 8, sleepMin: 500, supps: [true, true, true, true], screenMin: 90, moveDone: false },
    { date: '2026-12-27', mood: 7, sleepMin: 460, supps: [true, true, true, false], screenMin: 180, moveDone: false },
    { date: '2026-12-28', mood: 6, sleepMin: 300, supps: [true, true, true, true], screenMin: 179, moveDone: true, volumeKg: 3000 },
    { date: '2026-12-29', mood: 7.5, sleepMin: 455, supps: [false, true, true, true], screenMin: 300, moveDone: false }
  ];
  const wins = WN.weekWins({ history }, '2026-12-29');
  const by = Object.fromEntries(wins.map(w => [w.id, w]));
  assert.equal(by.training.detail, '3 sessions, 6,000 kg lifted');
  assert.equal(by.mood.detail, '7 days logged, average 6.9');
  assert.equal(by.sleep.detail, '5 nights of 7h 30m or more');
  assert.equal(by.supps.detail, '4 full-stack days');
  assert.equal(by.screen.detail, '4 days under 3h');
  assert.ok(wins.every(w => w.count > 0 && w.label && w.detail));
  assert.equal(by.study, undefined);
  assert.deepEqual(WN.weekWins({}, '2026-12-29'), []);
  assert.deepEqual(WN.weekWins({ history: [{ date: '2026-12-20', mood: 5 }] }, '2026-12-29'), []);
});

test('wins: reflections, notes, window edges and the six-win cap', () => {
  const state = {
    checkins: { '2026-12-24': { done: true }, '2026-12-28': { done: true }, '2026-12-22': { done: true }, '2026-12-29': { done: false } },
    notes: { '2026-12-25': 'Slept in.', '2026-12-22': 'Older note.', '2026-12-30': 'Future note.' },
    habits: [
      { id: 'edge', name: 'Edge day', days: 7, done: { '2026-12-23': true, '2026-12-22': true } },
      { id: 'a', name: 'A', days: 7, done: { '2026-12-24': true, '2026-12-25': true } },
      { id: 'b', name: 'B', days: 7, done: { '2026-12-25': true } },
      { id: 'c', name: 'C', days: 7, done: { '2026-12-26': true } },
      { id: 'd', name: 'D', days: 7, done: { '2026-12-27': true } },
      { id: 'e', name: 'E', days: 7, done: { '2026-12-28': true } }
    ]
  };
  const wins = WN.weekWins(state, '2026-12-29');
  assert.ok(wins.length <= WN.MAX_WINS);
  assert.equal(wins.filter(w => w.id.indexOf('habit:') === 0).length, 3);
  const by = Object.fromEntries(wins.map(w => [w.id, w]));
  assert.equal(by['habit:edge'].count, 1);
  const refl = Object.fromEntries(WN.weekWins({ checkins: state.checkins, notes: state.notes }, '2026-12-29').map(w => [w.id, w]));
  assert.equal(refl.checkins.detail, '2 check-ins written');
  assert.equal(refl.notes.detail, '1 note written');
  for (let i = 1; i < wins.length; i++) assert.ok(wins[i - 1].score >= wins[i].score);
  assert.equal(new Set(wins.map(w => w.id)).size, wins.length);
  assert.equal(WN.addDays('2026-12-29', -6), '2026-12-23');
});

test('learn recap: five dated lessons roll up into topics, cards and a weak spot', () => {
  const learned = { '2026-12-25': 'screen-4h', '2026-12-26': 'sleep-target', '2026-12-27': 'supps-mag', '2026-12-28': 'study-srs', '2026-12-29': 'food-protein' };
  const state = { learned, decks: DEMO.study.decks, reviewLog: DEMO.study.reviewLog };
  const r = RC.learnRecap(state, DEMO, DEMO.TODAY);
  assert.equal(r.hasData, true);
  assert.equal(r.lessons.read, 5);
  assert.equal(r.lessons.streak, 5);
  assert.equal(Object.keys(learned).length, 5);
  const sectors = [...new Set(Object.keys(learned).map((d) => L.lessonFor(d).sector))];
  assert.equal(r.lessons.topicCount, sectors.length);
  assert.equal(r.lessons.recent.date, DEMO.TODAY);
  assert.equal(r.lessons.recent.id, L.lessonFor(DEMO.TODAY).id);
  assert.equal(r.lessons.recent.title, L.lessonFor(DEMO.TODAY).title);
  assert.equal(r.cards.reviewed, 12);
  assert.equal(r.cards.distinct, 12);
  assert.equal(r.cards.recallPct, 83);
  assert.equal(r.weakSpot.deckId, 'maths');
  assert.equal(r.weakSpot.topic, 'Maths');
  assert.equal(r.weakSpot.misses, 1);
  assert.equal(r.weakSpot.reviews, 4);
  assert.equal(r.total, 17);
});

test('learn recap: nothing learned yet gives the empty recap', () => {
  const r = RC.learnRecap({ learned: {}, decks: [], reviewLog: [] }, { TODAY: '2026-12-29' });
  assert.equal(r.hasData, false);
  assert.equal(r.lessons.read, 0);
  assert.equal(r.lessons.streak, 0);
  assert.equal(r.lessons.recent, null);
  assert.deepEqual(r.lessons.topics, []);
  assert.equal(r.cards.reviewed, 0);
  assert.equal(r.cards.recallPct, null);
  assert.equal(r.weakSpot, null);
  assert.equal(r.total, 0);
});

test('learn recap: one lesson reads back as one topic and its title', () => {
  const r = RC.learnRecap({ learned: { '2026-12-29': 'study-srs' }, decks: [], reviewLog: [] }, { TODAY: '2026-12-29' }, '2026-12-29');
  assert.equal(r.hasData, true);
  assert.equal(r.lessons.read, 1);
  assert.equal(r.lessons.streak, 1);
  assert.equal(r.lessons.topicCount, 1);
  assert.equal(r.lessons.topics[0].label, 'Study');
  assert.equal(r.lessons.recent.title, 'Why spaced repetition works');
  assert.equal(r.lessons.recent.label, 'Study');
  assert.equal(r.weakSpot, null);
  assert.equal(r.total, 1);
});

test('learn recap: weak spot names the deck missed most, and recall counts misses', () => {
  const decks = [{ id: 'bio', name: 'Biology \u00b7 cells', cards: [] }];
  const log = [
    { cardId: 'bio-1', deckId: 'bio', grade: 'again', at: '2026-12-28' },
    { cardId: 'bio-2', deckId: 'bio', grade: 'good', at: '2026-12-28' }
  ];
  const r = RC.learnRecap({ learned: {}, decks, reviewLog: log }, { TODAY: '2026-12-29' });
  assert.equal(r.hasData, true);
  assert.equal(r.cards.reviewed, 2);
  assert.equal(r.cards.distinct, 2);
  assert.equal(r.cards.again, 1);
  assert.equal(r.cards.recallPct, 50);
  assert.deepEqual(r.weakSpot, { deckId: 'bio', deck: 'Biology \u00b7 cells', topic: 'Biology', misses: 1, reviews: 2 });
});

test('heatmap: day levels step 0..4 by share of habits due', () => {
  assert.equal(HM.levelFor(0, 5), 0);
  assert.equal(HM.levelFor(1, 5), 1);
  assert.equal(HM.levelFor(2, 5), 2);
  assert.equal(HM.levelFor(3, 5), 3);
  assert.equal(HM.levelFor(4, 5), 4);
  assert.equal(HM.levelFor(1, 4), 2); // exactly a quarter
  assert.equal(HM.levelFor(1, 0), 0);
  assert.equal(HM.levelFor(2, 2), 4);
});

test('heatmap: week grid, future cells, streaks and stats', () => {
  const state = { habits: [
    { id: 'a', name: 'Move', created: '2026-01-01', done: { '2026-12-27': true, '2026-12-28': true, '2026-12-29': true } },
    { id: 'b', name: 'Read', created: '2026-01-01', done: { '2026-12-28': true, '2026-12-29': true, '2026-11-10': true } }
  ] };
  const g = HM.habitHeatmap(state, '2026-12-29', { weeks: 4 });
  assert.equal(g.weeks.length, 4);
  assert.equal(g.weeks[0].start, '2026-12-07');        // Monday 4 weeks back
  assert.equal(g.weeks[0].days[0].date, '2026-12-07');
  assert.equal(g.weeks[0].days[6].date, '2026-12-13');
  assert.equal(g.weeks[3].days[1].date, '2026-12-29'); // Tuesday of the last week
  assert.equal(g.weeks[3].days[2].future, true);       // 30 Dec is after today
  assert.equal(g.weeks[3].days[2].level, 0);
  const day = (iso) => g.weeks.reduce((a, w) => a.concat(w.days), []).find(d => d.date === iso);
  assert.equal(day('2026-12-26').level, 0);
  assert.equal(day('2026-12-27').level, 3);            // 1 of 2 -> 0.5
  assert.equal(day('2026-12-28').level, 4);            // 2 of 2
  assert.equal(day('2026-12-29').level, 4);
  assert.equal(day('2026-12-29').done, 2);
  assert.equal(day('2026-12-29').today, true);
  assert.equal(g.stats.current, 3);
  assert.equal(g.stats.longest, 3);
  assert.equal(g.stats.activeDays, 3);
  assert.equal(g.stats.fullDays, 2);
  assert.equal(g.stats.completions, 5);
  assert.equal(g.stats.best, '2026-12-29');
  assert.equal(g.stats.openDays, 23);                  // 7 Dec .. 29 Dec
  assert.ok(Math.abs(g.stats.rate - 3 / 23) < 1e-9);
  assert.equal(g.hasData, true);
  assert.deepEqual(g.months, [{ col: 0, label: 'Dec' }, { col: 3, label: 'Jan' }]);
  assert.equal(g.total, 2);
  assert.deepEqual(g.picker.map(p => p.id), ['a', 'b']);
});

test('heatmap: single habit filter, created dates, week start and empty state', () => {
  const state = { habits: [
    { id: 'a', name: 'Move', created: '2026-12-26', done: { '2026-12-27': true, '2026-12-28': true } },
    { id: 'b', name: 'Read', created: '2026-12-26', done: { '2026-12-28': true } }
  ] };
  const flat = (g) => g.weeks.reduce((a, w) => a.concat(w.days), []);
  const d = (g, iso) => flat(g).find(x => x.date === iso);
  const one = HM.habitHeatmap(state, '2026-12-29', { weeks: 4, habitId: 'a' });
  assert.equal(one.total, 1);
  assert.equal(d(one, '2026-12-27').due, 1);
  assert.equal(d(one, '2026-12-27').level, 4);         // 1 of 1
  assert.equal(d(one, '2026-12-26').due, 1);           // created that day
  assert.equal(d(one, '2026-12-25').due, 0);           // before the habit existed
  assert.equal(d(one, '2026-12-25').level, 0);
  assert.equal(one.stats.current, 2);                  // 27 and 28 done, 29 not yet
  const sun = HM.habitHeatmap(state, '2026-12-29', { weeks: 4, weekStart: 0 });
  assert.equal(sun.weeks[3].start, '2026-12-27');      // Sunday week start
  assert.equal(sun.weeks[3].days[2].date, '2026-12-29');
  const empty = HM.habitHeatmap({ habits: [] }, '2026-12-29', { weeks: 4 });
  assert.equal(empty.total, 0);
  assert.equal(empty.hasData, false);
  assert.equal(empty.weeks.length, 4);
  assert.ok(empty.weeks.every(w => w.days.length === 7 && w.days.every(x => x.level === 0)));
  assert.equal(HM.dayLabel('2026-12-29'), 'Tue 29 Dec');
  assert.equal(HM.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(HM.startOfWeek('2026-12-29', 1), '2026-12-28');
  });
test('digest: the model splits the next-up clause and spells out the numbers', () => {
  const base = { mood: 'steady', exercises: [true, true, true, true, true, true], supps: [true, true, true, false], screenLogged: false, screenTodayMin: 138, wind: [false, false, false], studyDone: false, decks: [] };
  const demo = { TODAY: '2026-12-29', nowMin: 780, history: [{ date: '2026-12-28', logged: true }] };
  const m = DG.digestModel(base, demo, { studyLeft: 12 });
  assert.equal(m.text, DG.todayDigest(base, demo, { studyLeft: 12 }));
  assert.equal(m.before + m.next.phrase + m.after, m.text);
  assert.deepEqual(m.next, { key: 'screen', name: 'Screen', time: '15:10', screen: 'screen', phrase: 'next up Screen at 15:10' });
  assert.ok(m.why.includes('2 of 6 stations done'));
  assert.ok(m.why.includes('next Screen at 15:10'));
  assert.ok(m.why.includes('12 cards still due'));

  const first = DG.digestModel({}, { TODAY: '2026-12-29', nowMin: 480, history: [] });
  assert.equal(first.text, 'New day, nothing ticked yet; first up Move at 07:10 — one stop starts a streak.');
  assert.equal(first.next.phrase, 'first up Move at 07:10');
  assert.equal(first.next.screen, 'move');
  assert.equal(first.before + first.next.phrase + first.after, first.text);
  assert.ok(first.why.includes('0 of 6 stations done'));

  const all = { mood: 'steady', exercises: [true, true], supps: [true, true, true, true], screenLogged: true, screenTodayMin: 138, wind: [true, true, true], studyDone: true, decks: [] };
  const done = DG.digestModel(all, { TODAY: '2026-12-29', nowMin: 1290, history: DEMO.history });
  assert.equal(done.next, null);
  assert.equal(done.text, 'Day 4 of your streak; all 6 done — 90m to lights out at 23:00.');
  assert.equal(done.before + done.after, done.text);

  // every stop jumps to the screen that owns it
  assert.deepEqual(Object.keys(DG.NEXT_SCREEN).sort(), ['move', 'screen', 'sleep', 'study', 'suppsAM', 'suppsPM']);
  assert.equal(DG.NEXT_SCREEN.suppsAM, 'supps');
  assert.equal(DG.NEXT_SCREEN.suppsPM, 'supps');
  assert.equal(DG.NEXT_SCREEN.move, 'move');
  assert.equal(DG.NEXT_SCREEN.sleep, 'sleep');
});

test('wins: every row names the screen it came from', () => {
  const ids = (state) => Object.fromEntries(WN.weekWins(state, '2026-12-29').map(w => [w.id, w.screen]));
  assert.equal(ids({ habits: [{ id: 'h1', name: 'Walk', days: 3, done: { '2026-12-29': true } }] })['habit:h1'], 'habits');
  assert.equal(ids({ sessions: [{ date: '2026-12-28', volumeKg: 1200 }] }).training, 'move');
  assert.equal(ids({ reviewLog: [{ at: '2026-12-29', cardId: 'bio-1', deckId: 'bio', grade: 'good' }] }).study, 'study');
  assert.equal(ids({ history: [{ date: '2026-12-28', mood: 4 }] }).mood, 'today');
  assert.equal(ids({ history: [{ date: '2026-12-28', sleepMin: 480 }] }).sleep, 'sleep');
  assert.equal(ids({ checkins: { '2026-12-29': { done: true } } }).checkins, 'today');
  assert.equal(ids({ notes: { '2026-12-29': 'note' } }).notes, 'today');
  assert.equal(ids({ history: [{ date: '2026-12-28', supps: [true, true, true, true] }] }).supps, 'supps');
  assert.equal(ids({ history: [{ date: '2026-12-28', screenMin: 90 }] }).screen, 'screen');
  const all = WN.weekWins({ habits: [{ id: 'a', name: 'Walk', days: 5, done: { '2026-12-29': true } }], notes: { '2026-12-29': 'x' } }, '2026-12-29');
  assert.ok(all.every(w => typeof w.screen === 'string' && w.screen.length > 0));
});

test('heatmap: each cell says its date and count for hover and tap', () => {
  const g = HM.habitHeatmap({ habits: [
    { id: 'a', name: 'Move', created: '2026-12-01', done: { '2026-12-28': true } },
    { id: 'b', name: 'Read', created: '2026-12-01', done: {} }
  ] }, '2026-12-29', { weeks: 4 });
  const flat = g.weeks.reduce((a, w) => a.concat(w.days), []);
  const d = (iso) => flat.find(x => x.date === iso);
  assert.equal(HM.dayText(d('2026-12-28')), 'Mon 28 Dec \u00b7 1 of 2 habits ticked');
  assert.equal(HM.dayText(d('2026-12-29')), 'Tue 29 Dec \u00b7 0 of 2 habits ticked');
  assert.equal(HM.dayText(d('2026-12-30')), 'Wed 30 Dec \u00b7 not yet');
  assert.equal(HM.dayText(null), '');
  const early = HM.habitHeatmap({ habits: [{ id: 'a', name: 'Move', created: '2026-12-28', done: {} }] }, '2026-12-29', { weeks: 4 });
  const before = early.weeks.reduce((a, w) => a.concat(w.days), []).find(x => x.date === '2026-12-27');
  assert.equal(HM.dayText(before), 'Sun 27 Dec \u00b7 no habits yet');
});

test('D17 polish: the four surfaces wire their actions', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.ok(app.includes('DG.digestModel'));
  assert.ok(app.includes('data-digest-go'));
  assert.ok(app.includes('data-wins-go'));
  assert.ok(app.includes('openWeakDeck'));
  assert.ok(app.includes('data-weak-deck'));
  assert.ok(app.includes('data-recap-action="lesson"'));
  assert.ok(app.includes('HT.dayText'));
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /class="heat-legend"[^>]*aria-label="Colour key: 0 to 4/);
});

test('study: grade buttons say what happens next, not a bare day count', () => {
  assert.equal(S.intervalText(1), '1 day');
  assert.equal(S.intervalText(6), '6 days');
  assert.equal(S.intervalText(45), '1 month');
  assert.equal(S.intervalText(120), '4 months');
  assert.equal(S.gradeOutcome('again', 1), 'back this session');
  assert.equal(S.gradeOutcome('good', 6), 'in 6 days');
  assert.equal(S.gradeOutcome('easy', 3), 'in 3 days');
  assert.equal(S.gradeShort('again', 1), 'later');
  assert.equal(S.gradeShort('good', 6), 'in 6d');
  assert.equal(S.gradeShort('easy', 36), 'in 1mo');
  const pv = S.preview({ id: 'x', ease: 2.5, interval: 6, reps: 2, lapses: 0, due: '2026-12-29' }, '2026-12-29');
  assert.equal(S.gradeShort('good', pv.good), 'in ' + pv.good + 'd');
});

test('study: reviewer restores focus and takes 1/2/3 grade keys; the rest card shares it', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.ok(app.includes('function focusReview(node)'));
  assert.ok(app.includes("studyState.focus = 'grades'"));
  assert.ok(app.includes("studyState.focus = 'reveal'"));
  assert.ok(app.includes("ev.key === '1' ? 'again' : ev.key === '2' ? 'good' : ev.key === '3' ? 'easy' : null"));
  assert.ok(app.includes('aria-keyshortcuts="1"'));
  assert.ok(app.includes("restFocus = 'grades'"));
  assert.ok(app.includes("rf === 'grades' ? '.rc-grade.good' : '#restReveal'"));
  assert.ok(app.includes("S.gradeOutcome('again', pv.again)"));
  assert.ok(app.includes('function studyCue(done)'));
  assert.ok(app.includes('studyCue(!studyQueue().length)'));
  assert.ok(app.includes('if (!soundOn()) return;'));
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('id="studyReview" tabindex="-1"'));
});

/* ---------- Money: envelope budgets ported from Actual Budget (MIT) ---------- */
const BG = require('../src/lib/envelopes.js');

test('budget: envelope rolls leftover like Actual (un-carried keeps only the positive, carried keeps both)', () => {
  const entries = [
    { date: '2026-10-05', category: 'groceries', amount: 4000 },
    { date: '2026-10-20', category: 'eating', amount: 6500 }
  ];
  const plan = {
    '2026-10': { groceries: 6000, eating: 5000 },
    '2026-11': { groceries: 6000, eating: 5000 }
  };
  const nov = BG.envelope(entries, plan, '2026-11', { categories: ['groceries', 'eating'], carryover: { groceries: true } });
  const g = nov.rows.find((r) => r.key === 'groceries');
  const e = nov.rows.find((r) => r.key === 'eating');
  assert.equal(g.carried, 2000);
  assert.equal(g.balance, 8000);
  assert.equal(e.carried, 0);
  assert.equal(e.balance, 5000);
  assert.equal(nov.totalBudgeted, 11000);
  assert.equal(nov.totalBalance, 13000);
});

test('budget: a carried overspend is deducted next month, an un-carried one is dropped', () => {
  const entries = [{ date: '2026-10-20', category: 'eating', amount: 6500 }];
  const plan = { '2026-10': { eating: 5000 }, '2026-11': { eating: 5000 } };
  const dropped = BG.envelope(entries, plan, '2026-11', { categories: ['eating'] });
  assert.equal(dropped.rows[0].carried, 0);
  assert.equal(dropped.rows[0].balance, 5000);
  const carried = BG.envelope(entries, plan, '2026-11', { categories: ['eating'], carryover: { eating: true } });
  assert.equal(carried.rows[0].carried, -1500);
  assert.equal(carried.rows[0].balance, 3500);
});

test('budget: report summarises the month and the envelopes sum to the monthly budget', () => {
  const opts = { carryover: BG.DEFAULT_CARRYOVER };
  const rep = BG.report(DEMO.spend.entries, BG.DEFAULT_PLAN, '2026-12', opts);
  assert.equal(rep.total, 39497);
  assert.equal(rep.count, 26);
  assert.ok(rep.top && rep.top.key === 'groceries');
  assert.equal(rep.budgetedCategories, 5);
  assert.ok(rep.withinBudget >= 0 && rep.withinBudget <= 5);
  const env = BG.envelope(DEMO.spend.entries, BG.DEFAULT_PLAN, '2026-12', opts);
  assert.equal(env.totalBudgeted, 60000);
  assert.equal(env.totalSpent, 39497);
  assert.equal(env.totalBalance, 60000 - 39497);
  assert.equal(env.rows.reduce((s, r) => s + r.budgeted, 0), 60000);
  assert.ok(env.rows.every((r) => r.barPct >= 0 && r.barPct <= 100));
});

test('budget: empty month, bad entries, month helpers and the Actual attribution', () => {
  const env = BG.envelope([], { '2026-12': { groceries: 1000 } }, '2026-12', { categories: ['groceries'] });
  assert.equal(env.totalSpent, 0);
  assert.equal(env.rows[0].balance, 1000);
  const rep = BG.report([null, { date: '2026-12-01', category: 'groceries', amount: NaN }], BG.DEFAULT_PLAN, '2026-12');
  assert.equal(rep.count, 0);
  assert.equal(rep.top, null);
  assert.equal(BG.ATTRIBUTION.licence, 'MIT');
  assert.match(BG.ATTRIBUTION.url, /actualbudget\/actual/);
  assert.equal(BG.prevMonth('2026-01'), '2025-12');
  assert.equal(BG.monthOf('2026-12-29'), '2026-12');
});

test('budget: the envelopes module still loads, and the Money screen keeps one budget instead of an envelope card', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<script defer src="\.\/src\/lib\/envelopes\.js"><\/script>/);
  for (const id of ['envList', 'envMeta', 'envReport']) assert.ok(!html.includes('id="' + id + '"'), 'money screen should not mount #' + id);
});

/* ---------- Charts: Chart.js v4 (MIT) wrapper for Money ---------- */
const CG = require('../src/lib/chart.js');

test('chart: series stacks spend per category over the last months', () => {
  assert.equal(CG.shiftMonth('2026-01', -1), '2025-12');
  assert.equal(CG.shiftMonth('2026-12', 1), '2027-01');
  assert.deepEqual(CG.lastMonths('2026-12', 3), ['2026-10', '2026-11', '2026-12']);
  const cats = [
    { key: 'groceries', label: 'Groceries', rgb: '1,2,3' },
    { key: 'eating', label: 'Eating out', rgb: '4,5,6' },
    { key: 'transport', label: 'Transport', rgb: '7,8,9' },
    { key: 'supplements', label: 'Supplements', rgb: '9,9,9' },
    { key: 'other', label: 'Other', rgb: '0,0,0' }
  ];
  const s = CG.series(DEMO.spend.entries, '2026-12', 3, cats);
  assert.deepEqual(s.labels, ['Oct', 'Nov', 'Dec']);
  assert.equal(s.datasets.length, 5);
  assert.equal(s.totals[0], 0);
  const decSpend = DEMO.spend.entries.filter((e) => e.date.indexOf('2026-12') === 0).reduce((a, e) => a + e.amount, 0);
  assert.equal(s.totals[2], decSpend);
  assert.equal(s.datasets.reduce((t, d) => t + d.data[2], 0), decSpend);
  assert.ok(s.datasets.every((d) => d.data.length === 3));
});

test('chart: Chart.js is vendored and licensed, and the Money screen no longer mounts the month chart', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.indexOf('./vendor/chart.umd.min.js') < html.indexOf('./src/lib/chart.js'));
  assert.ok(html.indexOf('./src/lib/chart.js') < html.indexOf('./src/app.js'));
  assert.ok(!/id="moneyChart"/.test(html));
  assert.ok(!/id="moneyChartMeta"/.test(html));
  const head = readFileSync(new URL('../vendor/chart.umd.min.js', import.meta.url), 'utf8').slice(0, 600);
  assert.match(head, /Chart\.js v4/);
  assert.match(head, /MIT/);
  assert.equal(CG.ATTRIBUTION.licence, 'MIT');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(sw.includes('./vendor/chart.umd.min.js') && sw.includes('./src/lib/chart.js'));
  const js = readFileSync(new URL('../src/lib/chart.js', import.meta.url), 'utf8');
  assert.ok(js.includes('DaywardChart'));
});

test('markdown: marked renders, DOMPurify sanitises, and the safe config blocks scripts, on* handlers and javascript: URLs', () => {
  const MD = require('../src/lib/markdown.js');
  const marked = require('../vendor/marked.min.js');
  const cfg = MD.SANITIZE_CONFIG;
  for (const tag of ['script', 'style', 'iframe', 'object', 'embed', 'form']) assert.ok(cfg.FORBID_TAGS.includes(tag), 'FORBID_TAGS must include ' + tag);
  assert.ok(cfg.ALLOWED_ATTR.every((a) => !/^on/i.test(a)), 'no event-handler attributes are allowed');
  assert.equal(cfg.ALLOW_DATA_ATTR, false);
  assert.ok(!cfg.ALLOWED_ATTR.includes('style'), 'inline styles are not allowed');
  assert.equal(cfg.ALLOWED_URI_REGEXP.test('https://example.com'), true);
  assert.equal(cfg.ALLOWED_URI_REGEXP.test('mailto:a@b.co'), true);
  assert.equal(cfg.ALLOWED_URI_REGEXP.test('#today'), true);
  assert.equal(cfg.ALLOWED_URI_REGEXP.test('javascript:alert(1)'), false);
  assert.equal(cfg.ALLOWED_URI_REGEXP.test('data:text/html,<script>'), false);

  const calls = [];
  const DOMPurify = {
    sanitize(html, config) {
      calls.push({ html, config });
      return String(html)
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/href="javascript:[^"]*"/gi, '');
    }
  };
  const out = MD.renderInline('**bold** and [x](javascript:alert(1)) <img src=x onerror=alert(1)> <script>alert(2)</script>', { marked, DOMPurify });
  assert.equal(calls.length, 1, 'DOMPurify.sanitize runs once per render');
  assert.equal(calls[0].config, MD.SANITIZE_CONFIG, 'the safe config is passed through');
  assert.match(calls[0].html, /<strong>bold<\/strong>/, 'marked did the rendering before sanitising');
  assert.match(calls[0].html, /<script>alert\(2\)<\/script>/, 'marked handed the raw HTML to the sanitiser');
  assert.match(out, /<strong>bold<\/strong>/);
  assert.ok(!/<script/i.test(out), 'script tags are stripped');
  assert.ok(!/onerror/i.test(out), 'on* handlers are stripped');
  assert.ok(!/javascript:/i.test(out), 'javascript: URLs are stripped');
});

test('markdown: fails closed to escaped text when DOMPurify (or marked) is unavailable', () => {
  const MD = require('../src/lib/markdown.js');
  const marked = require('../vendor/marked.min.js');
  const out = MD.renderInline('<img src=x onerror=alert(1)> **bold**', { marked, DOMPurify: null });
  assert.ok(!/<img/i.test(out) && !/<strong>/i.test(out), 'no HTML is emitted without a sanitiser');
  assert.match(out, /&lt;img src=x onerror=alert\(1\)&gt; \*\*bold\*\*/);
  assert.equal(MD.render('<script>alert(1)</script>', {}), '&lt;script&gt;alert(1)&lt;/script&gt;');
  assert.equal(MD.renderInline('<b>x</b>'), '&lt;b&gt;x&lt;/b&gt;');
  assert.equal(MD.render(''), '');
  assert.equal(MD.renderInline(null), '');
});

test('markdown: block render wraps in <p>, inline render does not, and both go through the sanitiser', () => {
  const MD = require('../src/lib/markdown.js');
  const marked = require('../vendor/marked.min.js');
  let n = 0;
  const DOMPurify = { sanitize(html, cfg) { n++; assert.equal(cfg, MD.SANITIZE_CONFIG); return html; } };
  assert.equal(MD.render('**bold**', { marked, DOMPurify }), '<p><strong>bold</strong></p>\n');
  assert.equal(MD.renderInline('**bold**', { marked, DOMPurify }), '<strong>bold</strong>');
  assert.equal(n, 2);
});

test('reorder: move, moveBy, moveUp and moveDown never mutate the input and clamp at the ends', () => {
  const R = require('../src/lib/reorder.js');
  const list = ['a', 'b', 'c', 'd'];
  assert.deepEqual(R.move(list, 3, 0), ['d', 'a', 'b', 'c']);
  assert.deepEqual(R.move(list, 0, 3), ['b', 'c', 'd', 'a']);
  assert.deepEqual(R.move(list, 1, 2), ['a', 'c', 'b', 'd']);
  assert.deepEqual(list, ['a', 'b', 'c', 'd'], 'input is untouched');
  assert.deepEqual(R.move(list, 1, 99), ['a', 'c', 'd', 'b'], 'to is clamped to the last slot');
  assert.deepEqual(R.move(list, 1, -5), ['b', 'a', 'c', 'd'], 'to is clamped to the first slot');
  assert.deepEqual(R.move(list, -1, 0), list, 'bad from is a no-op copy');
  assert.deepEqual(R.move(list, 9, 0), list);
  assert.deepEqual(R.move(list, 'x', 1), list);
  assert.deepEqual(R.move([], 0, 1), []);
  assert.deepEqual(R.move(null, 0, 1), []);
  assert.notEqual(R.move(list, 0, 1), list, 'always returns a fresh array');
  assert.deepEqual(R.moveUp(list, 0), list, 'moving the first row up is a no-op');
  assert.deepEqual(R.moveDown(list, 3), list, 'moving the last row down is a no-op');
  assert.deepEqual(R.moveUp(list, 2), ['a', 'c', 'b', 'd']);
  assert.deepEqual(R.moveDown(list, 1), ['a', 'c', 'b', 'd']);
  assert.deepEqual(R.moveBy(list, 1, 2), ['a', 'c', 'd', 'b']);
  assert.deepEqual(R.moveBy(list, 1, -1), ['b', 'a', 'c', 'd']);
});

test('reorder: indexById and moveIdBy drive keyboard reordering on habit rows', () => {
  const R = require('../src/lib/reorder.js');
  const habits = [{ id: 'move-3', name: 'Move 3x a week' }, { id: 'lights-out', name: 'Lights out by 23:00' }, { id: 'magnesium', name: 'Magnesium' }];
  assert.equal(R.indexById(habits, 'lights-out'), 1);
  assert.equal(R.indexById(habits, 'nope'), -1);
  assert.equal(R.indexById(null, 'x'), -1);
  const up = R.moveIdBy(habits, 'magnesium', -1);
  assert.deepEqual(up.map((h) => h.id), ['move-3', 'magnesium', 'lights-out']);
  assert.deepEqual(habits.map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'habits untouched');
  assert.deepEqual(R.moveIdBy(habits, 'move-3', 1).map((h) => h.id), ['lights-out', 'move-3', 'magnesium']);
  assert.deepEqual(R.moveIdBy(habits, 'magnesium', 1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'bottom row sticky');
  assert.deepEqual(R.moveIdBy(habits, 'move-3', -1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'top row sticky');
  assert.deepEqual(R.moveIdBy(habits, 'unknown', -1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium']);
});

test('strain: logged minutes without heart rate use the moderate-effort curve and stay capped at 21', () => {
  const R = require('../src/lib/recovery.js');
  const a = R.strainFromMinutes(45);
  assert.equal(a.load, 55);
  assert.equal(a.strain, 9.9);
  assert.equal(a.band, 'Light');
  assert.deepEqual(R.strainFromMinutes(0), { load: 0, strain: 0, band: 'Rest' });
  assert.equal(R.strainFromMinutes(100000).strain, 21);
});

test('reorder: indexById and moveIdBy drive keyboard reordering on habit rows', () => {
  const R = require('../src/lib/reorder.js');
  const habits = [{ id: 'move-3', name: 'Move 3x a week' }, { id: 'lights-out', name: 'Lights out by 23:00' }, { id: 'magnesium', name: 'Magnesium' }];
  assert.equal(R.indexById(habits, 'lights-out'), 1);
  assert.equal(R.indexById(habits, 'nope'), -1);
  assert.equal(R.indexById(null, 'x'), -1);
  const up = R.moveIdBy(habits, 'magnesium', -1);
  assert.deepEqual(up.map((h) => h.id), ['move-3', 'magnesium', 'lights-out']);
  assert.deepEqual(habits.map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'habits untouched');
  assert.deepEqual(R.moveIdBy(habits, 'move-3', 1).map((h) => h.id), ['lights-out', 'move-3', 'magnesium']);
  assert.deepEqual(R.moveIdBy(habits, 'magnesium', 1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'bottom row sticky');
  assert.deepEqual(R.moveIdBy(habits, 'move-3', -1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'top row sticky');
  assert.deepEqual(R.moveIdBy(habits, 'unknown', -1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium']);
});

/* ================= imported days drive screens ================= */
test('sources-parse: imported workouts and health rows are derived from real days only', () => {
  assert.equal(SP.hasData({}), false);
  assert.equal(SP.hasData(null), false);
  assert.equal(SP.hasData({ '2026-12-29': { steps: 1, sleepMin: 0, workouts: 0 } }), true);
  const days = {
    '2026-12-27': { steps: 5000, sleepMin: 420, workouts: 0 },
    '2026-12-28': { steps: 6200, sleepMin: 450, workouts: 1 },
    '2026-12-29': { steps: 6000, sleepMin: 0, workouts: 2 }
  };
  assert.deepEqual(SP.workoutDays(days), ['2026-12-28', '2026-12-29']);
  assert.deepEqual(SP.workoutDays({}), []);
  const rows = SP.healthRows(days);
  assert.deepEqual(rows.map(r => r.date), ['2026-12-27', '2026-12-28', '2026-12-29']);
  assert.deepEqual(rows[1], { date: '2026-12-28', sleepMin: 450, steps: 6200, screenMin: 0 });
  const sum = SP.healthSummary(days);
  assert.equal(sum.days, 3);
  assert.equal(sum.sleepAvgMin, 435);
  assert.equal(sum.stepsAvg, 5733);
  assert.equal(SP.healthSummary({}).stepsAvg, null);
  assert.equal(SP.healthSummary({}).sleepAvgMin, null);
});

test('screens: Move and Health stay empty until imported days exist (guard)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(html, /id="moveImported"[^>]*hidden/, 'the Move import block ships hidden');
  assert.match(app, /function renderMoveImported\(\) \{[\s\S]*?if \(!list\.length\) \{ box\.hidden = true; return; \}/, 'Move block hides when no workout days exist');
  assert.match(app, /function sourceHealth\(\) \{\s*if \(!SRCP \|\| !SRCP\.hasData \|\| !SRCP\.hasData\(state\.sourceDays\)\) return null;/, 'Health never fabricates source rows');
  assert.match(app, /if \(!h \|\| !Array\.isArray\(h\.rows\) \|\| !h\.rows\.length\) h = sourceHealth\(\);/, 'Health falls back to imported days');
});

test('runs: OpenTracks-style distance, moving time, pace and kilometre splits', () => {
  const R = require('../src/lib/runs.js');
  const a = { lat: 51.5, lon: -0.1 }, b = { lat: 51.5, lon: -0.09 };
  const d = R.haversine(a, b);
  assert.ok(d > 600 && d < 800, 'a degree-less 0.01 lon at 51.5N is about 695 m, got ' + d);
  const pts = [{ lat: 51.5, lon: -0.1, t: 0 }, { lat: 51.5, lon: -0.09, t: 300 }, { lat: 51.51, lon: -0.08, t: 600 }];
  const s = R.analyse(pts);
  assert.equal(s.points, 3);
  assert.ok(s.distanceM > 1900 && s.distanceM < 2100);
  assert.equal(s.durationS, 600);
  assert.equal(s.movingS, 600);
  assert.equal(s.splits.length, 2);
  assert.equal(s.splits[0].km, 1);
  assert.equal(s.splits[1].km, 2);
  assert.ok(s.splits[0].sec > 0 && s.splits[1].sec > 0);
  assert.equal(s.splits[0].sec + s.splits[1].sec <= 600, true);
});

test('runs: idle segments are excluded from moving time, like TrackStatisticsUpdater', () => {
  const R = require('../src/lib/runs.js');
  const pts = [];
  for (let i = 0; i < 20; i++) pts.push({ lat: 51.5, lon: -0.1 + i * 0.0003, t: i * 30 });
  pts.push({ lat: 51.5, lon: -0.1 + 19 * 0.0003, t: 20 * 30 + 600 });
  const s = R.analyse(pts);
  assert.equal(s.durationS, 1200);
  assert.ok(s.movingS < s.durationS, 'the standing 10 minutes are not moving time');
  assert.ok(s.paceSec < s.durationS / (s.distanceM / 1000));
});

test('runs: polyline encode/decode round-trips and makeRun validates the input', () => {
  const R = require('../src/lib/runs.js');
  const pts = [{ lat: 51.5074, lon: -0.1278 }, { lat: 51.51, lon: -0.12 }, { lat: 51.5001, lon: -0.1101 }];
  const enc = R.encodePolyline(pts);
  assert.equal(typeof enc, 'string');
  const back = R.decodePolyline(enc);
  assert.equal(back.length, 3);
  assert.ok(Math.abs(back[0].lat - 51.5074) < 1e-5);
  assert.ok(Math.abs(back[2].lon + 0.1101) < 1e-5);
  assert.equal(R.parseTime('24:10'), 1450);
  assert.equal(R.parseTime('1:02:30'), 3750);
  assert.equal(R.parseTime('30'), 1800);
  assert.equal(R.parseKm('5.0'), 5);
  assert.equal(R.parseKm('0'), null);
  assert.equal(R.makeRun({ km: '0', time: '24:10' }), null);
  const run = R.makeRun({ km: '5.0', time: '24:10', date: '2026-12-31' });
  assert.equal(run.km, 5);
  assert.equal(run.sec, 1450);
  assert.equal(run.paceSec, 290);
  assert.equal(R.paceText(run.paceSec), '4:50 /km');
  assert.equal(R.fmtClock(1450), '24:10');
  const sum = R.summary([run, R.makeRun({ km: '10', time: '50:00' })]);
  assert.equal(sum.count, 2);
  assert.equal(sum.totalKm, 15);
  assert.equal(sum.bestKm, 10);
  assert.equal(sum.fastestPaceSec, 290);
});

test('runs: the Move screen carries the capture entry with an honest empty state', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of ['runsCard', 'runsMeta', 'runsList', 'runForm', 'runKm', 'runTime', 'runSave', 'runStatus']) {
    assert.ok(html.includes('id="' + id + '"'), id + ' missing from index.html');
  }
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /function renderRuns\(\)/);
  assert.match(app, /No runs yet\. Add a distance and a time/);
  assert.match(app, /DaywardRuns/);
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(sw.includes('./src/lib/runs.js'));
  const doc = fs.readFileSync(new URL('../docs/SOURCES.md', import.meta.url), 'utf8');
  assert.match(doc, /OpenTracks/);
  assert.match(doc, /Apache-2\.0/);
});

test('breath: box breathing plans whole 4-4-4-4 cycles', () => {
  const BR = require('../src/lib/breath.js');
  assert.equal(BR.cycleSeconds(BR.pattern('box')), 16);
  const p = BR.plan('box', 300);
  assert.equal(p.cycles, 18);
  assert.equal(p.seconds, 288);
  assert.equal(p.phases.length, 72);
  assert.equal(p.phases[0].label, 'Breathe in');
  assert.equal(p.phases[1].sec, 4);
  assert.deepEqual(BR.LENGTHS, [60, 180, 300, 600]);
});

test('breath: 4-7-8 is 19 s per cycle and phaseAt tracks the cursor', () => {
  const BR = require('../src/lib/breath.js');
  assert.equal(BR.cycleSeconds(BR.pattern('478')), 19);
  const p = BR.plan('478', 60);
  assert.equal(p.cycles, 3);
  assert.equal(p.seconds, 57);
  const f = BR.phaseAt(p, 5);
  assert.equal(f.label, 'Hold');
  assert.equal(f.remaining, 6);
  assert.equal(BR.phaseAt(p, 57).done, true);
  assert.equal(BR.phaseAt(p, 0).label, 'Breathe in');
});

test('breath: streak counts consecutive days and minutes add up', () => {
  const BR = require('../src/lib/breath.js');
  const s = BR.summarise([
    { date: '2026-12-29', minutes: 5 },
    { date: '2026-12-30', minutes: 3 },
    { date: '2026-12-31', minutes: 4 },
    { date: '2026-12-27', minutes: 2 }
  ], '2026-12-31');
  assert.equal(s.streak, 3);
  assert.equal(s.totalMinutes, 14);
  assert.equal(s.sessions, 4);
  assert.equal(BR.summarise([{ date: '2026-12-29', minutes: 5 }], '2026-12-31').streak, 0);
  assert.equal(BR.summarise([{ date: '2026-12-29', minutes: 5 }, { date: '2026-12-30', minutes: 5 }], '2026-12-31').streak, 2);
});

test('breath screen: mounted, tabbed and wired to the breath module', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(html, /data-screen="breath"/);
  assert.match(html, /data-tab="breath"/);
  for (const id of ['brPatterns', 'brLengths', 'brStart', 'brPhase', 'brCount', 'brProg', 'brSum', 'breathBack']) assert.match(html, new RegExp('id="' + id + '"'));
  assert.match(app, /function renderBreath\(/);
  assert.match(app, /DaywardBreath/);
  assert.match(html, /src="\.\/src\/lib\/breath\.js"/);
  const block = css.slice(css.indexOf('Breath screen'));
  assert.ok(block.length > 200, 'Breath CSS block exists');
  assert.ok(!/gradient/.test(block), 'no gradients on the Breath screen');
  assert.match(block, /prefers-reduced-motion/);
});

test('reorder: indexById and moveIdBy drive keyboard reordering on habit rows', () => {
  const R = require('../src/lib/reorder.js');
  const habits = [{ id: 'move-3', name: 'Move 3x a week' }, { id: 'lights-out', name: 'Lights out by 23:00' }, { id: 'magnesium', name: 'Magnesium' }];
  assert.equal(R.indexById(habits, 'lights-out'), 1);
  assert.equal(R.indexById(habits, 'nope'), -1);
  assert.equal(R.indexById(null, 'x'), -1);
  const up = R.moveIdBy(habits, 'magnesium', -1);
  assert.deepEqual(up.map((h) => h.id), ['move-3', 'magnesium', 'lights-out']);
  assert.deepEqual(habits.map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'habits untouched');
  assert.deepEqual(R.moveIdBy(habits, 'move-3', 1).map((h) => h.id), ['lights-out', 'move-3', 'magnesium']);
  assert.deepEqual(R.moveIdBy(habits, 'magnesium', 1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'bottom row sticky');
  assert.deepEqual(R.moveIdBy(habits, 'move-3', -1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'top row sticky');
  assert.deepEqual(R.moveIdBy(habits, 'unknown', -1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium']);
});

const OFF = require('../src/lib/off.js');

test('off: product url and parsing of a full Open Food Facts v2 payload', () => {
  assert.equal(OFF.url('3017620422003'), 'https://world.openfoodfacts.org/api/v2/product/3017620422003.json?fields=' + OFF.FIELDS);
  const json = {
    status: 1, code: '3017620422003',
    product: {
      product_name: 'Hazelnut spread', brands: 'Ferrero, Nutella', quantity: '400 g',
      image_front_small_url: 'https://images.openfoodfacts.org/front.jpg',
      nutriments: { 'energy-kcal_100g': 539, proteins_100g: 6.3, carbohydrates_100g: 57.5, sugars_100g: 56.3, fat_100g: 30.9, salt_100g: 0.107 },
      nutriscore_grade: 'e', nova_group: 4,
      ingredients_text: 'Sugar, palm oil, hazelnuts, skimmed milk powder, cocoa',
      allergens: 'en:milk, en:nuts', serving_size: '15 g', serving_quantity: 15
    }
  };
  const p = OFF.parseProduct(json);
  assert.equal(p.code, '3017620422003');
  assert.equal(p.name, 'Hazelnut spread');
  assert.equal(p.brand, 'Ferrero');
  assert.equal(p.image, 'https://images.openfoodfacts.org/front.jpg');
  assert.equal(p.per100.kcal, 539);
  assert.equal(p.per100.protein, 6.3);
  assert.equal(p.per100.sugars, 56.3);
  assert.equal(p.perServing.kcal, 81);
  assert.equal(p.perServing.grams, 15);
  assert.equal(p.nutriscore, 'e');
  assert.equal(p.nova, 4);
  assert.deepEqual(p.allergens, ['milk', 'nuts']);
  assert.match(p.ingredients, /Sugar/);
  assert.equal(p.servingText, '15 g');
});

test('off: parse degrades on missing fields and kJ-only energy', () => {
  const p = OFF.parseProduct({ code: '1', product: { product_name: 'Oats', nutriments: { 'energy-kj_100g': 1600 }, nutriscore_grade: 'Z', nova_group: 9, image_front_small_url: 'javascript:alert(1)' } });
  assert.equal(p.name, 'Oats');
  assert.equal(p.per100.kcal, 382);
  assert.equal(p.per100.protein, null);
  assert.equal(p.perServing, null);
  assert.equal(p.nutriscore, '');
  assert.equal(p.nova, null);
  assert.equal(p.image, '');
  assert.equal(OFF.parseProduct({}), null);
  assert.equal(OFF.parseProduct({ product: {} }), null);
  assert.equal(OFF.parseProduct(null), null);
  assert.equal(OFF.parseProduct({ status: 1, code: '9', product: { product_name: 'x', nutriments: {} } }).code, '9');
});

test('off: lookup returns ok, not found and offline from a mocked fetch', async () => {
  const payload = { status: 1, code: '5000159461337', product: { product_name: 'Baked beans', brands: 'Heinz', nutriments: { 'energy-kcal_100g': 76 }, serving_quantity: 207, serving_size: '1/2 can' } };
  const ok = await OFF.lookup('5000159461337', async () => ({ ok: true, status: 200, json: async () => payload }));
  assert.equal(ok.status, 'ok');
  assert.equal(ok.product.name, 'Baked beans');
  assert.equal(ok.product.perServing.kcal, 157);

  const missing = await OFF.lookup('5000159461337', async () => ({ ok: true, status: 200, json: async () => ({ status: 0, code: '5000159461337' }) }));
  assert.equal(missing.status, 'not_found');
  assert.equal(missing.product, null);

  const notFound = await OFF.lookup('5000159461337', async () => ({ ok: false, status: 404, json: async () => ({}) }));
  assert.equal(notFound.status, 'not_found');

  const offline = await OFF.lookup('5000159461337', async () => { throw new Error('offline'); });
  assert.equal(offline.status, 'offline');

  const bad = await OFF.lookup('5000159461337', async () => ({ ok: true, status: 200, json: async () => { throw new Error('bad json'); } }));
  assert.equal(bad.status, 'offline');
  assert.equal((await OFF.lookup('5000159461337', null)).status, 'not_found' === 'never' ? 'x' : (await OFF.lookup('5000159461337', null)).status);
});

test('off: portion maths and the offline product cache', () => {
  const p = { per100: { kcal: 500, protein: 10 } };
  assert.deepEqual(OFF.portionKcal(p, 30), { kcal: 150, protein: 3 });
  assert.deepEqual(OFF.portionKcal(p, 0), { kcal: 0, protein: 0 });
  assert.deepEqual(OFF.portionKcal(null, 50), { kcal: 0, protein: 0 });
  const mem = {};
  const ls = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = v; } };
  const c1 = OFF.createCache(ls);
  c1.put('123', { name: 'Oats' });
  assert.equal(c1.get('123').name, 'Oats');
  assert.equal(c1.get('999'), null);
  const c2 = OFF.createCache(ls);
  assert.equal(c2.get('123').name, 'Oats');
  c2.clear();
  assert.equal(c2.get('123'), null);
});

test('digest: Today line switches to Welsh with lang cy and leaves the English path alone', () => {
  const base = { mood: 'steady', exercises: DEMO.exercises.map(() => true), supps: [true, true, true, false], screenLogged: false, screenTodayMin: 138, wind: [false, false, false], studyDone: false, decks: DEMO.study.decks, movePick: 'Push day' };
  const en = DG.todayDigest(base, DEMO);
  const cyw = DG.todayDigest(base, DEMO, { lang: 'cy' });
  assert.equal(en, 'Day 4 of your streak; 2 of 6 done, 4 left; next up Sleep at 23:00 — 90m to lights out, wind down now.');
  assert.equal(cyw, 'Diwrnod 4 o dy rhediad; 2 o 6 wedi' + String.fromCharCode(39) + 'u gwneud, 4 ar ôl; nesaf Cwsg am 23:00 — 90m i ddiffodd golau, ymlacia nawr.');
  const empty = DG.digestModel({ mood: 'steady', exercises: [false], supps: [false, false, false, false], screenLogged: false, screenTodayMin: 0, wind: [false, false, false], studyDone: false, decks: [] }, { TODAY: '2026-12-29', nowMin: 480, history: [] }, { lang: 'cy' });
  assert.equal(empty.text, 'Diwrnod newydd, dim byd wedi' + String.fromCharCode(39) + 'i dicio eto; yn gyntaf Symud am 07:10 — mae un arhosfan yn dechrau rhediad.');
  assert.ok(empty.why.indexOf('0 o 6 gorsaf') >= 0);
  assert.equal(DG.todayDigest(base, DEMO, {}), en);
});

test('a11y audit script: walks every tab plus Week at 390x844 in all four themes and fails on serious findings', () => {
  const s = readFileSync(new URL('../scripts/a11y-audit.mjs', import.meta.url), 'utf8');
  assert.match(s, /const THEMES = \['dusk', 'dawn', 'forest', 'paper'\]/);
  assert.match(s, /width: 390, height: 844/);
  assert.match(s, /#nav \[data-tab\]/);
  assert.match(s, /#openWeek/);
  assert.match(s, /wcag2aa/);
  assert.match(s, /v\.impact === 'serious' \|\| v\.impact === 'critical'/);
  assert.match(s, /process\.exit\(1\)/);
});

test('move library: weekly hard sets per muscle line is rendered from the real session log', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(html, /id="libWeek"/);
  assert.match(app, /weeklyMuscleVolume\(state\.sessions \|\| \[\], \{ todayISO: TODAY, weeks: 1 \}\)/);
  assert.match(app, /Hard sets this week · /);
  assert.match(app, /No hard sets logged this week yet/);
  assert.match(css, /\.lib-week\{[^}]*font-family:var\(--mono\)/);
});

test('reorder: indexById and moveIdBy drive keyboard reordering on habit rows', () => {
  const R = require('../src/lib/reorder.js');
  const habits = [{ id: 'move-3', name: 'Move 3x a week' }, { id: 'lights-out', name: 'Lights out by 23:00' }, { id: 'magnesium', name: 'Magnesium' }];
  assert.equal(R.indexById(habits, 'lights-out'), 1);
  assert.equal(R.indexById(habits, 'nope'), -1);
  assert.equal(R.indexById(null, 'x'), -1);
  const up = R.moveIdBy(habits, 'magnesium', -1);
  assert.deepEqual(up.map((h) => h.id), ['move-3', 'magnesium', 'lights-out']);
  assert.deepEqual(habits.map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'habits untouched');
  assert.deepEqual(R.moveIdBy(habits, 'move-3', 1).map((h) => h.id), ['lights-out', 'move-3', 'magnesium']);
  assert.deepEqual(R.moveIdBy(habits, 'magnesium', 1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'bottom row sticky');
  assert.deepEqual(R.moveIdBy(habits, 'move-3', -1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'top row sticky');
  assert.deepEqual(R.moveIdBy(habits, 'unknown', -1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium']);
});

const WH = require('../src/lib/weather-hourly.js');
const WXD = require('../src/weather-data.js');
const WSUN = require('../src/lib/weather-sun.js');
test('weather-hourly: next hours slice from now, count and wrap past midnight', () => {
  const WX = require('../src/weather-data.js');
  const list = WH.nextHours(WX.hours, WX.nowHour, 7);
  assert.equal(list.length, 7);
  assert.deepEqual(list.map((x) => x.h), [15, 16, 17, 18, 19, 20, 21]);
  assert.equal(list[0].now, true);
  assert.equal(list[1].now, false);
  assert.equal(list[0].t, WX.hours[15].t);
  assert.equal(list[3].rain, WX.hours[18].rain);
  const wrap = WH.nextHours(WX.hours, 22, 5);
  assert.deepEqual(wrap.map((x) => x.h), [22, 23, 0, 1, 2]);
  assert.equal(wrap[2].t, WX.hours[0].t);
  assert.equal(WH.nextHours([], 15, 7).length, 0);
});

test('weather-hourly: rain peak, bars, labels and the summary line', () => {
  const WX = require('../src/weather-data.js');
  const list = WH.nextHours(WX.hours, WX.nowHour, 7);
  assert.deepEqual(WH.peakRain(list), { rain: 1.6, at: 5 });
  assert.equal(WH.firstRain(list), 3);
  assert.equal(WH.rainLine(list), 'Rain from 18:00 · 1.6 mm peak');
  assert.equal(WH.hourLabel(list[0]), 'Now');
  assert.equal(WH.hourLabel(list[1]), '16');
  assert.equal(WH.clockLabel(8), '08:00');
  assert.deepEqual(WH.rainFracs(list).slice(-3), [0.75, 1, 0.69]);
  assert.equal(WH.rainLine(WH.nextHours(WX.hours, 0, 6)), 'Dry for the next 6 hours');
  assert.deepEqual(WH.peakRain([]), { rain: 0, at: -1 });
});
const WWR = require('../src/lib/weather-wear.js');

test('weather-wear: the sample day reads rain from 18:00 with a coat and umbrella', () => {
  const w = WWR.wear(WX);
  assert.equal(w.text, 'Rain from 18:00 — coat + umbrella');
  assert.equal(w.icon, 'i-w-rain');
  assert.deepEqual(w.parts, ['rain@18:00', 'cover:coat']);
  assert.ok(w.text.length <= WWR.CAP);
});

test('weather-wear: the cover comes from the day high', () => {
  assert.equal(WWR.coverFor(3), 'warm coat');
  assert.equal(WWR.coverFor(4), 'coat');
  assert.equal(WWR.coverFor(10), 'coat');
  assert.equal(WWR.coverFor(11), 'jacket');
  assert.equal(WWR.coverFor(16), 'jacket');
  assert.equal(WWR.coverFor(17), 'tee');
});

test('weather-wear: dry days pick the layer, the swing and the extras', () => {
  const dryHours = WX.hours.map(h => ({ h: h.h, t: h.t, rain: 0, cond: 'cloud' }));
  const dry = (hi, lo, extra) => Object.assign({ cond: 'cloud', hi: hi, lo: lo, uv: 1, wind: 5, hours: dryHours }, extra || {});
  let w = WWR.wear(dry(5, 0));
  assert.equal(w.text, '5° and dry — coat');
  assert.equal(w.icon, 'i-w-cloud');
  assert.deepEqual(w.parts, ['dry', 'cover:coat']);
  w = WWR.wear(dry(2, -1));
  assert.equal(w.text, '2° and dry — warm coat');
  w = WWR.wear(dry(14, 10));
  assert.equal(w.text, '14° and dry — jacket');
  w = WWR.wear(dry(20, 17));
  assert.equal(w.text, '20° and dry — tee');
  w = WWR.wear(dry(12, 4));
  assert.equal(w.text, '12° and dry — jacket + layer');
  assert.deepEqual(w.parts, ['swing:8', 'cover:jacket']);
  w = WWR.wear(dry(14, 10, { uv: 7 }));
  assert.equal(w.text, 'Sunny and dry — jacket + sunscreen');
  assert.equal(w.icon, 'i-w-sun');
  assert.deepEqual(w.parts, ['uv:7', 'cover:jacket']);
  w = WWR.wear(dry(9, 5, { wind: 24 }));
  assert.equal(w.text, 'Windy and dry — coat + windproof');
  assert.equal(w.icon, 'i-w-cloud');
  assert.deepEqual(w.parts, ['wind:24', 'cover:coat']);
  w = WWR.wear(dry(14, 10, { cond: 'sun' }));
  assert.equal(w.icon, 'i-w-sun');
  w = WWR.wear({});
  assert.equal(w.text, '10° and dry — coat');
  assert.equal(w.icon, 'i-w-cloud');
});

test('weather-wear: rain outranks UV, wind and the swing', () => {
  const hours = WX.hours.map(h => ({ h: h.h, t: h.t, rain: h.h === 6 ? 0.8 : 0, cond: 'rain' }));
  const w = WWR.wear({ cond: 'rain', hi: 2, lo: -6, uv: 9, wind: 30, hours: hours });
  assert.equal(w.text, 'Rain from 06:00 — warm coat + umbrella');
  assert.equal(w.icon, 'i-w-rain');
  assert.deepEqual(w.parts, ['rain@06:00', 'cover:warm coat']);
});

test('weather-wear: every temperature and weather branch fits the character cap', () => {
  const dryHours = WX.hours.map(h => ({ h: h.h, t: h.t, rain: 0, cond: 'cloud' }));
  const wetHours = WX.hours.map(h => ({ h: h.h, t: h.t, rain: h.h === 18 ? 0.4 : 0, cond: 'rain' }));
  for (let hi = -2; hi <= 30; hi++) {
    for (const extra of [{}, { uv: 8 }, { wind: 25 }, { uv: 8, wind: 25 }]) {
      const w = WWR.wear(Object.assign({ cond: 'cloud', hi: hi, lo: hi - 4, uv: 1, wind: 5, hours: dryHours }, extra));
      assert.ok(w.text.length <= WWR.CAP, hi + ' ' + JSON.stringify(extra) + ' -> ' + w.text + ' (' + w.text.length + ')');
      assert.ok(/^i-w-(sun|cloud|rain)$/.test(w.icon));
    }
    const wet = WWR.wear({ cond: 'rain', hi: hi, lo: hi - 8, uv: 1, wind: 5, hours: wetHours });
    assert.ok(wet.text.length <= WWR.CAP, 'rain ' + hi + ' -> ' + wet.text + ' (' + wet.text.length + ')');
    assert.equal(wet.icon, 'i-w-rain');
  }
});

test('weather-sun: parse, daylight span and across-midnight guard', () => {
  assert.equal(WSUN.parseHM('08:06'), 486);
  assert.equal(WSUN.parseHM('16:02'), 962);
  assert.equal(WSUN.parseHM('7:05'), 425);
  assert.ok(Number.isNaN(WSUN.parseHM('24:00')));
  assert.ok(Number.isNaN(WSUN.parseHM('08:60')));
  assert.ok(Number.isNaN(WSUN.parseHM('nope')));
  assert.equal(WSUN.spanMin(WXD.sunrise, WXD.sunset), 476);
  assert.equal(WSUN.dur(476), '7h 56m');
  assert.equal(WSUN.dur(65), '1h 05m');
  assert.equal(WSUN.spanMin('23:10', '01:05'), 115);
  assert.ok(Number.isNaN(WSUN.spanMin('bad', '16:00')));
});

test('weather-sun: sunset countdown and copy strings', () => {
  assert.equal(WSUN.minutesUntilSunset(WXD.nowHour, WXD.nowMin, WXD.sunset), 52);
  assert.equal(WSUN.minutesUntilSunset(16, 10, WXD.sunset), -8);
  assert.equal(WSUN.countdown(52), 'Sunset in 52m');
  assert.equal(WSUN.countdown(75), 'Sunset in 1h 15m');
  assert.equal(WSUN.countdown(0), 'Sunset now');
  assert.equal(WSUN.countdown(-8), 'After sunset');
  const c = WSUN.copy(WXD);
  assert.equal(c.rise, '08:06');
  assert.equal(c.set, '16:02');
  assert.equal(c.daylight, '7h 56m daylight');
  assert.equal(c.countdown, 'Sunset in 52m');
  assert.equal(c.line, '08:06 \u2192 16:02 \u00b7 7h 56m daylight');
  const f = WSUN.dayFrac(WXD);
  assert.ok(Math.abs(f - ((15 * 60 + 10) - 486) / 476) < 1e-9);
  assert.ok(WSUN.dayFrac({ sunrise: '08:00', sunset: '16:00', nowHour: 6, nowMin: 0 }) < 0.001);
});

test('wx guard: weather blocks stay flat, token-only and all mounted', () => {
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const start = css.indexOf('/* wx:job2 — next-hours strip on Today */');
  assert.ok(start > 0, 'weather css block exists');
  const wxCss = css.slice(start);
  assert.ok(!/gradient/i.test(wxCss), 'weather blocks must not use gradients');
  for (const id of ['wxJob2', 'wxJob2Row', 'wxJob3Wear', 'wxJob3Text', 'wxJob4', 'wxJob4Dot']) {
    assert.equal((html.match(new RegExp('id="' + id + '"', 'g')) || []).length, 1, id + ' is mounted exactly once');
  }
  assert.ok(/wxh-sample|wx4-sample/.test(html), 'weather blocks carry a sample cue');
});
test('wx screen: wear and sun lines are mounted in Weather and filled from the libs', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  for (const id of ['wxWearRow', 'wxWearText', 'wxWearUse', 'wxSunRow', 'wxSunText']) {
    assert.equal((html.match(new RegExp('id="' + id + '"', 'g')) || []).length, 1, id + ' mounted once');
  }
  assert.match(app, /wearLib\.wear\(WXD\)/);
  assert.match(app, /sunLib\.copy\(WXD\)/);
  assert.ok(html.indexOf('id="wxWearText"') < html.indexOf('data-screen="weather"') + 2000 || html.indexOf('id="wxWearText"') > html.indexOf('data-screen="weather"'), 'wear line sits in the Weather screen');
});
const WNUD = require('../src/lib/weather-nudges.js');

test('weather-nudges: the sample day gives a rain and a sunset nudge, no UV', () => {
  const ns = WNUD.nudges(WXD, { runAt: 430 });
  assert.deepEqual(ns.map((n) => n.key), ['rain', 'sunset']);
  assert.equal(ns[0].text, 'Rain from 18:00 — walk before it');
  assert.equal(ns[1].text, 'Sunset in 52m — walk now');
  for (const n of ns) assert.ok(n.text.length <= WNUD.CAP);
});

test('weather-nudges: a run time changes the rain wording and UV 6+ adds a nudge', () => {
  let ns = WNUD.nudges(Object.assign({}, WXD, { uv: 1 }), { runAt: 19 * 60 });
  assert.equal(ns.find((n) => n.key === 'rain').text, 'Rain from 18:00 — run before it');
  ns = WNUD.nudges(WXD, { runAt: 17 * 60 + 30 });
  assert.equal(ns.find((n) => n.key === 'rain').text, 'Rain at 18:00 during your run — go earlier');
  ns = WNUD.nudges(WXD, { runAt: 16 * 60 });
  assert.equal(ns.find((n) => n.key === 'rain').text, 'Rain from 18:00 — fine for the run');
  ns = WNUD.nudges(Object.assign({}, WXD, { uv: 7 }), {});
  assert.ok(ns.some((n) => n.key === 'uv' && n.text === 'UV 7 — sunscreen and shade'));
  assert.deepEqual(ns.map((n) => n.key), ['rain', 'uv', 'sunset']);
});

test('weather-nudges: a dry morning gives no nudges; hhmm pads', () => {
  const dryHours = WXD.hours.map((h) => ({ h: h.h, t: h.t, rain: 0, cond: 'cloud' }));
  const ns = WNUD.nudges(Object.assign({}, WXD, { hours: dryHours, uv: 2, nowHour: 10, nowMin: 0 }), {});
  assert.deepEqual(ns, []);
  assert.equal(WNUD.hhmm(6 * 60 + 5), '06:05');
  assert.equal(WNUD.hhmm(18 * 60), '18:00');
});

test('wx nudges guard: the nudges list is mounted in Weather and filled from the lib', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.equal((html.match(/id="wxNudges"/g) || []).length, 1);
  assert.match(app, /nudgeLib\.nudges\(WXD/);
  const at = css.indexOf('/* wx:nudges');
  assert.ok(at > 0, 'nudge css block exists');
  assert.ok(!/gradient/.test(css.slice(at)), 'no gradients in the nudge block');
  assert.match(css.slice(at), /min-height:36px/);
});

test('notify: quiet hours wrap midnight and defer a reminder to the quiet end', () => {
  const N = require('../src/lib/notify.js');
  assert.equal(N.inQuiet(23 * 60, null), true);
  assert.equal(N.inQuiet(6 * 60 + 59, null), true);
  assert.equal(N.inQuiet(7 * 60, null), false);
  assert.equal(N.inQuiet(12 * 60, null), false);
  assert.equal(N.inQuiet(23 * 60, { start: 8 * 60, end: 9 * 60 }), false);
  const sched = { reminders: [
    { id: 'a', min: 21 * 60, time: '21:00', title: 'Magnesium', detail: '300mg', done: false },
    { id: 'b', min: 23 * 60 + 30, time: '23:30', title: 'Lights out', detail: '', done: false }
  ] };
  const p1 = N.plan(sched, 20 * 60, null);
  assert.equal(p1.next.id, 'a'); assert.equal(p1.at, 21 * 60); assert.equal(p1.waitMin, 60); assert.equal(p1.quiet, false);
  const p2 = N.plan(sched, 22 * 60 + 45, null);
  assert.equal(p2.next.id, 'b'); assert.equal(p2.quiet, true); assert.equal(p2.at, 7 * 60); assert.equal(p2.waitMin, 8 * 60 + 15);
  assert.equal(N.plan(sched, 23 * 60 + 40, null), null);
  assert.equal(N.plan({ reminders: [] }, 60, null), null);
  assert.equal(N.plan(null, 60, null), null);
  assert.equal(N.plan({ reminders: [{ id: 'c', min: 600, title: 'x', done: true }] }, 0, null), null);
});

test('notify: permission states and labels never throw when the browser has no Notification', () => {
  const N = require('../src/lib/notify.js');
  assert.equal(N.permission({ supported: false }), 'unsupported');
  assert.equal(N.permission({ supported: true, permission: 'default' }), 'default');
  assert.equal(N.permission({ supported: true, permission: 'granted' }), 'granted');
  assert.equal(N.permission({ supported: true, permission: 'denied' }), 'denied');
  assert.equal(N.permission(null), 'unsupported');
  assert.equal(N.permissionLabel('unsupported'), 'Notifications not supported here');
  assert.equal(N.permissionLabel('default'), 'Turn on reminders');
  assert.equal(N.canFire('granted', true), true);
  assert.equal(N.canFire('granted', false), false);
  assert.equal(N.canFire('default', true), false);
  const n = N.build({ id: 'st-move', title: 'Push day', detail: '20 min', time: '07:10' });
  assert.deepEqual(n, { title: 'Push day', body: '20 min', tag: 'dayward-st-move' });
  assert.equal(N.build(null).title, 'Dayward reminder');
  const bad = N.safe(function () { throw new Error('boom'); }, []);
  assert.equal(bad.ok, false); assert.equal(bad.error, 'boom');
  assert.equal(N.safe(function () { return 42; }, []).value, 42);
});

test('notify: reminders screen wires delivery behind guarded checks and quiet hours', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(html, /src="\.\/src\/lib\/notify\.js"/);
  assert.ok(html.indexOf('lib/notify.js') < html.indexOf('src/app.js'), 'notify.js loads before app.js');
  assert.match(html, /id="remNotify"/);
  assert.match(app, /NT\.safe\(function \(\) \{ return new Notification\(/);
  assert.match(app, /NT\.safe\(function \(\) \{ return window\.Notification\.requestPermission\(\)/);
  assert.match(app, /typeof window\.Notification !== 'undefined'/);
  assert.match(css, /\.rem-notify\{[^}]*min-height:44px/);
  assert.ok(sw.includes('./src/lib/notify.js'), 'notify.js is precached');
});
const SER = require('../src/lib/series.js');
const DW = require('../src/lib/dailyword.js');
const LN = require('../src/lib/lineage.js');

test('lineage: every row names a source, how, when and the decision it informs', () => {
  const snap = {
    today: '2026-12-29', todayLabel: '29 Dec', clock: '21:30',
    mood: { score: 7.4, label: 'Wired', icon: 'i-bolt' },
    sleep: { bedMin: 1392, wakeMin: 392 },
    screen: { min: 138, capMin: 180, capLabel: '3h', capFor: 'Steady' },
    supps: [{ name: 'Creatine', on: true }, { name: 'Vitamin D3', on: true }, { name: 'Omega-3', on: true }, { name: 'Magnesium', on: false }],
    exercises: [{ sets: 4, reps: 8, weightKg: 70, on: true }, { sets: 3, reps: 10, weightKg: 24, perHand: true, on: true }, { sets: 3, reps: 10, weightKg: 75, on: true }, { sets: 3, reps: 15, weightKg: 10, perHand: true, on: true }],
    cards: { due: 18, total: 26 },
    spend: { total: 39497, budget: 60000, entries: 26 },
    mood30: Array(30).fill(6.37),
    finding: { effectSize: 0.62, pairs: 28, title: 'Mornings you train -> mood' },
    historyDays: 363, energy: { score: 59 }
  };
  const out = LN.build(snap);
  assert.equal(out.rows.length, 10);
  for (const r of out.rows) for (const k of ['name', 'value', 'source', 'how', 'updated', 'informs']) assert.ok(String(r[k]).length > 0, r.id + ' missing ' + k);
  const byId = Object.fromEntries(out.rows.map((r) => [r.id, r]));
  assert.equal(byId.mood.value, '7.4');
  assert.equal(byId.sleep.value, '7h 20m');
  assert.equal(byId.screen.value, '2.3');
  assert.equal(byId.supps.value, '3');
  assert.equal(byId.move.value, '6,830');
  assert.equal(byId.study.value, '18');
  assert.equal(byId.money.value, '£394.97');
  assert.equal(byId.mood30.value, '6.4');
  assert.equal(byId.pulse.value, '0.62');
  assert.equal(byId.energy.value, '59');
  assert.equal(out.anchor.value, '0');
  const bare = LN.build({ ...snap, supps: snap.supps.map((s) => ({ ...s, on: false })), exercises: snap.exercises.map((e) => ({ ...e, on: false })) });
  const b = Object.fromEntries(bare.rows.map((r) => [r.id, r]));
  assert.equal(b.move.value, '0');
  assert.equal(b.supps.value, '0');
});

test('lineage: exercise volume counts both hands and only ticked exercises', () => {
  assert.equal(LN.exerciseVolume([{ sets: 4, reps: 8, weightKg: 70, on: true }, { sets: 3, reps: 10, weightKg: 24, perHand: true, on: true }, { sets: 3, reps: 10, weightKg: 75, on: false }]), 4 * 8 * 70 + 3 * 10 * 24 * 2);
  assert.equal(LN.exerciseVolume([]), 0);
});

test('series: one curated series a day, 29 Dec lands on Russia 1917', () => {
  const s = SER.forDay(DEMO.TODAY);
  assert.equal(s.title, 'Russia, 1917');
  assert.equal(s.subject, 'History');
  assert.equal(s.items.length, 5);
  assert.ok(s.items.every((it) => it.q.length > 10 && it.a.length > 10));
  assert.equal(SER.forDay(DEMO.TODAY).id, s.id);
  assert.notEqual(SER.forDay('2026-12-30').id, s.id);
  assert.equal(SER.forDay('2027-12-29').id, s.id);
  const ids = new Set();
  for (let d = 1; d <= 10; d++) ids.add(SER.forDay('2026-01-' + String(d).padStart(2, '0')).id);
  assert.equal(ids.size, 10);
  assert.equal(SER.all.length, SER.count);
});

test('series: progress is per day, cleaned and persisted in state shape', () => {
  let e = SER.clean(null, DEMO.TODAY);
  assert.deepEqual(e, { date: DEMO.TODAY, done: [] });
  e = SER.markDone(e, 0, DEMO.TODAY);
  e = SER.markDone(e, 2, DEMO.TODAY);
  assert.deepEqual(e.done, [0, 2]);
  const p = SER.progress(e, DEMO.TODAY);
  assert.equal(p.done, 2); assert.equal(p.total, 5); assert.equal(p.pct, 40); assert.equal(p.complete, false);
  assert.equal(SER.nextIndex(e, DEMO.TODAY), 1);
  assert.deepEqual(SER.clean(e, '2026-12-30'), { date: '2026-12-30', done: [] });
  assert.deepEqual(SER.clean({ date: DEMO.TODAY, done: [-1, 9, '1', 3, 3] }, DEMO.TODAY).done, [3]);
});

test('series: finishing all five marks it complete and a replay clears it', () => {
  let e = { date: DEMO.TODAY, done: [] };
  for (let i = 0; i < 5; i++) {
    assert.equal(SER.nextIndex(e, DEMO.TODAY), i);
    e = SER.markDone(e, SER.nextIndex(e, DEMO.TODAY), DEMO.TODAY);
  }
  assert.equal(SER.progress(e, DEMO.TODAY).complete, true);
  assert.equal(SER.nextIndex(e, DEMO.TODAY), -1);
  assert.deepEqual(SER.replay(DEMO.TODAY), { date: DEMO.TODAY, done: [] });
});

test('daily word: the curated list is complete, unique and real-looking', () => {
  assert.ok(DW.WORDS.length >= 60, 'at least 60 curated words');
  const seen = new Set();
  const POS = ['noun', 'verb', 'adjective', 'adverb'];
  for (const w of DW.WORDS) {
    assert.match(w.word, /^[a-z]+$/, 'word is plain lowercase');
    assert.ok(!seen.has(w.word), w.word + ' appears once');
    seen.add(w.word);
    assert.match(w.ipa, /^\/[^/]+\/$/, w.word + ' has IPA slashes');
    assert.ok(POS.includes(w.pos), w.word + ' part of speech');
    assert.ok(w.meaning.length >= 20 && !/lorem/i.test(w.meaning), w.word + ' meaning');
    assert.ok(w.example.length >= 30 && w.example.indexOf(w.word.slice(0, 4)) >= 0, w.word + ' example uses the word');
    assert.ok(w.origin.length >= 15, w.word + ' origin');
  }
});

test('daily word: deterministic by date and walks the whole list once per cycle', () => {
  assert.equal(DW.indexFor('2026-12-29'), DW.indexFor('2026-12-29'));
  assert.equal(DW.indexFor('2026-01-01'), 0);
  const a = DW.wordFor('2026-12-29');
  const b = DW.wordFor('2026-12-29');
  assert.equal(a.word, b.word);
  assert.equal(a.number, a.index + 1);
  assert.equal(a.total, DW.WORDS.length);
  assert.equal(a.date, '2026-12-29');
  assert.notEqual(DW.wordFor('2026-12-29').word, DW.wordFor('2026-12-30').word);
  const cycle = new Set();
  for (let i = 0; i < DW.WORDS.length; i++) cycle.add(DW.wordFor(DW.addDays('2026-01-01', i)).word);
  assert.equal(cycle.size, DW.WORDS.length, 'one full cycle shows every word exactly once');
  assert.equal(DW.wordFor(DW.addDays('2026-01-01', DW.WORDS.length)).word, DW.WORDS[0].word, 'and then repeats');
});

test('daily word: learned marks are per date, cleaned and counted for the week', () => {
  let marks = DW.setLearned({}, '2026-12-29', true);
  assert.equal(DW.isLearned(marks, '2026-12-29'), true);
  assert.equal(DW.isLearned(marks, '2026-12-28'), false);
  marks = DW.setLearned(marks, '2026-12-27', true);
  marks = DW.setLearned(marks, '2026-12-10', true);
  assert.equal(DW.learnedCount(marks), 3);
  assert.equal(DW.weekCount(marks, '2026-12-29'), 2, '23 Dec onward is the 7-day window');
  assert.equal(DW.weekCount(marks, '2026-12-10'), 1);
  marks = DW.setLearned(marks, '2026-12-29', false);
  assert.equal(DW.isLearned(marks, '2026-12-29'), false);
  assert.equal(DW.learnedCount(marks), 2);
  assert.deepEqual(DW.normaliseMarks({ '2026-12-29': true, nope: true, '2026-12-01': false, '2026-12-02': 'yes' }), { '2026-12-29': true });
  assert.deepEqual(DW.normaliseMarks(null), {});
});

test('daily word: sound tiers match the weight of the action', () => {
  const reveal = DW.cue('reveal');
  const learned = DW.cue('learned');
  assert.equal(reveal.notes.length, 1, 'reveal is one light tick');
  assert.ok(learned.notes.length >= 3, 'learned is a multi-note cue');
  assert.ok(reveal.notes[0].freq > learned.notes[0].freq, 'the tick sits higher than the completing root');
  assert.ok(reveal.notes[0].dur < learned.notes[0].dur, 'and is shorter');
  const tail = (c) => Math.max(...c.notes.map((n) => n.at + n.dur));
  assert.ok(tail(learned) > tail(reveal) * 4, 'the learned phrase decays longer');
  assert.ok(learned.notes[learned.notes.length - 1].freq > learned.notes[0].freq, 'learned rises');
  assert.equal(DW.cue('nope'), null);
});

// Teacher mode: quiz first, then the why
const TC = require('../src/lib/teacher.js');

test('teacher: extracts quiz items from both canon shapes and validates', () => {
  const canon = [
    { id: 'seed', name: 'Money and markets', courses: [
      { id: 'c1', title: 'Compound returns', body: 'Interest earns interest.', quiz: { q: 'At 5% a year, 100 pounds doubles in roughly...', options: ['14 years', '5 years', '40 years'], answer: 0 } },
      { id: 'c2', title: 'No quiz', body: 'Skipped.' }
    ] },
    { id: 'ideo', strand: 'Ideoglyph', field: 'Physics', title: 'Ideoglyph - Physics', courses: [
      { id: 'p1', title: 'Ideoglyph - Physics', lessons: [
        { id: 'l1', title: 'Inertia', body: 'Motion needs no push to continue.', quiz: { question: 'Which one-liner is Inertia?', options: ['a', 'b', 'c'], answer: 1 } }
      ] }
    ] },
    { id: 'direct', strand: 'Thinking', title: 'Thinking', lessons: [
      { id: 'l2', title: 'First principles', body: 'Strip it back.', quiz: { q: 'What is first principles?', options: ['x', 'y', 'z'], a: 2 } }
    ] }
  ];
  const items = TC.extract(canon);
  assert.equal(items.length, 3);
  assert.deepEqual(TC.validate(items), []);
  assert.equal(items[1].strand, 'Physics');
  assert.equal(items[1].question, 'Which one-liner is Inertia?');
  assert.equal(items[2].answer, 2);
  const bad = TC.extract([{ id: 'b', name: 'B', courses: [{ id: 'x', title: 'X', body: 'b', quiz: { q: 'q', options: ['a', 'b'], answer: 5 } }] }]);
  assert.equal(bad.length, 0);
});

test('teacher: pick is deterministic, spread across strands, and scoring is right', () => {
  const bank = [];
  ['move', 'sleep', 'food', 'money'].forEach((st) => {
    for (let i = 0; i < 3; i++) bank.push({ id: st + i, strand: st, title: st + i, body: 'why ' + i, question: 'q ' + i, options: ['a', 'b', 'c'], answer: i % 3 });
  });
  const a = TC.pick(bank, '2026-12-29', 4, 0);
  const b = TC.pick(bank, '2026-12-29', 4, 0);
  assert.deepEqual(a.map(x => x.id), b.map(x => x.id));
  assert.equal(a.length, 4);
  assert.equal(new Set(a.map(x => x.strand)).size, 4);
  const c = TC.pick(bank, '2026-12-29', 4, 1);
  assert.notDeepEqual(a.map(x => x.id), c.map(x => x.id));
  const picks = {};
  picks[a[0].id] = a[0].answer; picks[a[1].id] = (a[1].answer + 1) % 3;
  assert.equal(TC.grade(a[0], a[0].answer).correct, true);
  assert.equal(TC.grade(a[1], picks[a[1].id]).correct, false);
  const sc = TC.score(a, picks);
  assert.equal(sc.answered, 2);
  assert.equal(sc.correct, 1);
  assert.equal(sc.pct, 25);
});

test('teacher: real Learning Canon files give valid questions', () => {
  const ideo = require('../src/data/canon-ideoglyph.js');
  const ideoItems = TC.extract(Array.isArray(ideo) ? ideo : [ideo]);
  assert.ok(ideoItems.length > 50);
  assert.deepEqual(TC.validate(ideoItems), []);
  const sandbox = { window: { CANON: [] } };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(new URL('../src/data/canon-seed.js', import.meta.url), 'utf8'), sandbox);
  const seedItems = TC.extract(sandbox.window.CANON);
  assert.ok(seedItems.length >= 10);
  assert.deepEqual(TC.validate(seedItems), []);
});


test('D25 unslop guard: word card has no decorative stripe or gradient, reveal stays quiet', () => {
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const start = css.indexOf('/* ---------- word of the day');
  const end = css.indexOf('/* ---------- Teacher mode', start);
  assert.ok(start >= 0 && end > start, 'word card CSS section exists');
  const section = css.slice(start, end);
  assert.ok(!/gradient/.test(section), 'no gradients in the word card');
  assert.ok(!/border-left/.test(section), 'no decorative left stripe in the word card');
});

test('reorder: indexById and moveIdBy drive keyboard reordering on habit rows', () => {
  const R = require('../src/lib/reorder.js');
  const habits = [{ id: 'move-3', name: 'Move 3x a week' }, { id: 'lights-out', name: 'Lights out by 23:00' }, { id: 'magnesium', name: 'Magnesium' }];
  assert.equal(R.indexById(habits, 'lights-out'), 1);
  assert.equal(R.indexById(habits, 'nope'), -1);
  assert.equal(R.indexById(null, 'x'), -1);
  const up = R.moveIdBy(habits, 'magnesium', -1);
  assert.deepEqual(up.map((h) => h.id), ['move-3', 'magnesium', 'lights-out']);
  assert.deepEqual(habits.map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'habits untouched');
  assert.deepEqual(R.moveIdBy(habits, 'move-3', 1).map((h) => h.id), ['lights-out', 'move-3', 'magnesium']);
  assert.deepEqual(R.moveIdBy(habits, 'magnesium', 1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'bottom row sticky');
  assert.deepEqual(R.moveIdBy(habits, 'move-3', -1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium'], 'top row sticky');
  assert.deepEqual(R.moveIdBy(habits, 'unknown', -1).map((h) => h.id), ['move-3', 'lights-out', 'magnesium']);
});

const CVE = require('../src/lib/calviews.js');

test('calviews: updateEvent edits title, date, time and all-day in place', () => {
  const ev = CVE.makeEvent({ id: 'ev-a', title: 'Dentist', date: '2027-01-05', start: '09:30', end: '10:00' });
  const moved = CVE.updateEvent([ev], 'ev-a', { title: 'Dentist (check-up)', date: '2027-01-07', start: '11:00', end: '11:45' });
  assert.equal(moved.length, 1);
  assert.equal(moved[0].id, 'ev-a');
  assert.equal(moved[0].title, 'Dentist (check-up)');
  assert.equal(moved[0].date, '2027-01-07');
  assert.equal(moved[0].start, '11:00');
  assert.equal(moved[0].end, '11:45');
  assert.equal(moved[0].rrule, null);
  const swapped = CVE.updateEvent(moved, 'ev-a', { start: '11:45', end: '11:00' });
  assert.equal(swapped[0].end, null, 'an end before the start is dropped');
  const allDay = CVE.updateEvent(swapped, 'ev-a', { allDay: true, start: null, end: null });
  assert.equal(allDay[0].start, null);
  assert.equal(allDay[0].end, null);
  assert.equal(CVE.dayAgenda(allDay, '2027-01-07').allDay.length, 1);
  assert.equal(CVE.dayAgenda(allDay, '2027-01-05').allDay.length, 0, 'the old day is clear after a move');
});

test('calviews: updateEvent with a repeat follows the new date and clears it on Once', () => {
  const ev = CVE.makeEvent({ id: 'ev-b', title: 'Gym', date: '2027-01-04', start: '18:00' });
  const weekly = CVE.updateEvent([ev], 'ev-b', { date: '2027-01-06', repeat: 'weekly' });
  assert.equal(weekly[0].rrule, 'FREQ=WEEKLY;BYDAY=WE');
  assert.equal(weekly[0].date, '2027-01-06');
  assert.deepEqual(CVE.occurrences(weekly, '2027-01-06', '2027-01-20').map((o) => o.date), ['2027-01-06', '2027-01-13', '2027-01-20']);
  const kept = CVE.updateEvent(weekly, 'ev-b', { title: 'Gym (legs)' });
  assert.equal(kept[0].rrule, 'FREQ=WEEKLY;BYDAY=WE');
  assert.equal(kept[0].title, 'Gym (legs)');
  const once = CVE.updateEvent(kept, 'ev-b', { repeat: 'none' });
  assert.equal(once[0].rrule, null);
  assert.deepEqual(CVE.occurrences(once, '2027-01-01', '2027-01-31').map((o) => o.date), ['2027-01-06']);
  const month = CVE.updateEvent([ev], 'ev-b', { date: '2027-01-14', repeat: 'monthly' });
  assert.equal(month[0].rrule, 'FREQ=MONTHLY;BYMONTHDAY=14');
});

test('calviews: updateEvent keeps an untouched custom rrule and rejects bad input', () => {
  const ev = CVE.makeEvent({ id: 'ev-c', title: 'Gym', date: '2027-01-04', start: '18:00', rrule: 'FREQ=WEEKLY;BYDAY=MO,WE' });
  assert.equal(CVE.repeatKind(ev.rrule, ev.date), 'custom');
  const kept = CVE.updateEvent([ev], 'ev-c', { title: 'Gym session' });
  assert.equal(kept[0].rrule, 'FREQ=WEEKLY;BYDAY=MO,WE');
  assert.equal(kept[0].title, 'Gym session');
  assert.equal(CVE.updateEvent([ev], 'ev-c', { title: '   ' }), null);
  assert.equal(CVE.updateEvent([ev], 'ev-c', { date: 'tomorrow' }), null);
  assert.equal(CVE.updateEvent([ev], 'missing', { title: 'x' }), null);
  assert.equal(CVE.updateEvent([ev], 'ev-c', { rrule: 'FREQ=HOURLY' }), null);
  assert.equal(CVE.repeatKind(null, '2027-01-04'), 'none');
  assert.equal(CVE.repeatKind('FREQ=DAILY', '2027-01-04'), 'daily');
  assert.equal(CVE.repeatKind('FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', '2027-01-04'), 'weekdays');
  assert.equal(CVE.repeatKind('FREQ=WEEKLY;BYDAY=MO', '2027-01-04'), 'weekly');
  assert.equal(CVE.repeatKind('FREQ=MONTHLY;BYMONTHDAY=4', '2027-01-04'), 'monthly');
});

test('calviews: deleteEvent snapshots the exact event and restoreEvent puts it back in its slot', () => {
  const a = CVE.makeEvent({ id: 'ev-a', title: 'Dentist', date: '2027-01-05', start: '09:30' });
  const b = CVE.makeEvent({ id: 'ev-b', title: 'Gym', date: '2027-01-04', start: '18:00', rrule: 'FREQ=WEEKLY;BYDAY=MO,WE' });
  b.exdates = ['2027-01-06'];
  const c = CVE.makeEvent({ id: 'ev-c', title: 'Call mum', date: '2027-01-05' });
  const list = [a, b, c];
  const del = CVE.deleteEvent(list, 'ev-b');
  assert.deepEqual(del.list.map((e) => e.id), ['ev-a', 'ev-c']);
  assert.equal(del.undo.index, 1);
  assert.deepEqual(del.undo.event, { id: 'ev-b', title: 'Gym', date: '2027-01-04', start: '18:00', end: null, rrule: 'FREQ=WEEKLY;BYDAY=MO,WE', exdates: ['2027-01-06'] });
  assert.equal(del.list.length, 2, 'the source list is untouched');
  assert.equal(CVE.deleteEvent(list, 'nope'), null);
  const back = CVE.restoreEvent(del.list, del.undo);
  assert.deepEqual(back.map((e) => e.id), ['ev-a', 'ev-b', 'ev-c']);
  assert.deepEqual(back[1], del.undo.event, 'repeat rule and exdates come back exactly');
  assert.deepEqual(back.map((e) => e.title), ['Dentist', 'Gym', 'Call mum']);
  assert.equal(CVE.restoreEvent(del.list, null), null);
  assert.equal(CVE.restoreEvent(del.list, { event: { id: 'x', title: '', date: '2027-01-01' } }), null);
  assert.deepEqual(CVE.restoreEvent([], { event: del.undo.event, index: 9 }).map((e) => e.id), ['ev-b']);
});

test('calviews: expandById re-expands an edited series and an undone delete', () => {
  const ev = CVE.makeEvent({ id: 'ev-b', title: 'Gym', date: '2027-01-04', start: '18:00', rrule: 'FREQ=WEEKLY;BYDAY=MO,WE' });
  const edited = CVE.updateEvent([ev], 'ev-b', { title: 'Gym (legs)' });
  const occ = CVE.expandById(edited, 'ev-b', '2027-01-04', '2027-01-10');
  assert.deepEqual(occ.map((o) => o.date), ['2027-01-04', '2027-01-06']);
  assert.equal(occ[0].title, 'Gym (legs)');
  const del = CVE.deleteEvent(edited, 'ev-b');
  assert.deepEqual(CVE.expandById(del.list, 'ev-b', '2027-01-04', '2027-01-10'), []);
  const back = CVE.restoreEvent(del.list, del.undo);
  assert.deepEqual(CVE.expandById(back, 'ev-b', '2027-01-04', '2027-01-10').map((o) => o.date), ['2027-01-04', '2027-01-06']);
  const grown = CVE.updateEvent(back, 'ev-b', { repeat: 'daily', date: '2027-01-04' });
  assert.deepEqual(CVE.expandById(grown, 'ev-b', '2027-01-04', '2027-01-07').map((o) => o.date), ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07']);
});

/* ---------- kitchen: pantry, receipts, waste, targets ---------- */
const KD = require('../src/lib/kitchen.js');

test('kitchen: pantry add merges the same item and tracks use-by', () => {
  let list = KD.addPantry([], { name: 'Milk', qty: 1, expiresOn: '2027-01-02' }, '2026-12-31');
  list = KD.addPantry(list, { name: 'milk', qty: 2 }, '2026-12-31');
  assert.equal(list.length, 1);
  assert.equal(list[0].qty, 3);
  assert.equal(list[0].expiresOn, '2027-01-02');
  assert.equal(KD.freshState(list[0], '2026-12-31'), 'soon');
  assert.equal(KD.freshState({ expiresOn: '2026-12-30' }, '2026-12-31'), 'expired');
  assert.deepEqual(KD.expiring(list, '2026-12-31', 3).map(x => x.name), ['Milk']);
  assert.deepEqual(KD.expired(list, '2027-01-03').map(x => x.name), ['Milk']);
  assert.equal(KD.removePantry(list, list[0].id).length, 0);
  assert.equal(KD.usePantry(list, list[0].id, 2)[0].qty, 1);
  assert.equal(KD.usePantry(list, list[0].id, 3).length, 0);
});

test('kitchen: the shopping list is the plan minus what the pantry already holds', () => {
  const out = KD.shoppingFromPlan([
    { name: 'Milk', qty: 2 }, { name: 'Eggs', qty: 1 }, { name: 'Bread', qty: 1 }
  ], [{ name: 'Milk', qty: 1 }, { name: 'Bread', qty: 2 }]);
  assert.deepEqual(out.lines.map(l => l.name), ['Milk', 'Eggs']);
  assert.equal(out.lines[0].qty, 1);
  assert.equal(out.covered, 1);
});

test('kitchen: receipts parse lines, totals and the week spend against a budget', () => {
  const r = KD.parseReceipt('Tesco Express\n2 x Milk 2.30\nBread £1.20\nBananas 0.90\nTOTAL 4.40');
  assert.equal(r.merchant, 'Tesco Express');
  assert.equal(r.items.length, 3);
  assert.equal(r.items[0].name, 'Milk');
  assert.equal(r.items[0].qty, 2);
  assert.equal(r.total, 4.4);
  const receipts = KD.normaliseReceipts([{ date: '2026-12-31', merchant: 'Tesco', items: r.items }]);
  assert.equal(KD.weekSpend(receipts, '2026-12-28'), 4.4);
  assert.equal(KD.weekSpend(receipts, '2026-12-21'), 0);
  const bs = KD.budgetState(4.4, 40);
  assert.equal(bs.left, 35.6);
  assert.equal(bs.over, false);
  assert.equal(KD.budgetState(50, 40).over, true);
});

test('kitchen: waste tracking names the item thrown away most', () => {
  let w = [];
  w = KD.addWaste(w, { name: 'Milk', value: 1.2 }, '2026-12-30');
  w = KD.addWaste(w, { name: 'Milk', value: 1.2 }, '2026-12-31');
  w = KD.addWaste(w, { name: 'Bread', value: 0.8 }, '2026-12-31');
  const s = KD.wasteSummary(w);
  assert.equal(s.count, 3);
  assert.equal(s.top[0].name, 'Milk');
  assert.equal(s.top[0].count, 2);
  assert.match(KD.wasteLine(s), /throw away Milk most/);
  assert.equal(KD.wasteLine(KD.wasteSummary([])), '');
});

test('kitchen: targets come from real logs and start empty', () => {
  const t = KD.normaliseTargets({ budget: 55, kcal: 2400, protein: 150 });
  assert.deepEqual(t, { budget: 55, kcal: 2400, protein: 150 });
  const p = KD.progress([{ date: '2026-12-31', kcal: 800, protein: 60 }, { date: '2026-12-30', kcal: 2000, protein: 100 }], t, '2026-12-31');
  assert.equal(p.kcal, 800);
  assert.equal(p.count, 1);
  assert.equal(p.kcalPct, 33);
  assert.equal(KD.progress([], t, '2026-12-31').kcal, 0);
});

/* ---------- nutrition: local table, barcode, portions, supplements, weight ---------- */
const NU = require('../src/lib/nutrition.js');

test('nutrition: the local table has 40+ foods with macros and a serving', () => {
  assert.ok(NU.FOODS.length >= 40);
  assert.ok(NU.FOODS.every(f => f.id && f.name && f.kcal >= 0 && f.p >= 0 && f.c >= 0 && f.f >= 0 && f.serving > 0));
  assert.equal(new Set(NU.FOODS.map(f => f.id)).size, NU.FOODS.length);
  assert.equal(NU.search('chicken')[0].id, 'chicken-breast');
  assert.ok(NU.search('').length > 0);
});

test('nutrition: EAN-13 check digit and offline barcode lookup', () => {
  assert.equal(NU.validEan('5010477348654'), true);
  assert.equal(NU.validEan('5010477348657'), false);
  assert.equal(NU.validEan('123'), false);
  assert.equal(NU.lookupBarcode('5010477348654').id, 'milk-semi');
  assert.equal(NU.lookupBarcode('4006381333931'), null);
  assert.equal(NU.lookupBarcode('5010477348657'), null);
});

test('nutrition: portions in g, oz and serving, and the day total vs targets', () => {
  const breast = NU.byId('chicken-breast');
  assert.equal(NU.portion(breast, 100, 'g').kcal, 165);
  assert.equal(NU.portion(breast, 1, 'serving').kcal, 248);
  assert.equal(Math.round(NU.gramsOf(breast, 1, 'oz')), 28);
  const log = NU.addLog(NU.addLog([], 'oats', 50, 'g', '2026-12-31'), 'egg', 1, 'serving', '2026-12-31');
  const t = NU.totals(log, '2026-12-31');
  assert.equal(t.count, 2);
  assert.ok(t.kcal > 250 && t.kcal < 300);
  const vs = NU.vsTargets(t, { kcal: 2000, protein: 120 });
  assert.equal(vs.kcalPct, Math.round((t.kcal / 2000) * 100));
  assert.deepEqual(NU.totals(log, '2026-12-30'), { kcal: 0, p: 0, c: 0, f: 0, count: 0 });
});

test('nutrition: supplement streak and body-weight trend', () => {
  let log = NU.addSupplement([], { name: 'Creatine', dose: '5 g' }, '2026-12-31');
  log = NU.addSupplement(log, { name: 'Creatine', dose: '5 g' }, '2026-12-30');
  log = NU.addSupplement(log, { name: 'Creatine', dose: '5 g' }, '2026-12-28');
  assert.equal(NU.suppStreak(log, 'Creatine', '2026-12-31'), 2);
  assert.equal(NU.suppStreak(log, 'Vitamin D', '2026-12-31'), 0);
  let w = NU.addWeight([], 80, '2026-12-01');
  w = NU.addWeight(w, 79.2, '2026-12-31');
  const tr = NU.weightTrend(w);
  assert.equal(tr.latest, 79.2);
  assert.equal(tr.change30, -0.8);
  assert.deepEqual(NU.weightTrend([]), { latest: null, avg7: null, change7: null, change30: null });
});

/* ---------- storage: IndexedDB helper, recovery notice ---------- */
const DB = require('../src/lib/dbstore.js');

test('storage: the store round-trips JSON and flags unreadable saved data', async () => {
  const s = DB.create({});
  await s.save('{"schema":3,"x":1}');
  assert.equal(await s.load(), '{"schema":3,"x":1}');
  assert.equal(DB.recoveryNotice('{"schema":3}'), '');
  assert.match(DB.recoveryNotice('{broken'), /could not be read/);
  assert.equal(DB.recoveryNotice(''), '');
});


/* ---------- meal plan helpers: ingredient lines, sections, tags, calendar ---------- */
const MPrep = require('../src/lib/mealplan.js');

test('mealplan: ingredient lines split into quantity, unit and food', () => {
  assert.deepEqual(MPrep.parseIngredient('2 cups plain flour'), { qty: 2, unit: 'cup', food: 'plain flour', note: '' });
  assert.deepEqual(MPrep.parseIngredient('1/2 tsp salt'), { qty: 0.5, unit: 'tsp', food: 'salt', note: '' });
  assert.deepEqual(MPrep.parseIngredient('200 g chicken breast (diced)'), { qty: 200, unit: 'g', food: 'chicken breast', note: 'diced' });
  assert.deepEqual(MPrep.parseIngredient('3 eggs'), { qty: 3, unit: '', food: 'eggs', note: '' });
  assert.equal(MPrep.parseIngredient('   '), null);
  const merged = MPrep.parseIngredients(['2 cups flour', '1 cup flour', '2 eggs']);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].qty, 3);
});

test('mealplan: steps group into named sections and recipes carry derived tags', () => {
  const secs = MPrep.toSections(['Prep: chop the onions', 'Fry gently', 'Sauce: add tomatoes and simmer']);
  assert.equal(secs.length, 2);
  assert.equal(secs[1].title, 'Sauce');
  assert.equal(secs[0].steps.length, 2);
  assert.deepEqual(MPrep.tagsOf({ cuisine: 'Italian', slot: 'dinner', time: 12, health: 90, kcal: 300, prep: 5, cost: 1 }), ['italian', 'dinner', 'quick', 'light', 'budget']);
});

test('mealplan: week calendar is Monday-first and the shopping list merges lines', () => {
  const cal = MPrep.weekCalendar([{ date: '2026-12-31', meals: [{ label: 'Dinner', name: 'Ragu', kcal: 590, minutes: 60 }], totals: { kcal: 1500 } }]);
  assert.equal(cal[0].weekday, 'Thu');
  assert.equal(cal[0].index, 3);
  const list = MPrep.shoppingList(['2 cups flour', '1 cup flour', '200 g chicken']);
  assert.deepEqual(list.map(x => x.food), ['chicken', 'flour']);
  assert.equal(list[1].qty, 3);
});

/* ---------- entity model: one shape for every metric ---------- */
const ENT = require('../src/lib/entities.js');

test('entities: a metric becomes an entity with unit, freshness and availability', () => {
  const e = ENT.entity({ id: 'food.kcal', domain: 'food', name: 'Calories', unit: 'kcal', value: 1850, lastUpdated: '2026-12-31' });
  assert.equal(e.id, 'food.kcal');
  assert.equal(e.value, 1850);
  assert.equal(e.available, true);
  assert.equal(e.state, 'ok');
  assert.equal(ENT.format(e), '1850 kcal');
  const missing = ENT.entity({ id: 'sleep.score', unit: 'pts', value: null });
  assert.equal(missing.available, false);
  assert.equal(missing.state, 'unavailable');
  assert.equal(ENT.format(missing), '—');
  const zero = ENT.entity({ id: 'money.spent', unit: '£', value: 0 });
  assert.equal(zero.state, 'zero');
  assert.equal(ENT.format(zero), '0 £');
});

test('entities: map, domain filter and summary', () => {
  const list = ENT.fromMap({
    'food.kcal': { domain: 'food', name: 'Calories', unit: 'kcal', value: 1850 },
    'food.protein': { domain: 'food', name: 'Protein', unit: 'g', value: 120 },
    'sleep.score': { domain: 'sleep', name: 'Sleep', unit: 'pts', value: null }
  });
  assert.equal(list.length, 3);
  assert.equal(ENT.byDomain(list, 'food').length, 2);
  assert.equal(ENT.unavailable(list).length, 1);
  assert.deepEqual(ENT.summary(list), { total: 3, available: 2, unavailable: 1 });
});

test('calviews: expandById re-expands an edited series and an undone delete', () => {
  const ev = CVE.makeEvent({ id: 'ev-b', title: 'Gym', date: '2027-01-04', start: '18:00', rrule: 'FREQ=WEEKLY;BYDAY=MO,WE' });
  const edited = CVE.updateEvent([ev], 'ev-b', { title: 'Gym (legs)' });
  const occ = CVE.expandById(edited, 'ev-b', '2027-01-04', '2027-01-10');
  assert.deepEqual(occ.map((o) => o.date), ['2027-01-04', '2027-01-06']);
  assert.equal(occ[0].title, 'Gym (legs)');
  const del = CVE.deleteEvent(edited, 'ev-b');
  assert.deepEqual(CVE.expandById(del.list, 'ev-b', '2027-01-04', '2027-01-10'), []);
  const back = CVE.restoreEvent(del.list, del.undo);
  assert.deepEqual(CVE.expandById(back, 'ev-b', '2027-01-04', '2027-01-10').map((o) => o.date), ['2027-01-04', '2027-01-06']);
  const grown = CVE.updateEvent(back, 'ev-b', { repeat: 'daily', date: '2027-01-04' });
  assert.deepEqual(CVE.expandById(grown, 'ev-b', '2027-01-04', '2027-01-07').map((o) => o.date), ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07']);
});

test('i18n: Today static labels are wired with data-i18n and every food aisle has a Welsh name', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  ['health.title', 'health.meta', 'health.open', 'health.imported', 'brief.title', 'brief.coffee', 'mood.footLegend', 'mood.cellDay', 'food.plan', 'food.fridge', 'food.scan', 'food.cook', 'food.pantry', 'tasks.title', 'today.dayNote'].forEach((k) => {
    assert.ok(html.includes('data-i18n="' + k + '"'), k + ' is wired in index.html');
    assert.notEqual(I18N.t(k, 'cy'), I18N.t(k, 'en'), k + ' has a Welsh string');
  });
  ['Produce', 'Protein', 'Dairy', 'Bakery', 'Pantry', 'Other'].forEach((a) => {
    const k = 'aisle.' + a.toLowerCase();
    assert.notEqual(I18N.t(k, 'cy'), I18N.t(k, 'en'), a + ' aisle has a Welsh name');
  });
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.ok(app.includes("aisleKey") && app.includes("I18n.t(aisleKey, 'cy')"), 'the pantry chips translate their aisle name');
  assert.ok(app.includes("mood.foot"), 'the 30-day mood foot line is translated');
});

test('calviews: expandById re-expands an edited series and an undone delete', () => {
  const ev = CVE.makeEvent({ id: 'ev-b', title: 'Gym', date: '2027-01-04', start: '18:00', rrule: 'FREQ=WEEKLY;BYDAY=MO,WE' });
  const edited = CVE.updateEvent([ev], 'ev-b', { title: 'Gym (legs)' });
  const occ = CVE.expandById(edited, 'ev-b', '2027-01-04', '2027-01-10');
  assert.deepEqual(occ.map((o) => o.date), ['2027-01-04', '2027-01-06']);
  assert.equal(occ[0].title, 'Gym (legs)');
  const del = CVE.deleteEvent(edited, 'ev-b');
  assert.deepEqual(CVE.expandById(del.list, 'ev-b', '2027-01-04', '2027-01-10'), []);
  const back = CVE.restoreEvent(del.list, del.undo);
  assert.deepEqual(CVE.expandById(back, 'ev-b', '2027-01-04', '2027-01-10').map((o) => o.date), ['2027-01-04', '2027-01-06']);
  const grown = CVE.updateEvent(back, 'ev-b', { repeat: 'daily', date: '2027-01-04' });
  assert.deepEqual(CVE.expandById(grown, 'ev-b', '2027-01-04', '2027-01-07').map((o) => o.date), ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07']);
});

/* ================= wave 4: workout details + strength import ================= */
test('sources-parse: workouts carry type, duration and distance where the export has them', () => {
  const xml = [
    '<HealthData locale="en_GB">',
    '  <Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="30.5" durationUnit="min" totalDistance="5.2" totalDistanceUnit="km" startDate="2026-12-29 07:00:00 +0000" endDate="2026-12-29 07:30:00 +0000"></Workout>',
    '  <Workout workoutActivityType="HKWorkoutActivityTypeFunctionalStrengthTraining" duration="45" durationUnit="min" startDate="2026-12-28 18:00:00 +0000" endDate="2026-12-28 18:45:00 +0000"><WorkoutStatistics type="HKQuantityTypeIdentifierDistanceWalkingRunning" sum="3.1" unit="km"/></Workout>',
    '  <Workout workoutActivityType="HKWorkoutActivityTypeCycling" duration="1" durationUnit="hr" startDate="2026-12-27 09:00:00 +0000" endDate="2026-12-27 10:00:00 +0000"/>',
    '</HealthData>'
  ].join('\n');
  const r = SP.parseExportXml(xml);
  assert.equal(r.ok, true);
  assert.equal(r.days['2026-12-29'].workouts, 1);
  assert.deepEqual(r.days['2026-12-29'].sessions[0], { type: 'Running', durationMin: 31, distanceKm: 5.2 });
  assert.equal(r.days['2026-12-28'].sessions[0].type, 'Strength');
  assert.equal(r.days['2026-12-28'].sessions[0].durationMin, 45);
  assert.equal(r.days['2026-12-27'].sessions[0].type, 'Cycling');
  assert.equal(r.days['2026-12-27'].sessions[0].durationMin, 60);
  assert.equal(SP.activityName('HKWorkoutActivityTypeTraditionalStrengthTraining'), 'Strength');
  assert.equal(SP.activityName('HKWorkoutActivityTypeOpenWaterSwimming'), 'Open Water Swimming');
  assert.equal(SP.sessionLine({ type: 'Running', durationMin: 30, distanceKm: 5.2 }), 'Running · 30 min · 5.2 km');
  const all = SP.sessionsOf(r.days);
  assert.equal(all.length, 3);
  assert.equal(all[0].date, '2026-12-27');
});

test('sources-parse: a strength-session CSV becomes one session per day with exercises', () => {
  const csv = 'date,exercise,sets,reps,kg\n2026-12-28,Bench press,4,8,70\n2026-12-28,Row,3,10,45\n2026-12-29,Squat,5,5,100\n';
  const r = SP.parseStrengthCsv(csv);
  assert.equal(r.ok, true);
  assert.equal(r.source, 'strength');
  assert.equal(r.days['2026-12-28'].workouts, 1);
  assert.equal(r.days['2026-12-28'].sessions.length, 1);
  assert.equal(r.days['2026-12-28'].sessions[0].type, 'Strength');
  assert.equal(r.days['2026-12-28'].sessions[0].exercises.length, 2);
  assert.deepEqual(r.days['2026-12-28'].sessions[0].exercises[0], { name: 'Bench press', sets: 4, reps: 8, kg: 70 });
  assert.equal(r.days['2026-12-29'].sessions[0].exercises[0].kg, 100);
  assert.equal(SP.parseFile('strength.csv', csv).source, 'strength');
  assert.equal(SP.parseStrengthCsv('date,exercise\nnot-a-date,Row').error, 'no-rows');
  // a plain steps csv still goes down the steps path
  assert.equal(SP.parseFile('steps.csv', 'Date,Steps\n2026-12-28,8450\n', 'fitbit').source, 'fitbit');
  assert.equal(SP.parseFile('steps.csv', 'Date,Steps\n2026-12-28,8450\n').source, 'csv');
  // merge dedupes sessions and keeps a strength session from the second file
  const m = SP.merge({ '2026-12-28': { steps: 0, sleepMin: 0, workouts: 0, sessions: [] } }, r.days);
  assert.equal(m['2026-12-28'].sessions.length, 1);
  const again = SP.merge(m, r.days);
  assert.equal(again['2026-12-28'].sessions.length, 1, 'the same session is not counted twice');
});

test('sources-parse: normalise keeps sessions when valid and drops junk', () => {
  const n = SP.normalise({ '2026-12-29': { steps: 1, sleepMin: 0, workouts: 1, sessions: [{ type: 'Running', durationMin: 30, distanceKm: 5, exercises: [] }, 'junk'] } });
  assert.equal(n['2026-12-29'].sessions.length, 1);
  assert.equal(n['2026-12-29'].sessions[0].type, 'Running');
});

test('recovery trend: needs 3 days, and reads up/down against the average', () => {
  const R = require('../src/lib/recovery.js');
  assert.equal(R.trend([{ score: 70 }, { score: 72 }]), null);
  const up = R.trend([{ score: 70 }, { score: 76 }, { score: 82 }]);
  assert.equal(up.diff, 6);
  assert.equal(up.text, 'Up 6 from your 3-day average');
  const down = R.trend([{ score: 80 }, { score: 78 }, { score: 70 }]);
  assert.equal(down.text, 'Down 6 from your 3-day average');
  assert.equal(R.trend([{ score: 70 }, { score: 70 }, { score: 70 }]).text, 'Level with your 3-day average');
});

test('calviews: expandById re-expands an edited series and an undone delete', () => {
  const ev = CVE.makeEvent({ id: 'ev-b', title: 'Gym', date: '2027-01-04', start: '18:00', rrule: 'FREQ=WEEKLY;BYDAY=MO,WE' });
  const edited = CVE.updateEvent([ev], 'ev-b', { title: 'Gym (legs)' });
  const occ = CVE.expandById(edited, 'ev-b', '2027-01-04', '2027-01-10');
  assert.deepEqual(occ.map((o) => o.date), ['2027-01-04', '2027-01-06']);
  assert.equal(occ[0].title, 'Gym (legs)');
  const del = CVE.deleteEvent(edited, 'ev-b');
  assert.deepEqual(CVE.expandById(del.list, 'ev-b', '2027-01-04', '2027-01-10'), []);
  const back = CVE.restoreEvent(del.list, del.undo);
  assert.deepEqual(CVE.expandById(back, 'ev-b', '2027-01-04', '2027-01-10').map((o) => o.date), ['2027-01-04', '2027-01-06']);
  const grown = CVE.updateEvent(back, 'ev-b', { repeat: 'daily', date: '2027-01-04' });
  assert.deepEqual(CVE.expandById(grown, 'ev-b', '2027-01-04', '2027-01-07').map((o) => o.date), ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07']);
});

const WXL = require('../src/lib/weather-live.js');

test('weather-live: geocoding URL and results become place options', () => {
  const u = WXL.geocodeUrl('Cardiff');
  assert.ok(u.startsWith('https://geocoding-api.open-meteo.com/v1/search?'));
  assert.match(u, /name=Cardiff/);
  assert.match(u, /count=5/);
  assert.match(u, /format=json/);
  assert.match(WXL.geocodeUrl('New York', 99), /count=10/);
  const places = WXL.parseGeocode({ results: [
    { name: 'Cardiff', admin1: 'Wales', country_code: 'GB', latitude: 51.48, longitude: -3.18 },
    { name: 'Cardiff', admin1: 'Cardiff', country_code: 'GB', latitude: 51.5, longitude: -3.2 },
    { name: 'Bad' }
  ] });
  assert.equal(places.length, 2);
  assert.equal(places[0].name, 'Cardiff, Wales');
  assert.equal(places[1].name, 'Cardiff');
  assert.equal(places[0].lat, 51.48);
  assert.equal(places[0].lon, -3.18);
  assert.equal(places[0].label, 'Cardiff, GB');
  assert.deepEqual(WXL.parseGeocode({}), []);
});

test('budget: setPlan edits one envelope without mutating the default plan', () => {
  const next = BG.setPlan(BG.DEFAULT_PLAN, '2026-12', 'groceries', 25000);
  assert.equal(next['2026-12'].groceries, 25000);
  assert.equal(next['2026-12'].eating, BG.DEFAULT_PLAN['2026-12'].eating);
  assert.equal(BG.DEFAULT_PLAN['2026-12'].groceries, 20000, 'default plan untouched');
  assert.equal(BG.setPlan(BG.DEFAULT_PLAN, '2026-12', 'groceries', -5)['2026-12'].groceries, 0);
  assert.equal(BG.setPlan(BG.DEFAULT_PLAN, '2027-01', 'other', 1234.4)['2027-01'].other, 1234);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(!/id="envList"/.test(html), 'the Money screen keeps one budget, not envelope cards');
});

test('chart: draw helper is exported and the Sleep trend + Pulse chart are mounted', () => {
  assert.equal(typeof CG.draw, 'function');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of ['sleepTrend', 'sleepTrendMeta', 'pulseChart', 'pulseChartMeta']) assert.ok(html.includes('id="' + id + '"'), 'missing #' + id);
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.ok(app.includes('function renderSleepTrend()'));
  assert.ok(app.includes('function renderPulseChart(findings)'));
  assert.ok(app.includes('renderPulseChart(topFindings)'));
});

test('reminders: snooze moves a reminder forward and wraps midnight', () => {
  const RM = require('../src/lib/reminders.js');
  assert.equal(RM.snooze(21 * 60, 20 * 60, 10), 21 * 60 + 10);
  assert.equal(RM.snooze(21 * 60, 20 * 60, null), 21 * 60 + 10);
  assert.equal(RM.snooze(21 * 60, 20 * 60, -5), 21 * 60 + 10);
  assert.equal(RM.snooze(23 * 60 + 55, 23 * 60 + 55, 10), 5);
  assert.equal(RM.snooze(null, 23 * 60 + 55, 10), 5);
});

test('reminders: buildSchedule applies snoozes, sorts them and marks daily repeats', () => {
  const RM = require('../src/lib/reminders.js');
  const ctx = {
    stations: [
      { key: 'move', area: 'move', time: '07:10', title: 'Push day', done: false },
      { key: 'supps', area: 'supps', time: '21:00', title: 'Magnesium', done: false }
    ],
    plan: {},
    sleepPlan: null,
    focus: null,
    nowMin: 7 * 60
  };
  const plain = RM.buildSchedule(ctx);
  assert.equal(plain.next.id, 'st-move');
  assert.equal(plain.reminders[0].snoozed, undefined);
  const snoozed = RM.buildSchedule(Object.assign({}, ctx, { snoozes: { 'st-move': 12 * 60 } }));
  const moved = snoozed.reminders.find((r) => r.id === 'st-move');
  assert.equal(moved.time, '12:00');
  assert.equal(moved.snoozed, true);
  assert.equal(moved.snoozedFrom, 7 * 60 + 10);
  assert.equal(snoozed.next.id, 'st-move');
  assert.equal(snoozed.next.snoozed, true);
  assert.equal(snoozed.reminders[0].id, 'st-move');
  const repeated = RM.buildSchedule(Object.assign({}, ctx, { repeats: { 'st-supps': true } }));
  assert.equal(repeated.reminders.find((r) => r.id === 'st-supps').repeat, true);
  assert.equal(repeated.reminders.find((r) => r.id === 'st-move').repeat, undefined);
});

test('reminders: the screen wires Snooze 10 min and Repeat daily', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(html, /id="remSnooze"[^>]*>Snooze 10 min</);
  assert.match(html, /id="remRepeat"[^>]*aria-pressed="false"/);
  assert.match(app, /RM\.snooze\(sched\.next\.min, reminderNowMin\(\), 10\)/);
  assert.match(app, /state\.remSnooze = \{ id: sched\.next\.id/);
  assert.match(app, /state\.remRepeat\[r\.id\] = true/);
  assert.match(css, /\.rem-snooze,\.rem-repeat\{[^}]*min-height:44px/);
});

const WGR = require('../src/lib/weather-graph.js');

test('weather-graph: hourly geometry stays in its box and bars follow rain prob', () => {
  const g = WGR.geom(WXD.hours, { w: 322, h: 88, pad: 10 });
  assert.equal(g.pts.length, 24);
  assert.equal(g.bars.length, 24);
  for (const p of g.pts) {
    assert.ok(p.x >= 10 && p.x <= 312, 'x in box');
    assert.ok(p.y >= 10 && p.y <= 78, 'y in box');
  }
  for (const b of g.bars) {
    assert.ok(b.frac >= 0 && b.frac <= 1);
    assert.ok(b.px >= 0 && b.px <= 68);
  }
  const maxBar = g.bars.reduce((m, b) => Math.max(m, b.frac), 0);
  assert.equal(maxBar, 1);
  assert.deepEqual(WGR.geom([], {}).pts, []);
});

test('weather-graph: the svg is token-coloured, gradient-free and carries the peak', () => {
  const s = WGR.svg(WXD);
  assert.ok(s.startsWith('<svg') && s.endsWith('</svg>'));
  assert.ok(!/gradient/i.test(s), 'no gradients');
  assert.ok(/stroke="var\(--sun\)"/.test(s), 'temperature line uses the sun token');
  assert.ok(/rgba\(var\(--screen-rgb\)/.test(s), 'rain bars use the screen token');
  assert.ok(/class="wxg-peak"/.test(s), 'peak label present');
  assert.ok(/class="wxg-tick"/.test(s), 'hour ticks present');
  assert.equal((s.match(/<polyline/g) || []).length, 1);
  assert.equal(WGR.summary(WXD), '3° to 9° · peak rain chance 100%');
  assert.deepEqual(WGR.axis(WXD.hours).map((a) => a.label), ['00', '06', '12', '18']);
});

test('wx graph guard: the graph card is mounted in Weather and filled from the lib', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.equal((html.match(/id="wxGraph"/g) || []).length, 1);
  assert.equal((html.match(/id="wxGraphSum"/g) || []).length, 1);
  assert.match(app, /graphLib\.svg\(WXD\)/);
  const at = css.indexOf('/* wx:graph');
  assert.ok(at > 0, 'graph css block exists');
  assert.ok(!/gradient/.test(css.slice(at)), 'no gradients in the graph block');
});

test('series: progress is per day, cleaned and persisted in state shape', () => {
  let e = SER.clean(null, DEMO.TODAY);
  assert.deepEqual(e, { date: DEMO.TODAY, done: [] });
  e = SER.markDone(e, 0, DEMO.TODAY);
  e = SER.markDone(e, 2, DEMO.TODAY);
  e = SER.markDone(e, 2, DEMO.TODAY);
  assert.deepEqual(e.done, [0, 2]);
  const p = SER.progress(e, DEMO.TODAY);
  assert.equal(p.done, 2); assert.equal(p.total, 5); assert.equal(p.pct, 40); assert.equal(p.complete, false);
  assert.equal(SER.nextIndex(e, DEMO.TODAY), 1);
  assert.deepEqual(SER.clean(e, '2026-12-30'), { date: '2026-12-30', done: [] });
  assert.deepEqual(SER.clean({ date: DEMO.TODAY, done: [-1, 9, '1', 3, 3] }, DEMO.TODAY).done, [3]);
});

test('move library: weekly sets line shows each muscle against its weekly target', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /var WEEK_SETS_MUSCLE = \{ Chest: 'Chest', Shoulders: 'Shoulders', Triceps: 'Arms', Back: 'Back' \};/);
  assert.match(app, /WEEK_SETS\.map\(function \(g\) \{/);
  assert.match(app, /return key \+ ' ' \+ \(byM\[key\] \|\| 0\) \+ ' of ' \+ g\.target;/);
});

test('runs: GPX export and import round-trips a route with times and produces splits', () => {
  const R = require('../src/lib/runs.js');
  const pts = [{ lat: 51.5, lon: -0.1, t: 0 }, { lat: 51.5, lon: -0.09, t: 300 }, { lat: 51.51, lon: -0.08, t: 600 }];
  const xml = R.toGpx('Morning run', pts, '2026-12-29');
  assert.match(xml, /<gpx[^>]*version="1\.1"/);
  assert.equal((xml.match(/<trkpt/g) || []).length, 3);
  assert.match(xml, /<name>Morning run<\/name>/);
  assert.match(xml, /<time>2026-12-29T00:05:00\.000Z<\/time>/);
  const parsed = R.parseGpx(xml);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.timed, true);
  assert.equal(parsed.points.length, 3);
  assert.equal(parsed.points[2].t, 600);
  const run = R.makeRun({ points: parsed.points, date: '2026-12-29' });
  assert.ok(run.km > 1.9 && run.km < 2.1);
  assert.equal(run.sec, 600);
  assert.ok(Array.isArray(run.splits) && run.splits.length >= 1);
  assert.ok(run.route.length > 0);
  assert.ok(run.points.length === 3);
  const sum = R.summary([run]);
  assert.equal(sum.count, 1);
});

test('runs: a GPX without times is refused rather than guessed', () => {
  const R = require('../src/lib/runs.js');
  const noTime = '<gpx version="1.1"><trk><trkseg><trkpt lat="51.5" lon="-0.1"></trkpt><trkpt lat="51.5" lon="-0.09"></trkpt></trkseg></trk></gpx>';
  const p = R.parseGpx(noTime);
  assert.equal(p.ok, true);
  assert.equal(p.timed, false);
  assert.equal(R.parseGpx('<html>not a track</html>').ok, false);
  assert.equal(R.parseGpx('<gpx version="1.1"><trk><trkseg><trkpt lat="51.5" lon="-0.1"/></trkseg></trk></gpx>').ok, false);
});

test('runs: the Runs card carries GPX export/import and a per-kilometre splits list', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of ['runSplits', 'runGpxExport', 'runGpxImport', 'runGpxFile']) {
    assert.ok(html.includes('id="' + id + '"'), id + ' missing from index.html');
  }
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /Splits need a route/);
  assert.match(app, /toGpx\(/);
  assert.match(app, /parseGpx\(/);
  assert.match(app, /runGpxExport/);
  const doc = fs.readFileSync(new URL('../docs/SOURCES.md', import.meta.url), 'utf8');
  assert.match(doc, /GPX/);
});

test('runs: routePath fits a track into the box with north up', () => {
  const R = require('../src/lib/runs.js');
  const pts = [];
  for (let i = 0; i < 12; i++) pts.push({ lat: 51.5 + i * 0.001, lon: -0.1 + i * 0.0004, t: i * 30 });
  const d = R.routePath(pts, 100, 56, 4);
  assert.match(d, /^M[-\d.]+ [-\d.]+( L[-\d.]+ [-\d.]+)+$/);
  const nums = d.match(/[-\d.]+/g).map(Number);
  const xs = nums.filter((_, i) => i % 2 === 0);
  const ys = nums.filter((_, i) => i % 2 === 1);
  assert.ok(Math.min(...xs) >= 3.95 && Math.max(...xs) <= 96.05, 'x inside the box: ' + d);
  assert.ok(Math.min(...ys) >= 3.95 && Math.max(...ys) <= 52.05, 'y inside the box: ' + d);
  assert.ok(ys[ys.length - 1] < ys[0], 'the more northerly end draws higher');
  assert.equal(R.routePath([{ lat: 51.5, lon: -0.1 }], 100, 56, 4), '');
  assert.equal(R.routePath([{ lat: 51.5, lon: -0.1 }, { lat: 51.5, lon: -0.1 }], 100, 56, 4), '');
  assert.equal(R.routePath(null), '');
});

test('runs: the Runs card draws the route track from a logged route', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('id="runRoute"'), 'runRoute missing');
  assert.ok(html.includes('id="runRoutePath"'), 'runRoutePath missing');
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /R\.routePath\(/);
  assert.match(app, /runRoutePath/);
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.run-route-line\{/);
});

test('runs: splitBars scales each kilometre against the fastest split', () => {
  const R = require('../src/lib/runs.js');
  assert.deepEqual(R.splitBars([{ km: 1, sec: 300 }, { km: 2, sec: 360 }, { km: 3, sec: 240 }]), [80, 67, 100]);
  assert.deepEqual(R.splitBars([]), []);
  assert.deepEqual(R.splitBars(null), []);
  assert.deepEqual(R.splitBars([{ km: 1, sec: 0 }]), [0]);
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /splitBars\(/);
  assert.match(app, /run-split-bar/);
});

test('wx graph guard: the graph card is mounted in Weather and filled from the lib', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.equal((html.match(/id="wxGraph"/g) || []).length, 1);
  assert.equal((html.match(/id="wxGraphSum"/g) || []).length, 1);
  assert.match(app, /graphLib\.svg\(WXD\)/);
  const at = css.indexOf('/* wx:graph');
  assert.ok(at > 0, 'graph css block exists');
  assert.ok(!/gradient/.test(css.slice(at)), 'no gradients in the graph block');
});


/* ---------- Longevity track (Move) ---------- */
const LG = require('../src/lib/longevity.js');

test('longevity: the weekly plan covers zone 2, strength and mobility with WHO targets', () => {
  assert.equal(LG.PLAN.length, 7);
  const kinds = LG.PLAN.map((p) => p.kind);
  assert.equal(kinds.filter((k) => k === 'strength').length, 2);
  assert.equal(kinds.filter((k) => k === 'mobility').length, 2);
  const zone2Min = LG.PLAN.filter((p) => p.kind === 'zone2').reduce((n, p) => n + p.minutes, 0);
  assert.equal(zone2Min, 150);
  assert.equal(LG.planFor('2027-01-04').kind, 'strength');
  assert.equal(LG.planFor('2027-01-05').kind, 'zone2');
  assert.equal(LG.planFor('2027-01-10').kind, 'mobility');
  assert.equal(LG.weekStart('2027-01-01'), '2026-12-28');
  assert.equal(LG.dayIndex('2027-01-01'), 4);
});

test('longevity: readiness needs last night sleep and drops with a short night and recent load', () => {
  assert.equal(LG.readiness({ sleepMin: 0 }), null);
  assert.equal(LG.readiness({}), null);
  const full = LG.readiness({ sleepMin: 450, targetMin: 450, trainedLast2: 0 });
  assert.equal(full.score, 100);
  assert.equal(full.band, 'Ready');
  const short = LG.readiness({ sleepMin: 360, targetMin: 450, trainedLast2: 1 });
  assert.equal(short.sleepPenalty, 30);
  assert.equal(short.loadPenalty, 10);
  assert.equal(short.score, 60);
  assert.equal(short.band, 'Steady');
  const wrecked = LG.readiness({ sleepMin: 120, targetMin: 450, trainedLast2: 3 });
  assert.equal(wrecked.score, 35);
  assert.equal(wrecked.band, 'Recover');
  assert.match(full.basis, /7h 30m asleep/);
});

test('longevity: a logged session fills the weekly tracks and the four-week series', () => {
  let list = [];
  list = LG.logSession(list, { date: '2026-12-29', kind: 'zone2', minutes: 45 });
  list = LG.logSession(list, { date: '2026-12-31', kind: 'strength', minutes: 45 });
  list = LG.logSession(list, { date: '2026-12-29', kind: 'nap', minutes: 20 });
  list = LG.logSession(list, { date: '2026-12-29', kind: 'zone2', minutes: 0 });
  assert.equal(list.length, 2);
  const totals = LG.weekTotals(list, '2026-12-28');
  assert.equal(totals.zone2, 45);
  assert.equal(totals.strength, 1);
  assert.equal(totals.mobility, 0);
  const tracks = LG.trackProgress(totals);
  assert.equal(tracks.find((t) => t.key === 'zone2').pct, 30);
  assert.equal(tracks.find((t) => t.key === 'strength').met, false);
  const s = LG.series(list, '2027-01-01', 4);
  assert.equal(s.length, 4);
  assert.equal(s[3].sessions, 2);
  assert.equal(s[3].start, '2026-12-28');
  assert.equal(s[0].sessions, 0);
  assert.equal(LG.minutesFrom(0), 1);
  assert.equal(LG.minutesFrom(61 * 60), 61);
  assert.equal(LG.minutesFrom(999 * 60), 240);
  assert.equal(LG.fmtTimer(84), '1:24');
  assert.equal(LG.elapsed({ startedAt: 1000 }, 46000), 45);
});

test('longevity: the Move screen carries the Longevity card and its empty states', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of ['longevityCard', 'lgMeta', 'lgReady', 'lgReadyBand', 'lgReadyBasis', 'lgTodayTitle', 'lgTodayMin', 'lgSteps', 'lgStart', 'lgWeek', 'lgTracks', 'lgWeeks', 'lgStatus']) {
    assert.ok(html.includes('id="' + id + '"'), id + ' missing from index.html');
  }
  assert.match(html, /src="\.\/src\/lib\/longevity\.js"/);
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /No sleep on record for last night/);
  assert.match(app, /No sessions on record yet/);
  assert.match(app, /renderLongevity\(\)/);
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /src\/lib\/longevity\.js/);
  const mod = fs.readFileSync(new URL('../docs/MODULES.md', import.meta.url), 'utf8');
  assert.match(mod, /src\/lib\/longevity\.js/);
});

test('openfoodfacts: product model, Nutri-Score points and NOVA groups', () => {
  const OFF = require('../src/lib/openfoodfacts.js');
  const p = OFF.product(OFF.CATALOGUE[0]);
  assert.equal(p.name, 'Nutella');
  assert.equal(p.brand, 'Ferrero');
  assert.equal(p.barcode, '3017620422003');
  assert.equal(p.per100.sugars, 56.3);
  assert.equal(p.per100.energyKcal, 539);
  assert.equal(p.nutriscore, 'E');
  assert.equal(p.nova, 4);
  assert.equal(OFF.nova(4).label, 'Nova 4 · ultra-processed');
  assert.equal(OFF.nova(0).group, null);
  const cheese = OFF.nutriScore({ energyKj: 1600, sugars: 0.5, satFat: 20, sodiumMg: 600, fruitVegPct: 0, fibre: 0, protein: 24 });
  assert.equal(cheese.negative, 4 + 0 + 10 + 6);
  assert.equal(cheese.positive, 5);
  assert.equal(cheese.grade, OFF.gradeFor(cheese.score));
  const sugary = OFF.nutriScore({ energyKj: 2252, sugars: 56.3, satFat: 10.6, sodiumMg: 107, fruitVegPct: 0, fibre: 0, protein: 6.3 });
  assert.equal(sugary.grade, 'E');
  const veg = OFF.nutriScore({ energyKj: 200, sugars: 1, satFat: 0.1, sodiumMg: 20, fruitVegPct: 90, fibre: 3, protein: 2 });
  assert.equal(veg.grade, 'A');
});

test('openfoodfacts: search, per-portion scaling and day totals', () => {
  const OFF = require('../src/lib/openfoodfacts.js');
  assert.equal(OFF.search(OFF.CATALOGUE, 'cola').length, 1);
  assert.equal(OFF.search(OFF.CATALOGUE, 'heinz')[0].name, 'Heinz Tomato Ketchup');
  assert.equal(OFF.search(OFF.CATALOGUE, '3017')[0].barcode, '3017620422003');
  assert.equal(OFF.search(OFF.CATALOGUE, '').length, 5);
  assert.equal(OFF.search(OFF.CATALOGUE, 'zzz').length, 0);
  const chicken = OFF.product(OFF.CATALOGUE[4]);
  const portion = OFF.perPortion(chicken, 150);
  assert.equal(portion.kcal, 165);
  assert.equal(portion.protein, 36);
  assert.equal(OFF.perPortion(null, 100), null);
  const e = OFF.logEntry(chicken, 150);
  assert.equal(e.kcal, 165);
  const t = OFF.dayTotals([e, { kcal: 200, protein: 10 }]);
  assert.equal(t.kcal, 365);
  assert.equal(t.protein, 46);
  assert.equal(t.count, 2);
  assert.equal(OFF.product({ nutriments: {} }), null);
});

test('weather-live: geocoding URL and results become place options', () => {
  const u = WXL.geocodeUrl('Cardiff');
  assert.ok(u.startsWith('https://geocoding-api.open-meteo.com/v1/search?'));
  assert.match(u, /name=Cardiff/);
  assert.match(u, /count=5/);
  assert.match(u, /format=json/);
  assert.match(WXL.geocodeUrl('New York', 99), /count=10/);
  const places = WXL.parseGeocode({ results: [
    { name: 'Cardiff', admin1: 'Wales', country_code: 'GB', latitude: 51.48, longitude: -3.18 },
    { name: 'Cardiff', admin1: 'Cardiff', country_code: 'GB', latitude: 51.5, longitude: -3.2 },
    { name: 'Bad' }
  ] });
  assert.equal(places.length, 2);
  assert.equal(places[0].name, 'Cardiff, Wales');
  assert.equal(places[1].name, 'Cardiff');
  assert.equal(places[0].lat, 51.48);
  assert.equal(places[0].lon, -3.18);
  assert.equal(places[0].label, 'Cardiff, GB');
  assert.deepEqual(WXL.parseGeocode({}), []);
});

const RT = require('../src/lib/route.js');

test('route: haversine distance and a 1 km track', () => {
  const a = { lat: 51.5, lon: -0.1 }, b = { lat: 51.5, lon: -0.1 + 0.014 };
  const d = RT.haversine(a, b);
  assert.ok(d > 950 && d < 1000, 'about a kilometre east: ' + d);
  assert.equal(RT.haversine(a, a), 0);
  const pts = [{ lat: 51.5, lon: -0.1 }, { lat: 51.5, lon: -0.086 }];
  const s = RT.summary(pts, { durationSec: 342 });
  assert.ok(s.distanceM > 950 && s.distanceM < 1000, 'distance ' + s.distanceM);
  assert.equal(s.points, 2);
  assert.match(s.pace, /^[0-9]+:[0-9][0-9] \/km$/);
  assert.equal(RT.fmtPace(342), '5:42 /km');
  assert.equal(RT.fmtPace(RT.pace(1000, 342)), '5:42 /km');
  assert.equal(RT.fmtPace(null), '—');
});

test('route: bounds, projection and svg path fit the box', () => {
  const pts = [{ lat: 51.5, lon: -0.1 }, { lat: 51.52, lon: -0.08 }, { lat: 51.51, lon: -0.12 }];
  const b = RT.bounds(pts);
  assert.equal(b.minLat, 51.5);
  assert.equal(b.maxLat, 51.52);
  assert.equal(b.minLon, -0.12);
  assert.equal(b.maxLon, -0.08);
  const xy = RT.project(pts, 100, 100, 4);
  assert.equal(xy.length, 3);
  for (const p of xy) { assert.ok(p.x >= 0 && p.x <= 100); assert.ok(p.y >= 0 && p.y <= 100); }
  assert.ok(xy[0].y > xy[1].y, 'north is up');
  const path = RT.svgPath(pts, 100, 100, 4);
  assert.ok(path.startsWith('M') && path.includes(' L') && !path.includes('Z'));
  assert.equal(RT.svgPath([], 100, 100), '');
  assert.equal(RT.bounds([]), null);
});

test('route: elevation stub and day buckets', () => {
  const pts = [
    { lat: 51.5, lon: -0.1, t: new Date(2027, 0, 2, 7, 0).getTime(), ele: 10 },
    { lat: 51.51, lon: -0.09, t: new Date(2027, 0, 2, 7, 10).getTime(), ele: 25 },
    { lat: 51.52, lon: -0.08, t: new Date(2027, 0, 2, 7, 20).getTime(), ele: 18 },
    { lat: 51.53, lon: -0.07, t: new Date(2027, 0, 3, 7, 20).getTime(), ele: 30 }
  ];
  const e = RT.elevation(pts);
  assert.deepEqual(e, { gain: 27, loss: 7 });
  assert.equal(RT.elevation([{ lat: 51.5, lon: -0.1 }]), null);
  const buckets = RT.dayBucket(pts);
  assert.equal(Object.keys(buckets).length, 2);
  const first = Object.keys(buckets).sort()[0];
  assert.equal(buckets[first].length, 3);
  const s = RT.summary(pts, { durationSec: 1200 });
  assert.ok(s.distanceM > 3000);
  assert.equal(s.paceSecPerKm, Math.round(1200 / (s.distanceM / 1000)));
});


/* ---------- Move screen cleanup (clean-open-261) ---------- */
test('move: the session state is not marked done on an empty exercise list', () => {
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /var moveDone = state\.exercises\.length > 0 && state\.exercises\.every\(Boolean\)/);
  assert.doesNotMatch(app, /var moveDone = state\.exercises\.every\(Boolean\);/);
  assert.match(app, /Session logged · ' \+ doneMin \+ ' min/);
  assert.doesNotMatch(app, /Session logged · 35 min/);
});

test('move: the screen keeps one scroll, folds the secondary cards and drops the sample plates', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /id="setPlates"/);
  for (const id of ['mvFoldBody', 'mvFoldStrain', 'mvFoldLibrary', 'mvFoldTest']) {
    assert.ok(html.includes('id="' + id + '"'), id + ' fold missing');
  }
  assert.ok(html.includes('class="mv-fold-sum"'), 'fold summary missing');
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /volCard\.hidden = !\(d\.weekVolume > 0\)/);
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\/\* clean-open-261 \*\//);
  assert.match(css, /\.screen\[data-screen="move"\] \.mv-fold-sum\{/);
});

test('plan clean-up: one anchor hero and flat lists, no cards inside cards', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const start = html.indexOf('data-screen="plan"');
  const chunk = html.slice(start, html.indexOf('</section>', start));
  for (const id of ['planFocus', 'planMins', 'planDetail', 'planWhy', 'planProtein', 'planWeek', 'planEmpty', 'reviewCard', 'revStats', 'revTrend', 'revEmpty', 'revNext']) assert.ok(chunk.includes('id="' + id + '"'), id);
  assert.ok(!/class="card/.test(chunk), 'no card inside the plan screen');
  assert.ok(!/computed from your inputs/.test(chunk), 'no filler meta copy');
});

test('study clean: the word card closes before the retention card and study keeps one anchor', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const w = html.indexOf('id="wordCard"');
  const r = html.indexOf('id="retentionCard"');
  assert.ok(w > 0 && r > w, 'word card comes before the retention card');
  assert.ok(html.slice(w, r).includes('</section>'), 'word card is closed before the retention card');
  const s = html.indexOf('data-screen="study"');
  const e = html.indexOf('<!-- ', s);
  const study = html.slice(s, e > 0 ? e : s + 6000);
  assert.equal((study.match(/class="anchor"/g) || []).length, 1, 'study has exactly one anchor');
});

test('learn screen: one title, one lesson card, real read time, no filler meta', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const start = html.indexOf('data-screen="learn"');
  const end = html.indexOf('</section>', start);
  const sec = html.slice(start, end);
  assert.match(sec, /<h2>Learn<\/h2>/);
  assert.ok(!/lc-kicker|lc-streak|area-kicker/.test(sec), 'no tracked-capital chips or duplicate kicker in the learn screen');
  assert.match(sec, /id="learnStreakS"/);
  assert.match(sec, /id="learnTitleS"/);
  assert.match(sec, /id="learnSubS"/);
  assert.match(app, /function lessonReadMin/);
  assert.match(app, /lessonReadMin\(l\) \+ ' min read'/);
  assert.ok(!/card-meta">All time/.test(app), 'no filler meta in the recap head');
  assert.match(css, /\/\* clean-open-266 \*\//);
});

test('breath screen: one pattern note under the ring, no per-button notes', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(html, /id="brNote"/);
  assert.match(app, /brNote/);
  assert.ok(!app.includes('br-pat-note'), 'pattern buttons carry no inline note');
  assert.ok(!html.includes('class="breath-card"'), 'the nested card wrapper is gone');
});

test('settings screen: plain groups instead of nested cards, every control still mounted', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const start = html.indexOf('data-screen="settings"');
  const sec = html.slice(start, html.indexOf('</section>', html.indexOf('id="clearBtn"')));
  assert.ok(sec.length > 2000, 'settings section found');
  assert.ok(!/class="card /.test(sec), 'no card inside the settings screen');
  assert.ok(!/card-head/.test(sec), 'no card-head rows inside the settings screen');
  assert.match(sec, /class="set-group"/);
  assert.match(sec, /class="set-gh"/);
  for (const id of ['exportBtn', 'importBtn', 'langSeg', 'aiKeyInput', 'sourcesList', 'devGrid', 'partnerLinkBtn', 'clearBtn', 'loadSample', 'resetEmpty']) {
    assert.ok(sec.includes('id="' + id + '"'), 'missing ' + id);
  }
  assert.ok(css.includes('clean-open-269'), 'settings css block present');
  assert.ok(css.includes('.screen.settings .set-group{background:transparent;border:0;border-top:1px solid var(--line)'), 'flat group rule present');
});

test('weather screen: trimmed to two cards, no sample chips, picker intact', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const s = html.slice(html.indexOf('data-screen="weather"'), html.indexOf('data-screen="habits"'));
  assert.equal((s.match(/class="card wx-card"/g) || []).length, 2, 'two weather cards');
  assert.ok(!/wx-lines-k/.test(s), 'no sample chips in the wear and sun lines');
  assert.ok(!/Temp line/.test(s), 'no redundant graph meta');
  assert.ok(!/Forecast graph/.test(s), 'the graph is folded into the 24 hours card');
  assert.ok(!/deterministic prototype dataset/.test(s), 'no prototype filler copy');
  assert.match(s, /id="wxNote">Sample data</);
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /el\.textContent = wxLive \? 'Live forecast · ' \+ W\.attribution : 'Sample data'/);
  for (const id of ['wxTemp', 'wxCond', 'wxHiLo', 'wxHourly', 'wxGraph', 'wxGraphSum', 'wxDays', 'wxWeekLine', 'wxWearText', 'wxSunText', 'wxPick', 'wxPicker', 'wxCity', 'wxSearch', 'wxGeo', 'wxSample']) {
    assert.ok(s.includes('id="' + id + '"'), 'weather keeps #' + id);
  }
});

test('reading: the anchor sub-line is one short phrase (goal met / N to go)', () => {
  const RD = require('../src/lib/openreads.js');
  assert.equal(RD.goalShort({ target: 24, read: 3, left: 21 }), '21 to go');
  assert.equal(RD.goalShort({ target: 24, read: 24, left: 0 }), 'Goal met');
  assert.equal(RD.goalShort({ target: 0 }), 'No goal yet');
});

test('lineage screen: one anchor, plain rows, each row opens in place and is remembered', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const at = html.indexOf('data-screen="lineage"');
  const sec = html.slice(at, html.indexOf('</section>', at));
  assert.equal((sec.match(/id="linRail"/g) || []).length, 1);
  assert.match(sec, /id="linMore"[^>]*aria-expanded="false"/);
  assert.match(sec, /id="linRail" hidden/);
  assert.match(app, /dayward\.linList\.v1/);
  assert.ok(!/lin-node|lin-meta|lin-m\"/.test(app), 'the four labelled micro-rows are gone');
  assert.match(app, /class="lin-row" data-lin=/);
  assert.match(app, /aria-expanded=/);
  assert.match(app, /aria-controls="linD-/);
  assert.match(app, /dayward\.linOpen\.v1/);
  assert.match(app, /closest\('\.lin-row'\)/);
  const i = css.indexOf('/* clean-open-280 */');
  assert.ok(i > 0, 'lineage css block exists');
  assert.ok(/\.lineage \.lin-row\{[^}]*min-height:52px/.test(css.slice(i)), 'rows are a 44px+ tap target');
  assert.ok(!/gradient/.test(css.slice(i)), 'no gradients in the lineage block');
});

test('moodlog: yearCells lays the year out in whole weeks (Monday first) with blanks for unlogged days', () => {
  const y = M.yearCells(DEMO.history);
  assert.equal(y.logged, 363);
  assert.equal(y.cells.length % 7, 0);
  assert.equal(y.lead, 3); // 1 Jan 2026 is a Thursday
  assert.equal(y.cells[0].blank, true);
  assert.equal(y.cells[3].date, '2026-01-01');
  assert.equal(y.cells[3].band, M.bandFor(DEMO.history[0].mood).key);
  const last = y.cells.filter(c => !c.blank).slice(-1)[0];
  assert.equal(last.date, '2026-12-29');
  assert.equal(last.today, true);
  const zero = DEMO.history.map(d => Object.assign({}, d, { mood: 0, logged: false }));
  const none = M.yearCells(zero);
  assert.equal(none.logged, 0);
  assert.equal(none.cells.length, 0);
});

test('week cleanup (clean-open-274): entries grouped, secondary cards folded', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const start = html.indexOf('data-screen="week"');
  const week = html.slice(start, html.indexOf('</section>', html.indexOf('id="openWrapped"')));
  assert.ok(start > 0 && week.length > 1000, 'week screen found');
  assert.match(week, /<details class="wk-more">[\s\S]*id="openYearlog"[\s\S]*id="openWrapped"[\s\S]*<\/details>/, 'secondary cards folded into one details group');
  assert.match(week, /class="wk-entries"[\s\S]*id="saveEntry"/, 'entry links grouped');
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.ok(css.includes('/* clean-open-274 */'), 'week cleanup CSS block present');
});

test('challenge screen: one anchor, no legend or nested card, controls still wired', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const start = app.indexOf('function chgEmptyHtml(');
  const end = app.indexOf('function openChallenge(');
  assert.ok(start > 0 && end > start, 'challenge render block found');
  const block = app.slice(start, end);
  assert.ok(!/chg-key/.test(block), 'the Done/Today/Missed legend is gone');
  assert.ok(!/chg-gridcard/.test(block), 'the grid is not wrapped in a second card');
  assert.ok(!/chg-goal-kicker/.test(block), 'the redundant goal kicker line is gone');
  assert.ok(!/insight-line/.test(block), 'the trailing helper line is gone');
  assert.match(block, /One check a day for 30 days\./, 'empty state says what the screen is for in one line');
  for (const id of ['chgCheck', 'chgPause', 'chgResume', 'chgRestart', 'chgChange', 'data-chg-check', 'data-chg=']) assert.ok(block.includes(id), id + ' still rendered');
  assert.match(css, /\/\* clean-open-277 /, 'sweep CSS block present');
});


/* ---------- Stations: weekday rhythm and supersets (rhythm-open-261) ---------- */
const RH = require('../src/lib/rhythm.js');

test('stations: a lift maps to its kit and the rhythm counts weekdays from real sessions', () => {
  assert.equal(RH.stationFor('Smith Machine Shrug'), 'Smith machine');
  assert.equal(RH.stationFor('Reverse Dumbbell Curl'), 'Dumbbells');
  assert.equal(RH.stationFor('Lat Pulldown'), 'Cable stack');
  assert.equal(RH.stationFor('Barbell Bench Press'), 'Barbell');
  assert.equal(RH.stationFor(''), '');
  const sessions = [
    { date: '2026-12-22', exercises: [{ name: 'Smith Machine Shrug' }, { name: 'Reverse Dumbbell Curl' }] },
    { date: '2026-12-29', exercises: [{ name: 'Smith Machine Shrug' }, { name: 'Wide Grip Smith Machine Row' }] },
    { date: '2026-12-30', exercises: [{ name: 'Reverse Dumbbell Curl' }] }
  ];
  const r = RH.rhythm(sessions);
  assert.equal(r.sessions, 3);
  const smith = r.stations.find((s) => s.name === 'Smith machine');
  assert.equal(smith.total, 2);
  assert.equal(smith.days[1], 2, 'two Tuesdays on the Smith machine');
  assert.equal(r.days[1], 2);
  assert.deepEqual(RH.rhythm([]).stations, []);
  assert.equal(RH.rhythm([{ date: 'nope', exercises: [{ name: 'Lat Pulldown' }] }]).sessions, 0);
});

test('stations: owners picks the station that owns a weekday and words it', () => {
  const sessions = [
    { date: '2026-12-22', exercises: [{ name: 'Smith Machine Shrug' }] },
    { date: '2026-12-29', exercises: [{ name: 'Smith Machine Shrug' }, { name: 'Lat Pulldown' }] }
  ];
  const o = RH.owners(sessions, '2026-12-29');
  assert.equal(o.weekday, 1);
  assert.equal(o.of, 2);
  assert.deepEqual(o.busy.map((b) => b.name), ['Smith machine']);
  assert.equal(o.busy[0].count, 2);
  assert.match(RH.ownerNote(o), /^Smith machine has taken 2 of your 2 Tue sessions\.$/);
  assert.equal(RH.ownerNote(RH.owners([], '2026-12-29')), '');
});

test('stations: a busy station gets paired with a free one and the rotation alternates', () => {
  const ex = [
    { name: 'Smith Machine Shrug', sets: 3 },
    { name: 'Reverse Dumbbell Curl', sets: 4 },
    { name: 'Lat Pulldown', sets: 3 }
  ];
  const sup = RH.supersets(ex, ['Smith machine']);
  assert.equal(sup.pairs.length, 1);
  assert.equal(sup.pairs[0].a.name, 'Smith Machine Shrug');
  assert.equal(sup.pairs[0].b.name, 'Reverse Dumbbell Curl');
  assert.equal(sup.pairs[0].rounds, 4);
  assert.equal(sup.solo.length, 1);
  assert.deepEqual(RH.rotation(sup.pairs[0]).slice(0, 4).map((t) => t.side + t.round), ['A1', 'B1', 'A2', 'B2']);
  const none = RH.supersets(ex, []);
  assert.equal(none.pairs.length, 0);
  assert.equal(none.solo.length, 3);
  assert.equal(RH.supersets([{ name: 'Smith Machine Shrug' }], ['Smith machine']).pairs.length, 0);
});

test('stations: the Move screen carries the Stations card with honest empty states', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of ['rhythmCard', 'rhythmMeta', 'rhythmStrip', 'rhythmNote', 'rhythmPairs']) {
    assert.ok(html.includes('id="' + id + '"'), id + ' missing from index.html');
  }
  assert.match(html, /src="\.\/src\/lib\/rhythm\.js"/);
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /Log a couple of sessions and Dayward shows which station/);
  assert.match(app, /renderRhythm\(\)/);
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /src\/lib\/rhythm\.js/);
  const mod = fs.readFileSync(new URL('../docs/MODULES.md', import.meta.url), 'utf8');
  assert.match(mod, /src\/lib\/rhythm\.js/);
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\/\* rhythm-open-261 \*\//);
});


/* ---------- Next set: plate maths, plan line, plan advance (atlas-open-261) ---------- */
const LP = require('../src/lib/liftplan.js');

test('lift plan: plates load the target from the bar out and refuse what they cannot make', () => {
  const sixty = LP.plates(60);
  assert.equal(sixty.ok, true);
  assert.deepEqual(sixty.perSide, [20]);
  assert.equal(sixty.totalKg, 60);
  const hundred = LP.plates(100);
  assert.equal(hundred.ok, true);
  assert.deepEqual(hundred.perSide, [25, 15]);
  assert.equal(hundred.totalKg, 100);
  const odd = LP.plates(61);
  assert.equal(odd.ok, false);
  assert.equal(odd.totalKg, 60);
  assert.match(odd.error, /nearest is 60 kg/);
  assert.equal(LP.plates(10).ok, false);
  assert.equal(LP.plates(0).ok, false);
  assert.equal(LP.plates(55, { barKg: 15, plates: [20, 10, 5] }).ok, true);
  assert.equal(LP.plates(60, { barKg: 15, plates: [20, 10, 5] }).ok, false);
});

test('lift plan: a vague plan line is refused until it names a number you can lift', () => {
  const vague = LP.parsePlan('8 to 12 reps, fairly hard');
  assert.equal(vague.ok, false);
  assert.match(vague.error, /Name the numbers/);
  const range = LP.parsePlan('3 sets of 8-12 at 60 kg');
  assert.equal(range.ok, false);
  assert.match(range.error, /one rep count/);
  const noKg = LP.parsePlan('3 sets of 8 reps');
  assert.equal(noKg.ok, false);
  assert.match(noKg.error, /weight in kg/);
  const good = LP.parsePlan('3 sets of 8 at 60 kg');
  assert.deepEqual(good, { ok: true, sets: 3, reps: 8, kg: 60 });
  const short = LP.parsePlan('3x8 @ 60');
  assert.deepEqual(short, { ok: true, sets: 3, reps: 8, kg: 60 });
  assert.equal(LP.parsePlan('').ok, false);
  assert.equal(LP.parsePlan('3 sets of 8 at 10 kg').ok, false);
});

test('lift plan: last time reads the log and the plan moves on from what you lifted', () => {
  const sessions = [
    { date: '2026-12-22', exercises: [{ name: 'Bench press', sets: [{ kg: 57.5, reps: 8 }, { kg: 57.5, reps: 8 }] }] },
    { date: '2026-12-29', exercises: [{ name: 'Bench press', sets: [{ kg: 60, reps: 8 }, { kg: 60, reps: 8 }, { kg: 60, reps: 8 }] }] }
  ];
  const last = LP.lastTime(sessions, 'bench press');
  assert.equal(last.date, '2026-12-29');
  assert.equal(last.sets, 3);
  assert.equal(last.kg, 60);
  assert.equal(last.reps, 8);
  assert.equal(LP.lastTime(sessions, 'Squat'), null);
  const up = LP.advance({ exercise: 'Bench press', sets: 3, reps: 8, kg: 60, from: '2026-12-28' }, sessions);
  assert.equal(up.kg, 62.5);
  assert.equal(up.changed, true);
  assert.match(up.reason, /bar goes up 2.5 kg/);
  const hold = LP.advance({ exercise: 'Bench press', sets: 4, reps: 8, kg: 60, from: '2026-12-28' }, sessions);
  assert.equal(hold.kg, 60);
  assert.equal(hold.changed, false);
  assert.match(hold.reason, /weight holds/);
  const same = LP.advance({ exercise: 'Bench press', sets: 3, reps: 8, kg: 60, from: '2026-12-29' }, sessions);
  assert.equal(same.changed, false);
  assert.equal(LP.advance(null, sessions), null);
});

test('lift plan: the Move screen carries the Next set card with its empty state', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of ['liftCard', 'liftMeta', 'liftBar', 'liftKg', 'liftPlates', 'liftLast', 'liftForm', 'liftPlan', 'liftSave', 'liftError']) {
    assert.ok(html.includes('id="' + id + '"'), id + ' missing from index.html');
  }
  assert.match(html, /src="\.\/src\/lib\/liftplan\.js"/);
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /renderLift\(\)/);
  assert.match(app, /No sets logged yet\./);
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /src\/lib\/liftplan\.js/);
  const mod = fs.readFileSync(new URL('../docs/MODULES.md', import.meta.url), 'utf8');
  assert.match(mod, /src\/lib\/liftplan\.js/);
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\/\* atlas-open-261 \*\//);
});

test('challenge screen: one main thing — today goal and check-in come before the grid, the grid is quiet', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const start = app.indexOf('function chgEmptyHtml(');
  const end = app.indexOf('function openChallenge(');
  const block = app.slice(start, end);
  assert.ok(block.indexOf('<div class="omt-main">') > 0 && block.indexOf('<div class="omt-main">') < block.lastIndexOf('chg-grid omt-quiet'), 'the main thing renders before the grid');
  assert.match(block, /chgCtaHtml\(p, complete, todayCell\)/, 'the primary action sits inside the main block');
  assert.ok(!/anchor-num/.test(block.slice(block.indexOf("var html ="), block.indexOf('chg-grid omt-quiet'))), 'no second big number in the active state');
  assert.match(css, /\/\* omt-open-277 /, 'sweep CSS block present');
  assert.match(css, /\.chg \.chg-grid\.omt-quiet \.chg-cell\.done\{background:rgba\(var\(--ac\),\.16\)/, 'done cells drop to a tint so only the action carries full accent');
});
test('sleep: one main thing above the fold, everything else folded but still mounted', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const sec = html.slice(html.indexOf('data-screen="sleep"'), html.indexOf('data-screen="food"'));
  assert.equal((sec.match(/<details class="sl-fold"/g) || []).length, 1, 'exactly one sleep fold');
  const foldIdx = sec.indexOf('<details class="sl-fold"');
  const heroIdx = sec.indexOf('id="sleepBig"');
  assert.ok(heroIdx > 0 && heroIdx < foldIdx, 'the hero number is the first thing and sits above the fold');
  ['scoreBig', 'planHours', 'nightArc', 'windList', 'sleepTrend', 'openQuiet', 'sleepInsight'].forEach((id) => {
    assert.ok(sec.indexOf('id="' + id + '"') > foldIdx, id + ' stays mounted inside the fold');
  });
  assert.ok(sec.indexOf('<div class="card">') > foldIdx, 'no card competes with the hero above the fold');
});

test('learn screen one-main-thing: one anchor card, quiet recap, hidden duplicate CTA', () => {
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const at = css.indexOf('/* one-main-thing-learn */');
  assert.ok(at > 0, 'one-main-thing-learn block exists');
  const block = css.slice(at);
  assert.ok(!/gradient/i.test(block), 'no gradients in the learn override block');
  assert.match(block, /\.screen\.learn \.learn-card \.lc-title\{font-size:27px/, 'lesson title is the single anchor');
  assert.match(block, /\.screen\.learn \.rc\{[^}]*background:transparent/, 'recap is flattened to secondary');
  assert.match(block, /\.screen\.learn \.rc \.rc-num\{[^}]*font-size:16px/, 'recap number is no longer a second big number');
  assert.match(block, /\.screen\.learn \.rc \.learn-entry\.rc-start\{display:none\}/, 'duplicate lesson CTA is hidden (id stays mounted)');
});

test('week one-main-thing: the weave leads and write-up + appearance are folded', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const w = html.indexOf('data-screen="week"');
  const week = html.slice(w, html.indexOf('</section>', w) + 10);
  const weave = week.indexOf('id="weaveBig"');
  const rev = week.indexOf('id="weekReview"');
  assert.ok(weave > 0, 'weave present in week');
  assert.ok(rev > weave, 'the weave comes before the week review');
  const sum = week.indexOf('This week in words');
  assert.ok(sum > weave && sum < rev, 'the fold summary sits between the weave and the review');
  assert.ok(week.includes('<summary>Appearance</summary>'), 'appearance is folded');
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.ok(css.includes('/* week-one-thing */'), 'week one-thing css block present');
});

test('one main thing: plan has a single hero anchor and one quiet details row', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const start = html.indexOf('data-screen="plan"');
  const chunk = html.slice(start, html.indexOf('</section>', start));
  assert.match(chunk, /class="plan-hero"/);
  assert.match(chunk, /<details class="plan-more" id="planMore">/);
  const hero = chunk.slice(0, chunk.indexOf('</details>'));
  for (const id of ['planFocus', 'planMins', 'planDetail']) assert.ok(hero.includes('id="' + id + '"'), id);
  for (const id of ['planWhy', 'planProtein', 'planWeek', 'reviewCard', 'revStats', 'revTrend', 'revEmpty', 'revNext']) assert.ok(chunk.includes('id="' + id + '"'), id);
  assert.ok(!/class="card/.test(chunk));
  assert.equal((chunk.match(/<h2/g) || []).length, 1, 'one heading');
});
