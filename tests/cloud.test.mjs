import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const C = require('../src/lib/cloud.js');

const CFG = { url: 'https://example.supabase.co/', anonKey: 'pk_test' };

function mockFetch(responses) {
  const calls = [];
  const fn = async (url, opts) => {
    calls.push({ url, opts });
    const r = responses.shift() || { status: 200, body: '' };
    const text = typeof r.body === 'string' ? r.body : JSON.stringify(r.body);
    return { ok: r.status >= 200 && r.status < 300, status: r.status, text: async () => text };
  };
  fn.calls = calls;
  return fn;
}

test('cloud: config is normalised and stripped of trailing slashes', () => {
  const c = C.normaliseCfg(CFG);
  assert.equal(c.url, 'https://example.supabase.co');
  assert.equal(c.key, 'pk_test');
  assert.equal(c.ok, true);
  assert.equal(C.normaliseCfg({}).ok, false);
});

test('cloud: signIn posts password grant and maps the session', async () => {
  const f = mockFetch([{ status: 200, body: { access_token: 'at', refresh_token: 'rt', expires_in: 3600, user: { id: 'u1', email: 'a@b.co' } } }]);
  const res = await C.signIn(CFG, { email: 'a@b.co', password: 'secret12' }, f);
  assert.equal(res.ok, true);
  assert.equal(res.session.user_id, 'u1');
  assert.equal(res.session.access_token, 'at');
  assert.ok(f.calls[0].url.endsWith('/auth/v1/token?grant_type=password'));
  assert.equal(f.calls[0].opts.headers.apikey, 'pk_test');
  assert.equal(JSON.parse(f.calls[0].opts.body).email, 'a@b.co');
});

test('cloud: signIn surfaces the server error message', async () => {
  const f = mockFetch([{ status: 400, body: { error_description: 'Invalid login credentials' } }]);
  const res = await C.signIn(CFG, { email: 'a@b.co', password: 'nope' }, f);
  assert.equal(res.ok, false);
  assert.match(res.error, /Invalid login credentials/);
});

test('cloud: signUp returns needsConfirmation when no session comes back', async () => {
  const f = mockFetch([{ status: 200, body: { user: { id: 'u2', email: 'new@b.co' } } }]);
  const res = await C.signUp(CFG, { email: 'new@b.co', password: 'secret12' }, f);
  assert.equal(res.ok, true);
  assert.equal(res.needsConfirmation, true);
  assert.equal(res.session, null);
});

test('cloud: signOut posts to logout with the bearer token', async () => {
  const f = mockFetch([{ status: 204, body: '' }]);
  const res = await C.signOut(CFG, { access_token: 'at' }, f);
  assert.equal(res.ok, true);
  assert.ok(f.calls[0].url.endsWith('/auth/v1/logout'));
  assert.equal(f.calls[0].opts.headers.Authorization, 'Bearer at');
});

test('cloud: getUser fetches the id and email for an OAuth session', async () => {
  const f = mockFetch([{ status: 200, body: { id: 'u9', email: 'o@b.co' } }]);
  const res = await C.getUser(CFG, { access_token: 'at' }, f);
  assert.equal(res.ok, true);
  assert.equal(res.user.id, 'u9');
  assert.equal(f.calls[0].opts.headers.Authorization, 'Bearer at');
});

test('cloud: pull reads the signed-in user row', async () => {
  const f = mockFetch([{ status: 200, body: [{ state: { today: [1] }, updated_at: '2026-12-31T00:00:00Z' }] }]);
  const res = await C.pull(CFG, { access_token: 'at', user_id: 'u1' }, f);
  assert.equal(res.ok, true);
  assert.deepEqual(res.row.state, { today: [1] });
  assert.match(f.calls[0].url, /dayward_state\?user_id=eq\.u1&select=state,updated_at/);
  assert.equal(f.calls[0].opts.headers.Authorization, 'Bearer at');
});

test('cloud: pull returns a null row when nothing is stored yet', async () => {
  const f = mockFetch([{ status: 200, body: [] }]);
  const res = await C.pull(CFG, { access_token: 'at', user_id: 'u1' }, f);
  assert.equal(res.ok, true);
  assert.equal(res.row, null);
});

test('cloud: push upserts the state blob with merge-duplicates', async () => {
  const f = mockFetch([{ status: 201, body: '' }]);
  const res = await C.push(CFG, { access_token: 'at', user_id: 'u1' }, { mood: 7 }, f);
  assert.equal(res.ok, true);
  assert.equal(f.calls[0].opts.method, 'POST');
  assert.equal(f.calls[0].opts.headers.Prefer, 'resolution=merge-duplicates');
  const body = JSON.parse(f.calls[0].opts.body);
  assert.equal(body.user_id, 'u1');
  assert.deepEqual(body.state, { mood: 7 });
  assert.ok(body.updated_at);
});

test('cloud: push and pull refuse without a session', async () => {
  const f = mockFetch([]);
  const p = await C.push(CFG, null, {}, f);
  const q = await C.pull(CFG, null, f);
  assert.equal(p.ok, false);
  assert.equal(q.ok, false);
  assert.equal(f.calls.length, 0);
});

test('cloud: oauthUrl builds provider redirects and rejects unknown providers', () => {
  const u = C.oauthUrl(CFG, 'google', 'https://app.example/');
  assert.match(u, /^https:\/\/example\.supabase\.co\/auth\/v1\/authorize\?provider=google&redirect_to=https%3A%2F%2Fapp\.example%2F$/);
  assert.match(C.oauthUrl(CFG, 'apple', 'https://x/'), /provider=apple/);
  assert.match(C.oauthUrl(CFG, 'github', 'https://x/'), /provider=github/);
  assert.equal(C.oauthUrl(CFG, 'myspace', 'https://x/'), '');
  assert.equal(C.oauthUrl({}, 'google', 'https://x/'), '');
});

test('cloud: parseHash reads the OAuth session and cleans nothing else', () => {
  const s = C.parseHash('#access_token=at&refresh_token=rt&expires_in=3600&token_type=bearer');
  assert.equal(s.access_token, 'at');
  assert.equal(s.refresh_token, 'rt');
  assert.equal(s.token_type, 'bearer');
  assert.ok(s.expires_at > 0);
  assert.equal(C.parseHash(''), null);
  assert.equal(C.parseHash('#foo=bar'), null);
  const e = C.parseHash('#error=access_denied&error_description=Provider+not+enabled');
  assert.match(e.error, /Provider not enabled/);
});

test('cloud: magicLink posts an otp request and reports errors', async () => {
  const f = mockFetch([{ status: 200, body: {} }]);
  const res = await C.magicLink(CFG, 'a@b.co', f);
  assert.equal(res.ok, true);
  assert.ok(f.calls[0].url.endsWith('/auth/v1/otp'));
  assert.deepEqual(JSON.parse(f.calls[0].opts.body), { email: 'a@b.co', create_user: true });
  const bad = await C.magicLink(CFG, '', f);
  assert.equal(bad.ok, false);
});

test('cloud: mergeState unions day entries and keeps local scalars', () => {
  const local = { history: [{ date: '2026-12-29', v: 1 }], theme: 'dusk', mood: { '2026-12-29': 7 } };
  const remote = { history: [{ date: '2026-12-28', v: 2 }, { date: '2026-12-29', v: 1 }], theme: 'paper', mood: { '2026-12-28': 5 } };
  const m = C.mergeState(local, remote);
  assert.equal(m.history.length, 2);
  assert.equal(m.theme, 'dusk');
  assert.deepEqual(Object.keys(m.mood).sort(), ['2026-12-28', '2026-12-29']);
  assert.equal(C.mergeState(null, remote), remote);
  assert.equal(C.mergeState(local, null), local);
});

test('cloud: session storage saves, loads and clears; pending flag round-trips', () => {
  const mem = {};
  const storage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  assert.equal(C.loadSession(storage), null);
  C.saveSession(storage, { access_token: 'at', user_id: 'u1' });
  assert.equal(C.loadSession(storage).user_id, 'u1');
  C.saveSession(storage, null);
  assert.equal(C.loadSession(storage), null);
  C.markPending(storage, true);
  assert.equal(C.isPending(storage), true);
  C.markPending(storage, false);
  assert.equal(C.isPending(storage), false);
});
