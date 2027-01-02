import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const B = require('../src/lib/backup.js');

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');

const base = {
  version: 3, dayKey: '2027-01-02', onboarded: true, focus: [true, true, true, true], movePick: 'push',
  mood: 'steady', supps: [false, false, false, false], exercises: [], screenLogged: false, screenTodayMin: 0,
  curfew: false, wind: [false, false, false], sleepPlan: { bedtimeMin: 1350, wakeMin: 420 },
  suppsOwn: [], moodLog: [], meals: {}
};

test('supps own stack: state carries the person\'s entries and the form + remove control exist', () => {
  assert.match(app, /suppsOwn: \[\]/);
  assert.match(app, /if \(Array\.isArray\(saved\.suppsOwn\)\)/);
  assert.match(app, /state\.suppsOwn\.push\(\{ name: nm/);
  assert.match(app, /save\('own supplement'\)/);
  assert.match(app, /data-supp-own-del/);
  for (const id of ['suppAddForm', 'suppAddName', 'suppAddDose', 'suppAddTime', 'suppAddSave', 'suppAddCancel']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing #' + id);
  }
  assert.match(html, /id="suppAddEmpty"[^>]*>Add supplement</);
});

test('supps own stack: hero returns with own entries, empty state only when nothing is left', () => {
  assert.match(app, /var totalSupps = D\.supps\.length \+ own\.length;/);
  assert.match(app, /suppEmptyEl\.hidden = totalSupps > 0/);
  assert.match(app, /suppHeadEl\.hidden = totalSupps === 0/);
  assert.ok(app.includes('state.suppsOwn.splice(oi, 1)'));
});

test('supps own stack: entries survive export and import (stringify -> read)', () => {
  const withOwn = Object.assign({}, base, { suppsOwn: [{ name: 'Vitamin D3', dose: '1000 IU', time: '08:00' }, { name: 'Creatine', dose: '5 g', time: '' }] });
  const text = B.stringify(withOwn, new Date('2027-01-02T00:00:00Z'));
  const back = B.read(text, base, '2027-01-02');
  assert.equal(back.kind, 'full');
  assert.deepEqual(back.state.suppsOwn, withOwn.suppsOwn);
  assert.notEqual(back.state.suppsOwn, withOwn.suppsOwn, 'import returns a fresh copy');
});
