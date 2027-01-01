import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

let chromium = null;
try { ({ chromium } = require('playwright')); } catch (e) { chromium = null; }

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2'
};

function startServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      let rel = decodeURIComponent(url.pathname);
      if (rel === '/' || rel === '') rel = '/index.html';
      const file = path.join(ROOT, path.normalize(rel));
      if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      const buf = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(buf);
    } catch (e) {
      res.writeHead(404); res.end('not found');
    }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port })));
}

function launchBrowser() {
  return chromium.launch({
    executablePath: process.env.PW_CHROMIUM_PATH || undefined,
    args: ['--no-sandbox']
  });
}

async function openApp(browser, port) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await context.addInitScript(() => {
    try { localStorage.setItem('dayward.v1', JSON.stringify({ version: 1, onboarded: true })); } catch (e) {}
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:' + port + '/index.html', { waitUntil: 'load' });
  return { context, page, errors };
}

test('PWA: the shell reloads offline from the service worker cache', { skip: chromium ? false : 'playwright is not installed' }, async (t) => {
  const { server, port } = await startServer();
  t.after(() => server.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const { context, page, errors } = await openApp(browser, port);

  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);

  const online = await page.evaluate(() => ({
    title: document.title,
    heading: document.querySelector('h1').textContent,
    stations: document.querySelectorAll('.dayline .station').length,
    manifestHref: document.querySelector('link[rel="manifest"]').getAttribute('href')
  }));
  assert.match(online.manifestHref, /manifest\.webmanifest$/);
  assert.ok(online.stations >= 5);

  const shell = [...(await readFile(path.join(ROOT, 'sw.js'), 'utf8')).match(/const SHELL = \[([\s\S]*?)\];/)[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
  const cached = await page.evaluate(async () => {
    const name = (await caches.keys()).find((k) => k.indexOf('dayward-shell-') === 0);
    const cache = await caches.open(name);
    return (await cache.keys()).map((req) => new URL(req.url).pathname);
  });
  for (const ref of shell) {
    const want = ref === './' ? '/' : '/' + ref.replace(/^\.\//, '');
    assert.ok(cached.includes(want), ref + ' is missing from Cache Storage');
  }

  const manifest = await page.evaluate(async () => (await fetch('./manifest.webmanifest')).json());
  assert.equal(manifest.short_name, 'Dayward');
  assert.equal(manifest.display, 'fullscreen');
  assert.equal(manifest.theme_color, '#0B0E14');
  assert.equal(manifest.background_color, '#0B0E14');
  assert.equal(manifest.icons.length, 4);

  await context.setOffline(true);
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('.dayline .station');
  await page.evaluate(() => document.fonts.ready);

  const offline = await page.evaluate(() => ({
    title: document.title,
    heading: document.querySelector('h1').textContent,
    stations: document.querySelectorAll('.dayline .station').length,
    controlled: !!navigator.serviceWorker.controller,
    bricolage: document.fonts.check('16px "Bricolage Grotesque"'),
    mono: document.fonts.check('12px "DM Mono"')
  }));
  assert.equal(offline.title, online.title);
  assert.equal(offline.heading, online.heading);
  assert.equal(offline.stations, online.stations);
  assert.equal(offline.controlled, true);
  assert.equal(offline.bricolage, true);
  assert.equal(offline.mono, true);
  assert.deepEqual(errors, []);

  await context.setOffline(false);
});

test('PWA: the install chip appears on beforeinstallprompt and calls prompt()', { skip: chromium ? false : 'playwright is not installed' }, async (t) => {
  const { server, port } = await startServer();
  t.after(() => server.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const { context, page, errors } = await openApp(browser, port);

  assert.equal(await page.locator('#installChip').isVisible(), false);

  await page.evaluate(() => {
    const ev = new Event('beforeinstallprompt');
    ev.prompt = () => { window.__prompted = true; };
    ev.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(ev);
  });
  await page.waitForSelector('#installChip:not([hidden])');
  assert.equal(await page.locator('#installChip').isVisible(), true);
  await page.click('#installChip');
  assert.equal(await page.evaluate(() => window.__prompted === true), true);
  await page.waitForFunction(() => document.getElementById('installChip').hidden);
  assert.deepEqual(errors, []);
  await context.close();
});

test('PWA: log actions made offline queue in the outbox and flush on reconnect', { skip: chromium ? false : 'playwright is not installed' }, async (t) => {
  const { server, port } = await startServer();
  t.after(() => server.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const { context, page, errors } = await openApp(browser, port);

  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });

  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await page.click('.st-check[data-toggle="screen"]');
  await page.click('.st-check[data-toggle="move"]');

  const queued = await page.evaluate(() => JSON.parse(localStorage.getItem('dayward.outbox.v1') || '[]'));
  assert.equal(queued.length, 2);
  assert.deepEqual(queued.map((e) => e.action), ['log screen', 'log move']);
  assert.equal(await page.textContent('#topStatus'), 'Offline · 2');

  await context.setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('dayward.outbox.v1') || '[]').length === 0);
  const ledger = await page.evaluate(() => JSON.parse(localStorage.getItem('dayward.synced.v1') || '{}'));
  assert.equal(ledger.total, 2);
  assert.equal(ledger.actions.length, 2);
  assert.equal(ledger.actions[0].action, 'log screen');
  assert.equal(await page.textContent('#topStatus'), 'Synced · 2');
  assert.deepEqual(errors, []);
  await context.close();
});
