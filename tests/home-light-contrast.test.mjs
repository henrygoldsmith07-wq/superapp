import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

function parseVars(sel) {
  const i = css.indexOf(sel);
  assert.ok(i >= 0, 'theme block present: ' + sel);
  const open = css.indexOf('{', i);
  const close = css.indexOf('}', open);
  const out = {};
  for (const m of css.slice(open + 1, close).matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}
function hexToRgb(c) {
  let h = c.trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function lum(rgb) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
}
function ratio(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test('Today energy value and evening title use theme tokens so they read in every theme', () => {
  const i = css.indexOf('/* home-light-contrast-281');
  assert.ok(i > 0, 'home-light-contrast-281 block exists at the end of styles.css');
  const block = css.slice(i);
  assert.ok(block.includes('.en-num{color:var(--t-strong)}'), 'energy number uses --t-strong');
  assert.ok(block.includes('.ev-k{color:var(--t-title)}'), 'evening check-in title uses --t-title');
  assert.ok(block.includes('.ln-title{color:var(--t-strong)}'), 'light nudge title uses --t-strong');
  assert.ok(block.includes('html[data-theme="paper"] .light-nudge'), 'light nudge has a paper-theme surface');
  assert.ok(block.includes('html:not([data-theme]) .light-nudge'), 'light nudge covers the prefers-color-scheme fallback');
});

test('Today reading text clears WCAG AA on its card in dusk and paper', () => {
  const dusk = parseVars(':root');
  const paper = parseVars('html[data-theme="paper"]');
  for (const [name, t] of [['dusk', dusk], ['paper', paper]]) {
    const card = hexToRgb(t['surface']);
    assert.ok(ratio(hexToRgb(t['t-strong']), card) >= 4.5, name + ' t-strong on surface');
    assert.ok(ratio(hexToRgb(t['t-title']), card) >= 4.5, name + ' t-title on surface');
    assert.ok(ratio(hexToRgb(t['muted']), card) >= 4.5, name + ' muted on surface');
    assert.ok(ratio(hexToRgb(t['sun']), card) >= 4.5, name + ' sun on surface');
  }
});
