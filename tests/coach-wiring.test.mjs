import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const C = require('../src/lib/coachplan.js');
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');

test('coach inputs: busy minutes come from calendar events, protein from today\'s food plan', () => {
  const fn = app.slice(app.indexOf('function coachInputs'), app.indexOf('function renderHealthWidget'));
  assert.match(fn, /busyMin: calBusyMin\(TODAY\)/);
  assert.match(fn, /proteinLoggedG: /);
  assert.match(fn, /F\.planFor\(TODAY/);
  const cal = app.slice(app.indexOf('function calBusyMin'), app.indexOf('function coachInputs'));
  assert.match(cal, /state\.events/);
  assert.match(cal, /e\.start/);
  assert.match(cal, /e\.end/);
  assert.ok(!/busyMin: 0\b/.test(fn), 'busyMin must not be hard-coded to 0');
});

test('coach plan: a busy calendar of 120+ minutes shortens today\'s session', () => {
  const light = C.todayPlan({ hrvMs: 80, hrvBaseMs: 60 }, '2026-12-30');
  const busy = C.todayPlan({ hrvMs: 80, hrvBaseMs: 60, busyMin: 120 }, '2026-12-30');
  assert.equal(light.workout.focus, 'Push');
  assert.equal(busy.workout.focus, 'Short session');
  assert.ok(busy.workout.minutes < light.workout.minutes);
  assert.match(busy.why, /2h of commitments/);
});

test('coach plan: logged protein is named in the why line', () => {
  const r = C.todayPlan({ weightKg: 80, proteinLoggedG: 60 }, '2026-12-30');
  assert.match(r.why, /Protein logged today: 60 g of 128 g\./);
});
