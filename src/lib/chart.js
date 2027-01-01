/*
 * Dayward charts — a thin wrapper over Chart.js v4.4.7 (MIT, vendored in vendor/chart.umd.min.js).
 * The data builders here are pure so they can be unit-tested without a canvas;
 * `mount()` only runs in the browser and reads the Dayward theme tokens.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardChart = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ATTRIBUTION = { project: 'Chart.js', version: '4.4.7', url: 'https://www.chartjs.org', licence: 'MIT' };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function shiftMonth(month, delta) {
    var p = String(month || '').split('-');
    var y = parseInt(p[0], 10), m = parseInt(p[1], 10);
    if (!y || !m) return '';
    var idx = y * 12 + (m - 1) + delta;
    var ny = Math.floor(idx / 12), nm = (idx % 12 + 12) % 12 + 1;
    return ny + '-' + (nm < 10 ? '0' : '') + nm;
  }

  function lastMonths(endMonth, n) {
    var out = [];
    for (var i = (n || 6) - 1; i >= 0; i--) out.push(shiftMonth(endMonth, -i));
    return out;
  }

  function shortLabel(month) {
    var m = parseInt(String(month || '').slice(5, 7), 10);
    return MONTHS[m - 1] || '';
  }

  /* Spend per category for the last n months ending at endMonth (positive pence). */
  function series(entries, endMonth, n, categories) {
    var months = lastMonths(endMonth, n || 6);
    var sum = {};
    (entries || []).forEach(function (e) {
      if (!e || !Number.isFinite(e.amount)) return;
      var k = String(e.date || '').slice(0, 7) + '|' + (e.category || 'other');
      sum[k] = (sum[k] || 0) + e.amount;
    });
    var datasets = (categories || []).map(function (c) {
      return {
        key: c.key, label: c.label, rgb: c.rgb,
        data: months.map(function (m) { return sum[m + '|' + c.key] || 0; })
      };
    });
    var totals = months.map(function (m, i) {
      return datasets.reduce(function (t, d) { return t + d.data[i]; }, 0);
    });
    return { months: months, labels: months.map(shortLabel), datasets: datasets, totals: totals };
  }

  var mounted = null;

  /* Draw a stacked bar chart in Dayward tokens. Chart.js paints on canvas, so there are no gradients. */
  function mount(canvas, data, opts) {
    if (!canvas || !data) return null;
    var C = (typeof window !== 'undefined') ? window.Chart : null;
    if (!C) return null;
    if (mounted) { try { mounted.destroy(); } catch (e) {} mounted = null; }
    var reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var css = (typeof getComputedStyle === 'function') ? getComputedStyle(document.documentElement) : null;
    var text = css ? (css.getPropertyValue('--muted') || '').trim() : '';
    var grid = css ? (css.getPropertyValue('--line') || '').trim() : '';
    var colours = data.datasets.map(function (d) { return 'rgba(' + d.rgb + ',.85)'; });
    mounted = new C(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets: data.datasets.map(function (d, i) {
          return { label: d.label, data: d.data, backgroundColor: colours[i], borderWidth: 0, stack: 'spend' };
        })
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reduce ? false : { duration: 220 },
        plugins: { legend: { display: false }, tooltip: { callbacks: {
          label: function (ctx) { return ctx.dataset.label + ': £' + (ctx.raw / 100).toFixed(2); }
        } } },
        scales: {
          x: { stacked: true, grid: { display: false }, ticks: { color: text || '#888', font: { size: 10 } } },
          y: { stacked: true, beginAtZero: true, grid: { color: grid || 'rgba(255,255,255,.08)' }, border: { display: false },
               ticks: { color: text || '#888', font: { size: 10 }, callback: function (v) { return '£' + Math.round(v / 100); } } }
        }
      }
    });
    return mounted;
  }

  var drawn = {};

  /* Generic Chart.js draw with Dayward token defaults (no gradients) for non-money charts. */
  function draw(canvas, cfg) {
    if (!canvas || typeof window === 'undefined' || !window.Chart) return null;
    var id = canvas.id || 'chart';
    if (drawn[id]) { try { drawn[id].destroy(); } catch (e) {} drawn[id] = null; }
    var css = (typeof getComputedStyle === 'function') ? getComputedStyle(document.documentElement) : null;
    var text = css ? (css.getPropertyValue('--muted') || '').trim() : '';
    var grid = css ? (css.getPropertyValue('--line') || '').trim() : '';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    cfg.options = cfg.options || {};
    cfg.options.responsive = true;
    cfg.options.maintainAspectRatio = false;
    cfg.options.animation = reduce ? false : { duration: 220 };
    cfg.options.plugins = Object.assign({ legend: { display: false } }, cfg.options.plugins || {});
    cfg.options.scales = cfg.options.scales || {};
    cfg.options.scales.x = Object.assign({ grid: { display: false }, ticks: { color: text || '#888', font: { size: 10 } } }, cfg.options.scales.x || {});
    cfg.options.scales.y = Object.assign({ grid: { color: grid || 'rgba(255,255,255,.08)' }, border: { display: false }, ticks: { color: text || '#888', font: { size: 10 } } }, cfg.options.scales.y || {});
    drawn[id] = new window.Chart(canvas.getContext('2d'), cfg);
    return drawn[id];
  }

  return { ATTRIBUTION: ATTRIBUTION, shiftMonth: shiftMonth, lastMonths: lastMonths, series: series, mount: mount, draw: draw };
});
