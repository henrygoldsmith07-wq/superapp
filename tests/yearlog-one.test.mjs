import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

const ylStart = html.indexOf('data-screen="yearlog"');
const ylEnd = html.indexOf('<!-- ================= YEAR LOG / CALENDAR', ylStart);
const yl = html.slice(ylStart, ylEnd);

test('yearlog-one-273: the 30-day average is the one thing above the fold', () => {
  const fold = yl.indexOf('<details class="yl-more" id="ylMore">');
  assert.ok(fold > 0, 'the quiet details row exists');
  const above = yl.slice(0, fold);
  assert.ok(above.includes('id="ylAvg"'), 'the one number stays above the fold');
  assert.ok(above.indexOf('class="yl-anchor"') < above.indexOf('class="yl-year"'), 'the number reads before the year mosaic');
  for (const moved of ['id="ylMovers"', 'id="moodCheckCard"', 'id="openMemories"', 'id="moodCheckOpen"']) {
    assert.ok(!above.includes(moved), moved + ' is no longer above the fold');
  }
});

test('yearlog-one-273: secondary content folds into one details row after the year mosaic', () => {
  const fold = yl.indexOf('<details class="yl-more" id="ylMore">');
  assert.ok(yl.indexOf('id="ylYearGrid"') < fold, 'the year mosaic stays above the folded row');
  const details = yl.slice(fold, yl.indexOf('</details>', fold));
  for (const id of ['id="ylMovers"', 'id="moodCheckCard"', 'id="openMemories"']) {
    assert.ok(details.includes(id), id + ' still mounted inside the folded row');
  }
  assert.match(details, /<summary class="ylm-sum">/, 'the folded row has one quiet summary line');
});

test('yearlog-one-273: the number carries the screen accent and the folded check-in is a quiet button', () => {
  const i = css.indexOf('/* one-main-273');
  assert.ok(i > 0, 'one-main-273 block exists');
  const block = css.slice(i);
  assert.ok(block.includes('.screen.yearlog .yl-anchor .anchor-num .big{') && block.includes('color:var(--sun)'), 'the big number is the screen accent');
  assert.ok(block.includes('.screen.yearlog .yl-title{') && block.includes('font-family:var(--mono)'), 'the title drops to a muted micro-label');
  assert.ok(block.includes('.screen.yearlog .ylm-body .ci-open{') && block.includes('background:none'), 'the folded check-in is no longer a filled accent button');
  assert.ok(block.includes('.screen.yearlog .yl-more:not([open]) .ylm-body{display:none}'), 'the folded body stays hidden until opened');
  assert.ok(block.includes('/* end one-main-273 */'), 'the block is delimited for parallel merges');
});
