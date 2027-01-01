/* Dayward — Memories screen: on this day across years (DOM + storage glue). */
(function () {
  'use strict';
  var MEM = window.DaywardMemories;
  var STORE_KEY = 'dayward.v1';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function readState() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return {};
      var s = JSON.parse(raw);
      return s && s.version === 1 ? s : {};
    } catch (e) { return {}; }
  }

  function anchorDate() {
    var demo = window.DaywardDemo || {};
    if (demo.TODAY) return demo.TODAY;
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function gather() {
    var demo = window.DaywardDemo || {};
    var state = readState();
    var days = Array.isArray(demo.history) ? demo.history.slice() : [];
    return { days: days, notes: state.notes || {}, checkins: state.checkins || {} };
  }

  function factHtml(f) {
    return '<span class="mem-fact"><span class="mem-fk">' + esc(f.label) + '</span>' +
      '<span class="mem-fv">' + esc(f.value) + '</span></span>';
  }

  function rowHtml(row) {
    var head = '<div class="mem-year"><span class="mem-ynum">' + row.year + '</span>' +
      '<span class="mem-ago">' + esc(row.agoLabel) + '</span></div>';
    if (!row.filled) {
      var gap = row.noDate ? row.label : ('No record in ' + row.year + '.');
      return '<li class="card mem-row is-gap">' + head + '<p class="mem-gap">' + esc(gap) + '</p></li>';
    }
    var facts = row.facts.length ? '<div class="mem-facts">' + row.facts.map(factHtml).join('') + '</div>' : '';
    var note = row.note ? '<p class="mem-note">' + esc(row.note) + '</p>' : '';
    return '<li class="card mem-row">' + head + facts + note + '</li>';
  }

  function render() {
    if (!MEM) return;
    var anchor = anchorDate();
    var model = MEM.build(gather(), anchor);

    var title = $('#memTitle');
    if (title) title.textContent = MEM.dayName(anchor);
    var src = $('#memSource');
    if (src) src.textContent = 'On this day · ' + model.label;
    var count = $('#memCount');
    if (count) count.textContent = String(model.filledYears);
    var unit = $('#memCountUnit');
    if (unit) unit.textContent = model.filledYears === 1 ? 'year on record' : 'years on record';
    var sub = $('#memSub');
    if (sub) {
      if (!model.hasHistory) sub.textContent = 'No earlier ' + model.label + ' logged yet';
      else sub.textContent = model.label + ' · ' + model.earliest + ' to ' + (Number(String(anchor).slice(0, 4)) - 1);
    }

    var stack = $('#memStack');
    if (stack) {
      if (!model.hasHistory) {
        stack.innerHTML = '<li class="mem-empty">' +
          '<p class="mem-empty-title">Nothing from earlier years yet.</p>' +
          '<p class="mem-empty-copy">Dayward keeps a line for each day you log. When ' + esc(model.label) +
          ' comes round again, today’s mood, sleep, training and notes will be waiting here.</p>' +
          '<button class="mem-btn" id="memGoToday" type="button">Log today</button>' +
          '</li>';
      } else {
        stack.innerHTML = model.years.map(rowHtml).join('');
      }
    }

    var foot = $('#memFoot');
    if (foot) {
      if (model.hasHistory && model.filledYears === 1 && model.gapYears === 0) {
        foot.innerHTML = '<p class="mem-foot-line">One ' + esc(model.label) + ' so far. Log today and this stack gets a second step next year.</p>';
      } else if (model.hasHistory && model.gapYears > 0) {
        foot.innerHTML = '<p class="mem-foot-line">' + model.filledYears + ' of ' + model.years.length + ' years on record.</p>';
      } else {
        foot.innerHTML = '';
      }
    }
  }

  var origin = 'today';

  function open() {
    var from = $('.screen.active');
    origin = (from && from.getAttribute('data-screen')) || 'today';
    if (origin === 'memories') origin = 'today';
    $$('.screen').forEach(function (s) {
      s.classList.toggle('active', s.getAttribute('data-screen') === 'memories');
    });
    var nav = $('#nav');
    if (nav) { nav.classList.add('hidden'); nav.inert = true; }
    render();
    var scr = $('.screen[data-screen="memories"]');
    if (scr) scr.scrollTop = 0;
    var back = $('#closeMemories');
    if (back) back.focus();
  }

  function close() {
    var tab = document.querySelector('.tab[data-tab="' + origin + '"]');
    if (tab) { tab.click(); return; }
    $$('.screen').forEach(function (s) {
      s.classList.toggle('active', s.getAttribute('data-screen') === origin);
    });
    var nav = $('#nav');
    if (nav) { nav.classList.add('hidden'); nav.inert = true; }
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('#openMemories')) { ev.preventDefault(); open(); return; }
    if (t.closest('#closeMemories') || t.closest('#memGoToday')) { ev.preventDefault(); close(); return; }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var scr = $('.screen[data-screen="memories"]');
    if (scr && scr.classList.contains('active')) close();
  });

  window.DaywardMemoriesUI = { open: open, close: close, render: render };
})();
