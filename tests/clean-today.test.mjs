import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('clean-open-257: Today hides duplicate cards and the Tip micro-label', () => {
  const i = css.indexOf('/* clean-open-257');
  assert.ok(i > 0, 'clean-open-257 block exists at the end of styles.css');
  const block = css.slice(i);
  for (const sel of ['#hwWidget', '#todayHealth', '#wxJob2', '#wxJob3Wear', '#wxJob4', '#todayDigest', '#briefLine', '.st-tip-k']) {
    assert.ok(block.includes(sel), sel + ' hidden in the clean block');
  }
  assert.equal((html.match(/<span class="st-tip-k">/g) || []).length, 0, 'Tip micro-labels removed from markup');
  assert.ok(html.includes('id="hwWidget"') && html.includes('id="todayDigest"'), 'ids stay mounted for app.js');
});
