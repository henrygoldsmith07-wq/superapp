/*
 * Miles ledger (from the Miles app): every check-in earns miles priced by area.
 * Move 30 · Screen 20 · Sleep 20 · Supps 10. Pure functions, no DOM, no state.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMiles = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ORDER = ['move', 'screen', 'sleep', 'supps'];
  var PRICES = { move: 30, screen: 20, sleep: 20, supps: 10 };
  var REWARD = { id: 'streak-freeze', label: 'a streak freeze', cost: 120 };

  function milesForTicks(ticks) {
    var total = 0;
    for (var i = 0; i < ORDER.length; i++) {
      if (ticks && ticks[i]) total += PRICES[ORDER[i]];
    }
    return total;
  }

  function ticksOfDay(day) {
    return [day.moveDone ? 1 : 0, day.screenOk ? 1 : 0, day.sleepOk ? 1 : 0, day.suppsAll ? 1 : 0];
  }

  function milesForDay(day) {
    return milesForTicks(ticksOfDay(day));
  }

  /* ledger: { 'YYYY-MM-DD': miles } for every day, earned from the day's ticks */
  function ledgerFrom(days, ticksOf) {
    var out = {};
    for (var i = 0; i < days.length; i++) {
      var t = ticksOf ? ticksOf(days[i], i) : ticksOfDay(days[i]);
      out[days[i].date] = milesForTicks(t);
    }
    return out;
  }

  function sum(ledger) {
    var total = 0;
    for (var k in ledger) if (Object.prototype.hasOwnProperty.call(ledger, k)) total += ledger[k] || 0;
    return total;
  }

  function rangeTotal(ledger, dates) {
    var total = 0;
    for (var i = 0; i < dates.length; i++) total += ledger[dates[i]] || 0;
    return total;
  }

  /* the ledger only goes up: an awarded day never shrinks */
  function mergeLedger(prev, next) {
    var out = {};
    var k;
    prev = prev || {};
    for (k in prev) if (Object.prototype.hasOwnProperty.call(prev, k)) out[k] = prev[k];
    for (k in next) if (Object.prototype.hasOwnProperty.call(next, k)) out[k] = Math.max(out[k] || 0, next[k] || 0);
    return out;
  }

  function rewardProgress(balance, cost) {
    var c = cost == null ? REWARD.cost : cost;
    var b = Math.max(0, balance || 0);
    return { pct: Math.min(100, Math.round(b / c * 100)), ready: b >= c, left: Math.max(0, c - b) };
  }

  return {
    ORDER: ORDER, PRICES: PRICES, REWARD: REWARD,
    milesForTicks: milesForTicks, ticksOfDay: ticksOfDay, milesForDay: milesForDay,
    ledgerFrom: ledgerFrom, sum: sum, rangeTotal: rangeTotal,
    mergeLedger: mergeLedger, rewardProgress: rewardProgress
  };
});
