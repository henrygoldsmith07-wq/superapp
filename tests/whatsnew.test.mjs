import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const W = require(join(root, 'src/lib/whatsnew.js'));

test('whatsnew: version is YYYY.XX.YY and major updates compare on the XX field', () => {
  assert.equal(W.APP_VERSION.split('.').map(function (s) { return s.length; }).join(','), '4,2,2');
  assert.equal(W.isMajorUpdate('2027.01.01', '2027.02.01'), true);
  assert.equal(W.isMajorUpdate('2027.01.01', '2027.01.30'), false);
  assert.equal(W.isMajorUpdate(null, '2027.01.01'), true);
});

test('whatsnew: the sheet shows once per major version, never for a patch date', () => {
  assert.equal(W.shouldShowWhatsNew({}, '2027.01.01'), true);
  assert.equal(W.shouldShowWhatsNew({ whatsNewSeen: '2027.01.01' }, '2027.01.01'), false);
  assert.equal(W.shouldShowWhatsNew({ whatsNewSeen: '2027.01.01' }, '2027.01.05'), false);
  assert.equal(W.shouldShowWhatsNew({ whatsNewSeen: '2027.01.01' }, '2027.02.01'), true);
});

test('whatsnew: review cooldown is 60 days and a rating stops the ask', () => {
  assert.equal(W.shouldAskForReview({}, '2027-01-01'), true);
  assert.equal(W.shouldAskForReview({ reviewAskedAt: '2027-01-01' }, '2027-02-15'), false);
  assert.equal(W.shouldAskForReview({ reviewAskedAt: '2027-01-01' }, '2027-03-04'), true);
  assert.equal(W.shouldAskForReview({ rated: true, reviewAskedAt: '2026-01-01' }, '2027-03-04'), false);
});

test('whatsnew: rating clamps to 1..5 and records the date', () => {
  const s = W.recordRating({}, 7, '2027-01-01');
  assert.equal(s.rating, 5);
  assert.equal(s.ratedAt, '2027-01-01');
  assert.equal(W.recordRating({}, 0, '2027-01-01').rating, 1);
});

test('whatsnew: sheets carry every id, close is always present, and no fake proof ships', () => {
  const src = readFileSync(join(root, 'src/whatsnew.js'), 'utf8');
  for (const id of ['wnSheet', 'wnTitle', 'wnList', 'wnClose', 'rvSheet', 'rvStars', 'rvCta', 'rvFeedback', 'rvClose']) {
    assert.ok(src.includes("'" + id + "'") || src.includes('"' + id + '"'), id);
  }
  assert.ok(!/testimonial|trusted by|5-star review|fake/i.test(src), 'no invented reviews or community proof');
  assert.ok(readFileSync(join(root, 'index.html'), 'utf8').includes('src/whatsnew.js'));
  assert.ok(readFileSync(join(root, 'sw.js'), 'utf8').includes('./src/whatsnew.js'));
  assert.ok(readFileSync(join(root, 'sw.js'), 'utf8').includes('./src/lib/whatsnew.js'));
});
