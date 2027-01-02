import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const css = readFileSync(join(root, 'src', 'styles.css'), 'utf8');

test('habits: one main thing — the day count leads and the streak calendar folds behind a row', () => {
  const start = html.indexOf('data-screen="habits"');
  const end = html.indexOf('id="habitDetail"', start);
  const screen = html.slice(start, end);
  const hero = screen.indexOf('id="habitDoneToday"');
  const heat = screen.indexOf('id="habitHeat"');
  const more = screen.indexOf('id="habitMore"');
  assert.ok(hero > 0 && heat > hero && more > 0 && more < heat, 'the heat calendar must sit inside the folded details after the day count');
  assert.ok(/<details class="habit-more" id="habitMore">[\s\S]*?<section class="heat" id="habitHeat"[\s\S]*?<\/details>/.test(screen), 'the heat section is not inside the details');
  assert.ok(screen.indexOf('id="habitList"') > heat, 'the habit list must follow the folded calendar');
  assert.ok(html.includes('id="habitDoneToday"') && html.includes('id="habitOf"'), 'hero ids must stay mounted');
});

test('habits: the one-main-thing CSS block is present at the end of the stylesheet', () => {
  assert.ok(css.includes('/* one-main-thing-263 */'), 'block missing');
  const block = css.slice(css.indexOf('/* one-main-thing-263 */'));
  assert.ok(block.includes('.habit-more-sum'), 'fold row style missing');
  assert.ok(block.includes('font-size:56px'), 'hero size missing');
  assert.ok(/habitDoneToday|area-title h2/.test(block), 'hero rule missing');
});
