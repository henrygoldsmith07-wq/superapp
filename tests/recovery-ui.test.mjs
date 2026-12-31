import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');

function card(id) {
  const at = html.indexOf('id="' + id + '"');
  assert.ok(at > -1, id + ' card missing from index.html');
  return html.slice(at, at + 2500);
}

test('recovery: the Sleep card carries the label and HRV/resting-HR inputs', () => {
  const c = card('recoveryCard');
  assert.match(c, /computed from your inputs/i);
  assert.match(c, /id="recHrv"/);
  assert.match(c, /id="recRhr"/);
  assert.match(c, /id="recSave"/);
});

test('recovery: the score never renders without the "computed from your inputs" label', () => {
  const start = app.indexOf('function recLogDates');
  const end = app.indexOf('function renderStrain');
  const fn = app.slice(start, end);
  assert.match(fn, /REC_LABEL = 'computed from your inputs'/);
  const basisWrites = fn.match(/\$\('#recBasis'\)\.textContent = [^;]+;/g) || [];
  assert.equal(basisWrites.length, 2, 'both the empty state and the scored state set recBasis');
  for (const line of basisWrites) assert.match(line, /REC_LABEL/, 'recBasis must end with the label: ' + line);
  assert.ok(!/REC_SAMPLE.hrvMs/.test(fn), 'recovery must score from logged inputs, not sample values');
});

test('strain: the Move card and the Sleep load line both carry the label', () => {
  assert.match(card('strainCard'), /computed from your inputs/i);
  assert.match(app, /Load so far \\u00b7 strain .* REC_LABEL/);
});

test('recovery inputs persist in dayward.v1 and are clamped on load', () => {
  assert.match(app, /recLog: \{\}/, 'defaults carry recLog');
  assert.match(app, /saved\.recLog/);
  assert.match(app, /next\.recLog = rl/);
  assert.match(app, /save\('recovery inputs'\)/);
});
