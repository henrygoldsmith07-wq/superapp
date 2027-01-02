import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

/*
 * Settings honesty guard. The Account card once shipped with Sign up / Sign in /
 * Sync now / Google / Apple / GitHub buttons while cloud-ui.js was never
 * loaded: dead markup that promised an account and sync Dayward does not have.
 * Dayward is localStorage-only — no account, no server, no sync — so any of
 * those promises coming back into Settings fails here.
 */

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const html = read('index.html');
const css = read('src/styles.css');
const sw = read('sw.js');
const i18n = read('src/lib/i18n.js');

function settingsSlice() {
  const at = html.indexOf('data-screen="settings"');
  assert.ok(at > 0, 'Settings screen is missing from index.html');
  const from = html.lastIndexOf('<section', at);
  const next = html.indexOf('<section class="screen', at);
  return html.slice(from, next > 0 ? next : html.length);
}
const settings = settingsSlice();

test('settings guard: no account, sync, cloud, AI coach or HealthKit promise in Settings', () => {
  const forbidden = [
    [/\bsign[ -]?in\b/i, 'sign in'],
    [/\bsign[ -]?up\b/i, 'sign up'],
    [/\blog[ -]?in\b/i, 'log in'],
    [/sync/i, 'sync'],
    [/supabase/i, 'supabase'],
    [/cloud/i, 'cloud'],
    [/coming soon/i, 'coming soon'],
    [/\bai coach\b/i, 'AI coach'],
    [/healthkit/i, 'HealthKit'],
    [/powers fuller answers/i, 'future AI answers'],
  ];
  for (const [re, label] of forbidden) {
    const hit = settings.match(re);
    assert.equal(hit, null, 'Settings promises "' + label + '": ' + (hit ? hit[0] : ''));
  }
});

test('settings guard: the Account ids and their CSS are gone', () => {
  for (const id of ['acctCard', 'acctStatus', 'acctNote', 'acctEmail', 'acctPassword', 'acctSignUp', 'acctSignIn', 'acctSignOut', 'acctSync', 'acctMagic', 'acctMsg']) {
    assert.ok(!html.includes('id="' + id + '"'), 'dead Account id is back: #' + id);
    assert.ok(!read('src/app.js').includes("'#" + id + "'"), 'app.js reaches dead Account id #' + id);
  }
  assert.ok(!/\.acct(?:-[a-z0-9]+)?(?=[{,:.\s])/.test(css), 'orphaned .acct CSS rule is back');
});

test('settings guard: the cloud modules stay out of the app', () => {
  for (const f of ['src/lib/cloud.js', 'src/lib/cloud-ui.js', 'src/config.js']) {
    assert.ok(!existsSync(join(root, f)), 'unused cloud module is back: ' + f);
    assert.ok(!html.includes(f.replace('src/', './')), 'index.html loads ' + f);
    assert.ok(!sw.includes("'./" + f + "'"), 'sw.js precaches ' + f);
  }
  assert.ok(!/cloud/i.test(html.match(/<script[^>]*src="[^"]+"/g).join('\n')), 'a cloud script tag is back in index.html');
  assert.ok(!/cloud/i.test([...sw.matchAll(/\.\/[^']+\.js/g)].map((m) => m[0]).join('\n')), 'a cloud module is back in the sw SHELL');
  assert.ok(!/cloud/i.test(i18n), 'cloud copy is back in the translations');
});

test('settings guard: the truthful data block says where the day lives and how to back it up', () => {
  for (const id of ['dataGroup', 'dataNote', 'dataMove', 'dataCaveat']) {
    assert.ok(settings.includes('id="' + id + '"'), 'truthful data block is missing #' + id);
  }
  const block = settings.slice(settings.indexOf('id="dataGroup"'));
  assert.match(block, /no Dayward account and no server/i, 'must say there is no account and no server');
  assert.match(block, /Export dayward\.v1\.json/, 'must point at the Export button');
  assert.match(block, /Restore a backup/, 'must point at the Restore section');
  assert.match(block, /Clearing this site&rsquo;s data in your browser wipes the day/i, 'must carry the storage caveat');
  assert.ok(!/<button[^>]*\bdisabled\b/.test(block), 'no disabled button in the data block');
});

test('settings guard: the Export and Restore controls the data block names are mounted', () => {
  for (const id of ['exportBtn', 'exportSettingsBtn', 'backupJson', 'pickFile', 'importBtn', 'backupFile']) {
    assert.ok(settings.includes('id="' + id + '"'), 'backup control named by the data block is missing: #' + id);
  }
  assert.match(settings, /id="exportBtn"[^>]*>Export dayward\.v1\.json</, 'the Export button is labelled as the copy says');
  assert.match(settings, /Restore a backup/, 'the Restore section is labelled as the copy says');
});

test('settings guard: the partner streak counts your own days, not a shared one', () => {
  assert.ok(!/Shared streak/.test(html), 'the partner card must not claim a shared streak');
  assert.ok(!/Shared streak/.test(read('src/app.js')), 'the partner renderer must not claim a shared streak');
  assert.match(settings, /id="partnerNote"/, 'the partner card explains that there is no server');
});
