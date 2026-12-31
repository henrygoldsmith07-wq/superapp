/*
 * Mood vs weather — a local, deterministic comparison of logged mood against the
 * day's weather. The weather is the sample dataset's own deterministic series (the
 * same "sample, no network" idea as src/weather-data.js): same date, same weather,
 * always. Pure functions only, no clock, no randomness, so it can be unit-tested.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMoodWeather = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MIN_PER_GROUP = 8;
  var SAME_GAP = 0.2;

  // London-ish monthly mean highs (°C) for the sample series.
  var MONTH_HI = [8, 9, 12, 15, 18, 21, 23, 23, 20, 16, 11, 8];

  var COND_LABELS = { rain: 'Wet', cloud: 'Cloudy', sun: 'Sunny' };
  var BAND_LABELS = { cold: 'Cold <8°', mild: 'Mild 8–15°', warm: 'Warm 16°+' };

  function round1(n) { return Math.round(n * 10) / 10; }
  function round2(n) { return Math.round(n * 100) / 100; }

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function unit(date, salt) {
    return (hash(date + '|' + salt) % 10000) / 10000;
  }

  function mean(values) {
    if (!values.length) return 0;
    var sum = 0;
    for (var i = 0; i < values.length; i++) sum += values[i];
    return sum / values.length;
  }

  function bandFor(hi) {
    if (hi < 8) return 'cold';
    if (hi < 16) return 'mild';
    return 'warm';
  }

  // One deterministic day of sample weather. Same date → same weather, always.
  function dayWeather(date) {
    var m = parseInt(String(date).slice(5, 7), 10);
    var base = MONTH_HI[(m >= 1 && m <= 12) ? m - 1 : 0];
    var wet = unit(date, 'wet');
    var cond = wet < 0.30 ? 'rain' : (wet < 0.70 ? 'cloud' : 'sun');
    var hi = Math.round(base + (unit(date, 'hi') - 0.5) * 5);
    var lo = Math.round(hi - 4 - unit(date, 'lo') * 4);
    return { date: date, cond: cond, hi: hi, lo: lo, band: bandFor(hi) };
  }

  function cohensD(a, b) {
    if (!a.length || !b.length) return 0;
    var ma = mean(a), mb = mean(b), sa = 0, sb = 0, i;
    for (i = 0; i < a.length; i++) sa += (a[i] - ma) * (a[i] - ma);
    for (i = 0; i < b.length; i++) sb += (b[i] - mb) * (b[i] - mb);
    var dof = a.length + b.length - 2;
    if (dof <= 0) return 0;
    var sd = Math.sqrt((sa + sb) / dof);
    return sd ? round2(Math.abs(ma - mb) / sd) : 0;
  }

  /*
   * Compare logged mood on wet days vs dry days, plus the mood by condition and by
   * the day's high. Returns ready:false (with the real counts) until both groups
   * have minPerGroup days — the same rule the Pulse findings use.
   * spec: { days: [{ date, mood }], minPerGroup = 8, createdAt }
   */
  function summarise(days, opts) {
    opts = opts || {};
    var minPerGroup = opts.minPerGroup == null ? MIN_PER_GROUP : opts.minPerGroup;
    var rows = [];
    (days || []).forEach(function (d) {
      if (!d || !d.date || !Number.isFinite(d.mood)) return;
      var w = dayWeather(d.date);
      rows.push({ date: d.date, mood: d.mood, cond: w.cond, band: w.band });
    });

    function pick(test) {
      var vals = [], dates = [];
      for (var i = 0; i < rows.length; i++) {
        if (!test(rows[i])) continue;
        vals.push(rows[i].mood);
        dates.push(rows[i].date);
      }
      return { n: vals.length, mean: vals.length ? round1(mean(vals)) : null, vals: vals, dates: dates };
    }

    var wet = pick(function (r) { return r.cond === 'rain'; });
    var dry = pick(function (r) { return r.cond !== 'rain'; });
    var byCond = ['rain', 'cloud', 'sun'].map(function (k) {
      var g = pick(function (r) { return r.cond === k; });
      return { key: k, label: COND_LABELS[k], n: g.n, mean: g.mean };
    });
    var byBand = ['cold', 'mild', 'warm'].map(function (k) {
      var g = pick(function (r) { return r.band === k; });
      return { key: k, label: BAND_LABELS[k], n: g.n, mean: g.mean };
    });

    var out = {
      n: rows.length,
      minPerGroup: minPerGroup,
      wet: { n: wet.n, mean: wet.mean },
      dry: { n: dry.n, mean: dry.mean },
      byCond: byCond,
      byBand: byBand,
      ready: false
    };

    if (wet.n < minPerGroup || dry.n < minPerGroup) {
      out.reason = 'not-enough';
      out.need = {
        wet: Math.max(0, minPerGroup - wet.n),
        dry: Math.max(0, minPerGroup - dry.n)
      };
      out.message = 'Not enough days yet — ' + wet.n + ' wet and ' + dry.n + ' dry days so far. Needs ' + minPerGroup + ' of each.';
      return out;
    }

    var diff = round1(wet.mean - dry.mean);
    var same = Math.abs(diff) < SAME_GAP;
    var gapText = (diff > 0 ? '+' : diff < 0 ? '−' : '') + Math.abs(diff).toFixed(1);
    var say;
    if (same) say = 'Wet days read about the same as dry days.';
    else if (diff > 0) say = 'Wet days read ' + diff.toFixed(1) + ' higher than dry days.';
    else say = 'Wet days read ' + Math.abs(diff).toFixed(1) + ' lower than dry days.';

    var n = wet.n + dry.n;
    var allDates = wet.dates.concat(dry.dates).sort();
    var statement = 'Wet days average ' + wet.mean.toFixed(1) + ' vs ' + dry.mean.toFixed(1) + ' on dry days.';

    out.ready = true;
    out.diff = diff;
    out.same = same;
    out.gapText = gapText;
    out.say = say;
    out.statement = statement;
    out.finding = {
      id: 'mood-vs-weather',
      createdAt: opts.createdAt || rows[rows.length - 1].date,
      evidenceClass: 'observational',
      replicationStatus: 'new',
      title: 'Wet days → mood ' + gapText,
      statement: statement,
      aLabel: 'Wet',
      bLabel: 'Dry',
      metricIds: ['mood'],
      sources: ['dayward', 'sample-weather'],
      sampleSize: n,
      sampleDescription: wet.n + ' wet days and ' + dry.n + ' dry days',
      effect: {
        kind: 'mean-difference',
        value: diff,
        unit: '',
        aMean: wet.mean,
        bMean: dry.mean,
        nA: wet.n,
        nB: dry.n
      },
      effectSize: cohensD(wet.vals, dry.vals),
      confidence: {
        level: n >= 60 ? 'moderate' : (n >= 20 ? 'low' : 'very-low'),
        basis: 'Observational sample of ' + n + ' days; not a controlled trial.'
      },
      confounders: [{
        id: 'season',
        name: 'Season',
        description: 'Mood and weather both move with the time of year.',
        status: 'uncontrolled',
        detail: 'Not adjusted in a two-group mean comparison.'
      }],
      causalityNote: 'Observational comparison, not a controlled experiment. Tends to, not a rule.',
      nextAction: {
        kind: 'observe',
        summary: 'Keep logging to grow the sample.',
        rationale: 'An observational difference is a clue to test, not a verdict.',
        effortHours: 0
      },
      evidence: [{
        kind: 'events',
        description: wet.n + ' wet days vs ' + dry.n + ' dry days',
        metricIds: ['mood'],
        sources: ['dayward'],
        eventCount: n,
        dateRange: { from: allDates[0], to: allDates[allDates.length - 1] }
      }],
      tags: ['tendency']
    };
    return out;
  }

  return {
    MIN_PER_GROUP: MIN_PER_GROUP,
    SAME_GAP: SAME_GAP,
    COND_LABELS: COND_LABELS,
    BAND_LABELS: BAND_LABELS,
    dayWeather: dayWeather,
    bandFor: bandFor,
    cohensD: cohensD,
    summarise: summarise
  };
});
