import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const F = require('../src/lib/fsrs.js');

const T0 = new Date('2026-12-31T09:00:00Z');

test('fsrs: defaults carry the 17 shipped weights and a 90% retention target', () => {
  const p = F.defaults();
  assert.equal(p.w.length, 17);
  assert.equal(p.requestRetention, 0.9);
  assert.equal(p.maximumInterval, 36500);
  assert.equal(F.DEFAULT_W[0], 0.4);
  assert.match(F.ATTRIBUTION, /open-spaced-repetition\/fsrs\.js/);
});

test('fsrs: retrievability hits half at nine times the stability', () => {
  assert.equal(F.retrievability(10, 90), 0.5);
  assert.equal(F.retrievability(0, 5), 0);
  assert.ok(F.retrievability(10, 5) > F.retrievability(10, 20));
});

test('fsrs: a new card has same-minute learning steps and a real interval on easy', () => {
  const c = F.newCard(T0);
  const r = F.repeat(c, T0);
  assert.equal(r.again.card.state, F.State.Learning);
  assert.equal(r.again.card.scheduledDays, 0);
  assert.equal(r.again.card.due.getTime() - T0.getTime(), 60 * 1000);
  assert.equal(r.good.card.due.getTime() - T0.getTime(), 10 * 60 * 1000);
  assert.equal(r.easy.card.state, F.State.Review);
  assert.ok(r.easy.card.scheduledDays >= 1);
  assert.ok(r.easy.card.due.getTime() > T0.getTime() + r.good.card.due.getTime() - T0.getTime());
  assert.ok(r.again.card.stability <= r.easy.card.stability);
});

test('fsrs: a new card learns to review, then stability and interval grow, again lapses', () => {
  let card = F.newCard(T0);
  let now = T0;
  card = F.repeat(card, now).good.card;
  assert.equal(card.state, F.State.Learning);
  now = new Date(now.getTime() + 10 * 60000);
  card = F.repeat(card, now).good.card;
  assert.equal(card.state, F.State.Review);
  const s0 = card.stability;
  now = new Date(now.getTime() + card.scheduledDays * 86400000);
  const next = F.repeat(card, now).good.card;
  assert.ok(next.stability > s0, 'stability grows after a review');
  assert.ok(next.scheduledDays >= card.scheduledDays, 'interval grows');
  const lapsed = F.repeat(next, new Date(now.getTime() + 86400000)).again.card;
  assert.equal(lapsed.state, F.State.Relearning);
  assert.equal(lapsed.lapses, next.lapses + 1);
  assert.ok(lapsed.scheduledDays < next.scheduledDays);
});

test('fsrs: repeat does not mutate the card passed in', () => {
  const card = F.newCard(T0);
  const snapshot = JSON.stringify(card);
  F.repeat(card, T0);
  assert.equal(JSON.stringify(card), snapshot);
});

test('fsrs: due count reads dates and skips missing ones', () => {
  const cards = [
    { due: new Date('2026-12-30T00:00:00Z') },
    { due: new Date('2027-01-02T00:00:00Z') },
    { due: '2026-12-31T08:00:00Z' },
    {}
  ];
  assert.equal(F.dueCount(cards, T0), 2);
  assert.equal(F.dueCount([], T0), 0);
});

test('fsrs: an SM-2 card migrates onto the review state with a matching stability', () => {
  const fresh = F.fromSm2({ interval: 0, ease: 2.5 }, T0);
  assert.equal(fresh.state, F.State.New);
  const reviewed = F.fromSm2({ interval: 12, ease: 2.3, reps: 4, due: '2027-01-05T09:00:00Z' }, T0);
  assert.equal(reviewed.state, F.State.Review);
  assert.equal(reviewed.stability, 12);
  assert.equal(reviewed.scheduledDays, 12);
  assert.equal(reviewed.reps, 4);
  assert.ok(reviewed.difficulty >= 1 && reviewed.difficulty <= 10);
  const r = F.repeat(reviewed, T0);
  assert.ok(r.good.card.scheduledDays >= 12);
});

test('fsrs: migrateDecks adds FSRS state to every card without touching SM-2 fields', () => {
  const decks = [
    { id: 'd1', cards: [{ id: 'c1', ease: 2.5, interval: 0, due: '2026-12-31' }, { id: 'c2', ease: 2.2, interval: 9, due: '2027-01-09', reps: 3 }] }
  ];
  const out = F.migrateDecks(decks, T0);
  assert.equal(out[0].cards.length, 2);
  assert.equal(out[0].cards[0].fsrs.state, F.State.New);
  assert.equal(out[0].cards[1].fsrs.state, F.State.Review);
  assert.equal(out[0].cards[1].fsrs.stability, 9);
  assert.equal(out[0].cards[1].interval, 9);
  assert.equal(out[0].cards[1].ease, 2.2);
  assert.equal(decks[0].cards[0].fsrs, undefined);
  assert.equal(F.migrateDecks(out, T0)[0].cards[1].fsrs, out[0].cards[1].fsrs);
});

test('fsrs: forecast buckets due cards over 14 days and predictedRetention averages retrievability', () => {
  const day = 86400000;
  const cards = [
    { due: new Date(T0.getTime() - day), stability: 10, lastReview: new Date(T0.getTime() - 10 * day) },
    { due: new Date(T0.getTime() + 3 * day), stability: 10, lastReview: T0 }
  ];
  const f = F.forecast(cards, T0, 14);
  assert.equal(f.length, 14);
  assert.equal(f[0].due, 1);
  assert.equal(f[3].due, 1);
  assert.equal(f[1].due, 0);
  const pct = F.predictedRetention(cards, T0);
  assert.ok(pct > 0 && pct <= 100);
  assert.equal(F.predictedRetention([], T0), null);
  assert.equal(F.predictedRetention([{ stability: 10 }], T0), 100);
});
