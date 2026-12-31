import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const R = require('../src/lib/reading.js');

test('reading: speed estimate needs at least half a minute and rounds to 0.1', () => {
  assert.equal(R.speed(30, 25), 1.2);
  assert.equal(R.speed(10, 0.2), null);
  assert.equal(R.speed(0, 20), null);
  assert.equal(R.speed('x', 20), null);
});

test('reading: addPages accumulates into the day and advances the book', () => {
  let r = { days: [], book: { title: 'Deep Work', totalPages: 300, page: 40 } };
  r = R.addPages(r, { date: '2026-12-30', pages: 12, minutes: 15 });
  r = R.addPages(r, { date: '2026-12-30', pages: 8 });
  assert.equal(r.days.length, 1);
  assert.equal(r.days[0].pages, 20);
  assert.equal(r.days[0].minutes, 25);
  assert.equal(r.book.page, 60);
  r = R.addPages(r, { date: '2026-12-30', pages: 999 });
  assert.equal(r.book.page, 300);
});

test('reading: addPages is immutable and ignores zero or dateless entries', () => {
  const before = { days: [{ date: '2026-12-30', pages: 5, minutes: 6 }], book: null };
  const after = R.addPages(before, { date: '2026-12-30', pages: 0 });
  assert.equal(before.days[0].pages, 5);
  assert.equal(after.days[0].pages, 5);
  const same = R.addPages(after, { pages: 4 });
  assert.equal(same.days.length, 1);
});

test('reading: streak counts consecutive days ending today or yesterday', () => {
  const days = [
    { date: '2026-12-27', pages: 10 },
    { date: '2026-12-28', pages: 4 },
    { date: '2026-12-29', pages: 0 },
    { date: '2026-12-30', pages: 6 }
  ];
  assert.equal(R.streak(days, '2026-12-30'), 1);
  assert.equal(R.streak([{ date: '2026-12-29', pages: 5 }, { date: '2026-12-30', pages: 5 }], '2026-12-30'), 2);
  assert.equal(R.streak([{ date: '2026-12-29', pages: 5 }], '2026-12-30'), 1);
  assert.equal(R.streak([{ date: '2026-12-27', pages: 5 }], '2026-12-30'), 0);
  assert.equal(R.streak([], '2026-12-30'), 0);
});

test('reading: shiftDate crosses month and year boundaries', () => {
  assert.equal(R.shiftDate('2026-12-30', -1), '2026-12-29');
  assert.equal(R.shiftDate('2027-01-01', -1), '2026-12-31');
  assert.equal(R.shiftDate('2026-03-01', -1), '2026-02-28');
  assert.equal(R.shiftDate('', 1), '');
});

test('reading: bookProgress clamps and computes percent and pages left', () => {
  assert.deepEqual(R.bookProgress({ totalPages: 200, page: 50 }), { pct: 25, pagesLeft: 150 });
  assert.deepEqual(R.bookProgress({ totalPages: 200, page: 400 }), { pct: 100, pagesLeft: 0 });
  assert.deepEqual(R.bookProgress({ totalPages: 0, page: 10 }), { pct: 0, pagesLeft: 0 });
  assert.deepEqual(R.bookProgress(null), { pct: 0, pagesLeft: 0 });
});

test('reading: estimateLeft divides pages left by speed and fails soft', () => {
  assert.equal(R.estimateLeft({ totalPages: 200, page: 150 }, 2), 25);
  assert.equal(R.estimateLeft({ totalPages: 200, page: 200 }, 2), 0);
  assert.equal(R.estimateLeft({ totalPages: 200, page: 10 }, null), null);
});

test('reading: formatTime renders minutes and hours compactly', () => {
  assert.equal(R.formatTime(45), '45m');
  assert.equal(R.formatTime(120), '2h');
  assert.equal(R.formatTime(125), '2h 05m');
  assert.equal(R.formatTime(0), '0m');
});

test('reading: weekTotals only counts the last seven days', () => {
  const days = [
    { date: '2026-12-23', pages: 100, minutes: 90 },
    { date: '2026-12-24', pages: 20, minutes: 25 },
    { date: '2026-12-30', pages: 12, minutes: 15 }
  ];
  assert.deepEqual(R.weekTotals(days, '2026-12-30'), { pages: 32, minutes: 40 });
});

test('reading: summary ties today, week, streak, speed and book together', () => {
  const reading = {
    days: [
      { date: '2026-12-28', pages: 20, minutes: 25 },
      { date: '2026-12-29', pages: 15, minutes: 20 },
      { date: '2026-12-30', pages: 18, minutes: 22 }
    ],
    book: { title: 'Deep Work', totalPages: 300, page: 150 }
  };
  const s = R.summary(reading, '2026-12-30');
  assert.equal(s.todayPages, 18);
  assert.equal(s.todayMinutes, 22);
  assert.equal(s.streak, 3);
  assert.equal(s.weekPages, 53);
  assert.equal(s.speed, 0.8);
  assert.equal(s.book.pct, 50);
  assert.equal(s.book.pagesLeft, 150);
  assert.equal(s.book.minutesLeft, 188);
  assert.equal(s.best.date, '2026-12-28');
  const empty = R.summary({}, '2026-12-30');
  assert.equal(empty.todayPages, 0);
  assert.equal(empty.streak, 0);
  assert.equal(empty.book, null);
});

test('reading: goalProgress uses the daily goal and caps the bar at 100%', () => {
  const days = [{ date: '2026-12-30', pages: 12 }];
  assert.deepEqual(R.goalProgress(days, '2026-12-30'), { pages: 12, target: 20, pct: 60, met: false });
  assert.equal(R.goalProgress([{ date: '2026-12-30', pages: 50 }], '2026-12-30').met, true);
  assert.equal(R.goalProgress([{ date: '2026-12-30', pages: 50 }], '2026-12-30').pct, 100);
  assert.deepEqual(R.goalProgress([], '2026-12-30', 10), { pages: 0, target: 10, pct: 0, met: false });
});

test('reading: series returns the last seven days oldest first, zeros included', () => {
  const days = [
    { date: '2026-12-24', pages: 9 },
    { date: '2026-12-28', pages: 4 },
    { date: '2026-12-30', pages: 6 }
  ];
  const s = R.series(days, '2026-12-30', 7);
  assert.equal(s.length, 7);
  assert.equal(s[0].date, '2026-12-24');
  assert.equal(s[6].date, '2026-12-30');
  assert.deepEqual(s.map((d) => d.pages), [9, 0, 0, 0, 4, 0, 6]);
  assert.equal(R.series(days, '2026-12-30', 3).length, 3);
  assert.equal(R.series([], '2026-12-30').every((d) => d.pages === 0), true);
});
