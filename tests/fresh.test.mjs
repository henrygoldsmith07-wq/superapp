import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('fresh base: defaults start empty and only sampleSeed loads demo data', () => {
  const start = app.indexOf('function freshDefaults()');
  const end = app.indexOf('function sampleSeed(');
  assert.ok(start > 0 && end > start, 'freshDefaults and sampleSeed exist');
  const fresh = app.slice(start, end);
  assert.match(fresh, /sample: false/, 'fresh state is not sample');
  assert.doesNotMatch(fresh, /DEMO\.(notes|spend|water|study|routines|pricedrops)/, 'fresh defaults carry no seeded demo data');
  assert.match(fresh, /notes: \{\}/);
  assert.match(fresh, /spend: \[\]/);
  assert.match(fresh, /decks: \[\]/);
  assert.match(fresh, /habits: \[\]/);
  assert.match(fresh, /medals: \[\]/);
  const seed = app.slice(end, app.indexOf('function defaults(', end));
  assert.match(seed, /s\.sample = true/);
  assert.match(seed, /DEMO\.study\.decks/);
});

test('fresh base: Settings offers Load sample data and Start empty', () => {
  assert.match(html, /id="loadSample"[^>]*>Load sample data</);
  assert.match(html, /id="resetEmpty"[^>]*>Start empty</);
  assert.match(app, /\$\('#loadSample'\)\.addEventListener/);
  assert.match(app, /\$\('#resetEmpty'\)\.addEventListener/);
  assert.match(app, /state = defaults\(true\)/, 'reset sample button seeds the sample');
  assert.match(app, /saved\.sample/, 'sample flag persists across reload');
});
