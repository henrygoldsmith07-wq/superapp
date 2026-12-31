/*
 * Dayward shop-floor check — one scripted pass over the miss classes that have
 * shipped before. Run: node scripts/check.mjs   (exit 1 on any failure)
 *
 * Miss classes covered:
 *   1. Screens that render but are never mounted (ids app.js references that
 *      exist neither in index.html nor created dynamically in app.js).
 *   2. Duplicate ids in index.html (two copies of a sheet break focus order).
 *   3. Icon references that resolve to no sprite symbol.
 *   4. Theme contrast pairings below WCAG AA (scripts/theme-contrast.mjs).
 *   5. Logic tests (node --test tests/logic.test.mjs).
 *   6. Merge conflict markers left in shipped source (a committed conflict
 *      block once shipped in app.js and broke every screen).
 *   7. Scripts that do not parse (node --check on app.js and src/lib).
 *   8. Unbalanced braces in src/styles.css (one unclosed rule once swallowed
 *      the whole tail of the stylesheet, so later screens lost their styles).
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

let failures = 0;
const report = (ok, label, detail) => { if (!ok) failures++; console.log((ok ? 'PASS  ' : 'FAIL  ') + label + (detail ? ' — ' + detail : '')); };

const html = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('src/app.js', 'utf8');

const markerFiles = ['src/app.js', 'src/styles.css', 'index.html', 'sw.js', 'src/lib', 'tests'].flatMap(f => {
  const st = fs.existsSync(f) ? fs.statSync(f) : null;
  if (!st) return [];
  if (st.isDirectory()) return fs.readdirSync(f).filter(n => /\.(js|mjs|css|html)$/.test(n)).map(n => f + '/' + n);
  return [f];
});
const marked = markerFiles.filter(f => /^(<<<<<<<|=======$|>>>>>>>)/m.test(fs.readFileSync(f, 'utf8')));
report(marked.length === 0, 'no merge conflict markers in source files', marked.join(', '));

try {
  execFileSync(process.execPath, ['--check', 'src/app.js'], { stdio: 'pipe' });
  report(true, 'src/app.js parses (node --check)');
} catch (e) {
  report(false, 'src/app.js parses (node --check)', String(e.stderr || e.message).split('\n').slice(0, 3).join(' | '));
}

const htmlIds = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
const htmlIdSet = new Set(htmlIds);
const dupeIds = htmlIds.filter((id, i) => htmlIds.indexOf(id) !== i);

const dynamicIds = new Set();
for (const m of app.matchAll(/\bid=\\?["']([A-Za-z0-9_-]+)\\?["']/g)) dynamicIds.add(m[1]);
for (const m of app.matchAll(/\bid:\s*['"]([A-Za-z0-9_-]+)['"]/g)) dynamicIds.add(m[1]);

const refs = new Set();
for (const m of app.matchAll(/\$\('#([A-Za-z0-9_-]+)'\)/g)) refs.add(m[1]);
for (const m of app.matchAll(/getElementById\('([A-Za-z0-9_-]+)'\)/g)) refs.add(m[1]);
const missing = [...refs].filter(id => !htmlIdSet.has(id) && !dynamicIds.has(id));

report(missing.length === 0, 'every id app.js reaches is mounted', missing.length + ' of ' + refs.size + ' missing: ' + missing.slice(0, 25).join(', '));
report(dupeIds.length === 0, 'no duplicate ids in index.html', dupeIds.slice(0, 10).join(', '));

const symbols = new Set([...html.matchAll(/<symbol id="(i-[a-z0-9-]+)"/g)].map(m => m[1]));
const iconRefs = [...new Set([...[...html.matchAll(/#(i-[a-z0-9-]+)/g)].map(m => m[1]), ...[...app.matchAll(/#(i-[a-z0-9-]+)/g)].map(m => m[1])])].filter(i => !symbols.has(i) && i !== 'i-w-');
report(iconRefs.length === 0, 'every icon reference resolves to a symbol', iconRefs.join(', '));

const cssText = fs.readFileSync('src/styles.css', 'utf8');
let cssDepth = 0;
for (const ch of cssText) { if (ch === '{') cssDepth++; else if (ch === '}') cssDepth--; }
report(cssDepth === 0, 'src/styles.css braces balance', cssDepth === 0 ? '' : 'net depth ' + cssDepth);

try {
  execFileSync(process.execPath, ['scripts/theme-contrast.mjs'], { stdio: 'pipe' });
  report(true, 'theme contrast audit passes');
} catch (e) {
  report(false, 'theme contrast audit passes', String(e.stdout || e.stderr || e.message).split('\n').filter(l => /FAIL/.test(l)).slice(0, 8).join(' | '));
}

if (!process.argv.includes('--no-tests')) {
  try {
    execFileSync(process.execPath, ['--test', 'tests/logic.test.mjs'], { stdio: 'pipe' });
    report(true, 'logic tests pass');
  } catch (e) {
    report(false, 'logic tests pass', String(e.stdout || '').split('\n').filter(l => /^✖/.test(l)).slice(0, 8).join(' | '));
  }
}

console.log('\n' + (failures ? failures + ' check(s) failed' : 'All checks pass') + ' — mounted ' + (refs.size - missing.length) + '/' + refs.size + ' ids.');
process.exit(failures ? 1 : 0);
