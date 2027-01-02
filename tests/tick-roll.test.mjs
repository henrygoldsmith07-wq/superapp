import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import CR from '../src/lib/countroll.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = readFileSync(join(root, 'src', 'app.js'), 'utf8');
const css = readFileSync(join(root, 'src', 'styles.css'), 'utf8');
const html = readFileSync(join(root, 'index.html'), 'utf8');

test('count roll: only a real change trades places', () => {
  assert.equal(CR.plan('2', '2'), null, 'same number must not roll');
  assert.equal(CR.plan('', '3'), null, 'first paint has nothing to replace');
  assert.equal(CR.plan(null, '3'), null);
  const up = CR.plan('2', '3');
  assert.equal(up.ghost, '2');
  assert.equal(up.next, '3');
  assert.equal(up.dir, 1);
  assert.equal(CR.plan('3', '2').dir, -1);
  assert.equal(CR.plan('2', 'two').dir, 0);
});

test('the tick paints the old count as a ghost and lands the new one', () => {
  const start = app.indexOf('function paintDoneCount(');
  assert.ok(start > 0, 'paintDoneCount is missing');
  const body = app.slice(start, app.indexOf('function renderToday()', start));
  assert.match(body, /el\.getAttribute\('data-n'\)/, 'reads the number it is replacing');
  assert.match(body, /CR\.plan\(prev, text\)/, 'the roll is gated by the count-roll plan');
  assert.match(body, /if \(!plan\) return/, 'no plan, no animation');
  assert.match(body, /className = 'dc-ghost'/, 'the old number becomes the ghost');
  assert.match(body, /setAttribute\('aria-hidden', 'true'\)/, 'the ghost is hidden from screen readers');
  assert.match(body, /classList\.add\('dc-roll'\)/, 'the new number lands');
  assert.match(body, /prefers-reduced-motion: reduce/, 'reduced motion skips the roll entirely');
  assert.match(body, /clearTimeout\(doneCountTimer\)/, 'a second tick replaces the first roll');
  assert.match(app, /paintDoneCount\(done \+ rp\.done,/, 'renderToday uses it for the route count');
});

test('a tick only lands on the station that ends up done', () => {
  const start = app.indexOf('function toggleStation(');
  const body = app.slice(start, app.indexOf('function stepSleepPlan(', start));
  assert.match(body, /renderAll\(\);[\s\S]*classList\.add\('tick-land'\)/, 'toggleStation lands the tick after the render');
  assert.match(body, /getAttribute\('data-done'\) === 'true'/, 'unticking does not celebrate');
  assert.match(body, /setTimeout\([\s\S]*classList\.remove\('tick-land'\)/, 'the class clears once the spring settles');
  assert.match(css, /\.station\.tick-land \.st-check\{animation:st-check-in/, 'the check itself springs');
  assert.match(css, /\.station\.tick-land \.st-check \.ic\{animation:st-check-mark/, 'the tick mark draws in');
});

test('the roll is one shot on the shared spring, with a struck ghost', () => {
  for (const k of ['st-check-in', 'st-check-mark', 'dc-in', 'dc-out']) {
    const at = css.indexOf('@keyframes ' + k + '{');
    assert.ok(at > 0, 'missing @keyframes ' + k);
    const block = css.slice(at, css.indexOf('}', at));
    assert.ok(!/infinite/.test(block), k + ' must not loop');
  }
  const ghost = css.slice(css.indexOf('.dc-ghost{'), css.indexOf('}', css.indexOf('.dc-ghost{')));
  assert.match(ghost, /text-decoration:line-through/, 'the replaced number is struck out');
  assert.match(ghost, /position:absolute/, 'the ghost floats above the new number');
  const roll = css.slice(css.indexOf('.dc-n.dc-roll{'), css.indexOf('}', css.indexOf('.dc-n.dc-roll{')));
  assert.match(roll, /var\(--spring\)/, 'the new number lands on the shared spring');
  assert.ok(css.includes('./src/lib/countroll.js') || html.includes('./src/lib/countroll.js'), 'the roll module is loaded');
});
