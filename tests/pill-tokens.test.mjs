import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'src', 'styles.css'), 'utf8');

const SKIP = /switch|::|-track|\.fp-seg$|\.rb-tabs$|\.rb-min$|\.me-del$|\.ask-input/;

const main = css.slice(0, css.indexOf('pills: shared states'));

function pillRules() {
  const out = [];
  const re = /\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(main))) {
    const body = m[1];
    if (!body.includes('border-radius:var(--pill-r)')) continue;
    const before = main.slice(0, m.index);
    const sel = before.slice(Math.max(before.lastIndexOf('}'), before.lastIndexOf('{')) + 1).replace(/\/\*[\s\S]*?\*\//g, ' ').trim();
    if (!sel || sel.startsWith('@')) continue;
    out.push({ sel, body });
  }
  return out;
}

const pills = pillRules();
const controls = pills.filter(p => !SKIP.test(p.sel));

test('pill tokens: one height drives radius and both paddings', () => {
  for (const t of ['--pill-h:44px', '--pill-icon:18px', '--pill-pad:14px']) {
    assert.ok(css.includes(t), 'missing token ' + t);
  }
  assert.ok(css.includes('--pill-r:calc(var(--pill-h) / 2)'), 'radius must be half the pill height');
  assert.ok(css.includes('--pill-pad-icon:calc((var(--pill-h) - var(--pill-icon)) / 2)'), 'icon padding must centre the icon in the round end');
  assert.ok(css.includes('--pill-pad-text:calc(var(--pill-pad) + .21 * var(--pill-r))'), 'text padding must be the 0.21 r optical step');
});

test('no pill is drawn with a raw 999px radius', () => {
  assert.ok(!/999px/.test(css), 'a pill still hardcodes 999px; use var(--pill-r)');
  assert.ok(pills.length >= 120, 'expected at least 120 pill rules, found ' + pills.length);
});

test('every pill sets the height its paddings re-centre from', () => {
  for (const p of controls) {
    assert.ok(/--pill-h:\d+px/.test(p.body), p.sel + ' must set --pill-h');
  }
});

test('every pill takes its horizontal padding from the concentric tokens', () => {
  for (const p of controls) {
    const pad = p.body.match(/padding:\s*([^;}]+)/);
    assert.ok(pad, p.sel + ' has no padding declaration');
    assert.ok(pad[1].includes('var(--pill-pad-icon)') || pad[1].includes('var(--pill-pad-text)'),
      p.sel + ' uses raw padding: ' + pad[1]);
    const theme = p.body.match(/--pill-h:(\d+)px/);
    if (theme && +theme[1] >= 44) {
      assert.ok(/var\(--pill-pad-(icon|text)\)/.test(pad[1]), p.sel + ' must pad horizontally from the tokens');
    }
  }
});

test('the concentric arithmetic holds at the reference sizes', () => {
  const r = h => h / 2;
  const padIcon = (h, icon) => (h - icon) / 2;
  const padText = h => 14 + 0.21 * r(h);
  assert.equal(padIcon(32, 14), 9, 'a 32px chip with a 14px icon pads 9px on the icon side');
  assert.equal(padIcon(44, 18), 13);
  assert.equal(padIcon(54, 18), 18);
  assert.equal(Math.round(padText(44) * 100) / 100, 18.62, 'a 44px pill pads its text end 18.62px');
  assert.ok(padText(44) > padIcon(44, 18), 'the text end is padded past the icon end - the whole point of the concentric rule');
  assert.ok(padText(54) > padText(44), 'a taller pill pads its text end further');
});

test('pills share one set of states', () => {
  const states = css.slice(css.indexOf('pills: shared states'));
  assert.ok(states.length > 0, 'the shared pill state block is missing');
  assert.ok(/:active\{transform:scale\(var\(--press-scale\)\)/.test(states), 'pressed pills must spring from --press-scale');
  assert.ok(/:focus-visible\{border-radius:var\(--pill-r\)/.test(states), 'focus must keep the pill radius instead of the global 8px');
  assert.ok(/:disabled\{opacity/.test(states), 'disabled pills must dim');
  assert.ok(states.includes('.pill-ghost'), 'the quiet pill variant must exist');
});

test('pills under 44px keep a 44px touch target', () => {
  const hit = css.slice(css.indexOf('sub-44 pills keep their drawn size'));
  assert.ok(hit.length > 0, 'the sub-44 hit-area block is missing');
  for (const p of controls) {
    const hm = p.body.match(/--pill-h:(\d+)px/);
    if (!hm || +hm[1] >= 44) continue;
    for (const cls of p.sel.split(',').map(s => s.trim())) {
      const covered = hit.includes(cls + '::after') || main.includes(cls + '::after');
      assert.ok(covered, cls + ' is under 44px with no 44px hit area');
    }
  }
});
