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
      return s && typeof s === 'object' ? s : {};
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
    return '<span class="mem-f"><b>' + esc(f.value) + '</b> ' + esc(f.label) + '</span>';
  }

  function leadHtml(row) {
    var facts = row.facts.length ? '<p class="mem-facts mem-facts-lead">' + row.facts.slice(0, 3).map(factHtml).join('') + '</p>' : '';
    var note = row.note ? '<p class="mem-note mem-note-lead">' + esc(row.note) + '</p>' : '';
    return '<div class="mem-lead-item">' +
      '<div class="mem-row-head"><span class="mem-ynum mem-ynum-lead">' + row.year + '</span>' +
      '<span class="mem-ago">' + esc(row.agoLabel) + '</span></div>' +
      facts + note + '</div>';
  }

  function rowHtml(row) {
    var facts = row.facts.length ? '<p class="mem-facts">' + row.facts.slice(0, 3).map(factHtml).join('') + '</p>' : '';
    var note = row.note ? '<p class="mem-note">' + esc(row.note) + '</p>' : '';
    return '<li class="mem-row">' +
      '<div class="mem-row-head"><span class="mem-ynum">' + row.year + '</span>' +
      '<span class="mem-ago">' + esc(row.agoLabel) + '</span></div>' +
      facts + note + '</li>';
  }

  function render() {
    if (!MEM) return;
    var anchor = anchorDate();
    var model = MEM.build(gather(), anchor);

    var title = $('#memTitle');
    if (title) title.textContent = MEM.dayName(anchor);
    var count = $('#memCount');
    if (count) count.textContent = String(model.filledYears);
    var unit = $('#memCountUnit');
    if (unit) unit.textContent = model.filledYears === 1 ? 'year on record' : 'years on record';
    var sub = $('#memSub');
    if (sub) {
      sub.textContent = model.hasHistory ? ' · oldest ' + model.earliest : ' · nothing logged yet';
    }

    var inp = $('#memNoteInput');
    if (inp) {
      var notes = (readState() || {}).notes || {};
      inp.value = notes[anchor] ? String(notes[anchor]) : '';
    }

    var lead = $('#memLead');
    var stack = $('#memStack');
    var filled = model.years.filter(function (r) { return r.filled; });
    if (lead) {
      if (model.hasHistory && filled.length) lead.innerHTML = leadHtml(filled[0]);
      else lead.innerHTML = '';
    }
    if (stack) {
      if (!model.hasHistory) {
        stack.innerHTML = '<li class="mem-empty">' +
          '<p class="mem-empty-title">Nothing from earlier years yet.</p>' +
          '<p class="mem-empty-copy">Leave a line below and it will be waiting here next year.</p>' +
          '<button class="mem-btn" id="memGoToday" type="button">Log today</button>' +
          '</li>';
      } else {
        stack.innerHTML = filled.slice(1).map(rowHtml).join('');
      }
    }

    var foot = $('#memFoot');
    if (foot && !foot.dataset.msg) foot.textContent = '';
  }

  function saveNote() {
    var inp = $('#memNoteInput');
    var foot = $('#memFoot');
    var text = inp ? inp.value.replace(/\s+/g, ' ').trim().slice(0, 140) : '';
    if (!text) { if (foot) { foot.textContent = 'Write a line first.'; foot.className = 'mem-foot'; } return; }
    var s = readState();
    if (!s.version) s.version = 3;
    s.notes = s.notes || {};
    s.notes[anchorDate()] = text;
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
    if (inp) inp.value = '';
    render();
    if (foot) { foot.textContent = 'Saved for today.'; foot.className = 'mem-foot ok'; foot.dataset.msg = '1'; }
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
    var footEl = $('#memFoot');
    if (footEl) { delete footEl.dataset.msg; footEl.textContent = ''; footEl.className = 'mem-foot'; }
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
    if (t.closest('#memNoteSave')) { ev.preventDefault(); saveNote(); return; }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'memNoteInput') { ev.preventDefault(); saveNote(); }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var scr = $('.screen[data-screen="memories"]');
    if (scr && scr.classList.contains('active')) close();
  });

  window.DaywardMemoriesUI = { open: open, close: close, render: render };
})();
