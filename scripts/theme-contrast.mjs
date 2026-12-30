import fs from 'node:fs';

const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

function blockFor(selector) {
  const i = css.indexOf(selector);
  if (i < 0) throw new Error('selector not found: ' + selector);
  const open = css.indexOf('{', i);
  let depth = 0, j = open;
  for (; j < css.length; j++) {
    if (css[j] === '{') depth++;
    else if (css[j] === '}') { depth--; if (!depth) break; }
  }
  return css.slice(open + 1, j);
}
function parseVars(block) {
  const out = {};
  const re = /--([a-z0-9-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(block))) out[m[1]] = m[2].trim();
  return out;
}

const rootVars = parseVars(blockFor(':root'));
const THEME_NAMES = ['dusk', 'dawn', 'forest', 'paper'];
const themes = {};
for (const name of THEME_NAMES) {
  themes[name] = Object.assign({}, rootVars, parseVars(blockFor('html[data-theme="' + name + '"]')));
}

function parseColor(c) {
  c = c.trim();
  if (c.startsWith('#')) {
    let h = c.slice(1);
    if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) throw new Error('bad colour: ' + c);
  const p = m[1].split(',').map(Number);
  return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
}
function over(fg, bg) {
  const a = fg[3];
  return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
}
function lum(c) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}
function ratio(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const PAIRS = [
  ['text', 'bg', 4.5, 'text / bg'],
  ['text', 'surface', 4.5, 'text / surface'],
  ['text', 'card-top', 4.5, 'text / card'],
  ['t-strong', 'card-top', 4.5, 'strong / card'],
  ['t-title', 'card-top', 4.5, 'title / card'],
  ['t-body', 'card-top', 4.5, 'body / card'],
  ['t-quiet', 'card-top', 4.5, 'quiet / card'],
  ['muted', 'bg', 4.5, 'muted / bg'],
  ['muted', 'surface', 4.5, 'muted / surface'],
  ['muted', 'card-top', 4.5, 'muted / card'],
  ['dim', 'bg', 4.5, 'dim / bg'],
  ['dim', 'card-top', 4.5, 'dim / card'],
  ['move', 'bg', 4.5, 'move / bg'],
  ['screen', 'bg', 4.5, 'screen / bg'],
  ['sleep', 'bg', 4.5, 'sleep / bg'],
  ['supps', 'bg', 4.5, 'supps / bg'],
  ['move', 'card-top', 4.5, 'move / card'],
  ['screen', 'card-top', 4.5, 'screen / card'],
  ['sleep', 'card-top', 4.5, 'sleep / card'],
  ['supps', 'card-top', 4.5, 'supps / card'],
  ['sun', 'bg', 4.5, 'sun / bg'],
  ['sun', 'card-top', 4.5, 'sun / card'],
  ['warn', 'bg', 4.5, 'warn / bg'],
  ['warn', 'card-top', 4.5, 'warn / card'],
  ['wr-lime-fg', 'wr-lime-bg', 4.5, 'wrapped lime'],
  ['wr-forest-fg', 'wr-forest-bg', 4.5, 'wrapped forest'],
  ['wr-black-fg', 'wr-black-bg', 4.5, 'wrapped black'],
  ['wr-cream-fg', 'wr-cream-bg', 4.5, 'wrapped cream'],
  ['wr-done-fg', 'wr-done-bg', 4.5, 'wrapped done button']
];

let failures = 0;

// the no-JS / pre-paint light fallback must mirror the paper preset exactly
const paperBlock = parseVars(blockFor('html[data-theme="paper"]'));
const mediaBlock = parseVars(blockFor('html:not([data-theme])') );
const drift = Object.keys(paperBlock).filter((k) => mediaBlock[k] !== paperBlock[k]);
if (drift.length) { failures++; console.log('FAIL light fallback drift between paper and @media: ' + drift.join(', ')); }

// identity guard: dusk keeps the Dayward four day hues and the ink-blue ground
const HUES = ['#FF9560', '#6CCBFF', '#9A97FF', '#B9E87A'];
const duskHues = ['move', 'screen', 'sleep', 'supps'].map((k) => themes.dusk[k].toUpperCase());
if (duskHues.join() !== HUES.join() || themes.dusk.bg.toUpperCase() !== '#0B0E14') { failures++; console.log('FAIL dusk identity drifted: ' + duskHues.join(', ')); }

// every theme must define the full token set
const REQUIRED = ['bg', 'surface', 'surface-2', 'surface-3', 'line', 'line-strong', 'text', 'muted', 'dim', 'move', 'move-rgb', 'screen', 'screen-rgb', 'sleep', 'sleep-rgb', 'supps', 'supps-rgb', 'sun', 'sun-rgb', 'warn', 'ink', 't-strong', 't-title', 't-body', 't-quiet', 'stage-1', 'stage-2', 'stage-3', 'card-top', 'card-bot', 'card-hi-top', 'card-hi-bot', 'panel-top', 'panel-bot', 'disc-top', 'disc-bot', 'nav-bg', 'nav-line', 'onboard-1', 'onboard-2', 'onboard-3', 'w-1', 'w-2', 'w-3', 'w-4', 'w-5', 'glow-rgb', 'traveller', 'wr-lime-bg', 'wr-lime-fg', 'wr-forest-bg', 'wr-forest-fg', 'wr-black-bg', 'wr-black-fg', 'wr-cream-bg', 'wr-cream-fg', 'wr-done-bg', 'wr-done-fg', 'wr-dot-1', 'wr-dot-2', 'wr-dot-3', 'wr-glow-rgb'];
for (const name of THEME_NAMES) {
  const missing = REQUIRED.filter((k) => !(k in themes[name]));
  if (missing.length) { failures++; console.log('FAIL ' + name + ' missing tokens: ' + missing.join(', ')); }
}
const rows = [];
for (const name of THEME_NAMES) {
  const t = themes[name];
  const bg = parseColor(t['bg']);
  const paint = (k) => (k === 'nav-bg' ? over(parseColor(t[k]), bg) : parseColor(t[k]));
  for (const [fgKey, bgKey, min, label] of PAIRS) {
    const r = ratio(paint(fgKey), paint(bgKey));
    const ok = r >= min;
    if (!ok) failures++;
    rows.push({ theme: name, pair: label, ratio: r.toFixed(2), min, ok });
  }
  // nav ground is translucent over bg: check text + muted on the composited ground
  for (const fgKey of ['text', 'muted', 'dim']) {
    const r = ratio(paint(fgKey), paint('nav-bg'));
    const ok = r >= 4.5;
    if (!ok) failures++;
    rows.push({ theme: name, pair: fgKey + ' / nav', ratio: r.toFixed(2), min: 4.5, ok });
  }
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(rows));
} else {
  let current = '';
  for (const r of rows) {
    if (r.theme !== current) { current = r.theme; console.log('\n' + current.toUpperCase()); }
    console.log('  ' + (r.ok ? 'PASS' : 'FAIL') + '  ' + r.ratio.padStart(5) + '  (min ' + r.min + ')  ' + r.pair);
  }
  console.log('\n' + (failures ? failures + ' pairing(s) below AA' : 'All ' + rows.length + ' pairings pass WCAG AA'));
}
process.exit(failures ? 1 : 0);