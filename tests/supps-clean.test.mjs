import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const start = html.indexOf('data-screen="supps"');
const block = html.slice(start, html.indexOf('data-screen="study"'));

test('supps: one anchor numeral, no chip spam, no redundant labels', () => {
  assert.match(block, /id="suppCount"[^>]*data-why-open="supps"/);
  assert.ok(!/why-btn/.test(block), 'the extra why button next to the numeral is gone');
  assert.ok(!/Tap a row to log/.test(block), 'filler helper copy removed');
  assert.ok(!/area-source/.test(block), 'duplicate date/source line removed');
  assert.ok(!/class="caps"/.test(block), 'decorative caps row removed from markup');
});

test('supps: filler panels are out of the flow, ids kept for app.js', () => {
  assert.match(block, /id="suppEvidence"[^>]*hidden/);
  assert.match(block, /id="suppInsight"[^>]*hidden/);
  assert.match(block, /id="caps"[^>]*hidden/);
  assert.match(block, /id="streakRepair"/);
  assert.match(block, /id="suppList"/);
  assert.match(block, /id="suppGrid"/);
});

test('supps: its CSS lives in the delimited clean-open-267 block', () => {
  const at = css.indexOf('/* clean-open-267 */');
  assert.ok(at > 0, 'delimited block present');
  const tail = css.slice(at);
  assert.match(tail, /\[data-screen="supps"\]/);
  assert.ok(!/gradient/.test(tail.replace(/[^\n]*clean-open-267[^\n]*/, '')), 'no gradients in the supps block');
});
