#!/usr/bin/env node
/* axe-core accessibility audit for Dayward. Dev-only: needs playwright-core and axe-core installed locally
   (npm i -D playwright-core axe-core). Walks every tab plus the Week screen at 390x844 in all four themes
   and exits 1 when axe reports a serious or critical violation. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);

let chromium, axeSource;
try {
  ({ chromium } = require('playwright-core'));
  axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
} catch (e) {
  console.error('a11y-audit: needs playwright-core and axe-core (npm i -D playwright-core axe-core) — skipped.');
  process.exit(2);
}

const THEMES = ['dusk', 'dawn', 'forest', 'paper'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  const file = path.join(root, url === '/' ? 'index.html' : url.slice(1));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = 'http://127.0.0.1:' + server.address().port + '/index.html';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
let failures = 0;
for (const theme of THEMES) {
  await page.addInitScript((t) => {
    try { const s = JSON.parse(localStorage.getItem('dayward.v1') || '{}'); s.theme = t; localStorage.setItem('dayward.v1', JSON.stringify(s)); } catch (e) {}
  }, theme);
  await page.goto(url, { waitUntil: 'load' });
  const report = async (label) => {
    await page.evaluate(axeSource);
    const res = await page.evaluate(async () => await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }));
    const bad = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    for (const v of bad) { failures++; console.log(theme + ' / ' + label + ': ' + v.id + ' (' + v.impact + ') — ' + v.nodes.length + ' node(s): ' + v.help); }
  };
  const obOpen = await page.evaluate(() => { const el = document.getElementById('onboard'); return !!(el && el.classList.contains('open')); });
  if (obOpen) {
    await report('onboarding');
    await page.evaluate(() => { const el = document.getElementById('onboard'); if (el) { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); } });
  }
  const tabs = await page.$$eval('#nav [data-tab]', (els) => els.map((e) => e.getAttribute('data-tab')));
  for (const tab of tabs.concat(['week'])) {
    if (tab === 'week') await page.click('#openWeek'); else await page.click('#nav [data-tab="' + tab + '"]');
    await page.waitForTimeout(250);
    await report(tab);
    if (tab === 'week') await page.keyboard.press('Escape');
  }
}
await browser.close();
server.close();
if (failures) { console.log('a11y-audit: ' + failures + ' serious/critical violation group(s)'); process.exit(1); }
console.log('a11y-audit: no serious or critical violations across 4 themes');
