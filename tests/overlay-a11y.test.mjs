import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const css = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('overlay a11y: global focus-visible ring is defined', () => {
  assert.ok(css.includes(':focus-visible{outline:2px solid var(--sun)'), 'global focus-visible outline on every control');
});

test('overlay a11y: overlay buttons keep their focus ring', () => {
  for (const cls of ['ask-close', 'ask-chip', 'ask-send']) {
    assert.ok(css.includes('.' + cls + ':focus-visible{'), cls + ' has its own focus-visible ring');
  }
});

test('overlay a11y: no raw numeric z-index values left in styles', () => {
  assert.equal((css.match(/z-index\s*:\s*-?\d/g) || []).length, 0, 'z-index values must use the --z-* tokens');
});

test('overlay a11y: the focus helper is loaded and installed', () => {
  assert.ok(html.includes('./src/lib/focus.js'), 'focus.js script tag present');
  assert.ok(html.includes('DaywardFocus.install(document)'), 'focus trap installed on load');
});
