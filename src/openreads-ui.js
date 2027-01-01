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
    var prog = b.pages > 0 && b.shelf !== "want"
      ? "<div class=\"rd-prog\"><span class=\"rd-bar\"><i style=\"width:" + pct + "%\"></i></span><span class=\"rd-pct\">" + (b.page || 0) + " / " + b.pages + " p</span></div>"
      : "";
    var actions = "";
    if (b.shelf === "want") actions = "<button class=\"rd-act\" data-rd-shelf=\"" + b.id + "\" data-to=\"reading\">Start</button>";
    else if (b.shelf === "reading") actions = "<button class=\"rd-act\" data-rd-step=\"" + b.id + "\" data-delta=\"10\">+10 pages</button><button class=\"rd-act\" data-rd-shelf=\"" + b.id + "\" data-to=\"read\">Finish</button>";
    else actions = "<button class=\"rd-act\" data-rd-shelf=\"" + b.id + "\" data-to=\"want\">Read again</button>";
    var quotes = (b.quotes || []).map(function (q, i) {
      return "<li class=\"rd-quote\"><span class=\"rd-quote-t\">\u201c" + esc(q) + "\u201d</span><button class=\"rd-quote-del\" type=\"button\" data-rd-quote-del=\"" + b.id + "\" data-index=\"" + i + "\" aria-label=\"Remove quote\">\u00d7</button></li>";
    }).join("");
    var extra = "<details class=\"rd-more\"><summary>Note &amp; quotes</summary>" +
      "<input class=\"rd-in rd-note-in\" type=\"text\" maxlength=\"400\" data-rd-note-input=\"" + b.id + "\" value=\"" + esc(b.note || "") + "\" placeholder=\"A note about this book\" aria-label=\"Note\">" +
      "<button class=\"rd-act\" type=\"button\" data-rd-note-save=\"" + b.id + "\">Save note</button>" +
      "<input class=\"rd-in rd-note-in\" type=\"text\" maxlength=\"280\" data-rd-quote-input=\"" + b.id + "\" placeholder=\"Quote from the book\" aria-label=\"Quote\">" +
      "<button class=\"rd-act\" type=\"button\" data-rd-quote-add=\"" + b.id + "\">Add quote</button>" +
      (quotes ? "<ul class=\"rd-quotes\" aria-label=\"Saved quotes\">" + quotes + "</ul>" : "") +
      "</details>";
    return "<li class=\"card rd-book\">" +
      "<div class=\"rd-head\"><span class=\"rd-title\">" + esc(b.title) + "</span><span class=\"rd-author\">" + esc(b.author || "\u2014") + "</span></div>" +
      prog +
      (b.shelf === "read" || b.shelf === "reading" ? stars(b) : "") +
      "<div class=\"rd-actions\">" + actions + "</div>" +
      (b.note ? "<p class=\"rd-note\">" + esc(b.note) + "</p>" : "") +
      extra +
      "</li>";
  }

  function render() {
    if (!RD) return;
    var y = year();
    var g = RD.goal(data.books, y, data.goal);
    var s = RD.stats(data.books, y);
    var num = $('#readGoalNum'), unit = $('#readGoalUnit'), sub = $('#readGoalSub'), meta = $('#readMeta');
    if (num) num.textContent = String(g.read);
    if (unit) unit.textContent = 'of ' + g.target + ' books';
    var goalInp = $('#readGoalInput');
    if (goalInp && document.activeElement !== goalInp) goalInp.value = g.target;
    if (sub) sub.textContent = RD.goalShort(g) + (s.avgRating === null ? '' : ' · avg ' + s.avgRating.toFixed(1) + '\u2605');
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

  var session = { running: false, since: 0, elapsedMs: 0, tick: null };
  function todayISO() { var d = new Date(); function p(n) { return n < 10 ? '0' + n : '' + n; } return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function fmtClock(ms) { var s = Math.max(0, Math.floor(ms / 1000)); var m = Math.floor(s / 60); var r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
  function sessionElapsed() { return session.elapsedMs + (session.running ? Date.now() - session.since : 0); }
  function paintSession() {
    var timer = $('#rdTimer'), meta = $('#rdSessionMeta'), start = $('#rdStart'), stop = $('#rdStop');
    if (timer) timer.textContent = fmtClock(sessionElapsed());
    if (meta) meta.textContent = session.running ? 'Reading…' : (session.elapsedMs ? 'Paused' : 'Not started');
    if (start) start.textContent = session.running ? 'Pause' : (session.elapsedMs > 0 ? 'Resume' : 'Start');
    if (stop) stop.hidden = !(session.running || session.elapsedMs > 0);
  }
  function toggleSession() {
    if (session.running) { session.elapsedMs += Date.now() - session.since; session.running = false; clearInterval(session.tick); session.tick = null; }
    else { session.running = true; session.since = Date.now(); session.tick = setInterval(paintSession, 1000); }
    paintSession();
  }
  function stopSession() {
    if (session.running) { session.elapsedMs += Date.now() - session.since; session.running = false; clearInterval(session.tick); session.tick = null; }
    if (session.elapsedMs < 1000) { session.elapsedMs = 0; paintSession(); return; }
    var row = $('#rdSaveRow'); if (row) row.hidden = false;
    paintSession();
  }
  function saveSession() {
    var R = window.DaywardReading;
    var inp = $('#rdSessionPages');
    var note = $('#rdSessionNote');
    var pages = inp ? parseInt(inp.value, 10) : 0;
    if (!R) { if (note) note.textContent = 'Reading stats module unavailable'; return; }
    if (!pages || pages < 1 || pages > 2000) { if (note) note.textContent = 'Enter 1–2000 pages'; return; }
    var minutes = Math.max(1, Math.round(sessionElapsed() / 60000));
    var st = {};
    try { st = JSON.parse(window.localStorage.getItem('dayward.v1') || 'null') || {}; } catch (e) {}
    st.reading = R.addPages(st.reading || {}, { date: todayISO(), pages: pages, minutes: minutes });
    try { window.localStorage.setItem('dayward.v1', JSON.stringify(st)); } catch (e) {}
    if (note) note.textContent = 'Saved ' + pages + (pages === 1 ? ' page' : ' pages') + ' · ' + minutes + ' min';
    session.elapsedMs = 0;
    if (inp) inp.value = '';
    var row = $('#rdSaveRow'); if (row) row.hidden = true;
    paintSession();
    document.dispatchEvent(new Event('dayward:reading'));
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('#readGoalMinus')) { setGoal((data.goal || GOAL) - 1); return; }
    if (t.closest('#readGoalPlus')) { setGoal((data.goal || GOAL) + 1); return; }
    if (t.closest('#readLink')) { ev.preventDefault(); open(); return; }
    if (t.closest('#closeRead')) { ev.preventDefault(); close(); return; }
    if (t.closest('#rdStart')) { toggleSession(); return; }
    if (t.closest('#rdStop')) { stopSession(); return; }
    if (t.closest('#rdSaveSession')) { saveSession(); return; }
    var nsave = t.closest('[data-rd-note-save]');
    if (nsave) {
      var nid = nsave.getAttribute('data-rd-note-save');
      var ninp = document.querySelector('[data-rd-note-input="' + nid + '"]');
      data.books = RD.note(data.books, nid, ninp ? ninp.value : '');
      save(); render(); return;
    }
    var qadd = t.closest('[data-rd-quote-add]');
    if (qadd) {
      var qid = qadd.getAttribute('data-rd-quote-add');
      var qinp = document.querySelector('[data-rd-quote-input="' + qid + '"]');
      if (qinp && qinp.value.trim()) { data.books = RD.addQuote(data.books, qid, qinp.value); save(); render(); }
      return;
    }
    var qdel = t.closest('[data-rd-quote-del]');
    if (qdel) {
      data.books = RD.removeQuote(data.books, qdel.getAttribute('data-rd-quote-del'), Number(qdel.getAttribute('data-index')));
      save(); render(); return;
    }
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
    if (t.closest('#readAdd')) {
      var title = ($('#readTitle') || {}).value || '';
      var author = ($('#readAuthor') || {}).value || '';
      var pages = Number(($('#readPages') || {}).value || 0);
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
