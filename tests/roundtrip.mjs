import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = process.env.SHOTS_DIR || path.join(ROOT, 'shots', 'export-import');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml' };

function serve() {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// What the first build wrote to localStorage: schema 1, no dayKey.
const LEGACY_V1 = { version: 1, onboarded: true, focus: [true, true, true, true], movePick: 'Push day', mood: 'steady', supps: [true, true, true, false], exercises: [true, true, true, true, true], screenLogged: false, screenTodayMin: 138, curfew: true, wind: [false, false, false], sleepPlan: { bedtimeMin: 1380, wakeMin: 390 } };

test('settings: export → clear → restore round-trips dayward.v1 at 390×844', async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const server = await serve();
  const origin = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const problems = [];
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date('2026-12-29T22:00:00Z'));
    page.on('console', (m) => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
    page.on('pageerror', (e) => problems.push('pageerror: ' + e.message));
    await page.addInitScript((seed) => {
      if (!window.localStorage.getItem('dayward.v1')) window.localStorage.setItem('dayward.v1', JSON.stringify(seed));
    }, LEGACY_V1);
    await page.goto(origin);
    await page.waitForSelector('.screen.active[data-screen="today"]');

    // The v1 blob is migrated on load.
    const loaded = await page.evaluate(() => JSON.parse(localStorage.getItem('dayward.v1')));
    assert.equal(loaded.version, 3);
    assert.equal(loaded.dayKey, '2026-12-29');

    // Change the day so the backup is not just the defaults.
    await page.click('.mood-btn[data-mood="wired"]');
    await page.click('.st-check[data-toggle="move"]');
    await page.click('.st-check[data-toggle="suppsPM"]');
    await page.click('.tab[data-tab="screen"]');
    await page.click('#screenPlus');
    await page.click('#screenPlus');
    await page.click('.tab[data-tab="sleep"]');
    await page.click('#bedPlus');
    await page.click('.list-row[data-wind="0"]');
    await page.click('.tab[data-tab="supps"]');
    await page.click('.list-row[data-supp="2"]');

    // Week → Settings (a screen of its own, no dialog inside a dialog).
    await page.click('.tab[data-tab="today"]');
    await page.click('#openWeek');
    assert.equal(await page.getAttribute('#openSettings', 'id'), 'openSettings');
    await page.click('#openSettings');
    await page.waitForSelector('.screen.active[data-screen="settings"]');
    assert.equal(await page.evaluate(() => document.querySelector('#nav').classList.contains('hidden')), true);
    await page.screenshot({ path: path.join(SHOTS, '01-settings.png') });

    const before = await page.evaluate(() => localStorage.getItem('dayward.v1'));
    const stateBefore = JSON.parse(before);
    assert.equal(stateBefore.mood, 'wired');
    assert.equal(stateBefore.screenTodayMin, 168);
    assert.equal(stateBefore.supps[3], true);
    assert.equal(stateBefore.supps[2], false);
    assert.equal(await page.textContent('#exportStatus'), 'Not exported yet');

    // Export: download + JSON box.
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#exportBtn')]);
    assert.equal(download.suggestedFilename(), 'dayward.v1-2026-12-29.json');
    const exportedPath = path.join(SHOTS, 'dayward.v1-export.json');
    await download.saveAs(exportedPath);
    const exportedText = fs.readFileSync(exportedPath, 'utf8');
    const doc = JSON.parse(exportedText);
    assert.equal(doc.format, 'dayward.v1');
    assert.equal(doc.schema, 3);
    assert.deepEqual(doc.state, stateBefore);
    assert.equal(await page.inputValue('#backupJson'), exportedText);
    assert.match(await page.textContent('#exportStatus'), /Exported dayward\.v1-2026-12-29\.json/);
    await page.screenshot({ path: path.join(SHOTS, '02-exported.png') });

    // Clear: first tap arms, second tap wipes to the sample defaults.
    await page.click('#clearBtn');
    assert.match(await page.textContent('#clearBtn'), /Tap again to clear everything/);
    await page.screenshot({ path: path.join(SHOTS, '03-clear-armed.png') });
    await page.click('#clearBtn');
    const cleared = JSON.parse(await page.evaluate(() => localStorage.getItem('dayward.v1')));
    assert.equal(cleared.mood, 'steady');
    assert.equal(cleared.screenTodayMin, 138);
    assert.deepEqual(cleared.supps, [true, true, true, false]);
    assert.notDeepEqual(cleared, stateBefore);
    assert.match(await page.textContent('#exportStatus'), /Cleared/);
    await page.screenshot({ path: path.join(SHOTS, '04-cleared.png') });

    // Restore by pasting the exported JSON.
    await page.fill('#backupJson', exportedText);
    await page.click('#importBtn');
    const restoredText = await page.evaluate(() => localStorage.getItem('dayward.v1'));
    assert.deepEqual(JSON.parse(restoredText), stateBefore);
    assert.equal(restoredText, before);
    assert.equal(await page.getAttribute('.mood-btn.sel', 'data-mood'), 'wired');
    assert.equal(await page.inputValue('#backupJson'), '');
    assert.match(await page.textContent('#importStatus'), /Restored · schema 3 · 2026-12-29/);
    await page.screenshot({ path: path.join(SHOTS, '05-restored.png') });

    // Restore from the downloaded file after clearing again.
    await page.click('#clearBtn');
    await page.click('#clearBtn');
    assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('dayward.v1'))).mood, 'steady');
    await page.setInputFiles('#backupFile', exportedPath);
    await page.waitForFunction(() => /Restored/.test(document.querySelector('#importStatus').textContent));
    assert.equal(await page.evaluate(() => localStorage.getItem('dayward.v1')), before);

    // Bad input never touches the saved state.
    await page.fill('#backupJson', '{"hello":1}');
    await page.click('#importBtn');
    assert.match(await page.textContent('#importStatus'), /not a Dayward backup/);
    assert.equal(await page.evaluate(() => localStorage.getItem('dayward.v1')), before);
    await page.screenshot({ path: path.join(SHOTS, '06-rejected.png') });

    await page.fill('#backupJson', '{oops');
    await page.click('#importBtn');
    assert.match(await page.textContent('#importStatus'), /not valid JSON/);

    // A schema 1 (legacy) backup still restores, upgraded in place.
    await page.fill('#backupJson', JSON.stringify(LEGACY_V1));
    await page.click('#importBtn');
    assert.match(await page.textContent('#importStatus'), /Restored · migrated schema 1 → 3 · 2026-12-29/);
    const upgraded = JSON.parse(await page.evaluate(() => localStorage.getItem('dayward.v1')));
    assert.equal(upgraded.version, 3);
    assert.equal(upgraded.dayKey, '2026-12-29');
    assert.equal(upgraded.screenTodayMin, 138);
    await page.screenshot({ path: path.join(SHOTS, '07-migrated-v1.png') });
    // Put the wire day back so the close-settings check below sees it.
    await page.fill('#backupJson', exportedText);
    await page.click('#importBtn');

    // Back out to Today with the restored day intact.
    await page.click('#closeSettings');
    await page.waitForSelector('.screen.active[data-screen="today"]');
    assert.equal(await page.getAttribute('.mood-btn.sel', 'data-mood'), 'wired');

    assert.deepEqual(problems, []);
  } finally {
    await browser.close();
    server.close();
  }
});

test('settings: schema 3 keeps every module field through export → clear → restore', async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const server = await serve();
  const origin = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const problems = [];
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date('2026-12-29T22:00:00Z'));
    page.on('console', (m) => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
    page.on('pageerror', (e) => problems.push('pageerror: ' + e.message));
    const SEED = {
      version: 2, onboarded: true, mood: 'flat', theme: 'deep-ink', light: 'auto',
      excuses: [{ date: '2026-12-24', reason: 'travel' }],
      notes: { '2026-12-29': 'slept badly' },
      checkins: [{ date: '2026-12-29', done: ['supps'] }],
      decks: [{ id: 'deck-1', title: 'Wind-down', cards: 6 }],
      routines: [{ id: 'rt-1', name: 'Morning', steps: ['water', 'walk'] }],
      sessions: [{ date: '2026-12-29', kind: 'Push day', sets: 16 }]
    };
    await page.addInitScript((seed) => {
      if (!window.localStorage.getItem('dayward.v1')) window.localStorage.setItem('dayward.v1', JSON.stringify(seed));
    }, SEED);
    await page.goto(origin);
    await page.waitForSelector('.screen.active[data-screen="today"]');

    // Settings is one tap from Today now.
    await page.click('#openSettingsTop');
    await page.waitForSelector('.screen.active[data-screen="settings"]');
    assert.equal(await page.textContent('#backupCount'), '21 fields · today');
    assert.match(await page.textContent('#backupExtra'), /Also in the file: excuses, notes, checkins, decks, routines, sessions, theme, light/);
    await page.screenshot({ path: path.join(SHOTS, '08-module-fields.png') });

    const before = await page.evaluate(() => localStorage.getItem('dayward.v1'));
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#exportBtn')]);
    const exportedPath = path.join(SHOTS, 'dayward.v1-module-fields-export.json');
    await download.saveAs(exportedPath);
    const doc = JSON.parse(fs.readFileSync(exportedPath, 'utf8'));
    assert.equal(doc.schema, 3);
    for (const key of ['excuses', 'notes', 'checkins', 'decks', 'routines', 'sessions', 'theme', 'light']) {
      assert.deepEqual(doc.state[key], SEED[key], key);
    }

    await page.click('#clearBtn');
    await page.click('#clearBtn');
    assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('dayward.v1'))).theme, undefined);
    await page.fill('#backupJson', fs.readFileSync(exportedPath, 'utf8'));
    await page.click('#importBtn');
    assert.equal(await page.evaluate(() => localStorage.getItem('dayward.v1')), before);
    const restored = JSON.parse(await page.evaluate(() => localStorage.getItem('dayward.v1')));
    assert.deepEqual(restored.excuses, SEED.excuses);
    assert.equal(restored.light, 'auto');
    assert.match(await page.textContent('#importStatus'), /Restored · schema 3 · 2026-12-29/);
    await page.screenshot({ path: path.join(SHOTS, '09-module-fields-restored.png') });
    assert.deepEqual(problems, []);
  } finally {
    await browser.close();
    server.close();
  }
});
