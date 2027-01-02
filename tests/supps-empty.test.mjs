import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

test('supps empty state: one line, one accent button that opens the existing nutrition sheet', () => {
  assert.match(html, /id="suppEmpty"[^>]*hidden/);
  assert.match(html, /No supplements yet — add what you take and Dayward will track the streak\./);
  assert.match(html, /id="suppAddEmpty"[^>]*type="button"[^>]*>Add supplement</);
  assert.match(app, /\$\('#suppAddEmpty'\)\) \$\('#suppAddEmpty'\)\.addEventListener\('click', function \(\) \{ var nb = \$\('#openNutrition'\); if \(nb\) nb\.click\(\); \}\);/);
});

test('supps empty state: shown only when the stack is empty, hero returns when a supplement exists', () => {
  assert.match(app, /suppEmptyEl\.hidden = D\.supps\.length > 0/);
  assert.match(app, /suppHeadEl\.hidden = D\.supps\.length === 0/);
  assert.match(css, /\.supp-empty-add\{[^}]*background:var\(--sun\)/);
});
