import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFile(path.join(ROOT, p), 'utf8');

test('reduced motion: global CSS block kills animation and transition durations', async () => {
  const css = await read('src/styles.css');
  const start = css.indexOf('@media (prefers-reduced-motion:reduce)');
  assert.ok(start >= 0, 'a prefers-reduced-motion media block exists');
  const block = css.slice(start, css.indexOf('\n}', start) + 2);
  assert.ok(block.includes('*,*::before,*::after'), 'the block targets every element and pseudo-element');
  for (const rule of [
    'animation-duration:.001ms !important',
    'animation-delay:0s !important',
    'animation-iteration-count:1 !important',
    'transition-duration:.001ms !important',
    'transition-delay:0s !important',
    'scroll-behavior:auto !important',
  ]) assert.ok(block.includes(rule), 'reduced-motion block missing ' + rule);
});

test('reduced motion: JS helper reads the media query', async () => {
  const app = await read('src/app.js');
  assert.ok(app.includes("window.matchMedia('(prefers-reduced-motion: reduce)')"), 'matchMedia reads prefers-reduced-motion');
  assert.match(app, /function prefersReducedMotion\(\)\s*\{/);
  assert.ok(app.includes('prefersReducedMotion()'), 'JS motion guards call the helper');
});

test('reduced motion: every requestAnimationFrame is behind the helper', async () => {
  const app = await read('src/app.js');
  const lines = app.split('\n');
  lines.forEach((line, i) => {
    if (!line.includes('requestAnimationFrame(')) return;
    const near = lines.slice(Math.max(0, i - 14), i + 1).join('\n');
    assert.ok(near.includes('prefersReducedMotion()'), 'rAF at line ' + (i + 1) + ' has no reduced-motion guard');
  });
});

test('reduced motion: rest ring timers degrade to a 1s cadence', async () => {
  const app = await read('src/app.js');
  assert.ok(app.includes('prefersReducedMotion() ? setTimeout(tickRunnerRest, 1000) : requestAnimationFrame(tickRunnerRest)'), 'runner rest ring falls back to setTimeout when reduced');
  assert.ok(app.includes('setInterval(tickRest, prefersReducedMotion() ? 1000 : 250)'), 'move rest ring slows to 1s when reduced');
  assert.ok(app.includes('clearTimeout(runner.raf)'), 'pending reduced-motion rest timer is cleared on stop');
});
