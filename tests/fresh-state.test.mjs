import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

function loadChromium() {
  const candidates = [];
  if (process.env.DAYWARD_PW_MODULE) candidates.push(process.env.DAYWARD_PW_MODULE);
  candidates.push('playwright', 'playwright-core');
  for (const c of candidates) {
    try { const m = require(c); if (m && m.chromium) return m.chromium; } catch (e) {}
  }
  return null;
}
const chromium = loadChromium();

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

const TABS = ['today', 'move', 'screen', 'sleep', 'supps', 'study', 'food', 'habits', 'money'];

// The screen anchors that show what the person has logged.
const ANCHORS = {
  today: ['#energyNum'],
  move: ['#moveVol', '#bodyWeight', '#strainBig', '#milesWeek', '#milesTotal', '#todayMiles'],
  screen: ['#screenBig'],
  sleep: ['#scoreBig', '#recBig'],
  supps: ['#suppCount'],
  study: ['#studyRecall'],
  food: ['#foodBig'],
  habits: ['#habitDoneToday', '#heatCurrent'],
  money: ['#moneyBig']
};

// The lists that hold the person's own rows.
const LISTS = {
  today: ['#taskList', '#excuseList'],
  move: ['#exerciseList', '#moveHistory', '#recordsWall'],
  supps: ['#suppList', '#bloodList'],
  study: ['#deckList'],
  habits: ['#habitList'],
  money: ['#momList', '#pdList']
};

const NONZERO = /[1-9]|NaN|Infinity/;

test('fresh state: no saved data means every tab anchor reads zero and every user list is empty', { skip: chromium ? false : 'playwright is not installed' }, async (t) => {
  const { server, port } = await startServer();
  t.after(() => server.close());
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  t.after(() => context.close());
  await context.addInitScript(() => {
    try { if (!localStorage.getItem('dayward.v1')) localStorage.setItem('dayward.v1', JSON.stringify({ version: 1, onboarded: true })); } catch (e) {}
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:' + port + '/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(600);

  for (const tab of TABS) {
    await page.click('[data-tab="' + tab + '"]');
    await page.waitForTimeout(120);
    const got = await page.evaluate((anchors) => {
      const out = { anchors: {}, lists: {} };
      anchors.forEach((sel) => {
        const el = document.querySelector(sel);
        out.anchors[sel] = el ? el.textContent.replace(/\s+/g, ' ').trim() : null;
      });
      return out;
    }, ANCHORS[tab]);
    for (const [sel, text] of Object.entries(got.anchors)) {
      assert.ok(text !== null, tab + ': anchor ' + sel + ' is missing from the screen');
      assert.doesNotMatch(text, NONZERO, tab + ': fresh state shows "' + text + '" in ' + sel);
    }
    const lists = await page.evaluate((sels) => {
      const out = {};
      sels.forEach((sel) => {
        const el = document.querySelector(sel);
        out[sel] = el ? [...el.children].filter((c) => !/empty|placeholder/i.test(String(c.className || ''))).length : null;
      });
      return out;
    }, LISTS[tab] || []);
    for (const [sel, n] of Object.entries(lists)) {
      assert.ok(n !== null, tab + ': list ' + sel + ' is missing from the screen');
      assert.equal(n, 0, tab + ': fresh state renders ' + n + ' rows in ' + sel);
    }
    const screenText = await page.evaluate((t) => {
      const scr = document.querySelector('section.screen[data-screen="' + t + '"]');
      return scr ? scr.textContent : '';
    }, tab);
    assert.doesNotMatch(screenText, /NaN|Infinity/, tab + ': fresh state renders a NaN on the screen');
  }
  assert.deepEqual(errors, []);
});

test('fresh state: the bottom nav is a visible sibling of the screens, not trapped in a sheet', { skip: chromium ? false : 'playwright is not installed' }, async (t) => {
  const { server, port } = await startServer();
  t.after(() => server.close());
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  t.after(() => context.close());
  await context.addInitScript(() => {
    try { if (!localStorage.getItem('dayward.v1')) localStorage.setItem('dayward.v1', JSON.stringify({ version: 1, onboarded: true })); } catch (e) {}
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:' + port + '/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(400);
  const nav = await page.evaluate(() => {
    const el = document.getElementById('nav');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), inSheet: !!el.closest('.sheet'), tabs: el.querySelectorAll('.tab').length };
  });
  assert.ok(nav, 'the bottom nav exists');
  assert.equal(nav.inSheet, false, 'the bottom nav must not sit inside a closed sheet');
  assert.ok(nav.w > 300 && nav.h > 30, 'the bottom nav has a real box on a 390px screen: ' + JSON.stringify(nav));
  assert.equal(nav.tabs, 9);
});
