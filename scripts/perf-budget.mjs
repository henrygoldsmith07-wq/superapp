#!/usr/bin/env node
// Dayward performance budget check. Requires Playwright (dev-only; not loaded by the app).
// Run: node scripts/perf-budget.mjs
// Override ceilings for CI experiments: PERF_BUDGET_MAX_FCP, PERF_BUDGET_MAX_DCL,
// PERF_BUDGET_MAX_DOM, PERF_BUDGET_MAX_HEAP_KB, PERF_BUDGET_MAX_INTERACTIVE_HEAP_KB, PERF_BUDGET_MAX_CLS.
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const BUDGET = {
  fcpMs: +(process.env.PERF_BUDGET_MAX_FCP || 220),
  dclMs: +(process.env.PERF_BUDGET_MAX_DCL || 160),
  domNodes: +(process.env.PERF_BUDGET_MAX_DOM || 750),
  heapKB: +(process.env.PERF_BUDGET_MAX_HEAP_KB || 1800),
  interactiveHeapKB: +(process.env.PERF_BUDGET_MAX_INTERACTIVE_HEAP_KB || 3200),
  cls: +(process.env.PERF_BUDGET_MAX_CLS || 0.01)
};
const RUNS = Math.max(1, +(process.env.PERF_BUDGET_RUNS || 5));
const seed = JSON.stringify({ version: 1, onboarded: true });

const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.join(root, p);
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const url = 'http://127.0.0.1:' + port + '/';
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });

async function measure() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: 'dark' });
  await ctx.addInitScript((s) => { try { localStorage.setItem('dayward.v1', s); } catch (e) {} }, seed);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(url, { waitUntil: 'load', timeout: 15000 });
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    return {
      fcpMs: fcp ? Math.round(fcp.startTime) : null,
      dclMs: Math.round(nav.domContentLoadedEventEnd),
      cls: +window.__cls.toFixed(4),
      domNodes: document.querySelectorAll('*').length,
      heapKB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1024) : null
    };
  });
  for (const tab of ['move', 'screen', 'sleep', 'supps']) {
    await page.locator('.tab[data-tab="' + tab + '"]').click();
    await page.waitForTimeout(40);
  }
  await page.locator('.tab[data-tab="today"]').click();
  await page.locator('#openWeek2').click();
  await page.waitForTimeout(100);
  m.interactiveHeapKB = await page.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1024) : null);
  m.errors = errors;
  await ctx.close();
  return m;
}

const runs = [];
try {
  for (let i = 0; i < RUNS; i++) runs.push(await measure());
} finally {
  await browser.close();
  server.close();
}
const median = (key) => {
  const v = runs.map((r) => r[key]).filter((x) => x != null).sort((a, b) => a - b);
  return v.length ? v[Math.floor(v.length / 2)] : null;
};
const rows = [
  ['DOM nodes', median('domNodes'), '<=', BUDGET.domNodes, 'nodes'],
  ['First Contentful Paint', median('fcpMs'), '<=', BUDGET.fcpMs, 'ms'],
  ['DOMContentLoaded', median('dclMs'), '<=', BUDGET.dclMs, 'ms'],
  ['JS heap at load', median('heapKB'), '<=', BUDGET.heapKB, 'KB'],
  ['JS heap after interaction', median('interactiveHeapKB'), '<=', BUDGET.interactiveHeapKB, 'KB'],
  ['Cumulative Layout Shift', median('cls'), '<=', BUDGET.cls, '']
];
console.log('\nDayward performance budget (median of ' + RUNS + ' runs, 390x844, local static server)\n');
console.log('metric'.padEnd(28) + 'median'.padStart(10) + '  budget'.padStart(14) + '  status');
for (const [name, value, op, limit, unit] of rows) {
  const pass = value != null && value <= limit;
  console.log(name.padEnd(28) + ((value == null ? 'n/a' : String(value) + ' ' + unit).padStart(10)) + ('  ' + op + ' ' + limit + ' ' + unit).padStart(14) + '  ' + (pass ? 'PASS' : 'FAIL'));
}
const errors = runs.flatMap((r) => r.errors || []);
if (errors.length) {
  console.error('\nPERF BUDGET FAILED: console errors: ' + errors.join(' | '));
  process.exitCode = 1;
}
const failures = rows.filter(([, value, , limit]) => value == null || value > limit);
if (failures.length) {
  console.error('\nPERF BUDGET FAILED: ' + failures.map(([name, value, , limit, unit]) => name + ' ' + (value == null ? 'n/a' : value + ' ' + unit) + ' > ' + limit + ' ' + unit).join('; '));
  process.exitCode = 1;
} else {
  console.log('\nPERF BUDGET: PASS');
}
