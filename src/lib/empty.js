/*
 * Dayward empty states — one shared shape for every list that can be empty
 * once the sample data is gone. Pure UMD, no DOM: the app renders html(key).
 * Each view is a line of copy and ONE primary action; the action's `go` key
 * is dispatched by app.js (emptyAction).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardEmpty = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VIEWS = {
    tasks:      { line: 'Nothing on the list yet — write a task in your day note.', cta: 'Write a task', go: 'focus-note' },
    notes:      { line: 'No day notes yet — the first one takes a line.', cta: 'Add today\u2019s note', go: 'open-note' },
    noteSearch: { line: 'No note matches that search.', cta: 'Clear the search', go: 'clear-note-search' },
    spend:      { line: 'No spending logged yet — add your first.', cta: 'Add your first spend', go: 'focus-spend' },
    decks:      { line: 'No decks yet — load the sample set to start revising.', cta: 'Load sample decks', go: 'sample-decks' },
    food:       { line: 'Nothing matches those filters — widen the search.', cta: 'Clear the filters', go: 'clear-food' },
    cooked:     { line: 'Nothing cooked yet — pick a meal from this week.', cta: 'Open this week\u2019s meals', go: 'food-week' }
  };

  function count(v) {
    if (!v) return 0;
    if (Array.isArray(v)) return v.length;
    if (typeof v === 'object') return Object.keys(v).length;
    return 0;
  }

  var EMPTY = {
    tasks: function (s) { return count(s.tasks) === 0; },
    notes: function (s) { return count(s.notes) === 0; },
    noteSearch: function (s) { return count(s.notes) === 0; },
    spend: function (s) { return count(s.spend) === 0; },
    decks: function (s) { return count(s.decks) === 0; }
  };

  function isEmpty(key, state) {
    var f = EMPTY[key];
    return f ? !!f(state || {}) : false;
  }

  function html(key) {
    var v = VIEWS[key];
    if (!v) return '';
    return '<div class="empty" data-empty="' + key + '">' +
      '<span class="empty-stub" aria-hidden="true"><i></i></span>' +
      '<p class="empty-line">' + v.line + '</p>' +
      '<button type="button" class="empty-cta" data-empty-go="' + v.go + '">' + v.cta + '</button>' +
    '</div>';
  }

  function render(key, state) { return isEmpty(key, state) ? html(key) : ''; }

  return { views: VIEWS, isEmpty: isEmpty, html: html, render: render, count: count };
});
