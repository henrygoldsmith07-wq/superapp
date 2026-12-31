/*
 * Sleep compare-with-last-month — pure month summaries and deltas.
 * Durations average in minutes; bed/wake use a circular mean so 23:50 and 00:10 sit either side of midnight.
 * Consistency is the spread (standard deviation) of bedtime in minutes: lower is steadier.
 */
(function (root, factory) {
 if (typeof module === 'object' && module.exports) module.exports = factory();
 else root.DaywardSleepCompare = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
 'use strict';

 var MONTH_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
 var MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

 function isNum(v) { return typeof v === 'number' && isFinite(v); }
 function round(v) { return Math.round(v); }

 function mean(list) {
  return list.reduce(function (s, v) { return s + v; }, 0) / list.length;
 }

 function monthKeyOf(date) { return typeof date === 'string' ? date.slice(0, 7) : ''; }

 function previousMonthKey(key) {
  var y = Number(key.slice(0, 4));
  var m = Number(key.slice(5, 7));
  if (!y || !m) return '';
  if (m === 1) return (y - 1) + '-12';
  var pm = m - 1;
  return y + '-' + (pm < 10 ? '0' : '') + pm;
 }

 function monthLabel(key) {
  var m = Number(key.slice(5, 7));
  return MONTH_LONG[m - 1] || key;
 }

 function monthShort(key) {
  var m = Number(key.slice(5, 7));
  return MONTH_SHORT[m - 1] || key;
 }

 function circularDiff(a, b) {
  return ((a - b + 720) % 1440 + 1440) % 1440 - 720;
 }

 function circularMean(list) {
  var sx = 0, sy = 0;
  list.forEach(function (v) {
   var a = v / 720 * Math.PI;
   sx += Math.cos(a);
   sy += Math.sin(a);
  });
  var mins = Math.atan2(sy, sx) / (Math.PI * 2) * 1440;
  return ((Math.round(mins) % 1440) + 1440) % 1440;
 }

 function spread(list, centre) {
  if (!list.length) return null;
  var sum = 0;
  list.forEach(function (v) { var d = circularDiff(v, centre); sum += d * d; });
  return Math.sqrt(sum / list.length);
 }

 function summarise(days) {
  var list = Array.isArray(days) ? days : [];
  var sleep = [], bed = [], wake = [];
  list.forEach(function (d) {
   if (!d) return;
   if (isNum(d.sleepMin)) sleep.push(d.sleepMin);
   if (isNum(d.bedtimeMin)) bed.push(d.bedtimeMin);
   if (isNum(d.wakeMin)) wake.push(d.wakeMin);
  });
  if (!sleep.length) return null;
  var bedMean = bed.length ? circularMean(bed) : null;
  var wakeMean = wake.length ? circularMean(wake) : null;
  return {
   nights: sleep.length,
   avgSleepMin: round(mean(sleep)),
   bedtimeMin: bedMean,
   wakeMin: wakeMean,
   bedSdMin: bed.length ? round(spread(bed, bedMean)) : 0
  };
 }

 function compare(history, anchorDate) {
  var list = Array.isArray(history) ? history : [];
  var anchor = anchorDate || (list.length && list[list.length - 1] && list[list.length - 1].date) || '';
  var key = monthKeyOf(anchor);
  if (!key) return { state: 'no-data', month: null, last: null, thisMonth: null, lastMonth: null, delta: null };
  var prev = previousMonthKey(key);
  var thisDays = list.filter(function (d) { return d && monthKeyOf(d.date) === key; });
  var lastDays = list.filter(function (d) { return d && monthKeyOf(d.date) === prev; });
  var thisMonth = summarise(thisDays);
  var lastMonth = summarise(lastDays);
  var month = { key: key, label: monthLabel(key), short: monthShort(key) };
  var last = { key: prev, label: monthLabel(prev), short: monthShort(prev) };
  if (!thisMonth) return { state: 'no-data', month: month, last: last, thisMonth: null, lastMonth: lastMonth, delta: null };
  if (!lastMonth) return { state: 'no-last-month', month: month, last: last, thisMonth: thisMonth, lastMonth: null, delta: null };
  return {
   state: 'ready',
   month: month,
   last: last,
   thisMonth: thisMonth,
   lastMonth: lastMonth,
   delta: {
    sleepMin: thisMonth.avgSleepMin - lastMonth.avgSleepMin,
    bedtimeMin: thisMonth.bedtimeMin == null || lastMonth.bedtimeMin == null ? null : circularDiff(thisMonth.bedtimeMin, lastMonth.bedtimeMin),
    wakeMin: thisMonth.wakeMin == null || lastMonth.wakeMin == null ? null : circularDiff(thisMonth.wakeMin, lastMonth.wakeMin),
    bedSdMin: thisMonth.bedSdMin - lastMonth.bedSdMin
   }
  };
 }

 function change(kind, delta) {
  var n = round(Number(delta) || 0);
  if (n === 0) return { dir: 'flat', arrow: '·', text: 'No change' };
  var m = Math.abs(n) + 'm ';
  if (kind === 'bedtime' || kind === 'wake') {
   return n < 0 ? { dir: 'earlier', arrow: '←', text: m + 'earlier' } : { dir: 'later', arrow: '→', text: m + 'later' };
  }
  if (kind === 'spread') {
   return n < 0 ? { dir: 'down', arrow: '▼', text: m + 'steadier' } : { dir: 'up', arrow: '▲', text: m + 'more varied' };
  }
  return n < 0 ? { dir: 'down', arrow: '▼', text: m + 'less' } : { dir: 'up', arrow: '▲', text: m + 'more' };
 }

 return {
  compare: compare,
  summarise: summarise,
  change: change,
  monthLabel: monthLabel,
  monthShort: monthShort,
  previousMonthKey: previousMonthKey,
  circularMean: circularMean,
  circularDiff: circularDiff
 };
});
