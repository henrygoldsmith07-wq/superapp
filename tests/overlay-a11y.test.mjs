import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const css = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('overlay a11y: global focus-visible ring is defined', () => {
  assert.ok(css.includes(':focus-visible{outline:2px solid var(--sun)'), 'global focus-visible outline on every control');
});

test('overlay a11y: overlay buttons keep their focus ring', () => {
  for (const cls of ['ask-close', 'ask-chip', 'ask-send']) {
    assert.ok(css.includes('.' + cls + ':focus-visible{'), cls + ' has its own focus-visible ring');
  }
});

test('overlay a11y: no raw numeric z-index values left in styles', () => {
  assert.equal((css.match(/z-index\s*:\s*-?\d/g) || []).length, 0, 'z-index values must use the --z-* tokens');
});

test('overlay a11y: the focus helper is loaded and installed', () => {
  assert.ok(html.includes('./src/lib/focus.js'), 'focus.js script tag present');
  assert.ok(html.includes('DaywardFocus.install(document)'), 'focus trap installed on load');
});

test('overlay a11y: every registered overlay root exists in index.html', () => {
  const focus = fs.readFileSync(path.join(root, 'src', 'lib', 'focus.js'), 'utf8');
  const start = focus.indexOf('var OVERLAYS = [');
  const block = focus.slice(start, focus.indexOf('];', start));
  const ids = [...block.matchAll(/#([a-zA-Z][\w-]*)/g)].map((m) => m[1]);
  assert.ok(ids.length >= 8, 'overlay registry present');
  for (const id of new Set(ids)) {
    assert.ok(html.includes('id="' + id + '"'), 'overlay root missing from index.html: #' + id);
  }
});

test('overlay a11y: medalScreen and wrapped have wired entry points', () => {
  const app = fs.readFileSync(path.join(root, 'src', 'app.js'), 'utf8');
  assert.ok(html.includes('id="medalStrip"'), 'medal strip trigger in index.html');
  assert.ok(app.includes("$('#medalStrip').addEventListener('click'"), 'medal strip opens the medal screen');
  assert.ok(html.includes('id="openWrapped"'), 'wrapped trigger in index.html');
  assert.ok(app.includes("$('#openWrapped').addEventListener('click', openWrapped)"), 'wrapped button opens wrapped');
});

test('overlay a11y: opening an overlay focuses its first focusable control and traps Tab', () => {
  const focus = fs.readFileSync(path.join(root, 'src', 'lib', 'focus.js'), 'utf8');
  assert.ok(focus.includes('items[0].focus()'), 'initial focus lands on the first focusable control');
  assert.ok(/function\s+focusables\s*\(/.test(focus) && /querySelectorAll\(FOCUSABLE\)/.test(focus), 'focusables stays scoped inside the dialog');
  assert.ok(focus.includes('ev.preventDefault(); items[step.index].focus()'), 'Tab wrap moves focus to the wrapped item');
});

test('overlay a11y: Escape closes only the topmost dismissible overlay, via its own close control', () => {
  const src = fs.readFileSync(path.join(root, 'src', 'lib', 'focus.js'), 'utf8');
  assert.ok(src.includes("ev.key === 'Escape'"), 'Escape branch present');
  assert.ok(src.includes('if (!top.dismiss) return;'), 'non-dismissible layers ignore Escape');
  assert.ok(src.includes('var btn = top.el.querySelector(CLOSE_HINT);'), 'close control looked up inside the topmost layer only');
  assert.ok(src.includes('btn.click();'), 'Escape activates the overlay close button');
  assert.ok(src.includes('ev.stopPropagation();'), 'Escape is not also handled by the page behind');
});

test('overlay a11y: Tab never escapes — wrap at the edges and pull stray focus back in', () => {
  const src = fs.readFileSync(path.join(root, 'src', 'lib', 'focus.js'), 'utf8');
  assert.ok(src.includes("doc.addEventListener('focusin'"), 'focusin leakage guard installed');
  assert.ok(src.includes('if (!top.el.contains(ev.target)) focusInto(top.el);'), 'stray focus pulled back into the topmost layer');
  assert.ok(src.includes('var step = tabTarget(at, items.length, ev.shiftKey);'), 'Tab wrap computed from the live focusable list');
  assert.ok(src.includes('if (at === -1 || step.wrap) { ev.preventDefault(); items[step.index].focus(); }'), 'Tab at either edge is intercepted');
});

test('overlay a11y: focus returns to the trigger when a layer closes', () => {
  const src = fs.readFileSync(path.join(root, 'src', 'lib', 'focus.js'), 'utf8');
  assert.ok(src.includes('trigger: trigger'), 'opening records the trigger element');
  assert.ok(src.includes('if (t && doc.contains(t)'), 'close restores focus only to a trigger still in the document');
  assert.ok(src.includes('t.focus();'), 'focus is handed back on close');
});
