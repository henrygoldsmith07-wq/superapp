import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const LG = require('../src/lib/ledger.js');

function demo() {
  const L = LG.create();
  LG.addAccount(L, { id: 'bank', name: 'Bank', type: 'asset', opening: 1200 });
  LG.addAccount(L, { id: 'card', name: 'Card', type: 'liability', opening: 0 });
  LG.addAccount(L, { id: 'shop', name: 'Shop', type: 'expense' });
  LG.addAccount(L, { id: 'pay', name: 'Pay', type: 'revenue' });
  return L;
}

test('ledger: account types are validated like Firefly', () => {
  const L = LG.create();
  assert.throws(() => LG.addAccount(L, { id: 'x', type: 'crypto' }), /valid type/);
  LG.addAccount(L, { id: 'a', type: 'asset' });
  assert.throws(() => LG.addAccount(L, { id: 'a', type: 'asset' }), /duplicate/);
});

test('ledger: a transaction moves money and changes net worth', () => {
  const L = demo();
  LG.addTransaction(L, { date: '2026-12-01', amount: 40, from: 'bank', to: 'shop', category: 'Food', budget: 'Food' });
  const b = LG.balances(L);
  assert.equal(b.bank, 1160);
  assert.equal(LG.netWorth(L), 1160);
  assert.throws(() => LG.addTransaction(L, { date: '2026-12-01', amount: -1, from: 'bank', to: 'shop' }), /positive/);
});

test('ledger: spending on a card is a liability, not an asset', () => {
  const L = demo();
  LG.addTransaction(L, { date: '2026-12-02', amount: 60, from: 'card', to: 'shop', budget: 'Food' });
  assert.equal(LG.liabilitiesTotal(L), 60);
  assert.equal(LG.netWorth(L), 1140);
});

test('ledger: budget status sums spend per category per month', () => {
  const L = demo();
  LG.setBudget(L, { category: 'Food', month: '2026-12', limit: 200 });
  LG.setBudget(L, { category: 'Transport', month: '2026-12', limit: 50 });
  LG.addTransaction(L, { date: '2026-12-03', amount: 25, from: 'bank', to: 'shop', budget: 'Food' });
  LG.addTransaction(L, { date: '2026-12-04', amount: 30, from: 'bank', to: 'shop', budget: 'Food' });
  LG.addTransaction(L, { date: '2026-11-28', amount: 99, from: 'bank', to: 'shop', budget: 'Food' });
  const rows = LG.budgetStatus(L, '2026-12');
  const food = rows.find((r) => r.category === 'Food');
  assert.deepEqual({ limit: food.limit, spent: food.spent, remaining: food.remaining, over: food.over },
    { limit: 200, spent: 55, remaining: 145, over: false });
  assert.equal(rows.find((r) => r.category === 'Transport').spent, 0);
});

test('ledger: monthly bills clamp to the end of short months', () => {
  assert.equal(LG.nextBillDate('2026-01-31', 'monthly'), '2026-02-28');
  assert.equal(LG.nextBillDate('2026-02-28', 'monthly'), '2026-03-28');
  assert.equal(LG.nextBillDate('2026-12-30', 'daily'), '2026-12-31');
  assert.equal(LG.nextBillDate('2026-12-30', 'weekly'), '2027-01-06');
  assert.throws(() => LG.nextBillDate('2026-12-30', 'yearly'), /schedule/);
});

test('ledger: upcoming bills list every due date in the window', () => {
  const L = demo();
  LG.addBill(L, { name: 'Rent', amount: 500, schedule: 'monthly', next: '2026-12-28' });
  LG.addBill(L, { name: 'Coffee', amount: 4, schedule: 'weekly', next: '2026-12-29' });
  const up = LG.upcomingBills(L, '2026-12-27', 14);
  assert.deepEqual(up.map((u) => u.date), ['2026-12-28', '2026-12-29', '2027-01-05', '2027-01-12'].slice(0, up.length));
  assert.ok(up.some((u) => u.name === 'Rent' && u.date === '2026-12-28'));
});

test('ledger: net worth series walks the ledger day by day', () => {
  const L = demo();
  LG.addTransaction(L, { date: '2026-12-02', amount: 100, from: 'bank', to: 'shop' });
  LG.addTransaction(L, { date: '2026-12-03', amount: 50, from: 'pay', to: 'bank' });
  const s = LG.netWorthSeries(L, '2026-12-01', '2026-12-04');
  assert.deepEqual(s.map((x) => x.netWorth), [1200, 1100, 1150, 1150]);
});

test('ledger: forecast projects asset balance through upcoming bills', () => {
  const L = demo();
  LG.addBill(L, { name: 'Rent', amount: 500, schedule: 'monthly', next: '2026-12-28' });
  LG.addBill(L, { name: 'Coffee', amount: 4, schedule: 'weekly', next: '2026-12-29' });
  const f = LG.forecast(L, '2026-12-27', 4);
  assert.equal(f[0].balance, 1200);
  assert.equal(f.find((x) => x.date === '2026-12-28').balance, 700);
  assert.equal(f.find((x) => x.date === '2026-12-29').balance, 696);
  assert.equal(f[f.length - 1].date, '2026-12-31');
});
