import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const app = readFileSync(join(root, 'src', 'app.js'), 'utf8');
const food = html.slice(html.indexOf('data-screen="food"'), html.indexOf('data-screen="supps"'));

test('Food screen: one grocery anchor, no second budget readout in the header', () => {
  assert.equal((food.match(/id="foodBig"/g) || []).length, 1, 'one big grocery number');
  assert.ok(!food.includes('foodGroceryMeta'), 'the repeated weekly-budget kicker is gone');
  assert.equal((food.match(/id="foodHeadBudget"/g) || []).length, 1, 'daily plan cost stays in the meta line');
  assert.ok(app.includes('#foodGrocerySub'), 'the anchor sub line is still filled from the plan');
});

test('Food week pane renders no stat cells or second bar', () => {
  const week = app.slice(app.indexOf('function renderFoodWeek'), app.indexOf('function renderFoodList'));
  assert.ok(!/fstat/.test(week), 'the three stat cells are gone');
  assert.ok(!/class="fbar"/.test(week), 'the duplicate progress bar is gone');
  assert.ok(week.includes('foodGroceryCard(t)'), 'the week pane still starts with the grocery block');
});

test('Grocery block: one bar, budget input, no cap scale or plan sentence', () => {
  const card = app.slice(app.indexOf('function foodGroceryCard'), app.indexOf('var FL = window.DaywardFoodLoop'));
  assert.ok(!/cap-scale/.test(card), 'the cap scale is gone');
  assert.ok(!/fg-plan/.test(card), 'the repeated plan sentence is gone');
  assert.equal((card.match(/class="fg-bar/g) || []).length, 1, 'exactly one budget bar');
  assert.ok(card.includes('id="foodGroceryBudget"'), 'the weekly budget stays editable');
  assert.ok(card.includes('id="foodGroceryForm"'), 'a spend can still be logged');
});
