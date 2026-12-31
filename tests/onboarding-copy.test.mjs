import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const js = fs.readFileSync(path.join(root, 'src', 'app.js'), 'utf8');
const pick = (re) => [...js.matchAll(re)].map((m) => m[1]).filter((s) => s && !s.includes("'+"));

const titles = pick(/ob-title">([^<']*)</g);
const subs = pick(/ob-sub">([^<']*)</g);
const ctas = pick(/cta\.textContent = '([^']*)'/g).filter((s) => s !== "'");

test('onboarding: every title starts on one line at 390px (<= 24 chars)', () => {
  assert.ok(titles.length >= 6, `expected 6+ onboarding titles, found ${titles.length}`);
  for (const t of titles) assert.ok(t.length <= 24, `title too long (${t.length}): ${t}`);
});

test('onboarding: every sub is one line (<= 34 chars)', () => {
  for (const s of subs) assert.ok(s.length <= 34, `sub too long (${s.length}): ${s}`);
});

test('onboarding: every CTA label is short (<= 16 chars)', () => {
  for (const c of ctas) assert.ok(c.length <= 16, `cta too long (${c.length}): ${c}`);
});
