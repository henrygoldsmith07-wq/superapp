/*
 * Annual overview — one year of Dayward's year log as 12 months in numbers.
 * Pure aggregation over the day records the app already tracks. No DOM, no storage.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardAnnual = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function finite(n) { return typeof n === 'number' && isFinite(n); }

  function ticksOf(day) {
    if (day && Array.isArray(day.ticks)) return day.ticks;
    return [
      day && day.moveDone ? 1 : 0,
      day && day.screenOk ? 1 : 0,
      day && day.sleepOk ? 1 : 0,
      day && day.suppsAll ? 1 : 0
    ];
  }

  function dayNumber(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return NaN;
    return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000;
  }

  function chooseYear(days, today) {
    var src = today || (days && days.length ? days[days.length - 1].date : '');
    var m = /^(\d{4})/.exec(String(src || ''));
    if (m) return +m[1];
    var last = days && days.length ? /^(\d{4})/.exec(String(days[days.length - 1].date || '')) : null;
    return last ? +last[1] : new Date().getUTCFullYear();
  }

  function emptyMonth(year, i) {
    return {
      key: year + '-' + String(i + 1).padStart(2, '0'),
      month: i + 1, label: SHORT[i], name: LONG[i],
      daysInMonth: new Date(Date.UTC(year, i + 1, 0)).getUTCDate(),
      tracked: 0, logged: 0, perfect: 0, checkins: 0,
      move: 0, screen: 0, sleep: 0, supps: 0,
      avgMood: null, avgSleepMin: null, avgScreenMin: null,
      volumeKg: 0, studyMin: 0
    };
  }

  function overview(days, today) {
    var list = (Array.isArray(days) ? days : []).filter(function (d) {
      return d && typeof d.date === 'string';
    }).slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var year = chooseYear(list, today);
    var months = [];
    var i;
    for (i = 0; i < 12; i++) months.push(emptyMonth(year, i));

    var buckets = months.map(function () {
      return { mood: 0, moodN: 0, sleep: 0, sleepN: 0, screen: 0, screenN: 0 };
    });
    var loggedFlags = [];
    var loggedDates = [];

    list.forEach(function (day) {
      var ym = String(day.date).slice(0, 7);
      if (ym.slice(0, 4) !== String(year)) return;
      var mi = Number(ym.slice(5, 7)) - 1;
      if (mi < 0 || mi > 11) return;
      var m = months[mi];
      var b = buckets[mi];
      var ticks = ticksOf(day).map(function (v) { return v ? 1 : 0; });
      m.tracked++;
      if (ticks.some(Boolean)) {
        m.logged++;
        loggedFlags.push({ date: day.date, on: true });
      } else {
        loggedFlags.push({ date: day.date, on: false });
      }
      if (ticks.every(Boolean)) m.perfect++;
      m.checkins += ticks.reduce(function (s, v) { return s + v; }, 0);
      m.move += ticks[0];
      m.screen += ticks[1];
      m.sleep += ticks[2];
      m.supps += ticks[3];
      if (finite(day.mood)) { b.mood += day.mood; b.moodN++; }
      if (finite(day.sleepMin)) { b.sleep += day.sleepMin; b.sleepN++; }
      if (finite(day.screenMin)) { b.screen += day.screenMin; b.screenN++; }
      if (finite(day.volumeKg)) m.volumeKg += day.volumeKg;
      if (finite(day.studyMin)) m.studyMin += day.studyMin;
    });

    months.forEach(function (m, mi) {
      var b = buckets[mi];
      m.avgMood = b.moodN ? b.mood / b.moodN : null;
      m.avgSleepMin = b.sleepN ? b.sleep / b.sleepN : null;
      m.avgScreenMin = b.screenN ? b.screen / b.screenN : null;
    });

    var logged = 0, perfect = 0, checkins = 0;
    var areaTotals = { move: 0, screen: 0, sleep: 0, supps: 0 };
    var moodSum = 0, moodN = 0, sleepSum = 0, sleepN = 0, screenSum = 0, screenN = 0;
    months.forEach(function (m) {
      logged += m.logged;
      perfect += m.perfect;
      checkins += m.checkins;
      areaTotals.move += m.move;
      areaTotals.screen += m.screen;
      areaTotals.sleep += m.sleep;
      areaTotals.supps += m.supps;
    });
    list.forEach(function (day) {
      if (String(day.date).slice(0, 4) !== String(year)) return;
      if (finite(day.mood)) { moodSum += day.mood; moodN++; }
      if (finite(day.sleepMin)) { sleepSum += day.sleepMin; sleepN++; }
      if (finite(day.screenMin)) { screenSum += day.screenMin; screenN++; }
    });

    var run = 0, longestRun = 0, prev = null;
    loggedFlags.forEach(function (f) {
      if (!f.on) { run = 0; prev = null; return; }
      var n = dayNumber(f.date);
      if (prev !== null && n - prev === 1) run++;
      else run = 1;
      prev = n;
      if (run > longestRun) longestRun = run;
    });

    var tracked = months.reduce(function (s, m) { return s + m.tracked; }, 0);
    var best = null;
    months.forEach(function (m) {
      if (!best || m.logged > best.logged || (m.logged === best.logged && m.checkins > best.checkins)) best = m;
    });
    if (best && best.logged === 0) best = null;

    return {
      year: year,
      months: months,
      summary: {
        tracked: tracked,
        logged: logged,
        pctLogged: tracked ? Math.round(logged / tracked * 100) : 0,
        perfect: perfect,
        checkins: checkins,
        longestRun: longestRun,
        bestMonth: best ? best.key : null,
        avgMood: moodN ? moodSum / moodN : null,
        avgSleepMin: sleepN ? sleepSum / sleepN : null,
        avgScreenMin: screenN ? screenSum / screenN : null,
        areas: areaTotals
      }
    };
  }

  return { overview: overview, ticksOf: ticksOf };
});
