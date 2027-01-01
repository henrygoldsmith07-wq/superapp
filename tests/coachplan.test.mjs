import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const C = require('../src/lib/coachplan.js');

test('coach plan: weekly plan refuses to guess on thin data', () => {
  const r = C.weeklyPlan({ sleepDays: 1, hrvDays: 0, stepsDays: 0 });
  assert.equal(r.ok, false);
  assert.match(r.reason, /Not enough data yet/);
  assert.deepEqual(r.days, []);
});

test('coach plan: a full week appears once three days of data exist and every day has a focus', () => {
  const r = C.weeklyPlan({ sleepDays: 5, hrvDays: 4, stepsDays: 4, sleepMin: 450, sleepNeedMin: 480, hrvMs: 62, hrvBaseMs: 58, weightKg: 80, today: '2026-12-30' });
  assert.equal(r.ok, true);
  assert.equal(r.days.length, 7);
  r.days.forEach((d) => { assert.ok(d.focus && d.detail); assert.ok(!/undefined/.test(d.detail)); });
  assert.equal(r.days[0].focus, C.todayPlan({ sleepMin: 450, sleepNeedMin: 480, hrvMs: 62, hrvBaseMs: 58, weightKg: 80 }, '2026-12-30').workout.focus);
});

test('coach plan: today scales the session with recovery and explains why', () => {
  const strong = C.todayPlan({ hrvMs: 80, hrvBaseMs: 60, weightKg: 80 }, '2026-12-30');
  const low = C.todayPlan({ hrvMs: 25, hrvBaseMs: 60, weightKg: 80 }, '2026-12-30');
  assert.equal(strong.workout.focus, 'Push');
  assert.equal(low.workout.focus, 'Rest');
  assert.ok(strong.workout.minutes > low.workout.minutes);
  assert.match(strong.why, /Protein target: 128 g/);
  assert.match(strong.why, /computed from your inputs|Recovery|Protein/);
  assert.equal(strong.protein.grams, 128);
});

test('coach plan: busy calendar shortens the session and says so', () => {
  const busy = C.todayPlan({ hrvMs: 80, hrvBaseMs: 60, busyMin: 180 }, '2026-12-30');
  assert.equal(busy.workout.focus, 'Short session');
  assert.equal(busy.workout.minutes, 15);
  assert.match(busy.why, /3h of commitments/);
});

test('coach plan: no recovery inputs means a light default, no invented numbers', () => {
  const r = C.todayPlan({}, '2026-12-30');
  assert.equal(r.workout.focus, 'Walk');
  assert.equal(r.recovery, null);
  assert.equal(r.protein.grams, null);
  assert.match(r.protein.text, /Add your weight/);
  assert.ok(!/\d+ g protein today/.test(r.why));
});

test('week in review: refuses to guess on thin data, and reviews sessions, protein and HRV trend when present', () => {
  const thin = C.weeklyReview({});
  assert.equal(thin.ok, false);
  assert.match(thin.reason, /Not enough data yet/);
  const r = C.weeklyReview({ sessionsThisWeek: 3, proteinWeek: [100, 120, 140], hrvWeek: [50, 52, 60, 64], sleepDays: 5, hrvDays: 4 });
  assert.equal(r.ok, true);
  assert.equal(r.sessions, 3);
  assert.equal(r.proteinAvg, 120);
  assert.equal(r.trend.direction, 'up');
  assert.match(r.trend.text, /HRV vs earlier this week/);
  assert.ok(Array.isArray(r.nextWeek));
});
