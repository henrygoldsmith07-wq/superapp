/* Dayward Health age: a transparent estimate of "physical age" from the behaviours
   Dayward already logs — sleep, training days, screen time and (when a health
   export has been imported) steps. The weights below are Dayward's own and every
   one of them is printed in the Breakdown; this is an estimate, not a clinical
   test. Pure: no DOM, no storage. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardHealthAge = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SLEEP_TARGET_MIN = 450;
  var SCREEN_CAP_MIN = 180;
  var STEPS_TARGET = 8000;
  var MIN_DAYS = 3;

  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function round1(v) { return Math.round(v * 10) / 10; }
  function fmtHm(min) {
    var m = Math.max(0, Math.round(Number(min) || 0));
    var h = Math.floor(m / 60), r = m % 60;
    return h + 'h ' + String(r).padStart(2, '0') + 'm';
  }
  function signed(v) {
    var r = round1(v);
    if (r === 0) return '0.0';
    return (r > 0 ? '+' : '\u2212') + Math.abs(r).toFixed(1);
  }
  function minutesClock(min) {
    var m = Math.max(0, Math.round(Number(min) || 0));
    return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm';
  }

  function cleanDays(days) {
    return (Array.isArray(days) ? days : []).filter(function (d) { return d && typeof d === 'object'; });
  }

  function windowOf(days, endIso, len) {
    var out = [];
    cleanDays(days).forEach(function (d) {
      if (typeof d.date !== 'string') return;
      if (d.date <= endIso && d.date > addDays(endIso, -(len || 7))) out.push(d);
    });
    return out;
  }

  function addDays(iso, n) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return '';
    var d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    d.setUTCDate(d.getUTCDate() + n);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  /* Sleep, training and screen averages for a set of days. Missing days are
     skipped, never filled in — a week with two nights of sleep is a two-night
     week, and a day with nothing logged is not counted as a rest day. */
  function loggedDay(d) {
    if (!d || typeof d !== 'object') return false;
    return (num(d.sleepMin) || 0) > 0 || (num(d.screenMin) || 0) > 0 ||
      d.moveDone === true || d.trained === true || (num(d.volumeKg) || 0) > 0;
  }
  function averages(days) {
    var d = cleanDays(days);
    var logged = d.filter(loggedDay);
    var sleep = d.map(function (x) { return num(x.sleepMin); }).filter(function (v) { return v != null && v > 0; });
    var screen = d.map(function (x) { return num(x.screenMin); }).filter(function (v) { return v != null && v > 0; });
    var train = logged.filter(function (x) { return x.moveDone === true || x.trained === true; }).length;
    var avg = function (a) { return a.length ? a.reduce(function (s, v) { return s + v; }, 0) / a.length : null; };
    return {
      count: d.length,
      logged: logged.length,
      sleepAvgMin: avg(sleep),
      sleepNights: sleep.length,
      screenAvgMin: avg(screen),
      trainDays: logged.length ? train : null
    };
  }

  function estimate(input) {
    input = input || {};
    var realAge = num(input.realAge);
    var sleepAvg = num(input.sleepAvgMin);
    var sleepTarget = num(input.sleepTargetMin) || SLEEP_TARGET_MIN;
    var screenAvg = num(input.screenAvgMin);
    var screenCap = num(input.screenCapMin) || SCREEN_CAP_MIN;
    var trainDays = num(input.trainDays);
    var stepsAvg = num(input.stepsAvg);
    var daysLogged = num(input.daysLogged);
    if (daysLogged != null && daysLogged < MIN_DAYS) return { ok: false, reason: 'not enough days', parts: [], delta: null, physicalAge: null, realAge: realAge };
    var parts = [];

    if (sleepAvg != null) {
      var diff = sleepAvg - sleepTarget;
      var yrs = diff < 0 ? Math.min(2, (Math.abs(diff) / 30) * 0.5) : -Math.min(1.5, (diff / 30) * 0.25);
      parts.push({
        key: 'sleep', years: round1(yrs),
        label: 'Sleep',
        detail: fmtHm(sleepAvg) + ' a night against a ' + fmtHm(sleepTarget) + ' target'
      });
    }
    if (trainDays != null) {
      var rate = daysLogged && daysLogged > 0 ? trainDays / daysLogged : null;
      var ty = rate == null
        ? (trainDays >= 5 ? -0.8 : trainDays >= 3 ? -0.4 : trainDays >= 1 ? 0 : 0.6)
        : (rate >= 0.7 ? -0.8 : rate >= 0.45 ? -0.4 : rate > 0 ? 0 : 0.6);
      parts.push({
        key: 'train', years: round1(ty),
        label: 'Training',
        detail: trainDays === 0 ? 'No days moved' : (trainDays + ' of ' + (daysLogged || 7) + ' logged days moved')
      });
    }
    if (screenAvg != null) {
      var over = screenAvg - screenCap;
      var sy = over > 0 ? Math.min(1, (over / 30) * 0.25) : -Math.min(0.6, (Math.abs(over) / 30) * 0.15);
      parts.push({
        key: 'screen', years: round1(sy),
        label: 'Screen time',
        detail: minutesClock(screenAvg) + ' a day against a ' + minutesClock(screenCap) + ' cap'
      });
    }
    if (stepsAvg != null) {
      var short = STEPS_TARGET - stepsAvg;
      var py = short > 0 ? Math.min(1.2, (short / 2000) * 0.3) : -Math.min(0.6, (Math.abs(short) / 2000) * 0.15);
      parts.push({
        key: 'steps', years: round1(py),
        label: 'Steps',
        detail: Math.round(stepsAvg).toLocaleString('en-GB') + ' a day against ' + STEPS_TARGET.toLocaleString('en-GB')
      });
    }

    if (!parts.length) return { ok: false, reason: 'no data', parts: [], delta: null, physicalAge: null, realAge: realAge };
    var delta = round1(parts.reduce(function (s, p) { return s + p.years; }, 0));
    return {
      ok: true,
      realAge: realAge,
      delta: delta,
      physicalAge: realAge != null ? round1(realAge + delta) : null,
      younger: realAge != null ? round1(realAge - (realAge + delta)) : null,
      parts: parts
    };
  }

  /* One estimate per week for the last `weeks` weeks, oldest first, computed from
     the same history the charts use. The current week carries the imported steps
     average when there is one; earlier weeks do not, so their delta is marked. */
  function series(history, opts) {
    opts = opts || {};
    var today = String(opts.today || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) return [];
    var weeks = Math.max(1, Math.min(26, Number(opts.weeks) || 12));
    var out = [];
    for (var i = weeks - 1; i >= 0; i--) {
      var end = addDays(today, -7 * i);
      var a = averages(windowOf(history, end, 7));
      if (!a.count) continue;
      var e = estimate({
        realAge: opts.realAge,
        daysLogged: a.logged,
        sleepAvgMin: a.sleepAvgMin,
        sleepTargetMin: opts.sleepTargetMin,
        trainDays: a.trainDays,
        screenAvgMin: a.screenAvgMin,
        screenCapMin: opts.screenCapMin,
        stepsAvg: i === 0 ? opts.stepsAvg : null
      });
      if (!e.ok) continue;
      out.push({ end: end, delta: e.delta, physicalAge: e.physicalAge });
    }
    return out;
  }

  function goals(input) {
    input = input || {};
    var defs = [
      { key: 'cardio', label: 'Cardio', unit: 'min', target: 150, value: num(input.zone2Min) || 0 },
      { key: 'strength', label: 'Strength', unit: 'sessions', target: 2, value: num(input.strengthSessions) || 0 },
      { key: 'sleep', label: 'Sleep', unit: 'nights', target: 7, value: num(input.sleepNights) || 0 }
    ];
    return defs.map(function (d) {
      var pct = d.target > 0 ? Math.min(100, Math.round((d.value / d.target) * 100)) : 0;
      return {
        key: d.key, label: d.label, unit: d.unit, target: d.target, value: d.value,
        pct: pct, met: d.value >= d.target,
        line: d.value + ' / ' + d.target + ' ' + d.unit
      };
    });
  }

  /* Nights in the last 7 days that met the sleep target. */
  function sleepNights(days, targetMin) {
    var d = cleanDays(days).slice(-7);
    var t = num(targetMin) || SLEEP_TARGET_MIN;
    return d.filter(function (x) { return num(x.sleepMin) != null && num(x.sleepMin) >= t; }).length;
  }

  /* The Today row: steps, active minutes and last night's sleep. Steps come from
     an imported health file when there is one; otherwise the cell stays empty. */
  function today(input) {
    input = input || {};
    var stepsToday = num(input.stepsToday);
    var stepsAvg = num(input.stepsAvg);
    var useAvg = false;
    var steps = stepsToday;
    if (steps == null && stepsAvg != null) { steps = Math.round(stepsAvg); useAvg = true; }
    return {
      steps: { value: steps, isAvg: useAvg },
      active: { minutes: Math.max(0, Math.round(num(input.activeMin) || 0)) },
      sleep: { minutes: Math.max(0, Math.round(num(input.sleepMin) || 0)) }
    };
  }

  return {
    SLEEP_TARGET_MIN: SLEEP_TARGET_MIN, SCREEN_CAP_MIN: SCREEN_CAP_MIN, STEPS_TARGET: STEPS_TARGET,
    signed: signed, fmtHm: fmtHm, windowOf: windowOf, averages: averages,
    estimate: estimate, series: series, goals: goals, sleepNights: sleepNights, today: today
  };
});
