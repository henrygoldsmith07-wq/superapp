import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const css = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
const rootBlock = css.slice(css.indexOf(':root{'), css.indexOf('}', css.indexOf(':root{')) + 1);
const tok = (name) => {
  const m = rootBlock.match(new RegExp('--' + name.replace('-', '\\-') + ':\\s*([^;]+);'));
  return m ? m[1].trim() : null;
};
const hex = (h) => (h && h.startsWith('#') && h.length === 7 ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : null);
const lum = (rgb) => (rgb ? 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] : NaN);

test('dark mode: surfaces are tinted black, never neutral or pure', () => {
  for (const t of ['bg', 'surface', 'surface-2', 'surface-3']) {
    const rgb = hex(tok(t));
    assert.ok(rgb, `${t} is not a 6-digit hex`);
    assert.notDeepEqual(rgb, [0, 0, 0], `${t} is pure black`);
    assert.ok(rgb[2] > rgb[0], `${t} is not tinted cool (b <= r): ${tok(t)}`);
    assert.ok(lum(rgb) < 60, `${t} is too bright for a dark surface: ${tok(t)}`);
  }
});

test('dark mode: closer things are lighter', () => {
  const l = (t) => lum(hex(tok(t)));
  assert.ok(l('surface') > l('bg'), 'surface should sit above bg');
  assert.ok(l('surface-2') > l('surface'), 'surface-2 should sit above surface');
  assert.ok(l('surface-3') >= l('surface-2'), 'surface-3 should sit above surface-2');
});

test('dark mode: body text is softened white (~90%), never #fff', () => {
  for (const t of ['text', 't-strong', 't-title', 'traveller']) {
    const v = tok(t);
    assert.notEqual((v || '').toLowerCase(), '#ffffff', `${t} must not be pure white`);
    const pct = lum(hex(v)) / 255;
    assert.ok(pct >= 0.84 && pct <= 0.98, `${t} should land between 84% and 98% luminance (got ${Math.round(pct * 100)}%)`);
  }
});

test('dark mode: muted text still clears 3:1 on the base surface', () => {
  const c = (v) => (v.match(/[0-9a-f]{2}/gi) || []).map((x) => parseInt(x, 16));
  const bg = hex(tok('bg'));
  for (const t of ['muted', 'dim']) {
    const fg = hex(tok(t));
    assert.ok(fg, `${t} not hex`);
    const ratio = (a, b) => {
      const L = (v) => {
        const s = v.map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)));
        return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
      };
      const [l1, l2] = [L(a), L(b)].sort((x, y) => y - x);
      return (l1 + 0.05) / (l2 + 0.05);
    };
    assert.ok(ratio(fg, bg) >= 3, `${t} contrast ${ratio(fg, bg).toFixed(2)} below 3:1`);
  }
});

test('dark mode: hairlines are low-alpha white, not solid', () => {
  for (const t of ['line', 'line-strong']) {
    const v = tok(t);
    assert.ok(/rgba\(255,255,255,\.\d+\)/.test(v), `${t} should be a low-alpha white line: ${v}`);
  }
});
