/*
 * Best day — the strongest day of the week, scored with the Energy Bank
 * (DaywardEnergy.bank) and broken down into the four parts that earned it.
 * Pure and deterministic; the UI only formats what this returns.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./energy.js'));
  else root.DaywardBestDay = factory(root.DaywardEnergy);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Energy) {
  'use strict';

  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DEFAULT_CAP = 180;
  var DEFAULT_SUPPS = 4;

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function round1(v) { return Math.round(v * 10) / 10; }

  function dayLabel(date) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || ''));
    if (!m) return String(date || '');
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
    return DOW[d.getUTCDay()] + ' ' + (+m[3]) + ' ' + MONTHS[+m[2] - 1];
  }

  function suppsOf(day) {
    if (Array.isArray(day && day.supps)) return day.supps.filter(Boolean).length;
    return Number(day && day.suppsCount) || 0;
  }

  function hasData(day) {
    if (!day) return false;
    if (day.logged === true) return true;
    if (day.moveDone) return true;
    if ((Number(day.volumeKg) || 0) > 0) return true;
    if ((Number(day.screenMin) || 0) > 0) return true;
    if ((Number(day.sleepMin) || 0) > 0) return true;
    return suppsOf(day) > 0;
  }

  /* Mean volume of the 7 days before this one in the full history; falls back to
     the week's own mean when there is no history or not enough days before it. */
  function baselineVolume(day, weekMean, history) {
    if (!Array.isArray(history) || !history.length) return weekMean;
    var idx = -1;
    for (var i = 0; i < history.length; i++) {
      if (history[i] && history[i].date === day.date) { idx = i; break; }
    }
    if (idx < 7) return weekMean;
    var sum = 0;
    for (var k = idx - 7; k < idx; k++) sum += Number(history[k].volumeKg) || 0;
    return sum / 7;
  }

  /* Reuses DaywardEnergy.bank — the app's one number for a day. */
  function scoreDay(day, opts) {
    opts = opts || {};
    var total = Number(opts.suppsTotal) || (Array.isArray(day && day.supps) ? day.supps.length : DEFAULT_SUPPS) || DEFAULT_SUPPS;
    var bank = Energy.bank({
      sleepMin: Number(day && day.sleepMin) || 0,
      volumeKg: Number(day && day.volumeKg) || 0,
      avgVolumeKg: Number(opts.avgVolumeKg) || 0,
      screenMin: Number(day && day.screenMin) || 0,
      screenCapMin: Number(opts.screenCapMin) || DEFAULT_CAP,
      suppsTaken: suppsOf(day),
      suppsTotal: total
    });
    var parts = bank.parts.map(function (p) {
      var max = Math.round(p.weight * 100);
      return {
        id: p.id, label: p.label, weight: p.weight, value: p.value,
        max: max, points: clamp(Math.round(p.raw * p.weight * 100), 0, max),
        share: p.raw * p.weight
      };
    });
    var byShare = parts.slice().sort(function (a, b) {
      return b.share - a.share || a.id.localeCompare(b.id);
    });
    return { score: bank.score, parts: parts, contributors: byShare };
  }

  function ticksOf(day) {
    var t = [day.moveDone ? 1 : 0, day.screenOk ? 1 : 0, day.sleepOk ? 1 : 0, day.suppsAll ? 1 : 0];
    return { move: !!t[0], screen: !!t[1], sleep: !!t[2], supps: !!t[3], count: t.reduce(function (a, b) { return a + b; }, 0) };
  }

  function week(days, opts) {
    opts = opts || {};
    days = Array.isArray(days) ? days : [];
    var logged = days.filter(hasData);
    if (!logged.length) {
      return { empty: true, days: 0, best: null, runnerUp: null, margin: null, ranked: [], why: 'No days logged this week yet. Tick a habit on Today and your best day shows up here.' };
    }
    var volSum = 0;
    days.forEach(function (d) { volSum += Number(d && d.volumeKg) || 0; });
    var weekMean = days.length ? volSum / days.length : 0;

    var rows = logged.map(function (day, i) {
      var s = scoreDay(day, {
        avgVolumeKg: baselineVolume(day, weekMean, opts.history),
        screenCapMin: opts.screenCapMin,
        suppsTotal: opts.suppsTotal
      });
      var mood = Number(day.mood);
      return {
        date: day.date,
        label: dayLabel(day.date),
        index: i,
        score: s.score,
        parts: s.parts,
        contributors: s.contributors,
        ticks: ticksOf(day),
        mood: isFinite(mood) && day.mood != null ? round1(mood) : null,
        sleepMin: Number(day.sleepMin) || 0,
        screenMin: Number(day.screenMin) || 0,
        volumeKg: Number(day.volumeKg) || 0,
        suppsTaken: suppsOf(day)
      };
    });

    /* Highest score wins; on a tie the later day takes it. */
    var ranked = rows.slice().sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.index - b.index;
    });
    var best = ranked[0];
    var runnerUp = ranked[1] || null;
    var margin = runnerUp ? best.score - runnerUp.score : null;
    var top1 = best.contributors[0];
    var top2 = best.contributors[1];

    var why;
    if (!runnerUp) why = 'The only logged day this week.';
    else if (margin === 0) why = 'Level with ' + runnerUp.label + ' on ' + best.score + ' — the later day takes it.';
    else why = top1.label + ' and ' + top2.label.toLowerCase() + ' did most of it — ' + margin + ' clear of ' + runnerUp.label + '.';

    return {
      empty: false,
      days: rows.length,
      best: best,
      runnerUp: runnerUp,
      margin: margin,
      ranked: ranked,
      why: why
    };
  }

  return { dayLabel: dayLabel, hasData: hasData, scoreDay: scoreDay, week: week };
});
