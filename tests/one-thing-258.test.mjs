import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
const a = html.indexOf('data-screen="screen"');
const b = html.indexOf('data-screen="sleep"');
const screenHtml = html.slice(a, b);

test('one-thing-258: Screen secondary content sits inside a single closed details row', () => {
  const open = screenHtml.indexOf('<details class="more-row" id="screenMoreRow">');
  const close = screenHtml.indexOf('</details>');
  assert.ok(open > 0 && close > open, 'details row present');
  const inner = screenHtml.slice(open, close);
  for (const id of ['appRings', 'appLegend', 'curfewSwitch', 'screenBars', 'screenInsight', 'screenMore']) {
    assert.ok(inner.includes('id="' + id + '"'), id + ' stays mounted inside the fold');
  }
  assert.ok(!/<details[^>]*open/.test(screenHtml), 'the row starts closed — one main thing above the fold');
});

test('one-thing-258: the main number and cap stay outside the fold', () => {
  const open = screenHtml.indexOf('<details class="more-row" id="screenMoreRow">');
  const head = screenHtml.slice(0, open);
  for (const id of ['screenBig', 'screenSub', 'capbar', 'capFill', 'screenMinus', 'screenPlus']) {
    assert.ok(head.includes('id="' + id + '"'), id + ' is above the fold');
  }
});

test('one-thing-258: quiet-row CSS block is present', () => {
  assert.ok(css.includes('/* one-thing-258'), 'css guard block present');
});
