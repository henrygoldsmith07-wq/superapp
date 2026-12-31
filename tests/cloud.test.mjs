import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const C = require('../src/lib/cloud.js');

const store = {};
globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
C.configure({ url: 'https://x.supabase.co', anonKey: 'anon-key' });

function mockFetch(reply) {
  const calls = [];
  const fn = (url, opts) => { calls.push({ url, opts }); return Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(JSON.stringify(reply)) }); };
  fn.calls = calls;
  return fn;
}

test('cloud: signUp posts to the signup endpoint with the anon key', async () => {
  const f = mockFetch({ user: { id: 'u1' } });
  await C.signUp('a@b.c', 'pw', { fetchImpl: f });
  assert.equal(f.calls[0].url, 'https://x.supabase.co/auth/v1/signup');
  assert.equal(f.calls[0].opts.headers.apikey, 'anon-key');
  assert.deepEqual(JSON.parse(f.calls[0].opts.body), { email: 'a@b.c', password: 'pw' });
});

test('cloud: signIn stores the session and pull reads one row', async () => {
  const f = mockFetch({ access_token: 'tok', refresh_token: 'r', user: { id: 'u1', email: 'a@b.c' } });
  await C.signIn('a@b.c', 'pw', { fetchImpl: f });
  assert.equal(C.loadSession().access_token, 'tok');
  assert.match(f.calls[0].url, /grant_type=password/);
  const g = mockFetch([{ state: { a: 1 }, updated_at: '2026-01-01' }]);
  const row = await C.pull('u1', 'tok', { fetchImpl: g });
  assert.deepEqual(row.state, { a: 1 });
  assert.match(g.calls[0].url, /user_id=eq.u1/);
  assert.equal(g.calls[0].opts.headers.Authorization, 'Bearer tok');
});

test('cloud: push upserts the dayward_state blob as the user', async () => {
  const f = mockFetch([]);
  await C.push('u1', 'tok', { v: 1 }, { fetchImpl: f });
  assert.equal(f.calls[0].url, 'https://x.supabase.co/rest/v1/dayward_state');
  assert.equal(f.calls[0].opts.headers.Prefer, 'resolution=merge-duplicates');
  assert.deepEqual(JSON.parse(f.calls[0].opts.body).user_id, 'u1');
});

test('cloud: oauth url and hash parsing', () => {
  assert.equal(C.oauthUrl('github', 'https://app.test'), 'https://x.supabase.co/auth/v1/authorize?provider=github&redirect_to=https%3A%2F%2Fapp.test');
  const s = C.parseHash('#access_token=abc&refresh_token=r1&expires_in=3600');
  assert.equal(s.access_token, 'abc');
  assert.equal(s.refresh_token, 'r1');
  assert.equal(C.parseHash('#error=denied'), null);
});

test('cloud: magic link otp and errors surface the provider message', async () => {
  const f = mockFetch({});
  await C.otp('a@b.c', { fetchImpl: f });
  assert.equal(f.calls[0].url, 'https://x.supabase.co/auth/v1/otp');
  const bad = () => Promise.resolve({ ok: false, status: 400, text: () => Promise.resolve(JSON.stringify({ msg: 'provider not enabled' })) });
  await assert.rejects(() => C.otp('a@b.c', { fetchImpl: bad }), /provider not enabled/);
});

test('cloud: merge keeps the newest state', () => {
  assert.deepEqual(C.mergeState({ updatedAt: 1 }, { updatedAt: 2 }), { updatedAt: 2 });
  assert.deepEqual(C.mergeState({ updatedAt: 5 }, { updatedAt: 2 }), { updatedAt: 5 });
});
