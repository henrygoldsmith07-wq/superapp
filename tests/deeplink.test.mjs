import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const DL = require(join(root, 'src/lib/deeplink.js'));

test('deeplink: dayward:// scheme maps to the tab', () => {
  assert.equal(DL.parse('dayward://today'), 'today');
  assert.equal(DL.parse('dayward://move'), 'move');
  assert.equal(DL.parse('dayward://study/'), 'study');
});

test('deeplink: web URLs with a hash map to the tab', () => {
  assert.equal(DL.parse('https://dayward.app/index.html#sleep'), 'sleep');
  assert.equal(DL.parse('https://dayward.app/study'), 'study');
});

test('deeplink: unknown or empty links resolve to null', () => {
  assert.equal(DL.parse('dayward://nope'), null);
  assert.equal(DL.parse(''), null);
  assert.equal(DL.parse(null), null);
});

test('deeplink: every manifest shortcut points at a real route', () => {
  const m = JSON.parse(readFileSync(join(root, 'manifest.webmanifest'), 'utf8'));
  assert.ok(m.shortcuts.length >= 8);
  for (const s of m.shortcuts) assert.ok(DL.routes.includes(DL.parse(s.url)), s.url);
});

test('deeplink: the bootstrap script is loaded and precached', () => {
  assert.ok(readFileSync(join(root, 'index.html'), 'utf8').includes('src/deeplink.js'));
  assert.ok(readFileSync(join(root, 'sw.js'), 'utf8').includes('./src/deeplink.js'));
});
