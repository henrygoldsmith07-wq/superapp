/*
 * Saved for later — ported from wallabag (MIT, wallabag/wallabag):
 * article store with read/starred flags, tags, archive and a reading-time estimate.
 * An envelope shape borrowed from standardnotes/app (MIT) keeps every entry
 * self-describing (uuid, createdAt, updatedAt) so a future export stays stable.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardSaveLater = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var WORDS_PER_MIN = 200;

  function wording(text) {
    return String(text == null ? '' : text).trim();
  }

  function readingMinutes(text, wpm) {
    var t = wording(text);
    if (!t) return 0;
    var words = t.split(/\s+/).length;
    return Math.max(1, Math.round(words / (wpm || WORDS_PER_MIN)));
  }

  function readingLabel(min) {
    if (!min) return 'No text yet';
    return min < 1 ? 'Under a minute' : min + ' min read';
  }

  function cleanUrl(url) {
    var s = String(url == null ? '' : url).trim();
    if (!/^https?:\/\//i.test(s)) return '';
    return s.replace(/[?#]\s*$/, '');
  }

  function hostOf(url) {
    var m = /^https?:\/\/([^\/?#]+)/i.exec(String(url || ''));
    return m ? m[1].replace(/^www\./i, '') : '';
  }

  function tagsOf(list) {
    var out = [];
    (list || []).forEach(function (t) {
      var x = String(t || '').trim().toLowerCase().replace(/^#/, '');
      if (x && out.indexOf(x) === -1) out.push(x);
    });
    return out;
  }

  function normaliseItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var url = cleanUrl(raw.url);
    if (!url) return null;
    var text = wording(raw.text || raw.content || '');
    var created = Number.isFinite(raw.createdAt) ? raw.createdAt : 0;
    return {
      uuid: String(raw.uuid || ('sl-' + Math.abs(hash(url + created)).toString(36))),
      url: url,
      title: String(raw.title || '').trim() || hostOf(url) || 'Untitled',
      text: text,
      createdAt: created,
      updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : created,
      read: raw.read === true,
      starred: raw.starred === true,
      archived: raw.archived === true,
      tags: tagsOf(raw.tags)
    };
  }

  function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h;
  }

  function normalise(list) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (raw) {
      var it = normaliseItem(raw);
      if (!it || seen[it.url]) return;
      seen[it.url] = true;
      out.push(it);
    });
    return out;
  }

  function add(list, article, now) {
    var items = normalise(list);
    var raw = article || {};
    var url = cleanUrl(raw.url);
    if (!url) return { items: items, added: false, reason: 'bad-url' };
    if (items.some(function (i) { return i.url === url; })) return { items: items, added: false, reason: 'duplicate' };
    var at = Number.isFinite(now) ? now : Date.now();
    var it = normaliseItem(Object.assign({}, raw, { url: url, createdAt: at, updatedAt: at }));
    items.push(it);
    return { items: items, added: true, item: it };
  }

  function update(list, uuid, patch, now) {
    var at = Number.isFinite(now) ? now : Date.now();
    return (list || []).map(function (it) {
      if (it.uuid !== uuid) return it;
      var next = Object.assign({}, it, patch || {}, { updatedAt: at });
      if (patch && patch.tags) next.tags = tagsOf(patch.tags);
      return next;
    });
  }

  function remove(list, uuid) {
    return (list || []).filter(function (it) { return it.uuid !== uuid; });
  }

  function archive(list, uuid) { return update(list, uuid, { archived: true, read: true }); }
  function unarchive(list, uuid) { return update(list, uuid, { archived: false }); }
  function toggleRead(list, uuid) {
    var it = (list || []).filter(function (x) { return x.uuid === uuid; })[0];
    return it ? update(list, uuid, { read: !it.read }) : (list || []);
  }
  function toggleStar(list, uuid) {
    var it = (list || []).filter(function (x) { return x.uuid === uuid; })[0];
    return it ? update(list, uuid, { starred: !it.starred }) : (list || []);
  }

  function matches(it, filter, tag) {
    if (tag && it.tags.indexOf(String(tag).toLowerCase()) === -1) return false;
    if (filter === 'unread') return !it.read && !it.archived;
    if (filter === 'archived') return it.archived;
    if (filter === 'starred') return it.starred && !it.archived;
    if (filter === 'all') return true;
    return !it.archived;
  }

  function list(items, opts) {
    var o = opts || {};
    var rows = (items || []).filter(function (it) { return matches(it, o.filter || 'inbox', o.tag); });
    var sort = o.sort || 'newest';
    rows.sort(function (a, b) {
      if (sort === 'oldest') return a.createdAt - b.createdAt;
      if (sort === 'short') return readingMinutes(a.text) - readingMinutes(b.text) || b.createdAt - a.createdAt;
      return b.createdAt - a.createdAt;
    });
    return rows.map(function (it) {
      var min = readingMinutes(it.text);
      return {
        uuid: it.uuid, url: it.url, title: it.title, host: hostOf(it.url), tags: it.tags,
        read: it.read, starred: it.starred, archived: it.archived,
        minutes: min, readingLabel: readingLabel(min), createdAt: it.createdAt
      };
    });
  }

  function counts(items) {
    var c = { total: 0, unread: 0, archived: 0, starred: 0, minutes: 0 };
    (items || []).forEach(function (it) {
      c.total++;
      if (!it.read && !it.archived) c.unread++;
      if (it.archived) c.archived++;
      if (it.starred && !it.archived) c.starred++;
      if (!it.archived) c.minutes += readingMinutes(it.text);
    });
    return c;
  }

  function tags(items) {
    var seen = {};
    (items || []).forEach(function (it) { (it.tags || []).forEach(function (t) { seen[t] = (seen[t] || 0) + 1; }); });
    return Object.keys(seen).sort().map(function (t) { return { tag: t, count: seen[t] }; });
  }

  return {
    WORDS_PER_MIN: WORDS_PER_MIN,
    readingMinutes: readingMinutes,
    readingLabel: readingLabel,
    hostOf: hostOf,
    normalise: normalise,
    add: add,
    update: update,
    remove: remove,
    archive: archive,
    unarchive: unarchive,
    toggleRead: toggleRead,
    toggleStar: toggleStar,
    list: list,
    counts: counts,
    tags: tags
  };
});
