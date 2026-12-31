/*
 * Screen-time insights — three more observational findings from the year history,
 * built with pulse's compareGroups so they pass the same Finding guard rails.
 * Group split: 3h+ screen days (over the 3h cap) against days under it.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardScreenInsights = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SPECS = [
    { id: 'f-screen-mood', title: '3h+ screen days \u2192 mood', metricId: 'mood', metric: 'mood', decimals: 1, value: function (d) { return d.mood; } },
    { id: 'f-screen-train', title: '3h+ screen days \u2192 mornings trained', metricId: 'trainedBefore10', metric: 'train', decimals: 2, value: function (d) { return d.trainedBefore10 ? 1 : 0; } },
    { id: 'f-screen-sleep', title: '3h+ screen days \u2192 sleep', metricId: 'sleepMin', metric: 'sleep', decimals: 0, value: function (d) { return d.sleepMin; } }
  ];

  function build(P, days, today) {
    return SPECS.map(function (s) {
      var f = P.compareGroups({
        id: s.id, title: s.title, metricId: s.metricId, decimals: s.decimals,
        value: s.value,
        group: function (d) { return d.screenMin >= 180 ? 'b' : 'a'; },
        aLabel: 'Under 3h', bLabel: '3h or more', days: days, createdAt: today
      });
      if (f) f.screenMetric = s.metric;
      return f;
    }).filter(Boolean);
  }

  function line(f) {
    if (!f) return '';
    var dv = f.effect.bMean - f.effect.aMean, a = Math.abs(dv), m = f.screenMetric;
    var text = m === 'mood' ? (a.toFixed(1) + (dv < 0 ? ' lower mood' : ' higher mood'))
      : m === 'train' ? (Math.round(a * 100) + ' pts ' + (dv < 0 ? 'fewer' : 'more') + ' mornings trained by 10:00')
      : m === 'sleep' ? (Math.round(a) + 'm ' + (dv < 0 ? 'less' : 'more') + ' sleep')
      : (Math.round(a) + ' kg ' + (dv < 0 ? 'less' : 'more') + ' moved');
    return '3h+ screen days \u2192 <b>' + text + '</b> \u00b7 ' + f.sampleSize + ' days';
  }

  return { SPECS: SPECS, build: build, line: line };
});
