import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const H = require('../src/lib/healthimport.js');
const DEMO = require('../src/demo-data.js');

const TODAY = '2026-12-29';

let chromium = null;
try { ({ chromium } = require('playwright')); } catch (e) { chromium = null; }

const DAILY_CSV = [
  'Date,Steps,Sleep (minutes),Screen time (minutes)',
  '2026-12-20,9120,420,125',
  '2026-12-21,8450,450,110',
  '2026-12-22,10110,410,140',
  '2026-12-23,8200,430,90',
  '2026-12-24,9900,425,150',
  '2026-12-25,7600,400,160',
  '2026-12-26,8800,470,120',
  '2026-12-27,9200,440,100',
  '2026-12-28,10500,430,95',
  '2026-12-29,8100,445,138',
  '2026-11-01,9999,500,200'
].join('\n');

const EVENT_CSV = [
  'type,start,end,value,unit',
  'Sleep,2026-12-28T23:10:00Z,2026-12-29T06:30:00Z,,',
  'Sleep,2026-12-27T23:00:00Z,2026-12-28T06:20:00Z,,',
  'Step Count,2026-12-29T00:00:00Z,2026-12-29T23:59:00Z,8100,count',
  'Screen Time,2026-12-29T08:00:00Z,2026-12-29T10:18:00Z,,'
].join('\n');

test('health import: daily CSV keeps the last 30 days and averages them', () => {
  const r = H.parseHealthCsv(DAILY_CSV, TODAY);
  assert.equal(r.ok, true);
  assert.equal(r.days.length, 10);
  assert.equal(r.days[0].date, '2026-12-20');
  assert.equal(r.days[r.days.length - 1].date, '2026-12-29');
  assert.ok(!r.days.some((d) => d.date === '2026-11-01'), 'old row must be dropped');
  assert.equal(r.summary.days, 10);
  assert.equal(r.summary.sleepAvgMin, 432);
  assert.equal(r.summary.stepsAvg, 8998);
  assert.equal(r.summary.screenAvgMin, 123);
  assert.deepEqual(r.warnings, []);
  const sorted = r.days.map((d) => d.date).slice().sort();
  assert.deepEqual(r.days.map((d) => d.date), sorted);
});

test('health import: Apple Health event rows (start/end durations) parse', () => {
  const r = H.parseHealthCsv(EVENT_CSV, TODAY);
  assert.equal(r.ok, true);
  const byDate = Object.fromEntries(r.days.map((d) => [d.date, d]));
  assert.equal(byDate['2026-12-27'].sleepMin, 440);
  assert.equal(byDate['2026-12-28'].sleepMin, 440);
  assert.equal(byDate['2026-12-29'].steps, 8100);
  assert.equal(byDate['2026-12-29'].screenMin, 138);
});

test('health import: duration formats, duplicate rows and quoted cells', () => {
  assert.equal(H.parseDurationMin('7h 20m'), 440);
  assert.equal(H.parseDurationMin('07:20'), 440);
  assert.equal(H.parseDurationMin('2.5', '', 'hours'), 150);
  assert.equal(H.parseDurationMin('2.5', 'hours'), 150);
  assert.equal(H.parseDurationMin('138', 'min'), 138);
  assert.equal(H.parseDurationMin('138'), 138);
  const csv = [
    'day,sleep,steps,screen time',
    '29/12/2026,"3h 40m","8,100","2h"',
    '29/12/2026,4h,1000,18m',
    '"Dec 28, 2026",7h 10m,8000,1h 30m'
  ].join('\n');
  const r = H.parseHealthCsv(csv, TODAY);
  assert.equal(r.ok, true);
  const byDate = Object.fromEntries(r.days.map((d) => [d.date, d]));
  assert.equal(byDate['2026-12-29'].sleepMin, 460);
  assert.equal(byDate['2026-12-29'].steps, 9100);
  assert.equal(byDate['2026-12-29'].screenMin, 138);
  assert.equal(byDate['2026-12-28'].sleepMin, 430);
});

test('health import: friendly errors on the wrong file', () => {
  const empty = H.parseHealthCsv('', TODAY);
  assert.equal(empty.ok, false);
  assert.match(empty.error, /empty/i);
  const prose = H.parseHealthCsv('hello world\nthis is not a health export', TODAY);
  assert.equal(prose.ok, false);
  assert.match(prose.error, /Apple Health|Google Fit/);
  const wrongCols = H.parseHealthCsv('name,score\nAda,10\nGrace,20', TODAY);
  assert.equal(wrongCols.ok, false);
  assert.match(wrongCols.error, /date/i);
  const metricsOnly = H.parseHealthCsv('Date,Price\n2026-12-29,4.50', TODAY);
  assert.equal(metricsOnly.ok, false);
  assert.match(metricsOnly.error, /sleep, steps or screen/i);
  const stale = H.parseHealthCsv('Date,Steps\n2026-01-01,5000', TODAY);
  assert.equal(stale.ok, false);
  assert.match(stale.error, /last 30 days/i);
  const short = H.parseHealthCsv('Date,Steps\n2026-12-29,5000', TODAY);
  assert.equal(short.ok, true);
  assert.equal(short.warnings.length, 1);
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

test('health import: Settings drop-zone imports a CSV, persists and rejects a bad file', { skip: chromium ? false : 'playwright is not installed' }, async (t) => {
  const { server, port } = await startServer();
  t.after(() => server.close());
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await context.addInitScript(() => {
    try { if (!localStorage.getItem('dayward.v1')) localStorage.setItem('dayward.v1', JSON.stringify({ version: 1, onboarded: true })); } catch (e) {}
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto('http://127.0.0.1:' + port + '/index.html', { waitUntil: 'load' });
  await page.click('#openWeek');
  await page.click('#openSettings');
  await page.waitForSelector('#settings.open');

  await page.setInputFiles('#healthFile', { name: 'google-fit.csv', mimeType: 'text/csv', buffer: Buffer.from(DAILY_CSV) });
  await page.waitForSelector('#healthSummary:not([hidden])');
  const summary = await page.textContent('#healthSummary');
  assert.match(summary, /10 days/);
  assert.match(summary, /sleep avg 7h 12m/);
  assert.match(summary, /8,998 steps avg/);
  assert.match(summary, /2h 03m screen avg/);
  assert.equal(await page.locator('#healthDays .hday').count(), 8); // header + 7 days
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('dayward.v1')).health);
  assert.equal(stored.rows.length, 10);
  assert.equal(stored.source, 'google-fit.csv');

  if (process.env.SHOT_DIR) await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'health-import.png') });

  await page.reload({ waitUntil: 'load' });
  await page.click('#openWeek');
  await page.click('#openSettings');
  await page.waitForSelector('#settings.open');
  assert.match(await page.textContent('#healthSummary'), /10 days/, 'import survives a reload');

  await page.setInputFiles('#healthFile', { name: 'notes.csv', mimeType: 'text/csv', buffer: Buffer.from('hello world\nnot a health export') });
  await page.waitForFunction(() => document.getElementById('healthError').textContent.length > 0);
  const err = await page.textContent('#healthError');
  assert.match(err, /Apple Health|Google Fit/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('Apple Health export.xml: steps sum per day and asleep records become sleep minutes', () => {
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<HealthData locale="en_GB">',
    '  <Record type="HKQuantityTypeIdentifierStepCount" sourceName="iPhone" unit="count" startDate="2026-12-28 08:00:00 +0000" endDate="2026-12-28 08:05:00 +0000" value="1200"/>',
    '  <Record type="HKQuantityTypeIdentifierStepCount" sourceName="Watch" unit="count" startDate="2026-12-28 12:00:00 +0000" endDate="2026-12-28 12:10:00 +0000" value="3400"/>',
    '  <Record type="HKCategoryTypeIdentifierSleepAnalysis" value="HKCategoryValueSleepAnalysisAsleepCore" startDate="2026-12-27 23:00:00 +0000" endDate="2026-12-28 06:30:00 +0000"/>',
    '  <Record type="HKCategoryTypeIdentifierSleepAnalysis" value="HKCategoryValueSleepAnalysisInBed" startDate="2026-12-28 22:30:00 +0000" endDate="2026-12-29 06:00:00 +0000"/>',
    '  <Record type="HKQuantityTypeIdentifierStepCount" startDate="2026-01-02 08:00:00 +0000" endDate="2026-01-02 08:05:00 +0000" value="9999"/>',
    '</HealthData>'
  ].join('\n');
  const res = H.parseAppleHealthXml(xml, TODAY);
  assert.ok(res.ok, res.error);
  const d28 = res.days.find(d => d.date === '2026-12-28');
  assert.equal(d28.steps, 4600);
  assert.equal(d28.sleepMin, 450);
  assert.equal(res.days.length, 1, 'an old record outside the 30-day window is ignored');
  assert.ok(res.warnings.some(w => /screen time/i.test(w)));
});

test('Apple Health export.xml: rejects files that are not an export', () => {
  const res = H.parseAppleHealthXml('hello world', TODAY);
  assert.equal(res.ok, false);
  assert.match(res.error, /Apple Health/);
});

test('Google Fit JSON: daily rows map steps, sleep and screen', () => {
  const rows = JSON.stringify([
    { date: '2026-12-28', steps: 8100, sleepMin: 445, screenMin: 90 },
    { date: '2026-12-27', steps: 7000 },
    { date: '2026-01-01', steps: 9999 }
  ]);
  const res = H.parseGoogleFitJson(rows, TODAY);
  assert.ok(res.ok, res.error);
  assert.equal(res.days.length, 2, 'old rows are ignored');
  assert.equal(res.summary.stepsAvg, 7550);
  assert.equal(res.summary.sleepAvgMin, 445);
  assert.equal(res.summary.screenAvgMin, 90);
});

test('Google Fit JSON: aggregate buckets read step totals and sleep segments', () => {
  const day = Date.parse('2026-12-28T00:00:00Z');
  const sleepStart = Date.parse('2026-12-28T00:00:00Z') * 1e6;
  const sleepEnd = sleepStart + 450 * 60 * 1e9;
  const bucket = JSON.stringify({
    bucket: [{
      startTimeMillis: String(day),
      dataset: [
        { dataSourceId: 'derived:com.google.step_count.delta:com.google.android.gms:aggregated', point: [{ value: [{ intVal: 4200 }] }, { value: [{ intVal: 1500 }] }] },
        { dataSourceId: 'derived:com.google.sleep.segment:com.google.android.gms:sleep', point: [{ startTimeNanos: String(sleepStart), endTimeNanos: String(sleepEnd), value: [{ intVal: 2 }] }] }
      ]
    }]
  });
  const res = H.parseGoogleFitJson(bucket, TODAY);
  assert.ok(res.ok, res.error);
  assert.equal(res.days[0].date, '2026-12-28');
  assert.equal(res.days[0].steps, 5700);
  assert.equal(res.days[0].sleepMin, 450);
});

test('Google Fit JSON: rejects files that are not a Fit export', () => {
  const res = H.parseGoogleFitJson('{"hello":"world"}', TODAY);
  assert.equal(res.ok, false);
  assert.match(res.error, /Google Fit|bucket/i);
  const bad = H.parseGoogleFitJson('not json at all', TODAY);
  assert.equal(bad.ok, false);
});

test('Fitbit sleep CSV with a Start Time column imports asleep minutes per night', () => {
  const csv = [
    'Start Time,End Time,Minutes Asleep,Minutes Awake,Number of Awakenings,Time in Bed,Minutes REM Sleep,Minutes Light Sleep,Minutes Deep Sleep',
    '2026-12-26 23:14,2026-12-27 07:02,432,40,2,472,88,220,124',
    '2026-12-27 23:40,2026-12-28 06:55,402,35,1,437,81,205,116',
    '2026-12-28 23:05,2026-12-29 06:48,430,38,3,468,90,214,126',
  ].join(String.fromCharCode(13, 10));
  const r = H.parseHealthCsv(csv, '2026-12-29');
  assert.equal(r.ok, true, r.error && r.error.message);
  assert.equal(r.summary.days, 3);
  assert.equal(r.summary.sleepAvgMin, 421);
  assert.equal(r.days.find((d) => d.date === '2026-12-26').sleepMin, 432);
  assert.equal(r.days.find((d) => d.date === '2026-12-28').sleepMin, 430);
});

test('Fitbit activity CSV (Date, Steps) still imports steps', () => {
  const csv = ['Date,Calories Burned,Steps,Distance,Minutes Sedentary,Minutes Lightly Active', '2026-12-27,2410,9120,6.4,540,210', '2026-12-28,2555,10440,7.3,500,230'].join(String.fromCharCode(10));
  const r = H.parseHealthCsv(csv, '2026-12-29');
  assert.equal(r.ok, true, r.error && r.error.message);
  assert.equal(r.summary.stepsAvg, 9780);
});
