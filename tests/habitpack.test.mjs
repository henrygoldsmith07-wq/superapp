import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = require(join(root, 'src', 'lib', 'habit-packs.js'));

test('Maxx 2027 pack: seven headings and the full checklist', () => {
  const pack = P.byId('maxx-2027');
  assert.ok(pack, 'pack missing');
  assert.deepEqual(pack.groups.map(g => g.heading), ['Skin', 'Hair', 'Face', 'Teeth and hygiene', 'Body', 'Style', 'Lifestyle']);
  const items = P.items(pack);
  assert.equal(items.length, 36);
  const names = new Set(items.map(i => i.name.toLowerCase()));
  assert.equal(names.size, items.length, 'duplicate habit names in the pack');
  for (const it of items) {
    assert.ok(it.name.length <= 40, 'name too long for the habit input: ' + it.name);
    assert.ok(it.days >= 1 && it.days <= 7, 'bad weekly target for ' + it.name);
  }
});

test('Maxx 2027 pack: cadence maps to a weekly target', () => {
  const items = P.items(P.byId('maxx-2027'));
  const weekly = items.filter(i => i.cadence === 'weekly');
  assert.equal(weekly.length, 8);
  for (const it of weekly) assert.equal(it.days, 1);
  for (const it of items.filter(i => i.cadence !== 'weekly')) assert.equal(it.days, 7);
  assert.ok(items.some(i => i.cadence === 'nightly' && i.name === 'Sleep 7-9 hours'));
  assert.ok(items.some(i => i.cadence === 'never' && i.name === 'Hands off spots'));
});

test('Maxx 2027 pack is loaded by index.html, cached by sw.js and installed from the habits screen', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const sw = readFileSync(join(root, 'sw.js'), 'utf8');
  const app = readFileSync(join(root, 'src', 'app.js'), 'utf8');
  assert.ok(html.includes('src="./src/lib/habit-packs.js"'), 'pack script not loaded');
  assert.ok(sw.includes("./src/lib/habit-packs.js"), 'pack not in the service-worker shell');
  assert.ok(html.includes('id="habitsPackMaxx"'), 'install button missing');
  assert.ok(html.includes('id="habitPackNote"'), 'pack status line missing');
  assert.ok(app.includes("installHabitPack('maxx-2027')"), 'install button not wired');
  assert.ok(app.includes('HB.newHabit({ name: it.name, days: it.days, icon: it.icon }'), 'pack must build habits through the habit library');
});
