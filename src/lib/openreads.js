/*
 * Reading tracker — ported from openreads (renamed openreads.js to sit beside the KOReader reading.js) (mateusz-bak/openreads, GPL-2.0-or-later).
 * Glossary and shape follow openreads' Book model: four statuses (read,
 * in progress, for later, unfinished), a 0–100 rating shown as stars (rating / 20),
 * pages read, and a YearlyChallenge (books + pages targets per year, reading goal
 * card). Pure functions only.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardOpenreads = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SHELVES = ['reading', 'want', 'read'];
  var SHELF_LABEL = { reading: 'Reading', want: 'Want to read', read: 'Read' };

  function round1(n) { return Math.round(n * 10) / 10; }
  function finite(n) { return typeof n === 'number' && isFinite(n); }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  function progressPct(book) {
    if (!book || !finite(book.pages) || book.pages <= 0) return 0;
    return clamp(Math.round((book.page || 0) / book.pages * 100), 0, 100);
  }

  function normalise(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (b) {
      if (!b || typeof b.title !== 'string' || !b.title.trim()) return;
      var pages = finite(b.pages) && b.pages > 0 ? Math.round(b.pages) : 0;
      var page = finite(b.page) ? clamp(Math.round(b.page), 0, pages || 100000) : 0;
      var shelf = SHELVES.indexOf(b.shelf) >= 0 ? b.shelf : (pages > 0 && page >= pages ? 'read' : 'want');
      out.push({
        id: typeof b.id === 'string' && b.id ? b.id : ('b' + out.length),
        title: b.title.trim().slice(0, 120),
        author: typeof b.author === 'string' ? b.author.trim().slice(0, 80) : '',
        pages: pages,
        page: page,
        shelf: shelf,
        rating: finite(b.rating) && b.rating > 0 ? clamp(round1(b.rating), 0.5, 5) : null,
        note: typeof b.note === 'string' ? b.note.slice(0, 400) : '',
        quotes: Array.isArray(b.quotes) ? b.quotes.filter(function (q) { return typeof q === 'string' && q.trim(); }).map(function (q) { return q.trim().slice(0, 280); }).slice(0, 20) : [],
        finished: typeof b.finished === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.finished) ? b.finished : null
      });
    });
    return out;
  }

  function add(list, input) {
    var books = normalise(list);
    var title = input && typeof input.title === 'string' ? input.title.trim() : '';
    if (!title) return books;
    var pages = finite(input.pages) && input.pages > 0 ? Math.round(input.pages) : 0;
    books.unshift({
      id: 'b' + Date.now().toString(36) + books.length,
      title: title.slice(0, 120),
      author: typeof input.author === 'string' ? input.author.trim().slice(0, 80) : '',
      pages: pages, page: 0, shelf: 'want', rating: null, note: '', finished: null
    });
    return books;
  }

  function setShelf(list, id, shelf) {
    if (SHELVES.indexOf(shelf) < 0) return normalise(list);
    return normalise(list).map(function (b) {
      if (b.id !== id) return b;
      var next = Object.assign({}, b, { shelf: shelf });
      if (shelf === 'read' && b.pages > 0) next.page = b.pages;
      if (shelf === 'reading' && b.page >= b.pages && b.pages > 0) next.page = 0;
      return next;
    });
  }

  function setProgress(list, id, page, today) {
    return normalise(list).map(function (b) {
      if (b.id !== id) return b;
      var p = clamp(Math.round(finite(page) ? page : 0), 0, b.pages || 100000);
      var next = Object.assign({}, b, { page: p });
      if (b.pages > 0 && p >= b.pages) { next.shelf = 'read'; next.finished = today || null; }
      else if (p > 0 && b.shelf === 'want') next.shelf = 'reading';
      return next;
    });
  }

  function rate(list, id, stars) {
    return normalise(list).map(function (b) {
      if (b.id !== id) return b;
      var r = finite(stars) && stars > 0 ? clamp(round1(stars), 0.5, 5) : null;
      return Object.assign({}, b, { rating: r });
    });
  }

  function note(list, id, text) {
    return normalise(list).map(function (b) {
      return b.id === id ? Object.assign({}, b, { note: String(text || '').slice(0, 400) }) : b;
    });
  }

  function addQuote(list, id, text) {
    var q = String(text || '').trim().slice(0, 280);
    if (!q) return normalise(list);
    return normalise(list).map(function (b) {
      if (b.id !== id) return b;
      var quotes = b.quotes.slice();
      if (quotes.indexOf(q) === -1 && quotes.length < 20) quotes.push(q);
      return Object.assign({}, b, { quotes: quotes });
    });
  }

  function removeQuote(list, id, index) {
    return normalise(list).map(function (b) {
      if (b.id !== id) return b;
      var quotes = b.quotes.filter(function (_, i) { return i !== index; });
      return Object.assign({}, b, { quotes: quotes });
    });
  }

  function byShelf(list, shelf) {
    return normalise(list).filter(function (b) { return b.shelf === shelf; });
  }

  function stats(list, year) {
    var books = normalise(list);
    var readInYear = books.filter(function (b) {
      return b.shelf === 'read' && (!year || !b.finished || b.finished.slice(0, 4) === String(year));
    });
    var pages = readInYear.reduce(function (s, b) { return s + (b.pages || 0); }, 0);
    var rated = readInYear.filter(function (b) { return b.rating !== null; });
    var avg = rated.length ? round1(rated.reduce(function (s, b) { return s + b.rating; }, 0) / rated.length) : null;
    return {
      read: readInYear.length,
      reading: byShelf(books, 'reading').length,
      want: byShelf(books, 'want').length,
      pages: pages,
      avgRating: avg,
      total: books.length
    };
  }

  function goal(list, year, target) {
    var s = stats(list, year);
    var t = finite(target) && target > 0 ? Math.round(target) : 0;
    if (!t) return { target: 0, read: s.read, pct: 0, left: 0, message: 'No yearly goal set yet.' };
    var pct = clamp(Math.round(s.read / t * 100), 0, 100);
    var left = Math.max(0, t - s.read);
    return {
      target: t, read: s.read, pct: pct, left: left,
      message: left === 0 ? 'Goal met — ' + s.read + ' of ' + t + ' books.' : s.read + ' of ' + t + ' books · ' + left + ' to go.'
    };
  }

  function goalShort(g) {
    if (!g || !g.target) return 'No goal yet';
    return g.left === 0 ? 'Goal met' : g.left + ' to go';
  }

  function demo(today) {
    var y = String(today || '2026-12-29').slice(0, 4);
    return normalise([
      { title: 'The Pragmatic Programmer', author: 'Hunt & Thomas', pages: 352, page: 210, shelf: 'reading', rating: 4.5 },
      { title: 'Deep Work', author: 'Cal Newport', pages: 296, page: 296, shelf: 'read', rating: 4.5, finished: y + '-02-14' },
      { title: 'Why We Sleep', author: 'Matthew Walker', pages: 368, page: 368, shelf: 'read', rating: 4, finished: y + '-05-02' },
      { title: 'Atomic Habits', author: 'James Clear', pages: 320, page: 320, shelf: 'read', rating: 4.5, finished: y + '-08-19' },
      { title: 'The Design of Everyday Things', author: 'Don Norman', pages: 368, page: 0, shelf: 'want', rating: null },
      { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', pages: 499, page: 0, shelf: 'want', rating: null }
    ]);
  }

  return {
    SHELVES: SHELVES, SHELF_LABEL: SHELF_LABEL, progressPct: progressPct, normalise: normalise,
    add: add, setShelf: setShelf, setProgress: setProgress, rate: rate, note: note, addQuote: addQuote, removeQuote: removeQuote,
    byShelf: byShelf, stats: stats, goal: goal, goalShort: goalShort, demo: demo
  };
});
