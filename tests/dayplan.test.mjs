import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const DP = require('../src/lib/dayplan.js');
const HA = require('../src/lib/healthage.js');
const DEMO = require('../src/demo-data.js');

const html = read('index.html');
const app = read('src/app.js');
const css = read('src/styles.css');
const sw = read('sw.js');

const STATIONS = [
  { key: 'move', area: 'move', time: '07:10', label: 'Push day', done: true },
  { key: 'suppsAM', area: 'supps', time: '08:00', label: 'morning pack', done: true },
  { key: 'screen', area: 'screen', time: '15:10', label: 'screen check', done: false },
  { key: 'study', area: 'study', time: '17:30', label: 'study block', done: false },
  { key: 'suppsPM', area: 'supps', time: '21:00', label: 'evening pack', done: false },
  { key: 'sleep', area: 'sleep', time: '23:00', label: 'wind-down', done: false }
];

test('day plan: the arc puts one dot per station at its own time, in time order', () => {
  const a = DP.arc(STATIONS, { nowMin: 21 * 60 + 30, w: 300 });
  assert.equal(a.ok, true);
  assert.equal(a.dots.length, 6);
  assert.deepEqual(a.dots.map((d) => d.key), ['move', 'suppsAM', 'screen', 'study', 'suppsPM', 'sleep']);
  for (let i = 1; i < a.dots.length; i++) assert.ok(a.dots[i].x > a.dots[i - 1].x, 'dots run left to right');
  for (const d of a.dots) {
    assert.ok(d.x >= 0 && d.x <= 300, d.key + ' sits inside the arc box');
    assert.ok(d.y >= 0 && d.y <= a.h, d.key + ' sits inside the arc height');
  }
  assert.equal(a.dots[0].t, 0);
  assert.equal(a.dots[5].t, 1);
  assert.ok(a.now, 'a now marker sits on the arc while the clock is inside the day');
  assert.ok(a.now.x > a.dots[4].x * 0 && a.now.x > a.dots[4].x && a.now.x < a.dots[5].x);
  assert.equal(DP.arc(STATIONS, { nowMin: 60 * 24 }).now, null, 'no now marker outside the day');
  assert.equal(DP.arc([{ key: 'move', time: '07:10' }]).ok, false, 'one station is not a day');
});

test('day plan: the nudge is computed from the plan, never a fixed sentence', () => {
  const n = DP.nudge(STATIONS, { nowMin: 12 * 60 });
  assert.ok(n && n.text.startsWith('I left '));
  assert.equal(n.gapMin, 120, 'the tightest gap between two undone stations');
  assert.match(n.text, /your evening pack and your wind-down/);
  assert.ok(!/10 minutes/.test(n.text), 'the reference screenshot sentence is not copied');

  const withEvent = DP.nudge(STATIONS, { nowMin: 12 * 60, events: [{ title: 'call', start: '18:00' }] });
  assert.equal(withEvent.kind, 'event');
  assert.equal(withEvent.gapMin, 30);
  assert.match(withEvent.text, /your study block and your 18:00 call\./);

  const allDone = STATIONS.map((s) => Object.assign({}, s, { done: true }));
  assert.equal(DP.nudge(allDone, { nowMin: 12 * 60 }), null, 'nothing to nudge about when the day is done');
  assert.equal(DP.nudge([{ key: 'move', time: '07:10', done: false }], {}), null, 'one station leaves the nudge hidden');
});

test('day plan: the chip names the first undone station and the tap logs that station', () => {
  const c = DP.chip(STATIONS);
  assert.deepEqual(c, { key: 'screen', text: 'I logged my screen time' });
  assert.deepEqual(DP.chip([{ key: 'suppsAM', time: '08:00', label: 'morning pack', done: false }]), { key: 'suppsAM', text: 'I took my morning pack' });
  assert.deepEqual(DP.chip([{ key: 'move', time: '07:10', label: 'Push day', done: false }]), { key: 'move', text: 'I did Push day' });
  assert.equal(DP.chip(STATIONS.map((s) => Object.assign({}, s, { done: true }))), null, 'no chip once the plan is done');
  assert.match(app, /planChipEl\.addEventListener\('click'[\s\S]{0,220}toggleStation\(key\)/, 'the chip logs through the same toggleStation the station check uses');
});

test('Today keeps every station id and gains the arc, the dose, the nudge and the chip', () => {
  for (const id of ['dayline', 'dayArc', 'dayNudge', 'planChip', 'doneCount']) assert.ok(html.includes('id="' + id + '"'), 'missing #' + id);
  for (const key of ['move', 'suppsAM', 'screen', 'study', 'suppsPM', 'sleep']) {
    assert.match(html, new RegExp('data-key="' + key + '"'), 'station ' + key + ' lost');
  }
  const doses = html.match(/data-f="dose"/g) || [];
  assert.equal(doses.length, 6, 'every station carries a dose slot');
  const arcAt = html.indexOf('id="dayArc"');
  const firstStation = html.indexOf('<div class="station"');
  assert.ok(arcAt > 0 && arcAt < firstStation, 'the arc sits above the stations inside the dayline');
  assert.match(app, /function renderDayPlan\(\)/);
  assert.match(app, /DP\.arc\(list/, 'the arc is drawn from the live station list');
  assert.match(app, /DP\.nudge\(list/, 'the nudge is computed from the live station list');
  assert.ok(!/dayNudge'\)\.textContent = 'I left/.test(app), 'the nudge sentence is never hard-coded in app.js');
});

test('Health screen: mounted with the physical age card, the goal bars and the today row', () => {
  assert.match(html, /data-screen="health"/);
  for (const id of ['ageCard', 'ageValue', 'ageReal', 'ageDelta', 'ageSpark', 'ageTrend', 'ageMore', 'ageBreakdown', 'ageYear', 'healthGoals', 'healthToday', 'healthBack', 'healthEntry']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing #' + id);
  }
  assert.match(html, /id="ageMore"[^>]*aria-expanded="false"[^>]*aria-controls="ageBreakdown"/);
  assert.match(html, /id="ageBreakdown"[^>]*hidden/);
  assert.match(html, /Not a medical test/);
  assert.match(app, /function renderHealthScreen\(\)/);
  assert.match(app, /else if \(name === 'health'\) renderHealthScreen\(\);/);
  assert.match(app, /HA\.estimate\(/);
  assert.match(app, /HA\.goals\(/);
  assert.ok(!/ageValue'\)\.textContent = '[0-9]/.test(app), 'the physical age numeral is never a literal');
  assert.match(html, /id="healthEntry"[^>]*type="button"/, 'Health is reachable from the Week screen entries');
  assert.match(app, /\$\('#healthEntry'\)[\s\S]{0,120}setTab\('health'\)/);
  assert.ok(html.includes('./src/lib/dayplan.js') && html.includes('./src/lib/healthage.js'), 'both modules are loaded');
  assert.ok(sw.includes('./src/lib/dayplan.js') && sw.includes('./src/lib/healthage.js'), 'both modules are precached');
});

test('health age: physical age is real age plus the sum of the printed breakdown', () => {
  const e = HA.estimate({ realAge: 34, sleepAvgMin: 420, sleepTargetMin: 450, trainDays: 4, screenAvgMin: 210, stepsAvg: 6000 });
  assert.equal(e.ok, true);
  const sum = e.parts.reduce((s, p) => s + p.years, 0);
  assert.ok(Math.abs(sum - e.delta) < 0.051, 'the breakdown adds up to the delta');
  assert.equal(e.physicalAge, Math.round((34 + e.delta) * 10) / 10);
  assert.equal(e.parts.length, 4);
  for (const p of e.parts) assert.ok(p.detail && p.detail.length, p.key + ' explains itself');

  const noAge = HA.estimate({ sleepAvgMin: 420, trainDays: 3, screenAvgMin: 150 });
  assert.equal(noAge.physicalAge, null, 'no birth year, no physical age numeral');
  assert.equal(noAge.ok, true, 'the behaviours still compute a delta');

  assert.equal(HA.estimate({}).ok, false, 'no data, no estimate');
});

test('health age: the 12-week series comes from the history, not from a constant', () => {
  const s = HA.series(DEMO.history, { today: DEMO.TODAY, realAge: 34, weeks: 12 });
  assert.ok(s.length >= 8, 'twelve weeks of history produce a sparkline');
  assert.equal(s[s.length - 1].end, DEMO.TODAY);
  const fresh = HA.series(DEMO.history, { today: DEMO.TODAY, realAge: 40, weeks: 12 });
  assert.equal(s.length, fresh.length);
  assert.ok(fresh[fresh.length - 1].physicalAge - s[s.length - 1].physicalAge === 6, 'the series tracks the real age it is given');
  const vals = new Set(s.map((x) => x.physicalAge));
  assert.ok(vals.size > 1, 'the sparkline is not a flat line');
});

test('health goals: cardio minutes, strength sessions and sleep nights come from the logs', () => {
  const week = DEMO.history.slice(-7);
  const nights = HA.sleepNights(week, 450);
  assert.equal(nights, week.filter((d) => d.sleepMin >= 450).length);
  const g = HA.goals({ zone2Min: 90, strengthSessions: 1, sleepNights: nights });
  assert.deepEqual(g.map((x) => x.key), ['cardio', 'strength', 'sleep']);
  assert.deepEqual(g.map((x) => x.target), [150, 2, 7]);
  assert.equal(g[0].pct, 60);
  assert.equal(g[1].met, false);
  assert.equal(g[0].line, '90 / 150 min');
  const full = HA.goals({ zone2Min: 200, strengthSessions: 4, sleepNights: 9 });
  assert.ok(full.every((x) => x.pct === 100 && x.met), 'bars cap at 100%');
});

test('health today row: steps say when they are an average, and stay blank without an import', () => {
  const none = HA.today({ activeMin: 0, sleepMin: 440 });
  assert.equal(none.steps.value, null);
  assert.equal(none.steps.isAvg, false);
  const avg = HA.today({ stepsAvg: 8123.4, activeMin: 12, sleepMin: 440 });
  assert.equal(avg.steps.value, 8123);
  assert.equal(avg.steps.isAvg, true);
  const today = HA.today({ stepsToday: 9000, stepsAvg: 8123, activeMin: 30, sleepMin: 460 });
  assert.equal(today.steps.value, 9000);
  assert.equal(today.steps.isAvg, false);
});

test('no invented numbers: the screenshot sample figures never ship in the app', () => {
  for (const bad of ['32.6', '711,200', '9,284', 'Matej', '108 / 150', '14,700']) {
    assert.ok(!html.includes(bad), 'index.html carries the reference sample number ' + bad);
    assert.ok(!app.includes(bad), 'app.js carries the reference sample number ' + bad);
  }
});

test('the new surfaces stay flat: no gradient in the day plan or Health CSS block', () => {
  const at = css.indexOf('Dayward day plan + Health');
  assert.ok(at > 0, 'the day plan CSS block is present');
  const block = css.slice(at);
  assert.ok(!/gradient/.test(block), 'no gradients in the day plan / Health block');
  assert.match(block, /\.arc-line\{[^}]*stroke:var\(--line-strong\)/);
  assert.match(block, /\.hgoal-bar\{[^}]*background:var\(--w2\)/);
  assert.ok((css.match(/cubic-bezier\(\.34,1\.56,\.64,1\)/g) || []).length === 1, 'the new CSS uses the spring/ease tokens, not raw curves');
});
