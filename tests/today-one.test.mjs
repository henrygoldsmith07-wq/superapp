import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

const todayStart = html.indexOf('data-screen="today"');
const moveMark = html.indexOf('================= MOVE', todayStart);
const today = html.slice(todayStart, moveMark);

test('today-one-282: Today above the fold is a sentence, a number and the stations', () => {
  const head = today.slice(0, today.indexOf('<div class="dayline"'));
  assert.ok(today.includes('id="readout"'), 'the one sentence of context stays on the screen');
  assert.ok(head.includes('id="doneCount"'), 'the route number stays above the stations');
  for (const moved of ['id="readout"', 'id="energyBank"', 'id="eveningPrompt"', 'class="mood-row"', 'id="briefLine"', 'id="openReminders"', 'id="noteBtn"']) {
    assert.ok(!head.includes(moved), moved + ' is no longer above the stations');
  }
});

test('today-one-282: secondary Today content folds into one details row after the stations', () => {
  const detailsAt = today.indexOf('<details class="today-more" id="todayMore">');
  const daylineAt = today.indexOf('<div class="dayline" id="dayline">');
  assert.ok(detailsAt > daylineAt, 'the quiet row sits after the station list');
  const details = today.slice(detailsAt, today.indexOf('</details>', detailsAt));
  for (const id of ['id="energyBank"', 'id="eveningPrompt"', 'id="openWeek2"', 'id="waterCard"', 'id="taskInput"', 'id="excuseForm"', 'id="todayMore"']) {
    if (id === 'id="todayMore"') continue;
    assert.ok(details.includes(id), id + ' still mounted inside the folded row');
  }
  assert.match(details, /<summary class="tm-sum">/, 'the folded row has one summary line');
});

test('today-one-282: nothing overlaps the station list or the nav', () => {
  const i = css.indexOf('/* today-one-282');
  assert.ok(i > 0, 'today-one-282 block exists');
  const block = css.slice(i);
  assert.ok(block.includes('.screen[data-screen="today"]{bottom:76px'), 'the Today scroller stops above the nav');
  assert.ok(block.includes('#dayArc'), 'the day arc is gone from Today');
  assert.ok(block.includes('.rail-traveller'), 'the rail traveller is gone from Today');
  assert.ok(block.includes('#lightNudge{display:none}'), 'the light nudge toast no longer floats over the stations');
  assert.ok(block.includes('#doneCount .dc-n'), 'the route count renders as one big number');
  assert.ok(block.includes('.today-more:not([open]) .tm-body{display:none}'), 'the folded body stays hidden until opened');
  assert.ok(css.includes('<b class="dc-n">2</b> of 5 done') || html.includes('<b class="dc-n">2</b> of 5 done'), 'the static count uses the same big-number markup');
});
