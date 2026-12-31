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

import { inflateSync } from 'node:zlib';
import vm from 'node:vm';

function pngSize(buf) {
  assert.equal(buf.toString('latin1', 1, 4), 'PNG', 'not a PNG: ' + buf.slice(0, 8).toString('hex'));
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

function decodePng(buf) {
  pngSize(buf);
  let off = 8, w = 0, h = 0, depth = 0, ctype = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('latin1', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; ctype = data[9]; assert.equal(data[12], 0, 'non-interlaced PNG expected'); }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  assert.equal(depth, 8, '8-bit PNG expected');
  const bpp = ctype === 6 ? 4 : ctype === 2 ? 3 : null;
  assert.ok(bpp, 'RGB or RGBA PNG expected, got colour type ' + ctype);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const px = Buffer.alloc(stride * h);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride);
    const out = px.subarray(y * stride, (y + 1) * stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c; const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[x] = v & 255;
    }
    prev = out;
  }
  return { w, h, bpp, px };
}

function iconStats(buf) {
  const { w, h, bpp, px } = decodePng(buf);
  const bg = [px[0], px[1], px[2]];
  let maxR = 0, opaque = 0, content = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * bpp;
    const alpha = bpp === 4 ? px[i + 3] : 255;
    if (alpha === 255) opaque++;
    const diff = Math.max(Math.abs(px[i] - bg[0]), Math.abs(px[i + 1] - bg[1]), Math.abs(px[i + 2] - bg[2]));
    if (alpha > 0 && diff > 18) {
      content++;
      const r = Math.hypot(x + 0.5 - w / 2, y + 0.5 - h / 2) / w;
      if (r > maxR) maxR = r;
    }
  }
  return { w, h, bg: bg.slice(0, 3), opaque, content, maxR };
}

test('PWA shell: the SHELL literal evaluates to unique string entries (no holes, no glued strings)', async () => {
  const sw = await read('sw.js');
  const m = sw.match(/const SHELL = (\[[\s\S]*?\]);/);
  assert.ok(m, 'SHELL literal not found');
  let shell;
  try { shell = vm.runInNewContext(m[1]); } catch (e) { assert.fail('sw.js SHELL does not evaluate: ' + e.message); }
  assert.ok(Array.isArray(shell));
  for (const e of shell) {
    assert.equal(typeof e, 'string', 'every SHELL entry must be a string, got ' + typeof e);
    assert.ok(e.startsWith('./'), e + ' must be relative to the shell root');
    assert.ok(!/\.(js|css|png|svg|woff2|webmanifest|ico)\.\.?\//.test(e), e + ' looks glued to another entry');
  }
  assert.equal(new Set(shell).size, shell.length, 'SHELL must not contain duplicate entries');
});

test('PWA manifest: canonical single manifest link, installable fields and head meta resolve', async () => {
  const html = await read('index.html');
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  assert.equal(manifest.id, './');
  assert.equal(manifest.lang, 'en-GB');
  assert.equal(manifest.dir, 'ltr');
  assert.equal(manifest.start_url, './index.html');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.display_override) && manifest.display_override[0] === 'standalone');
  assert.deepEqual(manifest.categories, ['health', 'lifestyle', 'productivity']);
  assert.equal(manifest.theme_color, '#0B0E14');
  assert.equal(manifest.background_color, '#0B0E14');
  const links = [...html.matchAll(/<link[^>]+rel="manifest"[^>]*>/g)];
  assert.equal(links.length, 1, 'index.html must link exactly one manifest');
  assert.match(links[0][0], /href="\.\/manifest\.webmanifest"/);
  assert.match(html, /<html lang="en-GB">/);
  assert.equal(html.includes('site.webmanifest'), false, 'the duplicate site.webmanifest must stay gone');
  const head = html.slice(0, html.indexOf('</head>'));
  for (const m of head.matchAll(/(?:href|src)="(\.\/[^"#]+)"/g)) {
    const rel = m[1].replace(/^\.\//, '');
    const buf = await readFile(path.join(ROOT, rel));
    assert.ok(buf.length > 0, m[1] + ' in <head> must resolve to a file');
  }
  for (const name of ['theme-color', 'apple-mobile-web-app-capable', 'apple-mobile-web-app-status-bar-style', 'apple-mobile-web-app-title', 'application-name']) {
    assert.match(head, new RegExp('<meta name="' + name + '" content="[^"]+">'), name + ' meta is missing');
  }
});

test('PWA manifest: icons, screenshots and shortcuts point at real files with true sizes', async () => {
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  const { shell } = await shellList();
  const pngIcons = manifest.icons.filter(i => i.type === 'image/png');
  assert.ok(pngIcons.some(i => i.sizes === '192x192'));
  assert.ok(pngIcons.some(i => i.sizes === '512x512' && i.purpose === 'any'));
  assert.ok(pngIcons.some(i => i.sizes === '512x512' && i.purpose === 'maskable'));
  for (const icon of manifest.icons) {
    const rel = icon.src.replace(/^\.\//, '');
    const buf = await readFile(path.join(ROOT, rel));
    assert.ok(buf.length > 0, icon.src + ' is missing');
    if (icon.type === 'image/png') {
      const { w, h } = pngSize(buf);
      assert.equal(icon.sizes, w + 'x' + h, icon.src + ' declared size must match the PNG header');
      assert.ok(shell.includes('./' + rel), icon.src + ' must be in the sw.js SHELL list');
    }
  }
  assert.ok(Array.isArray(manifest.screenshots) && manifest.screenshots.length >= 3, 'manifest needs screenshots');
  for (const shot of manifest.screenshots) {
    const buf = await readFile(path.join(ROOT, shot.src.replace(/^\.\//, '')));
    const { w, h } = pngSize(buf);
    assert.equal(shot.sizes, w + 'x' + h, shot.src + ' screenshot size must match the PNG');
    assert.ok(shot.form_factor === 'narrow' || shot.form_factor === 'wide', 'form_factor must be narrow or wide');
  }
  const html = await read('index.html');
  const screens = new Set([...html.matchAll(/data-screen="([a-z]+)"/g)].map(m => m[1]));
  assert.ok(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 2, 'manifest needs shortcuts');
  for (const sc of manifest.shortcuts) {
    assert.ok(sc.name && sc.url, 'shortcut needs a name and url');
    assert.ok(sc.url.startsWith('./index.html#'), sc.name + ' shortcut must deep-link into the shell');
    const tab = sc.url.split('#')[1];
    assert.ok(screens.has(tab), 'shortcut ' + sc.name + ' targets #' + tab + ' which is not a screen');
    for (const ic of sc.icons || []) {
      const buf = await readFile(path.join(ROOT, ic.src.replace(/^\.\//, '')));
      assert.equal(ic.sizes, pngSize(buf).w + 'x' + pngSize(buf).h, 'shortcut icon size mismatch');
    }
  }
  assert.match(await read('src/app.js'), /HASH_TABS/, 'app.js must wire the shortcut hash to setTab');
});

test('PWA maskable icon: opaque ink ground to the edge and the mark inside the 80% safe circle', async () => {
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  const mask = manifest.icons.find(i => i.purpose === 'maskable');
  const buf = await readFile(path.join(ROOT, mask.src.replace(/^\.\//, '')));
  const s = iconStats(buf);
  assert.equal(s.w, 512);
  assert.deepEqual(s.bg, [0x0B, 0x0E, 0x14], 'maskable corner must be the ink ground #0B0E14');
  assert.equal(s.opaque, 512 * 512, 'maskable icon must be opaque to the edge');
  assert.ok(s.content > 2000, 'maskable mark is missing');
  assert.ok(s.maxR <= 0.40, 'maskable mark reaches ' + s.maxR.toFixed(3) + ' of the width, safe zone is 0.40');
  const touch = iconStats(await readFile(path.join(ROOT, 'apple-touch-icon.png')));
  assert.equal(touch.w, 180);
  assert.equal(touch.opaque, 180 * 180, 'apple-touch-icon must be opaque');
  assert.deepEqual(touch.bg, [0x0B, 0x0E, 0x14]);
  assert.ok(touch.maxR <= 0.40, 'apple-touch-icon mark reaches ' + touch.maxR.toFixed(3));
});
