import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const A = require('../src/lib/arise.js');
const H = require('../src/lib/habit.js');
const P = require('../src/lib/pulse.js');
const DEMO = require('../src/demo-data.js');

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
