/*
 * Ported from Pulse (github.com/henrygoldsmith07-wq/pulse, commit b53521295fce).
 * Sources: src/discovery/finding.ts (Finding evidence contract + validateFinding guard rails).
 * Licence: MIT (pulse).
 * Added here: compareGroups(), a small two-group tendency calculator that emits a
 * Finding through the same contract and returns null when the sample is too small.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardPulse = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CAUSAL = /\b(causes?|caused|because of|leads to|makes you)\b/i;

  function validateFinding(finding) {
    var problems = [];
    if (!finding || typeof finding !== 'object') return ['Finding is not an object'];
    if (!String(finding.title || '').trim()) problems.push('Finding has no title');
    if (!String(finding.statement || '').trim()) problems.push('Finding has no statement');
    if (!(finding.sampleSize > 0)) problems.push('Finding has no sample');
    if (!Array.isArray(finding.metricIds) || finding.metricIds.length === 0) problems.push('Finding names no metrics');
    if (!Array.isArray(finding.sources) || finding.sources.length === 0) problems.push('Finding names no sources');
    if (!String(finding.causalityNote || '').trim()) problems.push('Finding is missing its causality note');
    if (!Array.isArray(finding.evidence) || finding.evidence.length === 0) problems.push('Finding cites no evidence');
    if (!finding.effect || !Number.isFinite(finding.effect.value)) problems.push('Finding has no usable effect size');
    if (finding.evidenceClass !== 'experiment' && CAUSAL.test(String(finding.statement || ''))) {
      problems.push('Non-experimental finding uses causal language');
    }
    return problems;
  }

  function mean(values) {
    if (!values.length) return 0;
    var sum = 0;
    for (var i = 0; i < values.length; i++) sum += values[i];
    return sum / values.length;
  }

  function round(value, decimals) {
    var f = Math.pow(10, decimals == null ? 1 : decimals);
    return Math.round(value * f) / f;
  }

  function formatValue(value, unit, decimals) {
    var d = decimals == null ? 1 : decimals;
    var v = round(value, d);
    var s = d === 0 ? String(Math.round(v)) : v.toFixed(d);
    return unit ? s + unit : s;
  }

  function formatMinutes(mins) {
    var m = Math.round(mins);
    var h = Math.floor(m / 60), r = m % 60;
    return h ? (h + 'h ' + String(r).padStart(2, '0') + 'm') : (r + 'm');
  }

  /*
   * Compare a metric across two groups of days.
   * spec: { id, title, metricId, unit, decimals, value: fn(day)=>number,
   *         group: fn(day)=>'a'|'b', aLabel, bLabel, days, minPerGroup=8,
   *         createdAt, confounders, format: optional fn(number)=>string }
   * Returns null when either group has fewer than minPerGroup days.
   */
  function compareGroups(spec) {
    var aVals = [], bVals = [], aDays = [], bDays = [];
    (spec.days || []).forEach(function (day) {
      var v = spec.value(day);
      if (!Number.isFinite(v)) return;
      var g = spec.group(day);
      if (g === 'a') { aVals.push(v); aDays.push(day.date); }
      else if (g === 'b') { bVals.push(v); bDays.push(day.date); }
    });
    var minPerGroup = spec.minPerGroup == null ? 10 : spec.minPerGroup;
    if (aVals.length < minPerGroup || bVals.length < minPerGroup) return null;

    var meanA = mean(aVals), meanB = mean(bVals);
    var effectValue = meanA - meanB;
    var fmt = spec.format || function (n) { return formatValue(n, spec.unit || '', spec.decimals); };
    var sampleSize = aVals.length + bVals.length;
    var allDates = aDays.concat(bDays).sort();
    var statement = spec.aLabel + ' days average ' + fmt(meanA) + ' vs ' + fmt(meanB) + ' on ' + spec.bLabel.toLowerCase() + ' days.';

    var finding = {
      id: spec.id,
      createdAt: spec.createdAt || '2026-12-29',
      evidenceClass: 'observational',
      replicationStatus: 'new',
      title: spec.title,
      statement: statement,
      aLabel: spec.aLabel,
      bLabel: spec.bLabel,
      metricIds: [spec.metricId],
      sources: ['dayward'],
      sampleSize: sampleSize,
      sampleDescription: aVals.length + ' ' + spec.aLabel.toLowerCase() + ' days and ' + bVals.length + ' ' + spec.bLabel.toLowerCase() + ' days',
      effect: {
        kind: 'mean-difference',
        value: round(effectValue, spec.decimals == null ? 1 : spec.decimals),
        unit: spec.unit || '',
        aMean: round(meanA, spec.decimals == null ? 1 : spec.decimals),
        bMean: round(meanB, spec.decimals == null ? 1 : spec.decimals),
        nA: aVals.length,
        nB: bVals.length
      },
      confidence: {
        level: sampleSize >= 60 ? 'moderate' : (sampleSize >= 20 ? 'low' : 'very-low'),
        basis: 'Observational sample of ' + sampleSize + ' days; not a controlled trial.'
      },
      confounders: spec.confounders || [
        { id: 'sleep', name: 'Sleep', description: 'Sleep length differs between days.', status: 'uncontrolled', detail: 'Not adjusted in a two-group mean comparison.' }
      ],
      causalityNote: 'Observational comparison, not a controlled experiment. Tends to, not a rule.',
      nextAction: {
        kind: 'observe',
        summary: 'Keep logging to grow the sample.',
        rationale: 'An observational difference is a clue to test, not a verdict.',
        effortHours: 0
      },
      evidence: [{
        kind: 'events',
        description: aVals.length + ' ' + spec.aLabel.toLowerCase() + ' days vs ' + bVals.length + ' ' + spec.bLabel.toLowerCase() + ' days',
        metricIds: [spec.metricId],
        sources: ['dayward'],
        eventCount: sampleSize,
        dateRange: { from: allDates[0], to: allDates[allDates.length - 1] }
      }],
      tags: ['tendency']
    };
    if (validateFinding(finding).length) return null;
    return finding;
  }

  function median(values) {
    var sorted = values.slice().sort(function (a, b) { return a - b; });
    if (!sorted.length) return 0;
    var mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function pooledSd(aVals, bVals) {
    var ma = mean(aVals), mb = mean(bVals), sa = 0, sb = 0, i;
    for (i = 0; i < aVals.length; i++) sa += (aVals[i] - ma) * (aVals[i] - ma);
    for (i = 0; i < bVals.length; i++) sb += (bVals[i] - mb) * (bVals[i] - mb);
    var dof = aVals.length + bVals.length - 2;
    if (dof <= 0) return 0;
    return Math.sqrt((sa + sb) / dof);
  }

  /* Standardised mean difference (Cohen's d, absolute) so pairs on different units can be ranked. */
  function cohensD(aVals, bVals) {
    if (!aVals.length || !bVals.length) return 0;
    var sd = pooledSd(aVals, bVals);
    if (!sd) return 0;
    return Math.abs(mean(aVals) - mean(bVals)) / sd;
  }

  /*
   * Test every pair of metrics: pair (i, j) splits days on metrics[i].split(day)
   * and compares metrics[j].value across the two groups via compareGroups().
   * Pairs where either group has fewer than minPerGroup days (default 10) are dropped.
   * Ranked by standardised effect size (Cohen's d) x sample size; topN defaults to all.
   * metric: { id, name, value(day), split(day), aLabel, bLabel, unit, decimals, format, scaleMax, rgb }
   */
  function compareMetrics(spec) {
    var metrics = spec.metrics || [];
    var minPerGroup = spec.minPerGroup == null ? 10 : spec.minPerGroup;
    var out = [];
    for (var i = 0; i < metrics.length; i++) {
      for (var j = i + 1; j < metrics.length; j++) {
        (function (splitter, outcome) {
          var aVals = [], bVals = [];
          (spec.days || []).forEach(function (day) {
            var v = outcome.value(day);
            if (!Number.isFinite(v)) return;
            if (splitter.split(day)) aVals.push(v); else bVals.push(v);
          });
          if (aVals.length < minPerGroup || bVals.length < minPerGroup) return;
          var f = compareGroups({
            id: 'pair-' + splitter.id + '-' + outcome.id,
            title: splitter.aLabel + ' -> ' + outcome.name,
            metricId: outcome.id,
            unit: outcome.unit || '',
            decimals: outcome.decimals,
            value: outcome.value,
            group: function (d) { return splitter.split(d) ? 'a' : 'b'; },
            aLabel: splitter.aLabel,
            bLabel: splitter.bLabel,
            days: spec.days,
            minPerGroup: minPerGroup,
            createdAt: spec.createdAt,
            format: outcome.format
          });
          if (!f) return;
          var d = round(cohensD(aVals, bVals), 2);
          f.effectSize = d;
          f.score = round(d * f.sampleSize, 1);
          f.splitterId = splitter.id;
          f.outcomeId = outcome.id;
          f.outcomeName = outcome.name;
          f.outcomeRgb = outcome.rgb || '';
          f.scaleMax = outcome.scaleMax || 0;
          out.push(f);
        })(metrics[i], metrics[j]);
      }
    }
    out.sort(function (x, y) { return y.score - x.score || (x.id < y.id ? -1 : 1); });
    return spec.topN == null ? out : out.slice(0, spec.topN);
  }

  return {
    validateFinding: validateFinding,
    compareGroups: compareGroups,
    compareMetrics: compareMetrics,
    cohensD: cohensD,
    median: median,
    mean: mean,
    round: round,
    formatMinutes: formatMinutes
  };
});
