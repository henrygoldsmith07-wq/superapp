import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('calendar one main thing: the add form folds behind one quiet row, ids stay mounted', () => {
  assert.ok(html.includes('id="calAddMore"'));
  assert.match(html, /<summary class="cal-summary">Add an event<\/summary>/);
  assert.ok(html.indexOf('id="calAddMore"') < html.indexOf('id="evForm"'), 'form must sit inside the folded details');
  for (const id of ['evForm', 'evInput', 'evAdd', 'evDate', 'evRepeat', 'evHint', 'evGrid', 'evTitle', 'evPrev', 'evNext']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing #' + id);
  }
});

test('calendar one main thing: styles live in the delimited block', () => {
  const css = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
  assert.ok(css.includes('/* main-one-calendar */'));
});
