#!/usr/bin/env node
// Regenerates every raster icon from the SVG masters, using a local Chrome over the
// DevTools protocol (no npm dependencies):
//   favicon.svg          -> favicon.ico (16, 32, 48)
//   icon-maskable.svg    -> apple-touch-icon.png (180), apple-touch-icon-120.png (120),
//                           icons/icon-maskable-512.png (512), assets/icon-only.png (1024),
//                           assets/icon-background.png (1024)
//   icon.svg             -> icons/icon-192.png, icons/icon-512.png, icons/icon.svg (copy),
//                           assets/icon-foreground.png (1024, glyph only, inside the adaptive safe zone)
// Point CHROME_PATH at a Chrome/Chromium binary to override automatic discovery.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  const hit = candidates.find((p) => fs.existsSync(p));
  if (!hit) throw new Error('No Chrome/Chromium found — set CHROME_PATH.');
  return hit;
}

function launch() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'dayward-icons-'));
  const child = spawn(findChrome(), [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  return new Promise((resolve, reject) => {
    let err = '';
    const timer = setTimeout(() => { child.kill(); reject(new Error('Chrome did not expose a DevTools endpoint:\n' + err)); }, 30000);
    child.stderr.on('data', (chunk) => {
      err += chunk;
      const m = err.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(timer); resolve({ child, wsUrl: m[1], profile }); }
    });
    child.on('exit', (code) => { clearTimeout(timer); reject(new Error('Chrome exited early (' + code + '):\n' + err)); });
  });
}

const { child, wsUrl, profile } = await launch();
const ws = new WebSocket(wsUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

let nextId = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
  }
};
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

async function raster(source, size) {
  const dataUrl = 'data:image/svg+xml;base64,' + Buffer.from(source).toString('base64');
  const res = await send('Runtime.evaluate', {
    expression: `new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = ${size};
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, ${size}, ${size});
        resolve(canvas.toDataURL('image/png').split(',')[1]);
      };
      img.onerror = () => reject(new Error('SVG failed to rasterise'));
      img.src = ${JSON.stringify(dataUrl)};
    })`,
    awaitPromise: true,
    returnByValue: true
  }, sessionId);
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
  return Buffer.from(res.result.value, 'base64');
}

function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(images.length, 4);
  const dir = Buffer.alloc(16 * images.length);
  let offset = 6 + dir.length;
  images.forEach((img, i) => {
    const o = i * 16;
    dir.writeUInt8(img.size >= 256 ? 0 : img.size, o);
    dir.writeUInt8(img.size >= 256 ? 0 : img.size, o + 1);
    dir.writeUInt8(0, o + 2); dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4); dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(img.png.length, o + 8); dir.writeUInt32LE(offset, o + 12);
    offset += img.png.length;
  });
  return Buffer.concat([header, dir, ...images.map((i) => i.png)]);
}

const fav = read('favicon.svg');
const maskable = read('icon-maskable.svg');
const icon = read('icon.svg');
const glyph = icon.match(/<g id="mark">[\s\S]*<\/g>/)[0];
const foreground = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><g transform="translate(512 512) scale(.82) translate(-512 -512)">${glyph}</g></svg>`;
const background = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><rect width="1024" height="1024" fill="#0B0E14"/></svg>';

const icoImages = [];
for (const size of [16, 32, 48]) icoImages.push({ size, png: await raster(fav, size) });
fs.writeFileSync(path.join(root, 'favicon.ico'), ico(icoImages));

fs.mkdirSync(path.join(root, 'icons'), { recursive: true });
fs.mkdirSync(path.join(root, 'assets'), { recursive: true });
for (const [file, source, size] of [
  ['apple-touch-icon.png', maskable, 180],
  ['apple-touch-icon-120.png', maskable, 120],
  ['icons/icon-maskable-512.png', maskable, 512],
  ['icons/icon-512.png', icon, 512],
  ['icons/icon-192.png', icon, 192],
  ['assets/icon-only.png', maskable, 1024],
  ['assets/icon-foreground.png', foreground, 1024],
  ['assets/icon-background.png', background, 1024]
]) fs.writeFileSync(path.join(root, file), await raster(source, size));
fs.writeFileSync(path.join(root, 'icons/icon.svg'), icon);

ws.close();
child.kill();
await new Promise((resolve) => child.on('exit', resolve));
fs.rmSync(profile, { recursive: true, force: true });
console.log('wrote favicon.ico (16/32/48), apple-touch-icon 180/120, icons/icon-maskable-512.png, icons/icon-512.png, icons/icon-192.png, icons/icon.svg, assets/icon-only.png, assets/icon-foreground.png, assets/icon-background.png');
