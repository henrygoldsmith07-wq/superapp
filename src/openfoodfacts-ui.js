/* Dayward — Open Food Facts card: search the bundled catalogue, show Nutri-Score/NOVA, log a portion. */
(function () {
  'use strict';
  var OFF = window.DaywardOpenFoodFacts;
  var KEY = 'dayward.off.v1';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function load() {
    try {
      var v = JSON.parse(window.localStorage.getItem(KEY) || 'null');
      if (v && Array.isArray(v.log)) return { query: v.query || '', log: v.log };
    } catch (e) {}
    return { query: '', log: [] };
  }
  var data = load();
  function save() { try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }

  function rowHtml(p, i) {
    var portion = OFF.perPortion(p, p.servingG);
    var grade = p.nutriscore || OFF.nutriScore(p.per100).label;
    var nova = p.nova ? OFF.nova(p.nova) : null;
    return '<li class="off-row" data-off-row="' + i + '">' +
      '<div class="off-main"><span class="off-name">' + esc(p.name) + '</span>' +
      '<span class="off-brand">' + esc(p.brand || 'Open Food Facts') + ' · ' + p.servingG + ' g serving · ' + portion.kcal + ' kcal</span></div>' +
      '<span class="off-grade off-grade-' + grade.toLowerCase() + '" aria-label="Nutri-Score ' + grade + '">' + grade + '</span>' +
      '<button class="off-act" type="button" data-off-add="' + i + '">Log</button>' +
      (nova ? '<span class="off-nova">' + esc(nova.label) + '</span>' : '') +
      '</li>';
  }

  function render() {
    if (!OFF) return;
    var q = data.query;
    var results = OFF.search(OFF.CATALOGUE, q);
    var host = $('offList');
    if (host) {
      host.innerHTML = results.length ? results.map(rowHtml).join('')
        : '<li class="off-empty">No product matches "' + esc(q) + '" in the bundled sample. Try a name or brand, or a barcode start like 3017.</li>';
    }
    var t = OFF.dayTotals(data.log);
    var log = $('offLog');
    if (log) {
      log.innerHTML = data.log.length
        ? '<div class="off-total"><span class="off-total-num">' + t.kcal + '</span><span class="off-total-unit">kcal logged</span><span class="off-total-meta">' + t.protein + ' g protein · ' + t.count + (t.count === 1 ? ' item' : ' items') + '</span></div>'
        : '<p class="off-empty">Nothing logged yet. Search and log a portion to see your kcal and protein.</p>';
    }
    var meta = $('offMeta');
    if (meta) meta.textContent = results.length + ' of ' + OFF.CATALOGUE.length + ' products';
  }

  function bind() {
    var q = $('offQuery');
    if (q && !q.dataset.bound) {
      q.dataset.bound = '1';
      q.addEventListener('input', function () { data.query = q.value; save(); render(); });
    }
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var btn = t.closest('[data-off-add]');
      if (!btn) return;
      var nameEl = t.closest('.off-row').querySelector('.off-name');
      var res = OFF.search(OFF.CATALOGUE, data.query);
      var p = res.filter(function (x) { return x.name === (nameEl ? nameEl.textContent : ''); })[0];
      if (!p) return;
      var e = OFF.logEntry(p, p.servingG);
      if (e) { data.log.unshift(e); save(); render(); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { bind(); render(); });
  else { bind(); render(); }
  window.DaywardOpenFoodFactsUI = { render: render };
})();
