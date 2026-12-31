/*
 * Dayward — account and sync adapter (Supabase Auth + PostgREST).
 * Pure functions with an injected fetch, so the logic is tested offline with a mock.
 * The app stays local-first: without an account nothing here runs.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardCloud = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SESSION_KEY = 'dayward.account.session';
  var SYNC_KEY = 'dayward.account.sync';
  var PROVIDERS = ['google', 'apple', 'github'];

  function normaliseCfg(cfg) {
    cfg = cfg || {};
    var url = String(cfg.url || '').replace(/\/+$/, '');
    var key = cfg.anonKey || cfg.key || '';
    return { url: url, key: key, ok: !!url && !!key };
  }

  function headers(cfg, token) {
    var h = { apikey: cfg.key, 'content-type': 'application/json' };
    if (token) h['Authorization'] = 'Bearer ' + token;
    return h;
  }

  function request(fetchImpl, url, opts) {
    return fetchImpl(url, opts).then(function (res) {
      var read = res.text ? res.text() : Promise.resolve('');
      return read.then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
        return { ok: res.ok !== false && res.status >= 200 && res.status < 300, status: res.status, data: data };
      });
    }).catch(function (err) {
      return { ok: false, status: 0, data: null, error: err && err.message ? err.message : String(err) };
    });
  }

  function failReason(res) {
    var d = res && res.data;
    if (res && res.error) return res.error;
    if (d && typeof d === 'object') {
      return d.error_description || d.msg || d.message || d.error || ('Request failed (' + res.status + ')');
    }
    if (typeof d === 'string' && d) return d;
    return 'Request failed (' + (res ? res.status : 0) + ')';
  }

  function sessionFrom(data) {
    if (!data || !data.access_token) return null;
    var user = data.user || {};
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token || '',
      expires_at: data.expires_at || (data.expires_in ? Math.floor(Date.now() / 1000) + data.expires_in : 0),
      user_id: user.id || data.user_id || '',
      email: user.email || data.email || ''
    };
  }

  function signUp(cfg, creds, fetchImpl) {
    var c = normaliseCfg(cfg);
    if (!c.ok) return Promise.resolve({ ok: false, error: 'Sync is not configured' });
    return request(fetchImpl, c.url + '/auth/v1/signup', {
      method: 'POST', headers: headers(c),
      body: JSON.stringify({ email: creds.email, password: creds.password })
    }).then(function (res) {
      if (!res.ok) return { ok: false, status: res.status, error: failReason(res) };
      var s = sessionFrom(res.data);
      return { ok: true, status: res.status, session: s, needsConfirmation: !s, message: s ? 'Account created' : 'Check your email to confirm your account' };
    });
  }

  function signIn(cfg, creds, fetchImpl) {
    var c = normaliseCfg(cfg);
    if (!c.ok) return Promise.resolve({ ok: false, error: 'Sync is not configured' });
    return request(fetchImpl, c.url + '/auth/v1/token?grant_type=password', {
      method: 'POST', headers: headers(c),
      body: JSON.stringify({ email: creds.email, password: creds.password })
    }).then(function (res) {
      if (!res.ok) return { ok: false, status: res.status, error: failReason(res) };
      var s = sessionFrom(res.data);
      if (!s) return { ok: false, status: res.status, error: 'The server did not return a session' };
      return { ok: true, status: res.status, session: s };
    });
  }

  function getUser(cfg, session, fetchImpl) {
    var c = normaliseCfg(cfg);
    if (!c.ok) return Promise.resolve({ ok: false, error: 'Sync is not configured' });
    if (!session || !session.access_token) return Promise.resolve({ ok: false, error: 'Not signed in' });
    return request(fetchImpl, c.url + '/auth/v1/user', { method: 'GET', headers: headers(c, session.access_token) }).then(function (res) {
      if (!res.ok) return { ok: false, status: res.status, error: failReason(res) };
      var u = res.data || {};
      return { ok: true, status: res.status, user: { id: u.id || '', email: u.email || '' } };
    });
  }

  function signOut(cfg, session, fetchImpl) {
    var c = normaliseCfg(cfg);
    if (!c.ok || !session || !session.access_token) return Promise.resolve({ ok: true });
    return request(fetchImpl, c.url + '/auth/v1/logout', {
      method: 'POST', headers: headers(c, session.access_token)
    }).then(function (res) { return { ok: true, status: res.status }; });
  }

  function pull(cfg, session, fetchImpl) {
    var c = normaliseCfg(cfg);
    if (!c.ok) return Promise.resolve({ ok: false, error: 'Sync is not configured' });
    if (!session || !session.access_token || !session.user_id) return Promise.resolve({ ok: false, error: 'Not signed in' });
    var url = c.url + '/rest/v1/dayward_state?user_id=eq.' + encodeURIComponent(session.user_id) + '&select=state,updated_at';
    return request(fetchImpl, url, { method: 'GET', headers: headers(c, session.access_token) }).then(function (res) {
      if (!res.ok) return { ok: false, status: res.status, error: failReason(res) };
      var row = Array.isArray(res.data) ? res.data[0] : res.data;
      if (!row) return { ok: true, status: res.status, row: null };
      return { ok: true, status: res.status, row: { state: row.state || null, updated_at: row.updated_at || null } };
    });
  }

  function push(cfg, session, state, fetchImpl) {
    var c = normaliseCfg(cfg);
    if (!c.ok) return Promise.resolve({ ok: false, error: 'Sync is not configured' });
    if (!session || !session.access_token || !session.user_id) return Promise.resolve({ ok: false, error: 'Not signed in' });
    var h = headers(c, session.access_token);
    h['Prefer'] = 'resolution=merge-duplicates';
    var body = { user_id: session.user_id, state: state, updated_at: new Date().toISOString() };
    return request(fetchImpl, c.url + '/rest/v1/dayward_state', {
      method: 'POST', headers: h, body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) return { ok: false, status: res.status, error: failReason(res) };
      return { ok: true, status: res.status, updated_at: body.updated_at };
    });
  }

  function oauthUrl(cfg, provider, redirectTo) {
    var c = normaliseCfg(cfg);
    if (!c.ok) return '';
    var p = String(provider || '').toLowerCase();
    if (PROVIDERS.indexOf(p) === -1) return '';
    return c.url + '/auth/v1/authorize?provider=' + p + '&redirect_to=' + encodeURIComponent(redirectTo || '');
  }

  function magicLink(cfg, email, fetchImpl) {
    var c = normaliseCfg(cfg);
    if (!c.ok) return Promise.resolve({ ok: false, error: 'Sync is not configured' });
    if (!email) return Promise.resolve({ ok: false, error: 'Enter your email first' });
    return request(fetchImpl, c.url + '/auth/v1/otp', {
      method: 'POST', headers: headers(c),
      body: JSON.stringify({ email: email, create_user: true })
    }).then(function (res) {
      if (!res.ok) return { ok: false, status: res.status, error: failReason(res) };
      return { ok: true, status: res.status, message: 'Check your email for the sign-in link' };
    });
  }

  function parseHash(hash) {
    var h = String(hash || '').replace(/^#/, '');
    if (!h) return null;
    var out = {};
    h.split('&').forEach(function (pair) {
      var i = pair.indexOf('=');
      if (i === -1) return;
      var k = decodeURIComponent(pair.slice(0, i));
      var v = decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' '));
      out[k] = v;
    });
    if (out.error || out.error_description) {
      return { error: out.error_description || out.error_description || out.error || 'Sign-in failed', error_code: out.error_code || out.error || '' };
    }
    if (!out.access_token) return null;
    var expiresAt = out.expires_at ? parseInt(out.expires_at, 10) : (out.expires_in ? Math.floor(Date.now() / 1000) + parseInt(out.expires_in, 10) : 0);
    return {
      access_token: out.access_token,
      refresh_token: out.refresh_token || '',
      expires_at: expiresAt,
      token_type: out.token_type || 'bearer'
    };
  }

  function isPlain(x) { return x && typeof x === 'object' && !Array.isArray(x); }

  function mergeState(local, remote) {
    if (remote == null) return local;
    if (local == null) return remote;
    if (isPlain(local) && isPlain(remote)) {
      var out = {};
      Object.keys(local).forEach(function (k) { out[k] = local[k]; });
      Object.keys(remote).forEach(function (k) {
        if (!(k in out)) out[k] = remote[k];
        else if (isPlain(out[k]) && isPlain(remote[k])) out[k] = mergeState(out[k], remote[k]);
        else if (Array.isArray(out[k]) && Array.isArray(remote[k])) out[k] = unionArrays(out[k], remote[k]);
      });
      return out;
    }
    if (Array.isArray(local) && Array.isArray(remote)) return unionArrays(local, remote);
    return local != null ? local : remote;
  }

  function unionArrays(a, b) {
    var seen = {};
    var out = [];
    a.concat(b).forEach(function (item) {
      var key;
      try { key = JSON.stringify(item); } catch (e) { key = String(item); }
      if (!Object.prototype.hasOwnProperty.call(seen, key)) { seen[key] = true; out.push(item); }
    });
    return out;
  }

  function loadSession(storage) {
    try {
      var raw = storage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveSession(storage, session) {
    try {
      if (session) storage.setItem(SESSION_KEY, JSON.stringify(session));
      else storage.removeItem(SESSION_KEY);
    } catch (e) { /* storage full or blocked: the account simply stays local */ }
  }

  function markPending(storage, pending) {
    try { storage.setItem(SYNC_KEY, pending ? 'pending' : String(Date.now())); } catch (e) {}
  }

  function isPending(storage) {
    try { return storage.getItem(SYNC_KEY) === 'pending'; } catch (e) { return false; }
  }

  return {
    SESSION_KEY: SESSION_KEY,
    SYNC_KEY: SYNC_KEY,
    PROVIDERS: PROVIDERS,
    normaliseCfg: normaliseCfg,
    sessionFrom: sessionFrom,
    signUp: signUp,
    signIn: signIn,
    getUser: getUser,
    signOut: signOut,
    pull: pull,
    push: push,
    oauthUrl: oauthUrl,
    magicLink: magicLink,
    parseHash: parseHash,
    mergeState: mergeState,
    loadSession: loadSession,
    saveSession: saveSession,
    markPending: markPending,
    isPending: isPending
  };
});
