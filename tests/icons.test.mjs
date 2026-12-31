import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');

function jsFilesIn(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...jsFilesIn(p));
    else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

test('every icon reference resolves to a sprite symbol', () => {
  const ids = new Set([...html.matchAll(/<symbol id="([^"]+)"/g)].map(m => m[1]));
  const refs = new Set();
  for (const m of html.matchAll(/href="#(i-[a-z0-9-]+)"/g)) refs.add(m[1]);
  for (const f of jsFilesIn(join(root, 'src'))) {
    const t = readFileSync(f, 'utf8');
    for (const m of t.matchAll(/#(i-[a-z0-9]+-[a-z0-9-]+)/g)) refs.add(m[1]);
  }
  const missing = [...refs].filter(r => !ids.has(r) && !r.endsWith('-'));
  assert.deepEqual(missing, [], 'missing symbols: ' + missing.join(', '));
  for (const id of ['i-w-sun', 'i-w-cloud', 'i-w-rain']) assert.ok(ids.has(id), 'weather symbol ' + id);
});

test('icon sprite is the Lucide subset (ISC) with 40 symbols', () => {
  const symbols = [...html.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(symbols.length, 40);
  assert.equal(new Set(symbols).size, 40);
  assert.ok(html.includes('Lucide (ISC licence)'), 'sprite carries its attribution comment');
  assert.ok(/i-sleep[^]*?M20\.985 12\.486/.test(html), 'i-sleep is the Lucide moon path');
  assert.ok(/i-check[^]*?<path d="M20 6 9 17l-5-5"/.test(html), 'i-check is the Lucide check path');
});
