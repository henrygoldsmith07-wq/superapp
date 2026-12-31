import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const app = readFileSync(join(root, 'src', 'app.js'), 'utf8');

test('every mounted screen has a tab and every tab has a screen', () => {
  const screens = new Set([...html.matchAll(/data-screen="([a-z-]+)"/g)].map(m => m[1]));
  const tabs = new Set([...html.matchAll(/class="tab[^"]*" data-tab="([a-z-]+)"/g)].map(m => m[1]));
  for (const t of tabs) assert.ok(screens.has(t), 'tab without a screen: ' + t);
  for (const s of ['today', 'move', 'screen', 'sleep', 'supps', 'study', 'food', 'habits', 'money']) {
    assert.ok(screens.has(s), 'screen missing: ' + s);
    assert.ok(tabs.has(s), 'tab missing: ' + s);
  }
});

test('the Food screen ids it renders resolve in index.html', () => {
  const ids = ['fpane-week', 'fpane-recipes', 'fpane-shop', 'foodWeekMeta', 'foodHeadNum', 'foodHeadBudget',
    'foodSlotChips', 'foodSearch', 'foodOnlyMake', 'foodList', 'foodEaten', 'cook', 'cookKicker', 'cookName',
    'cookMeta', 'cookClose', 'cookRing', 'cookTime', 'cookStep', 'cookText', 'cookToggle', 'cookNext'];
  const present = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
  const missing = ids.filter(id => !present.has(id));
  assert.deepEqual(missing, [], 'food ids missing: ' + missing.join(', '));
  assert.ok((html.match(/ id="cook"/g) || []).length === 1, 'exactly one cook sheet');
});

test('the Habits screen ids it renders resolve in index.html', () => {
  const ids = ['habitCount', 'habitDoneToday', 'habitOf', 'habitMeta', 'habitList', 'habitsAdd',
    'habitForm', 'habitName', 'habitIcons', 'habitDays', 'habitDaysMinus', 'habitDaysPlus'];
  const present = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
  const missing = ids.filter(id => !present.has(id));
  assert.deepEqual(missing, [], 'habit ids missing: ' + missing.join(', '));
  for (const id of ids) assert.ok(app.includes("'" + '#' + id + "'"), 'app.js never uses #' + id);
});


test('the Today imported-health strip ids resolve in index.html and are rendered in app.js', () => {
  const ids = ['todayHealth', 'todayHealthMeta', 'todayHealthBars'];
  const present = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
  const missing = ids.filter(id => !present.has(id));
  assert.deepEqual(missing, [], 'today health ids missing: ' + missing.join(', '));
  for (const id of ids) assert.ok(app.includes('#' + id), 'app.js never uses #' + id);
  assert.ok(app.includes('renderTodayHealth()'), 'Today never renders the imported health strip');
});
