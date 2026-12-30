import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFile(path.join(ROOT, p), 'utf8');

async function shellList() {
  const sw = await read('sw.js');
  const block = sw.match(/const SHELL = \[([\s\S]*?)\];/);
  assert.ok(block, 'sw.js must declare a SHELL list');
  return { sw, shell: [...block[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]) };
}

test('PWA shell: sw.js SHELL covers every local asset index.html loads', async () => {
  const html = await read('index.html');
  const { shell } = await shellList();
  const local = new Set();
  for (const m of html.matchAll(/<link[^>]+href="(\.\/[^"]+)"/g)) local.add(m[1]);
  for (const m of html.matchAll(/<script[^>]+src="(\.\/[^"]+)"/g)) local.add(m[1]);
  local.delete('./index.html');
  for (const ref of local) {
    assert.ok(shell.includes(ref), ref + ' is loaded by index.html but missing from the sw.js SHELL list');
  }
  assert.ok(shell.includes('./index.html'));
  assert.ok(shell.includes('./'), 'the root navigation answer must be precached');
  assert.match((await shellList()).sw, /const VERSION = 'dayward-shell-v\d+';/);
});

test('PWA shell: every precached entry exists on disk', async () => {
  const { shell } = await shellList();
  for (const ref of shell) {
    const rel = ref === './' ? 'index.html' : ref.replace(/^\.\//, '');
    const buf = await readFile(path.join(ROOT, rel));
    assert.ok(buf.length > 0, ref + ' is empty or missing');
  }
});

test('PWA shell: manifest icons match their PNG headers and are precached', async () => {
  const { shell } = await shellList();
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  assert.equal(manifest.short_name, 'Dayward');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color, '#0B0E14');
  assert.equal(manifest.background_color, '#0B0E14');
  for (const icon of manifest.icons) {
    const rel = icon.src.replace(/^\.\//, '');
    assert.ok(shell.includes('./' + rel), icon.src + ' is not in the sw.js SHELL list');
    if (icon.type === 'image/png') {
      const buf = await readFile(path.join(ROOT, rel));
      const w = buf.readUInt32BE(16);
      const h = buf.readUInt32BE(20);
      assert.equal(icon.sizes, w + 'x' + h, icon.src + ' size must match the PNG header');
    }
  }
});

test('PWA offline queue: offline.js is precached, wired and the SW handles dayward-sync', async () => {
  const html = await read('index.html');
  const { sw, shell } = await shellList();
  assert.ok(shell.includes('./src/offline.js'), 'offline.js must be in the SHELL list');
  assert.match(html, /<script src="\.\/src\/offline\.js"><\/script>/);
  assert.match(html, /id="topStatus"/);
  assert.match(sw, /addEventListener\('sync'/);
  assert.match(sw, /dayward-sync/);
});
