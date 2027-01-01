import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

test('mobile shell: Capacitor config pins app id, name, webDir and https scheme', () => {
  const cfg = JSON.parse(read('capacitor.config.json'));
  assert.equal(cfg.appId, 'com.dayward.app');
  assert.equal(cfg.appName, 'Dayward');
  assert.equal(cfg.webDir, '.');
  assert.equal(cfg.server.androidScheme, 'https');
  assert.deepEqual(cfg.plugins.StatusBar, { overlaysWebView: false, style: 'DARK', hidden: true, backgroundColor: '#0B0E14' });
});

test('mobile shell: package.json carries the Capacitor deps and scripts', () => {
  const pkg = JSON.parse(read('package.json'));
  for (const dep of ['@capacitor/core', '@capacitor/ios', '@capacitor/android']) assert.ok(pkg.dependencies[dep], dep);
  assert.ok(pkg.devDependencies['@capacitor/cli']);
  for (const s of ['sync', 'open:ios', 'open:android']) assert.ok(pkg.scripts[s], s);
});

test('installability: manifest is fullscreen (no OS status bar) with 192, 512 and a maskable icon that exist', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.display, 'fullscreen');
  assert.equal(m.display_override[0], 'fullscreen');
  assert.ok(m.start_url && m.start_url.length > 0);
  const sizes = m.icons.map((i) => i.sizes);
  assert.ok(sizes.includes('192x192') && sizes.includes('512x512'));
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  for (const i of m.icons) assert.ok(existsSync(join(root, i.src.replace('./', ''))), i.src);
  assert.ok(existsSync(join(root, 'apple-touch-icon.png')));
});

test('offline start: the service worker precaches the shell entry points', () => {
  const sw = read('sw.js');
  for (const f of ['./index.html', './manifest.webmanifest', './src/app.js']) assert.ok(sw.includes(f), f);
});

test('mobile CSS: safe-area insets and 16px inputs are present', () => {
  const css = read('src/styles.css');
  assert.ok(css.includes('env(safe-area-inset-bottom)'));
  assert.ok(css.includes('max(16px,1em)'));
});
