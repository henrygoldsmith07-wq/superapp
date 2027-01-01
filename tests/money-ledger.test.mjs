import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'src', 'app.js'), 'utf8');

test('money ledger: net-worth and upcoming-bills cards are mounted', () => {
  for (const id of ['nwCard', 'nwSeries', 'nwMeta', 'nwEmpty', 'billsUpcomingCard', 'billsUpcoming', 'billsUpcomingMeta', 'billsUpcomingEmpty']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing #' + id);
  }
});

test('money ledger: ledger.js loads before app.js and the cards render from it', () => {
  assert.ok(html.indexOf('src/lib/ledger.js') < html.indexOf('src/app.js'), 'ledger.js must load before app.js');
  assert.match(app, /function renderMoneyLedger\(\)/);
  assert.match(app, /renderMoney\(\); renderMoneyLedger\(\);/);
  assert.match(app, /LG\.netWorthSeries|LG\.upcomingBills/);
});

test('money ledger: empty states exist and are honest', () => {
  assert.match(html, /id="nwEmpty" hidden>No entries yet/);
  assert.match(html, /id="billsUpcomingEmpty" hidden>No recurring bills yet/);
});
