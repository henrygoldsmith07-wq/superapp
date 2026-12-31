import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const strip = (s) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const one = (re, s) => { const m = s.match(re); return m ? m[1] : null; };

const stations = html.split('<div class="station').slice(1).map((chunk) => ({
  key: one(/data-key="([^"]+)"/, chunk),
  area: one(/data-area="([^"]+)"/, chunk),
  title: one(/data-f="title">([^<]*)</, chunk),
  detail: one(/data-f="detail">([^<]*)</, chunk),
  time: one(/data-f="time">([^<]*)</, chunk),
  icon: one(/<span class="st-tile"><svg class="ic"><use href="#([^"]+)"/, chunk),
  goto: one(/data-goto="([^"]+)"/, chunk),
  toggle: one(/data-toggle="([^"]+)"/, chunk),
  controls: [...chunk.matchAll(/aria-label="([^"]+)"/g)].map((m) => m[1]),
}));

const headings = [...html.matchAll(/<(h[123])([^>]*)>([\s\S]*?)<\/\1>/g)].map((m) => ({
  tag: m[1],
  id: one(/id="([^"]+)"/, m[2]),
  text: strip(m[3]),
}));

const current = { stations, headings };
const SNAP = path.join(root, 'tests', 'station-snapshot.json');
if (process.env.UPDATE_SNAPSHOT === '1') fs.writeFileSync(SNAP, JSON.stringify(current, null, 2) + '\n');

test('snapshot: station headings and key ids match tests/station-snapshot.json', () => {
  assert.ok(fs.existsSync(SNAP), 'missing tests/station-snapshot.json — run with UPDATE_SNAPSHOT=1 to write it');
  const saved = JSON.parse(fs.readFileSync(SNAP, 'utf8'));
  assert.deepEqual(current.stations, saved.stations);
  assert.deepEqual(current.headings, saved.headings);
});

test('snapshot: six stations, day order and complete fields', () => {
  assert.deepEqual(stations.map((s) => s.key), ['move', 'suppsAM', 'screen', 'study', 'suppsPM', 'sleep']);
  for (const s of stations) {
    for (const f of ['key', 'area', 'title', 'detail', 'time', 'icon', 'goto', 'toggle']) {
      assert.ok(s[f], `station ${s.key} missing ${f}`);
    }
  }
});

test('snapshot: every station toggle matches its key', () => {
  stations.forEach((s) => assert.equal(s.toggle, s.key, `station ${s.key} toggle mismatch`));
});
