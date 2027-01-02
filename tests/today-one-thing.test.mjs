import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

const todayStart = html.indexOf('data-screen="today"');
const moveMark = html.indexOf('================= MOVE', todayStart);
const today = html.slice(todayStart, moveMark);

test('today-one-thing-283: the route reads first — count, stations, then the sentence', () => {
  const countAt = today.indexOf('id="doneCount"');
  const daylineAt = today.indexOf('<div class="dayline" id="dayline">');
  const readoutAt = today.indexOf('id="readout"');
  const moreAt = today.indexOf('id="todayMore"');
  assert.ok(countAt > 0 && daylineAt > countAt, 'the count sits above the stations');
  assert.ok(readoutAt > daylineAt, 'the context sentence comes after the stations');
  assert.ok(moreAt > readoutAt, 'the quiet row stays last');
});

test('today-one-thing-283: the count is the single big mark and the chrome drops to one accent', () => {
  const i = css.indexOf('/* today-one-thing-283');
  assert.ok(i > 0, 'today-one-thing-283 block exists');
  const block = css.slice(i, css.indexOf('/* end today-one-thing-283 */', i));
  assert.match(block, /#doneCount \.dc-n\{font-size:88px/, 'the route count is the screen\'s biggest number');
  assert.match(block, /#readout\{[^}]*background:none/, 'the readout sentence is no longer a card');
  assert.match(block, /#readout \.rt-text\{[^}]*color:var\(--muted\)/, 'the sentence is muted');
  assert.match(block, /#readout \.rt-go\{color:var\(--dim\)/, 'the jump label is muted, not an accent pill');
  assert.match(block, /\.st-tile\{background:var\(--w-2\);color:var\(--t-quiet\)/, 'station tiles go neutral');
  assert.match(block, /\.station\[data-done="true"\] \.st-check\{background:var\(--t-quiet\)/, 'done ticks go neutral');
  assert.match(block, /\.station\.now \.st-time\{color:var\(--sun\)\}/, 'the live station is the one accent');
  assert.ok(!/\.station\[data-area=/.test(block), 'no per-area colours reintroduced');
});
