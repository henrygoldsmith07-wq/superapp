import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const css = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');

test('motion: spring tokens are defined once as the shared vocabulary', () => {
  for (const t of ['--spring', '--soft-spring', '--ease-out', '--dur-tap', '--dur-enter', '--dur-settle']) {
    assert.match(css, new RegExp(t.replace(/--/, '--') + ':\\s*[^;]+;'), `${t} is not defined`);
  }
});

test('motion: no raw spring/ease-out curves left in rules', () => {
  assert.equal((css.match(/cubic-bezier\(\.34,1\.56,\.64,1\)/g) || []).length, 1, 'spring curve appears outside the token block');
  assert.equal((css.match(/cubic-bezier\(\.2,\.7,\.2,1\)/g) || []).length, 1, 'ease-out curve appears outside the token block');
});

test('motion: the app actually uses the spring token', () => {
  assert.ok((css.match(/var\(--spring\)/g) || []).length > 100, 'spring token should drive the main transitions');
});

test('motion: prefers-reduced-motion collapses every animation and transition', () => {
  const block = css.slice(css.lastIndexOf('@media (prefers-reduced-motion:reduce)'));
  assert.match(block, /animation-duration:\.01ms!important/);
  assert.match(block, /transition-duration:\.01ms!important/);
});
