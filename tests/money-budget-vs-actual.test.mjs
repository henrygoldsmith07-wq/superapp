import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'src', 'app.js'), 'utf8');

test('budget vs actual: card, month selector and empty state are mounted', () => {
  for (const id of ['bvaCard', 'bvaMonths', 'bvaBars', 'bvaMeta', 'bvaEmpty']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing #' + id);
  }
  assert.match(html, /id="bvaEmpty" hidden>No budget or spend for this month yet/);
});

test('budget vs actual: renders from the ledger and is wired into the Money tab', () => {
  assert.match(app, /function renderMoneyBudgetVA\(\)/);
  assert.match(app, /renderMoney\(\); renderMoneyLedger\(\); renderMoneyBudgetVA\(\);/);
  assert.match(app, /LG\.budgetStatus\(L, BVA_MONTH\)/);
  assert.match(app, /data-bva-month/);
});
