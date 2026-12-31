import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'src/app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');

test('index.html has no duplicate ids (dialogs must not repeat)', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  const dup = new Set();
  for (const id of ids) { if (seen.has(id)) dup.add(id); seen.add(id); }
  assert.deepEqual([...dup], []);
});

test('every block element is closed (overlays are siblings, not nested)', () => {
  for (const tag of ['div', 'section', 'main']) {
    const open = (html.match(new RegExp('<' + tag + '\\b', 'g')) || []).length;
    const close = (html.match(new RegExp('</' + tag + '>', 'g')) || []).length;
    assert.equal(open, close, tag + ' open/close mismatch');
  }
});

test('every visible button has an accessible name', () => {
  const bad = [];
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
    const attrs = m[1];
    const inner = m[2];
    if (/\bhidden\b/.test(attrs)) continue;
    const named = /aria-label="[^"]+"/.test(attrs) || /aria-labelledby="[^"]+"/.test(attrs) || /title="[^"]+"/.test(attrs);
    const text = inner.replace(/<[^>]+>/g, '').replace(/&[a-zA-Z]+;/g, 'x').trim();
    if (!named && !text) bad.push(attrs.trim().slice(0, 90));
  }
  assert.deepEqual(bad, []);
});

test('every overlay is a labelled dialog with aria-modal', () => {
  for (const id of ['cook', 'ask', 'noteSheet', 'daySheet', 'routineSheet', 'runner', 'medalScreen', 'wrapped', 'onboard', 'checkin']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing overlay #' + id);
  }
  assert.ok((html.match(/role="dialog"/g) || []).length >= 10, 'dialogs');
  assert.ok((html.match(/aria-modal="true"/g) || []).length >= 10, 'aria-modal');
});

test('the bottom nav is a labelled landmark with aria-current on the active tab', () => {
  assert.ok(/<nav[^>]*id="nav"[^>]*aria-label="[^"]+"/.test(html));
  assert.ok(/class="tab active"[^>]*aria-current="page"/.test(html));
});

test('every overlay traps Tab, returns focus and sets the backdrop inert', () => {
  assert.ok(app.includes('function trapFocus'), 'trapFocus');
  assert.ok(app.includes('function a11yTrap'), 'a11yTrap');
  assert.ok(app.includes('a11yInert'), 'a11yInert');
  for (const id of ['ask', 'noteSheet', 'cook', 'checkin', 'routineSheet', 'runner', 'medalScreen']) {
    assert.ok(app.includes("a11yOpen('#" + id + "')"), 'no a11yOpen for ' + id);
    assert.ok(app.includes("a11yClose('#" + id + "')"), 'no a11yClose for ' + id);
  }
});

test('Escape closes the ask sheet and the hidden nav is inert', () => {
  assert.ok(/Escape[^\n]*ask/.test(app), 'ask Escape');
  assert.ok(app.includes("$('#nav').inert = true"), 'nav inert');
});

test('focus rings, reduced motion and the skip link stay in the stylesheet', () => {
  assert.ok(css.includes(':focus-visible'));
  assert.ok(css.includes('prefers-reduced-motion'));
  assert.ok(css.includes('.skip-link'));
  assert.ok(html.includes('class="skip-link"'));
  assert.ok(/<main[^>]*id="screens"/.test(html));
});

test('decorative icon svgs are hidden from assistive tech', () => {
  assert.ok(app.includes('svg.ic:not([aria-hidden])'));
});
