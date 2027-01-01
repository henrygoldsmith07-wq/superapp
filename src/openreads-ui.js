/* Dayward — Reading screen: shelves, progress, ratings, notes and the yearly goal (DOM + storage glue). */
(function () {
  'use strict';
  var RD = window.DaywardOpenreads;
  var KEY = 'dayward.openreads.v1';
  var GOAL = 24;
  var GOAL_MIN = 1, GOAL_MAX = 365;
  function clampGoal(v) {
    var n = Number(v);
    if (!isFinite(n)) return data.goal || GOAL;
    return Math.max(GOAL_MIN, Math.min(GOAL_MAX, Math.round(n)));
  }
  function setGoal(v) {
    data.goal = clampGoal(v);
    save();
    render();
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var v = JSON.parse(raw);
        if (v && Array.isArray(v.books)) return { books: RD.normalise(v.books), goal: v.goal || GOAL, shelf: v.shelf || 'reading' };
      }
    } catch (e) {}
    var today = (window.DaywardDemo && window.DaywardDemo.TODAY) || '2026-12-29';
    return { books: [], goal: GOAL, shelf: 'reading' };
  }
  var data = load();
  function save() { try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }

  function year() { return String((window.DaywardDemo && window.DaywardDemo.TODAY) || '2026-12-29').slice(0, 4); }

  function stars(book) {
    var r = book.rating || 0;
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<button class="rd-star' + (r >= i ? ' on' : '') + '" data-rd-rate="' + book.id + '" data-stars="' + i + '" aria-label="Rate ' + i + ' of 5 stars" aria-pressed="' + (r >= i) + '">★</button>';
    return '<div class="rd-stars" role="group" aria-label="Rating">' + out + '</div>';
  }

  function bookHtml(b) {
    var pct = RD.progressPct(b);
    var prog = b.pages > 0 && b.shelf !== 'want'
      ? '<div class="rd-prog"><span class="rd-bar"><i style="width:' + pct + '%"></i></span><span class="rd-pct">' + (b.page || 0) + ' / ' + b.pages + ' p · ' + pct + '%</span></div>'
      : '';
    var actions = '';
    if (b.shelf === 'want') actions = '<button class="rd-act" data-rd-shelf="' + b.id + '" data-to="reading">Start</button>';
    else if (b.shelf === 'reading') actions = '<button class="rd-act" data-rd-step="' + b.id + '" data-delta="10">+10 pages</button><button class="rd-act" data-rd-shelf="' + b.id + '" data-to="read">Finish</button>';
    else actions = '<button class="rd-act" data-rd-shelf="' + b.id + '" data-to="want">Read again</button>';
    return '<li class="card rd-book">' +
      '<div class="rd-head"><span class="rd-title">' + esc(b.title) + '</span><span class="rd-author">' + esc(b.author || '—') + '</span></div>' +
      prog +
      (b.shelf === 'read' || b.shelf === 'reading' ? stars(b) : '') +
      '<div class="rd-actions">' + actions + '</div>' +
      (b.note ? '<p class="rd-note">' + esc(b.note) + '</p>' : '') +
      '</li>';
  }

  function render() {
    if (!RD) return;
    var y = year();
    var g = RD.goal(data.books, y, data.goal);
    var s = RD.stats(data.books, y);
    var num = $('#readGoalNum'), unit = $('#readGoalUnit'), sub = $('#readGoalSub'), meta = $('#rdMeta');
    if (num) num.textContent = String(g.read);
    if (unit) unit.textContent = 'of ' + g.target + ' books';
    var goalInp = $('#readGoalInput');
    if (goalInp && document.activeElement !== goalInp) goalInp.value = g.target;
    if (sub) sub.textContent = g.message + (s.avgRating === null ? '' : ' · avg rating ' + s.avgRating.toFixed(1));
    if (meta) meta.textContent = 'This year · ' + s.pages.toLocaleString('en-GB') + ' pages';

    ['reading', 'want', 'read'].forEach(function (k) {
      var c = $('#readCount' + k.charAt(0).toUpperCase() + k.slice(1));
      if (c) c.textContent = String(s[k]);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.read-tab'), function (t) {
      var on = t.getAttribute('data-shelf') === data.shelf;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var host = $('#readList');
    if (!host) return;
    var list = RD.byShelf(data.books, data.shelf);
    if (!list.length) {
      var copy = data.shelf === 'reading' ? 'Nothing on the go. Add a book below or start one from Want to read.'
        : data.shelf === 'want' ? 'Nothing on your wishlist yet. Add a title below.'
        : 'No finished books yet. Finish one and it lands here with its rating.';
      host.innerHTML = '<li class="rd-empty">' + copy + '</li>';
      return;
    }
    host.innerHTML = list.map(bookHtml).join('');
  }

  function open() {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'read'); });
    var nav = document.querySelector('.tabbar, nav.tabs, .tabs');
    if (nav) { nav.classList.add('hidden'); nav.inert = true; }
    render();
    var back = $('#closeRead');
    if (back) back.focus();
  }
  function close() {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'study'); });
    var nav = document.querySelector('.tabbar, nav.tabs, .tabs');
    if (nav) { nav.classList.remove('hidden'); nav.inert = false; }
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('#readGoalMinus')) { setGoal((data.goal || GOAL) - 1); return; }
    if (t.closest('#readGoalPlus')) { setGoal((data.goal || GOAL) + 1); return; }
    if (t.closest('#readLink')) { ev.preventDefault(); open(); return; }
    if (t.closest('#closeRead')) { ev.preventDefault(); close(); return; }
    var tab = t.closest('.read-tab');
    if (tab) { data.shelf = tab.getAttribute('data-shelf'); save(); render(); return; }
    var act = t.closest('[data-rd-shelf]');
    if (act) {
      data.books = RD.setShelf(data.books, act.getAttribute('data-rd-shelf'), act.getAttribute('data-to'));
      save(); render(); return;
    }
    var step = t.closest('[data-rd-step]');
    if (step) {
      var id = step.getAttribute('data-rd-step');
      var b = data.books.filter(function (x) { return x.id === id; })[0];
      if (b) { data.books = RD.setProgress(data.books, id, (b.page || 0) + Number(step.getAttribute('data-delta') || 10), (window.DaywardDemo && window.DaywardDemo.TODAY) || '2026-12-29'); save(); render(); }
      return;
    }
    var rate = t.closest('[data-rd-rate]');
    if (rate) {
      data.books = RD.rate(data.books, rate.getAttribute('data-rd-rate'), Number(rate.getAttribute('data-stars')));
      save(); render(); return;
    }
    if (t.closest('#rdAdd')) {
      var title = ($('#readTitle') || {}).value || '';
      var author = ($('#readAuthor') || {}).value || '';
      var pages = Number(($('#rdPages') || {}).value || 0);
      if (!title.trim()) { if ($('#readTitle')) $('#readTitle').focus(); return; }
      data.books = RD.add(data.books, { title: title, author: author, pages: pages });
      data.shelf = 'want';
      save(); render();
      $('#readTitle').value = ''; $('#readAuthor').value = ''; $('#readPages').value = '';
      return;
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.id === 'readGoalInput') setGoal(t.value);
  });

  window.DaywardOpenreadsUI = { open: open, close: close, render: render };
})();
