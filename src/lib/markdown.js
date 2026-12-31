/*
 * Safe markdown for Dayward notes: marked renders, DOMPurify sanitises.
 * Pure helper only — app.js passes the vendored browser globals (window.marked,
 * window.DOMPurify); Node tests inject stubs. If DOMPurify is missing the text
 * is escaped, never rendered raw.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMarkdown = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SANITIZE_CONFIG = {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'del', 's', 'code', 'pre', 'blockquote',
      'ul', 'ol', 'li', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'span',
      'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    ALLOWED_ATTR: ['href', 'title', 'rel', 'target', 'colspan', 'rowspan', 'align', 'start'],
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button',
      'textarea', 'select', 'option', 'svg', 'math', 'link', 'meta', 'base'],
    FORBID_ATTR: ['style', 'src', 'srcset', 'id', 'name', 'formaction', 'action', 'poster', 'xlink:href'],
    ALLOW_DATA_ATTR: false,
    ALLOW_UNKNOWN_PROTOCOLS: false
  };

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function depsOf(env) {
    var src = env || (typeof window !== 'undefined' ? window : null);
    if (!src) return { marked: null, DOMPurify: null };
    return { marked: src.marked || null, DOMPurify: src.DOMPurify || null };
  }

  function safeHtml(html, env, plain) {
    var d = depsOf(env);
    if (!d.DOMPurify || typeof d.DOMPurify.sanitize !== 'function') {
      return escapeHtml(plain).replace(/\n/g, '<br>');
    }
    try {
      var clean = d.DOMPurify.sanitize(html, SANITIZE_CONFIG);
      return typeof clean === 'string' ? clean : '';
    } catch (e) {
      return escapeHtml(plain).replace(/\n/g, '<br>');
    }
  }

  function render(text, env) {
    var src = String(text == null ? '' : text);
    if (!src.trim()) return '';
    var d = depsOf(env);
    if (!d.marked || typeof d.marked.parse !== 'function') {
      return escapeHtml(src).replace(/\n/g, '<br>');
    }
    var html;
    try { html = d.marked.parse(src, { async: false, gfm: true, breaks: false }); }
    catch (e) { return escapeHtml(src).replace(/\n/g, '<br>'); }
    return safeHtml(typeof html === 'string' ? html : '', env, src);
  }

  function renderInline(text, env) {
    var src = String(text == null ? '' : text);
    if (!src.trim()) return '';
    var d = depsOf(env);
    if (!d.marked || typeof d.marked.parseInline !== 'function') return render(text, env);
    var html;
    try { html = d.marked.parseInline(src, { async: false, gfm: true, breaks: false }); }
    catch (e) { return escapeHtml(src).replace(/\n/g, '<br>'); }
    return safeHtml(typeof html === 'string' ? html : '', env, src);
  }

  return {
    SANITIZE_CONFIG: SANITIZE_CONFIG,
    escapeHtml: escapeHtml,
    render: render,
    renderInline: renderInline
  };
});
