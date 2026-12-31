/*
 * Note mark & search — ported from Joplin (MIT, laurent22/joplin),
 * packages/lib/services/search/filterParser.ts.
 * Gives the note sheet and Year log: quoted-phrase search with title:/body:/tag:/date:
 * filters and -negation (Joplin's tokeniser), a safe markdown subset for rendering a
 * note, #tag extraction, and a newest-first note history list.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardNoteMark = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var FILTERS = ['title', 'body', 'tag', 'date'];

  function makeTerm(name, value) {
    if (name.charAt(0) === '-') return { name: name.slice(1).toLowerCase(), value: value, negated: true };
    return { name: name.toLowerCase(), value: value, negated: false };
  }

  function quoted(s) { return s.charAt(0) === '"' && s.charAt(s.length - 1) === '"'; }
  function trimQuotes(s) { return s.charAt(0) === '"' ? s.slice(1, -1) : s; }

  function getTerms(query) {
    var terms = [], inQuote = false, inTerm = false, col = '_', term = '';
    for (var i = 0; i < query.length; i++) {
      var c = query.charAt(i);
      if (c === '"') {
        term += c;
        if (inQuote) { terms.push(makeTerm(col, term)); term = ''; col = '_'; inQuote = false; }
        else inQuote = true;
        continue;
      }
      if (c === ' ' && !inQuote) {
        inTerm = false;
        if (!term) continue;
        terms.push(makeTerm(col, term)); col = '_'; term = '';
        continue;
      }
      if (c === ':' && !inQuote && !inTerm) {
        var nm = term.toLowerCase();
        var bare = nm.charAt(0) === '-' ? nm.slice(1) : nm;
        if (FILTERS.indexOf(bare) !== -1) { col = nm; term = ''; inTerm = true; continue; }
      }
      term += c;
    }
    if (inQuote) term += '"';
    if (term) terms.push(makeTerm(col, term));
    return terms;
  }

  function parseQuery(query) {
    var out = [];
    getTerms(String(query == null ? '' : query).trim()).forEach(function (t) {
      if (t.name !== '_') {
        if (FILTERS.indexOf(t.name) === -1) return;
        if (t.name === 'title' || t.name === 'body' || t.name === 'tag') {
          trimQuotes(t.value).split(/[\s\-_]+/).forEach(function (part) {
            if (part) out.push({ name: t.name, value: part.toLowerCase(), negated: t.negated, wildcard: part.indexOf('*') >= 0 });
          });
        } else {
          out.push({ name: t.name, value: trimQuotes(t.value).toLowerCase(), negated: t.negated, wildcard: false });
        }
      } else if (t.value.charAt(0) === '-') {
        out.push({ name: 'text', value: trimQuotes(t.value.slice(1)).toLowerCase(), negated: true, quoted: quoted(t.value), wildcard: t.value.indexOf('*') >= 0 });
      } else {
        out.push({ name: 'text', value: trimQuotes(t.value).toLowerCase(), negated: false, quoted: quoted(t.value), wildcard: t.value.indexOf('*') >= 0 });
      }
    });
    return out;
  }

  function tagsOf(text) {
    var out = [], re = /(^|\s)#([a-z0-9][a-z0-9_-]*)/gi, m, s = String(text == null ? '' : text);
    while ((m = re.exec(s))) {
      var t = m[2].toLowerCase();
      if (out.indexOf(t) === -1) out.push(t);
    }
    return out;
  }

  function allTags(notes) {
    var seen = {};
    (notes || []).forEach(function (n) {
      tagsOf(n && n.text).forEach(function (t) { seen[t] = (seen[t] || 0) + 1; });
    });
    return Object.keys(seen).sort().map(function (t) { return { tag: t, count: seen[t] }; });
  }

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function matchTerm(term, hay) {
    if (!term.value) return true;
    if (term.wildcard) {
      var pat = term.value.split('*').map(escapeRe).join('.*');
      return new RegExp(pat, 'i').test(hay);
    }
    return hay.indexOf(term.value) !== -1;
  }

  function snippet(text, terms) {
    var s = String(text == null ? '' : text);
    var words = terms.filter(function (t) { return t.name === 'text' && !t.negated && t.value; });
    var at = -1;
    for (var i = 0; i < words.length && at === -1; i++) at = s.toLowerCase().indexOf(words[i].value);
    if (at < 0) return s.slice(0, 90);
    var from = Math.max(0, at - 30);
    return (from ? '…' : '') + s.slice(from, from + 90);
  }

  function search(query, notes, checkins) {
    var terms = parseQuery(query);
    if (!terms.length) return [];
    var items = [];
    (notes || []).forEach(function (n) {
      if (!n) return;
      items.push({ id: n.id || n.date || '', date: n.date || '', kind: 'note', title: String(n.title || ''), text: String(n.text || '') });
    });
    (checkins || []).forEach(function (c) {
      if (!c) return;
      items.push({ id: c.id || c.date || '', date: c.date || '', kind: 'checkin', title: String(c.title || ''), text: String(c.text || '') });
    });
    var out = [];
    items.forEach(function (it) {
      var tags = tagsOf(it.text).join(' ');
      var body = (it.title + ' ' + it.text + ' ' + tags).toLowerCase();
      var first = it.text.split('\n')[0].toLowerCase();
      var title = (it.title + ' ' + first).toLowerCase();
      var ok = terms.every(function (t) {
        var hay;
        if (t.name === 'tag') hay = tags;
        else if (t.name === 'title') hay = title;
        else if (t.name === 'body') hay = it.text.toLowerCase();
        else if (t.name === 'date') hay = it.date;
        else hay = body;
        var hit = matchTerm(t, hay);
        return t.negated ? !hit : hit;
      });
      if (ok) out.push({ id: it.id, date: it.date, kind: it.kind, tags: tagsOf(it.text), snippet: snippet(it.text, terms) });
    });
    out.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    return out;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function inline(s) {
    var x = esc(s);
    x = x.replace(/`([^`]+)`/g, '<code>$1</code>');
    x = x.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener noreferrer">$1</a>');
    x = x.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    x = x.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    return x;
  }

  function markdown(text) {
    var lines = String(text == null ? '' : text).replace(/\r/g, '').split('\n');
    var out = [], list = null;
    function closeList() { if (list) { out.push('</' + list + '>'); list = null; } }
    lines.forEach(function (line) {
      var m;
      if ((m = /^(#{1,4})\s+(.*)$/.exec(line))) { closeList(); out.push('<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>'); return; }
      if ((m = /^\s*[-*]\s+(.*)$/.exec(line))) {
        if (list !== 'ul') { closeList(); out.push('<ul>'); list = 'ul'; }
        out.push('<li>' + inline(m[1]) + '</li>'); return;
      }
      if ((m = /^\s*\d+\.\s+(.*)$/.exec(line))) {
        if (list !== 'ol') { closeList(); out.push('<ol>'); list = 'ol'; }
        out.push('<li>' + inline(m[1]) + '</li>'); return;
      }
      if (!line.trim()) { closeList(); return; }
      closeList();
      out.push('<p>' + inline(line) + '</p>');
    });
    closeList();
    return out.join('');
  }

  function history(entries) {
    return (entries || []).filter(function (e) { return e && e.date; }).map(function (e) {
      var t = String(e.text == null ? '' : e.text);
      return { date: e.date, chars: t.length, words: t.trim() ? t.trim().split(/\s+/).length : 0, preview: t.replace(/\s+/g, ' ').slice(0, 80) };
    }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }

  return {
    FILTERS: FILTERS,
    parseQuery: parseQuery,
    tagsOf: tagsOf,
    allTags: allTags,
    search: search,
    markdown: markdown,
    history: history,
    escapeHtml: esc
  };
});
