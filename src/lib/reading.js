/*
 * Dayward — reading statistics.
 * Concept port of KOReader's statistics plugin (koreader/koreader, AGPL-3.0):
 * pages read, time read, reading streak, book progress and reading-speed estimate.
 * Independent implementation; no KOReader code copied. See docs/MODULES.md for attribution.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardReading = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DEFAULT_MIN_PER_PAGE = 1.25; // fallback when a day only logged pages

  function num(v) { var n = Number(v); return isFinite(n) && n > 0 ? n : 0; }

  function speed(pages, minutes) {
    var p = num(pages), m = num(minutes);
    if (!p || m < 0.5) return null;
    return Math.round((p / m) * 10) / 10;
  }

  function dayFor(days, date) {
    var list = Array.isArray(days) ? days : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].date === date) return list[i];
    }
    return { date: date, pages: 0, minutes: 0 };
  }

  function addPages(reading, entry) {
    var r = reading && typeof reading === 'object' ? reading : {};
    var days = Array.isArray(r.days) ? r.days.map(function (d) { return { date: d.date, pages: num(d.pages), minutes: num(d.minutes) }; }) : [];
    var pages = Math.max(0, Math.round(num(entry && entry.pages)));
    var minutes = entry && entry.minutes != null ? num(entry.minutes) : Math.round(pages * DEFAULT_MIN_PER_PAGE * 10) / 10;
    var date = (entry && entry.date) || '';
    if (pages > 0 && date) {
      var found = null;
      for (var i = 0; i < days.length; i++) if (days[i].date === date) { found = days[i]; break; }
      if (found) { found.pages += pages; found.minutes = Math.round((found.minutes + minutes) * 10) / 10; }
      else days.push({ date: date, pages: pages, minutes: minutes });
    }
    var book = r.book && typeof r.book === 'object' ? { title: r.book.title || '', totalPages: num(r.book.totalPages), page: num(r.book.page) } : null;
    if (book && pages > 0) {
      book.page = Math.min(book.totalPages || Infinity, book.page + pages);
    }
    return { days: days, book: book };
  }

  function totals(days) {
    var list = Array.isArray(days) ? days : [];
    var pages = 0, minutes = 0, readDays = 0;
    list.forEach(function (d) {
      if (!d) return;
      pages += num(d.pages);
      minutes += num(d.minutes);
      if (num(d.pages) > 0) readDays++;
    });
    return { pages: pages, minutes: Math.round(minutes * 10) / 10, days: readDays };
  }

  function shiftDate(date, delta) {
    var p = String(date || '').split('-').map(Number);
    if (p.length !== 3 || !p[0]) return '';
    var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2] + delta));
    return dt.toISOString().slice(0, 10);
  }

  function streak(days, today) {
    var list = Array.isArray(days) ? days : [];
    var has = {};
    list.forEach(function (d) { if (d && num(d.pages) > 0 && d.date) has[d.date] = true; });
    var count = 0;
    var cursor = today;
    if (!has[cursor]) cursor = shiftDate(today, -1);
    while (cursor && has[cursor]) {
      count++;
      cursor = shiftDate(cursor, -1);
    }
    return count;
  }

  function bestDay(days) {
    var best = null;
    (Array.isArray(days) ? days : []).forEach(function (d) {
      if (!d) return;
      if (!best || num(d.pages) > num(best.pages)) best = { date: d.date, pages: num(d.pages) };
    });
    return best;
  }

  function weekTotals(days, today) {
    var list = Array.isArray(days) ? days : [];
    var from = shiftDate(today, -6);
    var pages = 0, minutes = 0;
    list.forEach(function (d) {
      if (d && d.date >= from && d.date <= today) {
        pages += num(d.pages);
        minutes += num(d.minutes);
      }
    });
    return { pages: pages, minutes: Math.round(minutes * 10) / 10 };
  }

  function bookProgress(book) {
    if (!book || !num(book.totalPages)) return { pct: 0, pagesLeft: 0 };
    var page = Math.max(0, Math.min(num(book.totalPages), num(book.page)));
    return { pct: Math.round((page / book.totalPages) * 100), pagesLeft: Math.max(0, book.totalPages - page) };
  }

  function estimateLeft(book, spd) {
    var prog = bookProgress(book);
    if (!prog.pagesLeft) return 0;
    if (!spd) return null;
    return Math.round(prog.pagesLeft / spd);
  }

  function formatTime(minutes) {
    var m = Math.round(num(minutes));
    if (m < 60) return m + 'm';
    var h = Math.floor(m / 60);
    var rest = m % 60;
    return h + 'h' + (rest ? ' ' + (rest < 10 ? '0' + rest : rest) + 'm' : '');
  }

  var DAILY_GOAL = 20;

  function goalProgress(days, today, target) {
    var t = num(target) || DAILY_GOAL;
    var pages = num(dayFor(days, today).pages);
    return { pages: pages, target: t, pct: Math.min(100, Math.round((pages / t) * 100)), met: pages >= t };
  }

  function series(days, today, length) {
    var n = Math.max(1, Math.min(14, Math.round(num(length) || 7)));
    var list = Array.isArray(days) ? days : [];
    var byDate = {};
    list.forEach(function (d) { if (d && d.date) byDate[d.date] = num(d.pages); });
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var date = shiftDate(today, -i);
      out.push({ date: date, pages: byDate[date] || 0 });
    }
    return out;
  }

  function summary(reading, today) {
    reading = reading || {};
    var days = Array.isArray(reading.days) ? reading.days : [];
    var todayRow = dayFor(days, today);
    var week = weekTotals(days, today);
    var all = totals(days);
    var spd = speed(week.pages, week.minutes) || speed(all.pages, all.minutes);
    var book = reading.book && reading.book.title ? reading.book : null;
    var prog = bookProgress(book);
    return {
      todayPages: todayRow.pages,
      todayMinutes: todayRow.minutes,
      speed: spd,
      streak: streak(days, today),
      weekPages: week.pages,
      weekMinutes: week.minutes,
      totalPages: all.pages,
      totalMinutes: all.minutes,
      daysRead: all.days,
      best: bestDay(days),
      book: book ? { title: book.title, pct: prog.pct, pagesLeft: prog.pagesLeft, minutesLeft: estimateLeft(book, spd) } : null
    };
  }

  return {
    DEFAULT_MIN_PER_PAGE: DEFAULT_MIN_PER_PAGE,
    speed: speed,
    dayFor: dayFor,
    addPages: addPages,
    totals: totals,
    streak: streak,
    shiftDate: shiftDate,
    bestDay: bestDay,
    weekTotals: weekTotals,
    bookProgress: bookProgress,
    estimateLeft: estimateLeft,
    formatTime: formatTime,
    DAILY_GOAL: DAILY_GOAL,
    goalProgress: goalProgress,
    series: series,
    summary: summary
  };
});
