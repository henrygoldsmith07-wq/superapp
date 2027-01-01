import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const L = require('../src/lib/loop.js');

test('loop: frequency types match Loop Habit Tracker', () => {
  assert.deepEqual(L.frequency('daily'), { num: 1, den: 1 });
  assert.deepEqual(L.frequency('weekly', 3), { num: 3, den: 7 });
  assert.deepEqual(L.frequency('weekly', 1), { num: 1, den: 7 });
  assert.deepEqual(L.frequency('every', 5), { num: 1, den: 5 });
  assert.equal(L.rate(L.frequency('weekly', 3)), 3 / 7);
  assert.ok(Math.abs(L.multiplier(L.frequency('daily')) - Math.pow(0.5, 1 / 13)) < 1e-12);
});

test('loop: score recurrence is Loop Score.compute', () => {
  const f = L.frequency('daily');
  let s = 0;
  for (let i = 0; i < 30; i++) s = L.step(f, s, 1);
  assert.ok(Math.abs(s - (1 - Math.pow(L.multiplier(f), 30))) < 1e-12);
  const off = L.step(f, s, 0);
  assert.ok(off < s && off > 0);
  const marks = [];
  for (let i = 0; i < 30; i++) marks.push(L.addDays('2026-12-01', i));
  const sc = L.score(f, marks, '2026-12-30');
  assert.ok(sc > 0.75 && sc <= 1, '30 straight days score high: ' + sc);
  assert.equal(L.score(f, [], '2026-12-30'), 0);
});

test('loop: best streak, current streak and weekly window', () => {
  const daily = L.frequency('daily');
  const marks = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'];
  assert.equal(L.bestStreak(daily, marks), 4);
  assert.equal(L.currentStreak(daily, marks, '2026-12-08'), 4);
  assert.equal(L.currentStreak(daily, marks, '2026-12-09'), 0);
  const weekly3 = L.frequency('weekly', 3);
  const wm = ['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-08', '2026-12-10', '2026-12-12', '2026-12-15', '2026-12-17', '2026-12-19'];
  assert.ok(L.bestStreak(weekly3, wm) >= 7, '3-per-week window counts satisfied days');
});

test('loop: monthly heat strip and completion rate', () => {
  const marks = ['2026-12-01', '2026-12-07', '2026-12-31'];
  const cells = L.heatStrip(2026, 12, marks);
  assert.equal(cells.length, 31);
  assert.equal(cells[0].value, 1);
  assert.equal(cells[1].value, 0);
  assert.equal(cells[30].value, 1);
  assert.ok(Math.abs(L.completionRate(marks, cells.map(c => c.date)) - 3 / 31) < 1e-12);
  assert.equal(L.heatStrip(2026, 2, []).length, 28);
});

test('loop: the Habits screen wires DaywardLoop score, best streak and 30-day heat strip', () => {
  const fs = require('node:fs');
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(html, /src="\.\/src\/lib\/loop\.js"/);
  assert.match(app, /window\.DaywardLoop/);
  assert.match(app, /LOOP\.score\(lfreq, marks, TODAY\)/);
  assert.match(app, /LOOP\.bestStreak\(lfreq, marks\)/);
  assert.match(app, /class="hb-heat"/);
  assert.match(css, /\.hb-heat i\.on/);
});

test('loop: per-habit detail strip (12 weeks), completion rate and note wiring', () => {
  const daily = L.frequency('daily');
  const marks = ['2026-12-20', '2026-12-21', '2026-12-24', '2026-12-31'];
  const st = L.strip(marks, '2026-12-31', 84);
  assert.equal(st.length, 84);
  assert.equal(st[83].date, '2026-12-31');
  assert.equal(st[83].value, 1);
  assert.equal(st[0].date, L.addDays('2026-12-31', -83));
  assert.ok(Math.abs(L.completionRate(marks, st.map(c => c.date)) - 4 / 84) < 1e-12);
  assert.equal(L.bestStreak(daily, marks), 2);
  const fs = require('node:fs');
  const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(html, /id="habitDetail"/);
  assert.match(html, /id="hdStrip"/);
  assert.match(html, /id="hdNote"[^>]*maxlength="120"/);
  assert.match(app, /LOOP\.strip\(marks, TODAY, 84\)/);
  assert.match(app, /openHabitDetail\(/);
  assert.match(app, /h\.note = hdNote\.value/);
  assert.match(css, /z-index:var\(--z-modal\)/);
});
