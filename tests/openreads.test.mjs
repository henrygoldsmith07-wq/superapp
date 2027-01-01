import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const RD = require('../src/lib/openreads.js');

test('openreads: books carry an empty quotes list by default', () => {
  const list = RD.normalise([{ title: 'Deep Work', pages: 300 }]);
  assert.deepEqual(list[0].quotes, []);
});

test('openreads: addQuote appends one quote and ignores blanks and duplicates', () => {
  let list = RD.normalise([{ id: 'b1', title: 'Deep Work', pages: 300 }]);
  list = RD.addQuote(list, 'b1', '  Clarity about what matters  ');
  list = RD.addQuote(list, 'b1', '   ');
  list = RD.addQuote(list, 'b1', 'Clarity about what matters');
  assert.deepEqual(list[0].quotes, ['Clarity about what matters']);
  list = RD.addQuote(list, 'b1', 'Attention residue');
  assert.equal(list[0].quotes.length, 2);
});

test('openreads: addQuote caps the quote length and count', () => {
  let list = RD.normalise([{ id: 'b1', title: 'Book' }]);
  list = RD.addQuote(list, 'b1', 'x'.repeat(400));
  assert.equal(list[0].quotes[0].length, 280);
  for (let i = 0; i < 30; i++) list = RD.addQuote(list, 'b1', 'quote ' + i);
  assert.equal(list[0].quotes.length, 20);
});

test('openreads: removeQuote deletes by index and leaves other books alone', () => {
  let list = RD.normalise([{ id: 'b1', title: 'One' }, { id: 'b2', title: 'Two' }]);
  list = RD.addQuote(list, 'b1', 'first');
  list = RD.addQuote(list, 'b1', 'second');
  list = RD.addQuote(list, 'b2', 'other');
  list = RD.removeQuote(list, 'b1', 0);
  assert.deepEqual(list[0].quotes, ['second']);
  assert.deepEqual(list[1].quotes, ['other']);
});

test('openreads: note saves on the right book and is trimmed to 400 characters', () => {
  let list = RD.normalise([{ id: 'b1', title: 'One' }]);
  list = RD.note(list, 'b1', 'n'.repeat(500));
  assert.equal(list[0].note.length, 400);
  list = RD.note(list, 'b1', 'Check chapter 3');
  assert.equal(list[0].note, 'Check chapter 3');
});
