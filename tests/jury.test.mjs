import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const JURY = require('../src/lib/jury.js');
const JUDGES = require('../src/lib/judges.js');
const read = (p) => readFile(path.join(ROOT, p), 'utf8');

test('jury: ORDER matches the five judge ids', () => {
  assert.deepEqual(JURY.ORDER, JUDGES.JUDGES.map((j) => j.id));
});

test('jury: a normal answer card gives a 4-1 free week and names the dissenter', () => {
  const res = JURY.result({ goal: 'g-sleep', days: 3, blockers: ['phone'], strictness: 1 });
  assert.equal(res.free, 4);
  assert.equal(res.cash, 1);
  assert.equal(res.majority, 'free');
  assert.deepEqual(res.dissent, ['sunner']);
  assert.equal(res.votes.find((v) => v.id === 'sunner').verdict, 'cash');
});

test('jury: brutal + two days flips the majority to cash', () => {
  const res = JURY.result({ goal: 'g-move', days: 2, blockers: ['tired'], strictness: 2 });
  assert.equal(res.free, 2);
  assert.equal(res.cash, 3);
  assert.equal(res.majority, 'cash');
  assert.deepEqual(res.dissent.sort(), ['mover', 'watcher']);
});

test('jury: the vote is computed from the answers, not fixed', () => {
  const normal = JURY.result({ goal: 'g-sleep', days: 4, blockers: ['time'], strictness: 0 });
  const harsh = JURY.result({ goal: 'g-sleep', days: 2, blockers: ['time'], strictness: 2 });
  assert.notEqual(normal.majority, harsh.majority);
});

test('first-run wiring: five-step onboarding, computed vote and judge figures', async () => {
  const html = await read('index.html');
  const app = await read('src/app.js');
  const sw = await read('sw.js');
  assert.ok(html.includes('./src/lib/jury.js'), 'jury.js is loaded');
  assert.ok(html.includes('id="obCount"') && html.includes('id="obFine"'), 'first-run progress and fine print are mounted');
  assert.match(app, /var OB = \{[\s\S]*?steps: \['intro', 'goal', 'blockers', 'strict', 'vote'\]/);
  assert.ok(app.includes('JURY.result({ goal: OB.goal, days: OB.days, blockers: OB.blockers, strictness: OB.strictness })'), 'the vote uses live answers');
  assert.ok(app.includes('JG.figure('), 'the existing five judge figures are reused');
  assert.ok(sw.includes("'./src/lib/jury.js'"), 'jury.js is in the offline shell');
});