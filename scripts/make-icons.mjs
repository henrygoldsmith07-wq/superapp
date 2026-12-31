#!/usr/bin/env node
// Regenerates the raster icon set from the three SVG masters:
//   favicon.svg        -> favicon.ico (16, 32, 48)
//   icon-maskable.svg  -> apple-touch-icon.png (180), apple-touch-icon-120.png (120), icons/icon-maskable-512.png (512)
//   icon.svg           -> icons/icon-192.png, icons/icon-512.png, icons/icon.svg (copy)
// Dev-only: needs Playwright's Chromium (npm i -D playwright && npx playwright install chromium),
// or point CHROME_PATH at an existing Chromium binary (CHROME_NO_SANDBOX=1 when running as root).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
  ...(process.env.CHROME_NO_SANDBOX ? { args: ['--no-sandbox'] } : {})
});
const page = await browser.newPage();

async function raster(source, size) {
  const dataUrl = 'data:image/svg+xml;base64,' + Buffer.from(source).toString('base64');
  const b64 = await page.evaluate(({ dataUrl, size }) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, size, size);
      resolve(canvas.toDataURL('image/png').split(',')[1]);
    };
    img.onerror = reject;
    img.src = dataUrl;
  }), { dataUrl, size });
  return Buffer.from(b64, 'base64');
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

const icoImages = [];
for (const size of [16, 32, 48]) icoImages.push({ size, png: await raster(fav, size) });
fs.writeFileSync(path.join(root, 'favicon.ico'), ico(icoImages));

fs.mkdirSync(path.join(root, 'icons'), { recursive: true });
for (const [file, source, size] of [
  ['apple-touch-icon.png', maskable, 180],
  ['apple-touch-icon-120.png', maskable, 120],
  ['icons/icon-maskable-512.png', maskable, 512],
  ['icons/icon-512.png', icon, 512],
  ['icons/icon-192.png', icon, 192]
]) fs.writeFileSync(path.join(root, file), await raster(source, size));
fs.writeFileSync(path.join(root, 'icons/icon.svg'), icon);

await browser.close();
console.log('wrote favicon.ico (16/32/48), apple-touch-icon 180/120, icons/icon-maskable-512.png, icons/icon-512.png, icons/icon-192.png, icons/icon.svg');
