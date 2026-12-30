import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = require('../src/lib/aicontext.js');
const DEMO = require('../src/demo-data.js');

let chromium = null;
try { ({ chromium } = require('playwright')); } catch (e) { chromium = null; }

const STATE = {
  version: 1, onboarded: true, mood: 'steady', supps: [true, true, true, false],
  exercises: [true, true, true, true], screenTodayMin: 138, screenLogged: false,
  wind: [false, false, false], sleepPlan: { bedtimeMin: 1380, wakeMin: 390 }, movePick: 'Push day'
};

test('AI context: buildContext returns the documented shape', () => {
  const ctx = C.buildContext(STATE, DEMO, DEMO.TODAY);
  assert.equal(ctx.app, 'Dayward');
  assert.equal(ctx.date, '2026-12-29');
  const d = ctx.data;
  assert.equal(d.app, 'Dayward');
  assert.equal(d.day, 'Tue 29 Dec 2026');
  assert.equal(d.mood.label, 'Steady');
  assert.equal(typeof d.mood.score, 'number');
  assert.equal(typeof d.mood.weekAvg, 'number');
  assert.equal(d.route.length, 5);
  assert.deepEqual(d.route.map((s) => s.key), ['move', 'suppsAM', 'screen', 'suppsPM', 'sleep']);
  for (const st of d.route) {
    assert.ok(st.time && st.title);
    assert.equal(typeof st.done, 'boolean');
  }
  assert.equal(d.sleep.lastNightMin, 440);
  assert.ok(d.sleep.score > 0 && d.sleep.score <= 100);
  assert.ok(d.energy.score >= 0 && d.energy.score <= 100);
  assert.equal(typeof d.move.volumeTodayKg, 'number');
  assert.equal(d.screen.capMin, 180);
  assert.equal(d.screen.capLeftMin, 42);
  assert.equal(d.supps.taken, 3);
  assert.equal(d.supps.total, 4);
  for (const k of ['dates', 'mood', 'sleepMin', 'screenMin', 'volumeKg']) assert.equal(d.last7[k].length, 7);
  assert.ok(Array.isArray(d.labs));
  assert.ok(ctx.sections >= 8);
});

test('AI context: text form stays under 1200 bytes and is deterministic', () => {
  const a = C.buildContext(STATE, DEMO, DEMO.TODAY);
  const b = C.buildContext(STATE, DEMO, DEMO.TODAY);
  assert.deepEqual(a, b);
  assert.ok(a.bytes <= 1200, 'text is ' + a.bytes + ' bytes');
  assert.equal(a.bytes, Buffer.byteLength(a.text, 'utf8'));
  assert.match(a.text, /^DAYWARD CONTEXT/);
  assert.match(a.text, /Today's route:/);
  assert.match(a.text, /Last 7 days:/);
  assert.ok(!/undefined|NaN|\[object Object\]/.test(a.text), 'text must not leak undefined or NaN');
  assert.deepEqual(JSON.parse(JSON.stringify(a.data)), a.data);
});

test('AI context: tolerates missing state and other days', () => {
  const bare = C.buildContext(undefined, DEMO);
  assert.ok(bare.bytes > 200 && bare.bytes <= 1200);
  const other = C.buildContext({ mood: 'foggy' }, DEMO, '2026-12-23');
  assert.equal(other.date, '2026-12-23');
  assert.equal(other.data.mood.label, 'Foggy');
  assert.equal(other.data.screen.capMin, 120);
  assert.ok(other.data.last7.dates[0] === '2026-12-17' || other.data.last7.dates.length === 7);
});

test('AI context: optional sections pass through but secrets never do', () => {
  const state = Object.assign({}, STATE, {
    money: { balance: 1234.5, currency: 'GBP', token: 'SECRET_TOKEN_123' },
    weather: { tempC: 8, summary: 'Cloudy', email: 'me@example.com' },
    study: { due: 12, retentionPct: 78 },
    nutrition: { kcal: 2100, proteinG: 140 },
    water: { litres: 1.6 },
    miles: { today: 3.2 },
    medals: ['7-day streak'],
    apiKey: 'sk-live-SECRET',
    password: 'hunter2'
  });
  const ctx = C.buildContext(state, DEMO, DEMO.TODAY);
  const blob = JSON.stringify(ctx.data) + '\n' + ctx.text;
  for (const secret of ['SECRET_TOKEN_123', 'sk-live-SECRET', 'hunter2', 'me@example.com']) {
    assert.ok(!blob.includes(secret), 'leaked ' + secret);
  }
  assert.equal(ctx.data.study.due, 12);
  assert.equal(ctx.data.nutrition.proteinG, 140);
  assert.equal(ctx.data.water.litres, 1.6);
  assert.equal(ctx.data.miles.today, 3.2);
  assert.deepEqual(ctx.data.medals, ['7-day streak']);
  assert.equal(ctx.data.money.balance, 1234.5);
  assert.equal(ctx.data.weather.tempC, 8);
  assert.ok(ctx.bytes <= 1200, 'text grew to ' + ctx.bytes + ' bytes');
});

function startServer() {
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
  const server = http.createServer(async (req, res) => {
    try {
      let rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      if (rel === '/' || rel === '') rel = '/index.html';
      const file = path.join(ROOT, path.normalize(rel));
      if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      const buf = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(buf);
    } catch (e) { res.writeHead(404); res.end('not found'); }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port })));
}

test('AI context: Settings previews, copies and downloads it at 390x844', { skip: chromium ? false : 'playwright is not installed' }, async (t) => {
  const { server, port } = await startServer();
  t.after(() => server.close());
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await context.addInitScript(() => {
    try { localStorage.setItem('dayward.v1', JSON.stringify({ version: 1, onboarded: true })); } catch (e) {}
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto('http://127.0.0.1:' + port + '/index.html', { waitUntil: 'load' });
  assert.equal(await page.evaluate(() => typeof window.DaywardContext.buildContext), 'function');

  await page.click('#openWeek');
  await page.click('#openSettings');
  await page.waitForSelector('#settings.open');
  await page.waitForTimeout(350);

  const meta = await page.textContent('#ctxMeta');
  assert.match(meta, /^\d+\.\d KB · \d+ sections$/);
  const preview = await page.textContent('#ctxPreview');
  assert.match(preview, /^DAYWARD CONTEXT/);
  assert.ok(Buffer.byteLength(preview, 'utf8') <= 1200);
  const built = await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('dayward.v1'));
    const ctx = window.DaywardContext.buildContext(state, window.DaywardDemo, '2026-12-29');
    return { text: ctx.text, bytes: ctx.bytes, sections: ctx.sections, route: ctx.data.route.length };
  });
  assert.equal(preview, built.text);
  assert.ok(built.bytes <= 1200);
  assert.equal(built.route, 5);

  if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'ai-context.png') });

  await page.click('#ctxCopy');
  await page.waitForFunction(() => document.getElementById('ctxStatus').textContent.indexOf('Copied') === 0);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(clip, preview);

  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#ctxDownload')]);
  assert.equal(download.suggestedFilename(), 'dayward-context.json');
  const saved = JSON.parse(await readFile(await download.path(), 'utf8'));
  assert.equal(saved.app, 'Dayward');
  assert.equal(saved.route.length, 5);
  assert.equal(typeof saved.mood.score, 'number');
  assert.deepEqual(errors, []);
  await context.close();
});
