import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const X = require('../src/lib/excuse.js');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(root, p), 'utf8');

const HYPE = /\b(unlock|unleash|elevate|seamless|supercharge|game[- ]?changer|let's|oops|crush it|next level|level up|dive in|you've got this)\b/i;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function visibleHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&mdash;/g, '\u2014')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');
}

test('copy lint: index.html visible copy has no exclamation mark, hype wording or emoji', () => {
  const text = visibleHtml(read('index.html'));
  assert.doesNotMatch(text, /!/, 'visible HTML copy has an exclamation mark');
  assert.doesNotMatch(text, HYPE, 'visible HTML copy has hype wording');
  assert.doesNotMatch(text, EMOJI, 'visible HTML copy has an emoji');
});

test('copy lint: app and lib user-facing strings avoid hype words', () => {
  const files = ['src/app.js', ...readdirSync(path.join(root, 'src/lib')).filter((f) => f.endsWith('.js')).map((f) => 'src/lib/' + f)];
  files.forEach((f) => {
    assert.doesNotMatch(read(f), /\b(unlock|unleash|seamless|supercharge)\b/i, f + ' has hype wording');
  });
});

test('copy lint: excuse replies stay on one line (<= 55 chars) and in voice', () => {
  const ctx = {
    sleepMin: 440, sleepTargetMin: 450, moveDone: true, moveTitle: 'Push day', volumeKg: 6830,
    screenMin: 138, capMin: 180, capLabel: '3h',
    supps: { creatine: true, d3: true, omega: true, mag: false }, magTime: '21:00', lights: '23:00'
  };
  const inputs = ['i barely slept', 'skipped the gym', 'was on my phone all day', 'forgot my magnesium',
    'i was too busy', 'i was hungover', 'i overslept', 'it was raining', 'my legs are sore', 'i feel sick',
    'cba today', 'no clean kit', 'stuck in traffic', 'friends came over', 'i was bored', 'i forgot',
    'rough day', 'i did it', 'blah blah', 'too early this morning', 'the kids kept me up', 'i am travelling',
    'chores all evening', 'no money for the gym', 'it is my rest day', 'i am starving', 'afternoon slump'];
  inputs.forEach((text) => {
    const res = X.check(text, ctx);
    assert.ok(res, text);
    assert.ok(res.fact.length <= 55, text + ' -> ' + res.fact.length + ' ' + res.fact);
    assert.doesNotMatch(res.fact, /!/);
  });
});
