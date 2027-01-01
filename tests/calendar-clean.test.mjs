import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('calendar clean: every calendar control id is still mounted', () => {
  for (const id of ['closeCalendar', 'calTabs', 'evTitle', 'evMeta', 'evViews', 'evPrev', 'evRange', 'evNext', 'evDows', 'evGrid', 'evDayCap', 'evDayTitle', 'evDayMeta', 'evList', 'evWeek', 'evForm', 'evInput', 'evAdd', 'evDate', 'evRepeat', 'evHint', 'calTitle', 'calMeta', 'calPrev', 'calNext', 'calMonths', 'calDows', 'calGrid', 'calAreas', 'calCons', 'calFoot']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing #' + id);
  }
});

test('calendar clean: one header, no duplicate nav, no redundant Quick add label', () => {
  assert.ok(html.includes('class="cal-top"'));
  assert.equal((html.match(/id="evPrev"/g) || []).length, 1);
  assert.ok(!html.includes('Quick add</label>'));
  assert.match(html, /id="evInput" aria-label="Quick add"/);
  assert.ok(!html.includes('ec-add-label'));
});
