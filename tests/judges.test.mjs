import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const JG = require(join(root, 'src/lib/judges.js'));
const rest0 = () => JG.verdicts(null);

test('five judges wait in the rest state until a week compares', () => {
  const rest = JG.verdicts(null);
  assert.equal(rest.length, 5);
  assert.deepEqual(rest.map((r) => r.verdict), ['rest', 'rest', 'rest', 'rest', 'rest']);
  assert.match(JG.describe(rest), /waiting for a full week/i);
  const svg = JG.svg(rest);
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="The five judges are waiting for a full week\."/);
  assert.equal([...svg.matchAll(/class="jd-card"/g)].length, 5, 'every judge still gets a placard');
});

test('each judge has its own silhouette, colour role and prop', () => {
  const res = JG.verdicts({ hasCompare: true, moved: [{ area: 'move' }, { area: 'mood' }], slipped: [{ area: 'screen' }] });
  assert.deepEqual(res.map((r) => r.verdict), ['up', 'down', 'level', 'level', 'up']);
  const svg = JG.svg(res);
  const ids = [...svg.matchAll(/class="jd jd-([a-z]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, 5);
  assert.equal(new Set(ids).size, 5, 'five different silhouettes');
  const props = [...svg.matchAll(/jd-prop-([a-z]+)/g)].map((m) => m[1]);
  assert.equal(new Set(props).size, 5, 'five different props');
  for (const h of ['--move', '--screen', '--sleep', '--supps', '--sun']) {
    assert.ok(svg.includes('var(' + h + ')'), 'colour role ' + h);
  }
  assert.ok(!/gradient/i.test(svg), 'flat fills only, no gradients');
  assert.ok(svg.includes('aria-label="The five judges: Move up, Screen down, Sleep level, Supps level, Mood up."'));
  assert.match(JG.describe(res), /^The five judges: Move up, Screen down, Sleep level, Supps level, Mood up\.$/);
  assert.equal(JG.caption(res), 'Move up, Screen down, Sleep level, Supps level, Mood up.');
  assert.equal(JG.caption(rest0()), 'Waiting for a full week.');
});

test('the Sunday review renders the judges, with a reduced-motion-safe reveal', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const app = readFileSync(join(root, 'src/app.js'), 'utf8');
  const css = readFileSync(join(root, 'src/styles.css'), 'utf8');
  const sw = readFileSync(join(root, 'sw.js'), 'utf8');
  assert.match(html, /src="\.\/src\/lib\/judges\.js"/);
  assert.ok(html.indexOf('lib/judges.js') < html.indexOf('src/app.js'), 'judges.js loads before app.js');
  assert.match(app, /window\.DaywardJudges/);
  assert.match(app, /judgesHtml\(rv\)/);
  assert.match(app, /judgesHtml\(null\)/);
  assert.match(css, /@keyframes jd-rise/);
  assert.match(css, /prefers-reduced-motion: reduce\)\s*\{\s*\.jd,\s*\.jd-card\s*\{\s*animation:\s*none/);
  assert.ok(sw.includes('./src/lib/judges.js'), 'judges.js is precached');
});

test('D10 screens keep the unslop guards: flat fills, 44px targets, empty state, reduced motion', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const css = readFileSync(join(root, 'src/styles.css'), 'utf8');
  const start = css.indexOf('.rem-hero');
  const end = css.indexOf('.rv-judges');
  const rem = css.slice(start, end);
  const jd = css.slice(end, end + 1200);
  assert.ok(rem.length > 500, 'reminder styles exist');
  assert.ok(!/gradient/i.test(rem), 'reminder screen has no gradients');
  assert.ok(!/gradient/i.test(jd), 'judges block has no gradients');
  assert.match(rem, /\.rem-body\{[^}]*min-height:44px/, 'reminder rows are 44px targets');
  assert.match(rem, /\.rem-open\{[^}]*min-height:44px[^}]*min-width:44px/, 'Schedule entry button is a 44px target');
  assert.match(rem, /@media \(prefers-reduced-motion: reduce\)\{\.rem-row/, 'reminder motion respects reduced motion');
  assert.match(html, /id="remEmpty"[^>]*hidden/, 'reminder empty state is in the DOM');
  assert.match(html, /id="remSetup"/, 'empty state carries one action');
  assert.match(html, /id="remList"/, 'reminder list is mounted');
});
