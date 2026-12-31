/*
 * Reading tracker — pure logic for the book shelf: progress, page maths, finish and stats.
 * State lives in dayward.v1 as `books`: [{ id, title, author, total, page, status, added, finished }].
 * status is 'reading' | 'want' | 'finished'. Dates are ISO day strings (YYYY-MM-DD), never Date objects.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardBooks = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STATUS = [
    { key: 'reading', label: 'Reading' },
    { key: 'want', label: 'Want to read' },
    { key: 'finished', label: 'Finished' }
  ];
  var MAX_BOOKS = 200;
  var MAX_PAGES = 5000;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function isIso(d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d)); }
  function statusOf(key) { return key === 'finished' || key === 'want' ? key : 'reading'; }
  function statusLabel(key) {
    var k = statusOf(key);
    for (var i = 0; i < STATUS.length; i++) if (STATUS[i].key === k) return STATUS[i].label;
    return 'Reading';
  }
  function fmtPages(n) {
    return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return '';
    var mi = parseInt(m[2], 10) - 1;
    if (mi < 0 || mi > 11) return '';
    return parseInt(m[3], 10) + ' ' + MONTHS[mi] + ' ' + m[1];
  }

  function cleanBook(b) {
    if (!b || typeof b !== 'object') return null;
    var title = String(b.title == null ? '' : b.title).trim().slice(0, 80);
    if (!title) return null;
    var total = Math.round(Number(b.total));
    if (!Number.isFinite(total)) total = 1;
    total = clamp(total, 1, MAX_PAGES);
    var status = statusOf(b.status);
    var page = Math.round(Number(b.page));
    if (!Number.isFinite(page)) page = 0;
    page = clamp(page, 0, total);
    if (status === 'finished') page = total;
    return {
      id: typeof b.id === 'string' ? b.id.trim().slice(0, 40) : '',
      title: title,
      author: String(b.author == null ? '' : b.author).trim().slice(0, 60),
      total: total,
      page: page,
      status: status,
      added: isIso(b.added) ? String(b.added) : '',
      finished: status === 'finished' && isIso(b.finished) ? String(b.finished) : null
    };
  }

  function nextId(books) {
    var max = 0;
    (books || []).forEach(function (b) {
      var m = /^b(\d+)$/.exec((b && b.id) || '');
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return 'b' + (max + 1);
  }

  function normalise(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    list.forEach(function (raw) {
      if (out.length >= MAX_BOOKS) return;
      var b = cleanBook(raw);
      if (!b) return;
      if (!b.id || out.some(function (o) { return o.id === b.id; })) b.id = nextId(out);
      out.push(b);
    });
    return out;
  }

  function pct(book) {
    if (!book || !book.total) return 0;
    if (book.status === 'finished') return 100;
    return clamp(Math.round(book.page / book.total * 100), 0, 100);
  }

  function pagesLeft(book) {
    if (!book || book.status === 'finished') return 0;
    return Math.max(0, book.total - book.page);
  }

  function progress(book) {
    return {
      pct: pct(book),
      left: pagesLeft(book),
      page: book && Number.isFinite(book.page) ? book.page : 0,
      total: book && Number.isFinite(book.total) ? book.total : 0
    };
  }

  function addBook(books, input, today) {
    var list = (books || []).slice();
    var src = input || {};
    if (list.length >= MAX_BOOKS) return { ok: false, error: 'The shelf holds 200 books — remove one first.', books: list };
    var title = String(src.title == null ? '' : src.title).trim().slice(0, 80);
    if (!title) return { ok: false, error: 'Add a title.', books: list };
    var total = Math.round(Number(src.total));
    if (!Number.isFinite(total) || total < 1) return { ok: false, error: 'Total pages must be 1 or more.', books: list };
    total = clamp(total, 1, MAX_PAGES);
    var status = statusOf(src.status);
    var page = status === 'finished' ? total : clamp(Math.round(Number(src.page) || 0), 0, total);
    var book = {
      id: nextId(list),
      title: title,
      author: String(src.author == null ? '' : src.author).trim().slice(0, 60),
      total: total,
      page: page,
      status: status,
      added: isIso(today) ? String(today) : '',
      finished: status === 'finished' && isIso(today) ? String(today) : null
    };
    list.push(book);
    return { ok: true, books: list, book: book };
  }

  function withBook(books, id, fn) {
    var changed = false;
    var next = (books || []).map(function (b) {
      if (!b || b.id !== id) return b;
      changed = true;
      var copy = {};
      for (var k in b) if (Object.prototype.hasOwnProperty.call(b, k)) copy[k] = b[k];
      fn(copy);
      return copy;
    });
    return changed ? next : (books || []).slice();
  }

  function setPage(books, id, page) {
    var v = Math.round(Number(page));
    if (!Number.isFinite(v)) return (books || []).slice();
    return withBook(books, id, function (b) {
      b.page = clamp(v, 0, b.total);
      if (b.status === 'finished' && b.page < b.total) { b.status = 'reading'; b.finished = null; }
    });
  }

  function start(books, id) {
    return withBook(books, id, function (b) {
      if (b.status === 'want') b.status = 'reading';
    });
  }

  function finish(books, id, today) {
    return withBook(books, id, function (b) {
      b.status = 'finished';
      b.page = b.total;
      b.finished = isIso(today) ? String(today) : (b.finished || null);
    });
  }

  function remove(books, id) {
    var list = (books || []).slice();
    var next = list.filter(function (b) { return !b || b.id !== id; });
    return next.length === list.length ? list : next;
  }

  function order(books) {
    var rank = { reading: 0, want: 1, finished: 2 };
    return (books || []).slice().sort(function (a, b) {
      var d = rank[statusOf(a && a.status)] - rank[statusOf(b && b.status)];
      if (d) return d;
      if (a.status === 'finished' && b.status === 'finished') {
        return String(b.finished || '').localeCompare(String(a.finished || ''));
      }
      return 0;
    });
  }

  function stats(books, year) {
    var list = Array.isArray(books) ? books : [];
    var y = year ? String(year) : '';
    var out = { total: list.length, reading: 0, want: 0, finished: 0, finishedYear: 0, pages: 0, pagesYear: 0 };
    list.forEach(function (b) {
      var st = statusOf(b && b.status);
      var total = b && Number.isFinite(b.total) ? b.total : 0;
      var page = b && Number.isFinite(b.page) ? b.page : 0;
      if (st === 'reading') out.reading++;
      else if (st === 'want') out.want++;
      if (st === 'finished') {
        out.finished++;
        if (y && String(b.finished || '').indexOf(y + '-') === 0) { out.finishedYear++; out.pagesYear += total; }
      }
      out.pages += st === 'finished' ? total : (st === 'reading' ? page : 0);
    });
    return out;
  }

  return {
    STATUS: STATUS, MAX_BOOKS: MAX_BOOKS, MAX_PAGES: MAX_PAGES,
    statusOf: statusOf, statusLabel: statusLabel, fmtPages: fmtPages, fmtDate: fmtDate,
    cleanBook: cleanBook, nextId: nextId, normalise: normalise, pct: pct, pagesLeft: pagesLeft,
    progress: progress, addBook: addBook, setPage: setPage, start: start, finish: finish,
    remove: remove, order: order, stats: stats
  };
});
