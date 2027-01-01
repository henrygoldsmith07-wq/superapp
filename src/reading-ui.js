/*
 * Dayward — Study reading card controller.
 * Reads/writes state.reading ({ days: [{date, pages, minutes}], book: {title, totalPages, page} })
 * through the pure DaywardReading module; local-first, no network.
 */
(function () {
  'use strict';
  var R = window.DaywardReading;
  if (!R || typeof document === 'undefined') return;
  var STATE_KEY = 'dayward.v1';

  function $(id) { return document.getElementById(id); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function readState() {
    try { return JSON.parse(localStorage.getItem(STATE_KEY) || 'null'); } catch (e) { return null; }
  }
  function writeState(st) {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function render() {
    var st = readState() || {};
    var reading = st.reading || {};
    var s = R.summary(reading, today());
    if ($('readToday')) $('readToday').textContent = String(s.todayPages);
    if ($('readTime')) $('readTime').textContent = R.formatTime(s.weekMinutes || s.todayMinutes);
    if ($('readStreak')) $('readStreak').textContent = s.streak + (s.streak === 1 ? 'd' : 'd');
    if ($('readSpeed')) $('readSpeed').textContent = s.speed ? s.speed.toFixed(1) + ' p/m' : '—';
    var goal = R.goalProgress(reading.days, today());
    if ($('readMeta')) $('readMeta').textContent = (goal.met ? 'Goal met · ' : goal.pages + ' / ' + goal.target + ' today') + (s.weekPages ? ' · ' + s.weekPages + ' this week' : '');
    if ($('readBars')) {
      var wk = R.series(reading.days, today(), 7);
      var peak = Math.max.apply(null, wk.map(function (d) { return d.pages; }).concat([1]));
      $('readBars').innerHTML = wk.map(function (d) {
        var h = Math.round((d.pages / peak) * 100);
        return '<span class="read-bar" style="height:' + Math.max(4, h) + '%" title="' + d.date + ': ' + d.pages + '"></span>';
      }).join('');
    }
    if ($('readBookTitle')) $('readBookTitle').textContent = s.book ? s.book.title : 'No book set';
    if ($('readBookPct')) $('readBookPct').textContent = s.book ? s.book.pct + '%' : '0%';
    if ($('readBookFill')) $('readBookFill').style.width = (s.book ? s.book.pct : 0) + '%';
    if ($('readBookNote')) $('readBookNote').textContent = s.book
      ? (s.book.pagesLeft ? s.book.pagesLeft + ' pages left' + (s.book.minutesLeft ? ' · about ' + R.formatTime(s.book.minutesLeft) : '') : 'Finished')
      : 'Log pages below to start a streak.';
  }

  function log() {
    var input = $('readPages');
    var pages = input ? parseInt(input.value, 10) : 0;
    if (!pages || pages < 1 || pages > 500) {
      if ($('readNote')) $('readNote').textContent = 'Enter between 1 and 500 pages';
      return;
    }
    var st = readState() || {};
    st.reading = R.addPages(st.reading || {}, { date: today(), pages: pages });
    writeState(st);
    if (input) input.value = '';
    if ($('readNote')) $('readNote').textContent = 'Logged ' + pages + (pages === 1 ? ' page' : ' pages');
    render();
  }

  function init() {
    var btn = $('readAdd');
    if (btn) btn.addEventListener('click', log);
    var input = $('readPages');
    if (input) input.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') log(); });
    var tab = document.querySelector('.tab[data-tab="study"]');
    if (tab) tab.addEventListener('click', function () { setTimeout(render, 50); });
    document.addEventListener('dayward:reading', render);
    window.DaywardReadingUI = { render: render };
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
