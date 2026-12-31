import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const B = require('../src/lib/backup.js');

const TODAY = '2026-12-29';
const NOW = new Date('2026-12-29T22:00:00.000Z');

function defaults() {
  return {
    version: B.SCHEMA, dayKey: TODAY, onboarded: false,
    focus: [true, true, true, true], movePick: 'Push day', mood: 'steady',
    supps: [true, true, true, false], exercises: [true, true, true, true],
    screenLogged: false, screenTodayMin: 138, curfew: true,
    light: false, reviewOpen: false, reviewIndex: 0, savedReviews: {},
    wind: [false, false, false], foodVariant: 0, foodOrderOpen: false,
    sleepPlan: { bedtimeMin: 1380, wakeMin: 390 },
    excuses: [], notes: {}, checkins: {}, spend: [], decks: [],
    reviewLog: [], studyDone: false, theme: null, sessions: [],
    routines: [], routineTemplate: null, autoTime: false, foodFridge: false,
    sessionDraft: null, medals: [], runs: [], foodCooked: {},
    foodWeekShift: 0, foodQuery: '', foodSlot: 'all', foodCanMake: false,
    foodBought: {}, foodPantry: [], rests: [], sound: true, dayTemp: false,
    miles: { byDay: {}, total: 0, week: 0, claimed: false }, habits: [],
    health: null, word: { date: '', pick: null }, learned: {},
    flow: { enabled: true, strictness: 'full', vocab: [] }, dayNote: '',
    tasks: [], waterMl: 0, partner: { code: '', linked: '' },
    testDay: { date: '2027-01-17', result: null }, billSaved: 0,
    water: [], quietMin: 0, courses: {}, tomorrow: null, aiKey: ''
  };
}

function fullState() {
  return {
    version: B.SCHEMA,
    dayKey: TODAY,
    onboarded: true,
    focus: [false, true, false, true],
    movePick: 'Leg day',
    mood: 'bright',
    supps: [false, false, true, true],
    exercises: [false, true, false, true],
    screenLogged: true,
    screenTodayMin: 187,
    curfew: false,
    light: true,
    reviewOpen: true,
    reviewIndex: 2,
    savedReviews: { '2026-12-28': { at: '2026-12-28T21:05:00.000Z', rating: 4, note: 'curfew held' } },
    wind: [true, false, true],
    foodVariant: 1,
    foodOrderOpen: true,
    sleepPlan: { bedtimeMin: 1335, wakeMin: 375 },
    excuses: [{ date: '2026-12-27', text: 'i barely slept', real: false }],
    notes: { '2026-12-29': 'Slept through.', '2026-12-28': 'Walked 25 min.' },
    checkins: { '2026-12-28': { happened: 'stood by the window', assuming: 'it was too cold', alternative: 'walked', next: 'shoes by the door', prediction: '80%', probability: 73, checkDate: '2027-01-04', done: true } },
    spend: [{ date: '2026-12-29', merchant: 'Cafe', category: 'Food', amount: 4.5 }],
    decks: [{ id: 'bio', name: 'Biology', cards: [{ id: 'c1', front: 'Question', back: 'Answer' }] }],
    reviewLog: [{ date: '2026-12-29', deckId: 'bio', cardId: 'c1', grade: 4 }],
    studyDone: true,
    theme: 'forest',
    sessions: [{ id: 's1', date: '2026-12-29', kind: 'push', minutes: 35, note: 'felt strong' }],
    routines: [{ id: 'r1', name: 'Morning', steps: ['walk', 'light'], days: [1, 2, 3, 4, 5] }],
    routineTemplate: 'travel',
    autoTime: true,
    foodFridge: true,
    sessionDraft: { kind: 'push', startedAt: '2026-12-29T18:00:00.000Z' },
    medals: [{ id: 'm1', name: '30-day streak', date: '2026-12-29' }],
    runs: [{ id: 'run1', date: '2026-12-29', km: 5.2, seconds: 1640 }],
    foodCooked: { '2026-12-29': ['oats', 'lentils'] },
    foodWeekShift: 1,
    foodQuery: 'oats',
    foodSlot: 'dinner',
    foodCanMake: true,
    foodBought: { eggs: 2, spinach: 1 },
    foodPantry: ['eggs', 'lentils'],
    rests: [{ date: '2026-12-29', minutes: 18 }],
    sound: false,
    dayTemp: true,
    miles: { byDay: { '2026-12-29': 5.2 }, total: 11.4, week: 7.1, claimed: true },
    habits: [{ id: 'h1', name: 'Morning walk', schedule: 5, createdAt: '2026-12-01' }],
    health: { steps: 8421, restingHr: 54, weightKg: 72.4 },
    word: { date: '2026-12-29', pick: 'lucid' },
    learned: { lucid: { date: '2026-12-29', uses: 2 } },
    flow: { enabled: false, strictness: 'light', vocab: ['lucid', 'tacit'] },
    dayNote: 'Strong day — bench felt light.',
    tasks: [{ id: 't1', text: 'Book bloods', done: false, due: '2026-12-31' }],
    waterMl: 1750,
    partner: { code: 'ROVER-7', linked: 'FRIEND-3' },
    testDay: { date: '2027-01-17', result: 8 },
    billSaved: 12.5,
    water: [{ date: '2026-12-29', ml: 1750, goal: 2000 }],
    quietMin: 35,
    courses: { systems: { step: 3, done: [1, 2] } },
    tomorrow: { top: 3, note: 'Gym at 07:10' },
    aiKey: 'demo-key-value'
  };
}

test('backup: every field of every entity survives export -> wipe -> import', () => {
  const state = fullState();
  assert.deepEqual(Object.keys(state).sort(), Object.keys(defaults()).sort());

  const text = B.stringify(state, NOW);
  const doc = JSON.parse(text);
  assert.equal(doc.format, 'dayward.v1');
  assert.equal(doc.schema, B.SCHEMA);
  assert.equal(doc.exportedAt, '2026-12-29T22:00:00.000Z');
  assert.deepEqual(doc.state, state);

  const base = defaults();
  const restored = B.read(text, base, TODAY);
  assert.equal(restored.kind, 'full');
  assert.equal(restored.from, B.SCHEMA);
  assert.equal(restored.migrated, false);

  Object.keys(state).forEach((key) => {
    assert.deepEqual(restored.state[key], state[key], key + ' changed through export -> import');
  });
  assert.deepEqual(Object.keys(restored.state).sort(), Object.keys(state).sort());
  assert.deepEqual(restored.state, state);
  assert.equal(B.stringify(restored.state, NOW), text);
});

test('backup: a full document restores over a wiped state with no field left at its default', () => {
  const state = fullState();
  const wiped = defaults();
  const doc = JSON.parse(B.stringify(state, NOW));
  const restored = B.adopt(doc, wiped, TODAY).state;
  assert.notDeepEqual(restored, wiped);
  Object.keys(wiped).forEach((key) => {
    if (key === 'version' || key === 'dayKey') return;
    assert.notDeepEqual(restored[key], wiped[key], key + ' stayed at its wiped default');
  });
  assert.deepEqual(restored, state);
});

test('backup: settings-only document round-trips every preference key', () => {
  const state = Object.assign(fullState(), { cleanupDays: 14, cleanupStrict: true, autoTimeMode: 'sunset' });
  const expected = { theme: 'forest', light: true, cleanupDays: 14, cleanupStrict: true, autoTime: true, autoTimeMode: 'sunset' };
  const doc = B.serializeSettings(state, NOW);
  assert.equal(doc.kind, 'settings');
  assert.deepEqual(doc.settings, expected);

  const adopted = B.read(JSON.stringify(doc), defaults(), TODAY);
  assert.equal(adopted.kind, 'settings');
  assert.deepEqual(adopted.settings, expected);

  const merged = B.mergeSettings(defaults(), adopted.settings);
  Object.keys(expected).forEach((key) => {
    assert.deepEqual(merged[key], expected[key], key + ' did not merge');
  });
  assert.equal(merged.dayKey, TODAY);
  assert.equal(merged.mood, 'steady');
});

test('backup: nested objects and arrays keep their types and order', () => {
  const state = fullState();
  const restored = B.read(B.stringify(state, NOW), defaults(), TODAY).state;
  assert.deepEqual(restored.focus, [false, true, false, true]);
  assert.deepEqual(restored.wind, [true, false, true]);
  assert.deepEqual(restored.sleepPlan, { bedtimeMin: 1335, wakeMin: 375 });
  assert.equal(Object.keys(restored.checkins['2026-12-28']).length, 8);
  assert.equal(restored.checkins['2026-12-28'].probability, 73);
  assert.equal(restored.checkins['2026-12-28'].done, true);
  assert.deepEqual(restored.miles, { byDay: { '2026-12-29': 5.2 }, total: 11.4, week: 7.1, claimed: true });
  assert.deepEqual(restored.flow.vocab, ['lucid', 'tacit']);
  assert.equal(restored.sound, false);
  assert.equal(restored.onboarded, true);
  assert.equal(restored.billSaved, 12.5);
});
