import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'src', 'app.js'), 'utf8');
const start = html.indexOf('data-screen="screen"');
const end = html.indexOf('data-screen="sleep"');
const screenHtml = html.slice(start, end);

test('clean-open-258: Screen screen has no duplicate cap label, date source or chip', () => {
  assert.ok(!screenHtml.includes('id="screenMeta"'), 'duplicate "Cap 3h today" kicker removed');
  assert.ok(!screenHtml.includes('41 pickups'), 'hardcoded date/pickups line removed');
  assert.ok(!screenHtml.includes('Time on screen today'), 'duplicate anchor label removed');
  assert.ok(!screenHtml.includes('id="capNow"'), 'percentage chip removed');
  assert.ok(!screenHtml.includes('Today · sample'), 'sample meta removed');
  assert.ok(!screenHtml.includes('· 3h cap'), 'duplicate meta removed');
});

test('clean-open-258: Screen screen keeps its working controls and single anchor', () => {
  for (const id of ['screenBig', 'screenSub', 'capbar', 'capFill', 'screenMinus', 'screenPlus', 'appRings', 'appLegend', 'curfewSwitch', 'screenBars', 'screenInsight', 'screenMore']) {
    assert.ok(screenHtml.includes('id="' + id + '"'), 'still mounted: #' + id);
  }
});

test('clean-open-258: renderScreenTime no longer touches the removed nodes', () => {
  assert.ok(!app.includes("$('#screenMeta')"), 'screenMeta reference removed');
  assert.ok(!app.includes("$('#capNow')"), 'capNow reference removed');
});
