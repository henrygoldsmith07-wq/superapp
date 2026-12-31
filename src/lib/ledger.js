/*
 * Dayward ledger — personal-finance concepts ported from Firefly III.
 * Source: https://github.com/firefly-iii/firefly-iii (AGPL-3.0-or-later).
 * The rules below are a clean reimplementation of Firefly III's account types,
 * double-entry transaction journals, category budgets, recurring bills and net
 * worth series; attribution kept per the licence. No Firefly III code is copied.
 */
(function (root) {
  var TYPES = { asset: 1, liability: 1, expense: 1, revenue: 1 };
  var SCHEDULES = { daily: 1, weekly: 1, monthly: 1 };

  function create() { return { accounts: {}, transactions: [], budgets: [], bills: [] }; }

  function addAccount(L, a) {
    if (!a || !a.id || !TYPES[a.type]) throw new Error('account needs an id and a valid type');
    if (L.accounts[a.id]) throw new Error('duplicate account ' + a.id);
    L.accounts[a.id] = { id: a.id, name: a.name || a.id, type: a.type, opening: a.opening || 0 };
    return L.accounts[a.id];
  }

  function addTransaction(L, t) {
    if (!t || !t.from || !t.to) throw new Error('transaction needs from and to');
    if (!L.accounts[t.from] || !L.accounts[t.to]) throw new Error('unknown account');
    if (!(t.amount > 0)) throw new Error('amount must be positive');
    var tx = { id: t.id || ('t' + (L.transactions.length + 1)), date: t.date, amount: t.amount,
      from: t.from, to: t.to, category: t.category || null, budget: t.budget || null, note: t.note || '' };
    L.transactions.push(tx);
    return tx;
  }

  function balances(L) {
    var out = {};
    Object.keys(L.accounts).forEach(function (id) { out[id] = L.accounts[id].opening; });
    L.transactions.forEach(function (t) { out[t.from] -= t.amount; out[t.to] += t.amount; });
    return out;
  }

  function assetsTotal(L) {
    var b = balances(L), s = 0;
    Object.keys(L.accounts).forEach(function (id) { if (L.accounts[id].type === 'asset') s += b[id]; });
    return s;
  }
  function liabilitiesTotal(L) {
    var b = balances(L), s = 0;
    Object.keys(L.accounts).forEach(function (id) { if (L.accounts[id].type === 'liability') s += Math.max(0, -b[id]); });
    return s;
  }
  function netWorth(L) { return assetsTotal(L) - liabilitiesTotal(L); }

  function setBudget(L, b) {
    if (!b || !b.category) throw new Error('budget needs a category');
    var hit = L.budgets.filter(function (x) { return x.category === b.category && x.month === b.month; })[0];
    if (hit) { hit.limit = b.limit; return hit; }
    var row = { category: b.category, month: b.month, limit: b.limit };
    L.budgets.push(row);
    return row;
  }

  function monthOf(date) { return String(date).slice(0, 7); }

  function budgetStatus(L, month) {
    return L.budgets.filter(function (b) { return b.month === month; }).map(function (b) {
      var spent = L.transactions.reduce(function (s, t) {
        if (monthOf(t.date) !== month) return s;
        if (t.budget !== b.category && t.category !== b.category) return s;
        var to = L.accounts[t.to];
        return s + (to && to.type === 'expense' ? t.amount : 0);
      }, 0);
      return { category: b.category, limit: b.limit, spent: spent, remaining: b.limit - spent, over: spent > b.limit };
    });
  }

  function nextBillDate(d, schedule) {
    var dt = new Date(d + 'T00:00:00Z');
    if (!SCHEDULES[schedule]) throw new Error('unknown schedule ' + schedule);
    if (schedule === 'daily') dt.setUTCDate(dt.getUTCDate() + 1);
    else if (schedule === 'weekly') dt.setUTCDate(dt.getUTCDate() + 7);
    else {
      var day = dt.getUTCDate();
      var ty = dt.getUTCFullYear(), tm = dt.getUTCMonth() + 1;
      if (tm > 11) { tm = 0; ty += 1; }
      var last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
      dt = new Date(Date.UTC(ty, tm, Math.min(day, last)));
    }
    return dt.toISOString().slice(0, 10);
  }

  function addBill(L, b) {
    if (!b || !b.name) throw new Error('bill needs a name');
    if (!SCHEDULES[b.schedule]) throw new Error('unknown schedule');
    var bill = { name: b.name, amount: b.amount || 0, from: b.from || null, category: b.category || null, schedule: b.schedule, next: b.next };
    L.bills.push(bill);
    return bill;
  }

  function upcomingBills(L, from, days) {
    var end = new Date(from + 'T00:00:00Z'); end.setUTCDate(end.getUTCDate() + (days || 30));
    var endStr = end.toISOString().slice(0, 10);
    var out = [];
    L.bills.forEach(function (b) {
      var d = b.next, guard = 0;
      while (d <= endStr && guard++ < 400) {
        if (d >= from) out.push({ name: b.name, amount: b.amount, category: b.category, date: d });
        d = nextBillDate(d, b.schedule);
      }
    });
    return out.sort(function (a, b2) { return a.date < b2.date ? -1 : 1; });
  }

  function netWorthSeries(L, from, to) {
    var b = balances(L);
    var state = {};
    Object.keys(L.accounts).forEach(function (id) { state[id] = L.accounts[id].opening; });
    var tx = L.transactions.slice().sort(function (a, c) { return a.date < c.date ? -1 : 1; });
    var out = [], i = 0;
    var d = new Date(from + 'T00:00:00Z'), end = new Date(to + 'T00:00:00Z');
    while (d <= end) {
      var day = d.toISOString().slice(0, 10);
      while (i < tx.length && tx[i].date <= day) { state[tx[i].from] -= tx[i].amount; state[tx[i].to] += tx[i].amount; i++; }
      var a = 0, l = 0;
      Object.keys(L.accounts).forEach(function (id) {
        if (L.accounts[id].type === 'asset') a += state[id];
        else if (L.accounts[id].type === 'liability') l += Math.max(0, -state[id]);
      });
      out.push({ date: day, netWorth: a - l });
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return out;
  }

  function forecast(L, from, days) {
    var b = balances(L), start = 0;
    Object.keys(L.accounts).forEach(function (id) { if (L.accounts[id].type === 'asset') start += b[id]; });
    var bills = upcomingBills(L, from, days || 30);
    var out = [{ date: from, balance: start }];
    var running = start, i = 0;
    var d = new Date(from + 'T00:00:00Z');
    var end = new Date(d); end.setUTCDate(end.getUTCDate() + (days || 30));
    while (d < end) {
      d.setUTCDate(d.getUTCDate() + 1);
      var day = d.toISOString().slice(0, 10);
      while (i < bills.length && bills[i].date === day) { running -= bills[i].amount; i++; }
      out.push({ date: day, balance: running });
    }
    return out;
  }

  var API = { create: create, addAccount: addAccount, addTransaction: addTransaction, balances: balances,
    assetsTotal: assetsTotal, liabilitiesTotal: liabilitiesTotal, netWorth: netWorth, setBudget: setBudget,
    budgetStatus: budgetStatus, nextBillDate: nextBillDate, addBill: addBill, upcomingBills: upcomingBills,
    netWorthSeries: netWorthSeries, forecast: forecast, TYPES: TYPES, SCHEDULES: SCHEDULES };
  root.DaywardLedger = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
