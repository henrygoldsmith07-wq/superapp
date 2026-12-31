import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../src/lib/empty.js');

test('empty: predicates flag only truly empty lists', () => {
  assert.equal(E.isEmpty('tasks', { tasks: [] }), true);
  assert.equal(E.isEmpty('tasks', { tasks: [{ text: 'x', done: false }] }), false);
  assert.equal(E.isEmpty('spend', { spend: [] }), true);
  assert.equal(E.isEmpty('spend', { spend: [{ amount: 100 }] }), false);
  assert.equal(E.isEmpty('decks', { decks: [] }), true);
  assert.equal(E.isEmpty('decks', { decks: [{ name: 'd', cards: [] }] }), false);
  assert.equal(E.isEmpty('notes', { notes: {} }), true);
  assert.equal(E.isEmpty('notes', { notes: { '2026-12-29': 'hi' } }), false);
  assert.equal(E.isEmpty('noteSearch', { notes: {} }), true);
  assert.equal(E.isEmpty('bogus', {}), false);
});

test('empty: every view carries one line, one action and one component', () => {
  Object.keys(E.views).forEach((k) => {
    const v = E.views[k];
    assert.ok(v.line && v.cta && v.go, k);
    const html = E.html(k);
    assert.ok(html.includes('class="empty"'), k + ' renders the shared component');
    assert.ok(html.includes('data-empty="' + k + '"'), k + ' names its view');
    assert.ok(html.includes('data-empty-go="' + v.go + '"'), k + ' wires its action');
    assert.equal((html.match(/<button/g) || []).length, 1, k + ' has exactly one primary action');
  });
  assert.equal(E.html('nope'), '');
});

test('empty: computed from state, shown only when the list is blank', () => {
  const blank = { tasks: [], notes: {}, spend: [], decks: [] };
  const full = { tasks: [{ text: 'x' }], notes: { '2026-12-29': 'x' }, spend: [{ amount: 1 }], decks: [{ name: 'd', cards: [] }] };
  assert.equal(E.render('tasks', blank), E.html('tasks'));
  assert.equal(E.render('tasks', full), '');
  assert.equal(E.render('spend', blank), E.html('spend'));
  assert.equal(E.render('spend', full), '');
  assert.equal(E.render('decks', blank), E.html('decks'));
  assert.equal(E.render('decks', full), '');
  assert.equal(E.render('notes', blank), E.html('notes'));
  assert.equal(E.render('notes', full), '');
});
