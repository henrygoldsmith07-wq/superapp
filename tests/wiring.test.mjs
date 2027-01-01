import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const app = fs.readFileSync(path.join(root, 'src', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const count = (sel, ev) => (app.match(new RegExp("\\$\\('" + '#' + sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "'\\)\\.addEventListener\\('" + ev + "'", 'g')) || []).length;

test('wiring: tick controls are bound at most once', () => {
  for (const [sel, ev] of [['suppList', 'click'], ['taskList', 'click'], ['screenPlus', 'click'], ['screenMinus', 'click']]) {
    const n = count(sel, ev);
    assert.ok(n <= 1, '#' + sel + ' ' + ev + ' bound ' + n + ' times');
  }
  assert.equal((app.match(/'#habitList'\)\.addEventListener\('click'/g) || []).length, 0, 'habit ticks are delegated once, not bound on #habitList');
  assert.ok(app.includes("closest('.hb-tick')"), 'no habit tick delegate');
  assert.ok(app.includes("'#habitsAdd').addEventListener"), 'habit add button unbound');
});

test('wiring: water buttons and flow task ticks have handlers', () => {
  assert.ok(app.includes("'.wt-btn'"), 'water buttons are not wired');
  assert.ok(app.includes('flow-tick'), 'flow task ticks are not wired');
  assert.ok(/data-ml="\d+"/.test(html), 'no water ml buttons in the markup');
});

test('wiring: each tick control id exists in the markup', () => {
  const set = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
  for (const id of ['habitList', 'suppList', 'taskList', 'screenMinus', 'screenPlus']) assert.ok(set.has(id), 'missing #' + id);
  assert.ok(html.includes('class="wt-btn"'), 'no water glass buttons');
});

test('wiring: the Habits screen renders on tab switch and its add button is bound once', () => {
  assert.equal(count('habitsAdd', 'click'), 1, 'habitsAdd click bound ' + count('habitsAdd', 'click') + ' times');
  const dirty = app.match(/var DIRTY = \{[^}]*\}/g) || [];
  assert.ok(dirty.length > 0 && dirty[dirty.length - 1].includes('habits: true'), 'the last DIRTY map must list habits or the tab never re-renders');
});
