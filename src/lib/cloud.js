/* Dayward cloud adapter — Supabase auth + one JSON blob per user, static-host friendly. */
(function (root) {
  var CFG = { url: '', anonKey: '' };
  var SESSION_KEY = 'dayward.cloud.session';

  function configure(cfg) {
    if (cfg) { CFG.url = (cfg.url || '').replace(/\/+$/, ''); CFG.anonKey = cfg.anonKey || ''; }
    if (!CFG.url && root.DAYWARD_CLOUD) configure(root.DAYWARD_CLOUD);
    return CFG;
  }

  function headers(token, extra) {
    var h = { 'apikey': CFG.anonKey, 'Content-Type': 'application/json' };
    if (token) h['Authorization'] = 'Bearer ' + token;
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  function json(res) {
    return res.text().then(function (t) {
      var body = null;
      try { body = t ? JSON.parse(t) : null; } catch (e) { body = t; }
      if (!res.ok) {
        var msg = (body && (body.msg || body.error_description || body.message || body.error)) || ('HTTP ' + res.status);
        var err = new Error(msg); err.status = res.status; throw err;
      }
      return body;
    });
  }

  function request(url, opts) {
    var f = (opts && opts.fetchImpl) || root.fetch || (typeof fetch !== 'undefined' ? fetch : null);
    return f(url, opts).then(json);
  }

  function signUp(email, password, opts) {
    configure();
    return request(CFG.url + '/auth/v1/signup', {
      method: 'POST', headers: headers(), body: JSON.stringify({ email: email, password: password }), fetchImpl: opts && opts.fetchImpl
    });
  }

  function signIn(email, password, opts) {
    configure();
    return request(CFG.url + '/auth/v1/token?grant_type=password', {
      method: 'POST', headers: headers(), body: JSON.stringify({ email: email, password: password }), fetchImpl: opts && opts.fetchImpl
    }).then(function (s) { saveSession(s); return s; });
  }

  function signOut(token, opts) {
    configure();
    var t = token || (loadSession() || {}).access_token;
    return request(CFG.url + '/auth/v1/logout', {
      method: 'POST', headers: headers(t), fetchImpl: opts && opts.fetchImpl
    }).then(function (r) { clearSession(); return r; }, function (e) { clearSession(); throw e; });
  }

  function pull(userId, token, opts) {
    configure();
    var url = CFG.url + '/rest/v1/dayward_state?user_id=eq.' + encodeURIComponent(userId) + '&select=state,updated_at';
    return request(url, { method: 'GET', headers: headers(token), fetchImpl: opts && opts.fetchImpl }).then(function (rows) {
      return Array.isArray(rows) && rows.length ? rows[0] : null;
    });
  }

  function push(userId, token, state, opts) {
    configure();
    return request(CFG.url + '/rest/v1/dayward_state', {
      method: 'POST',
      headers: headers(token, { 'Prefer': 'resolution=merge-duplicates' }),
      body: JSON.stringify({ user_id: userId, state: state, updated_at: new Date().toISOString() }),
      fetchImpl: opts && opts.fetchImpl
    });
  }

  function oauthUrl(provider, redirectTo) {
    configure();
    return CFG.url + '/auth/v1/authorize?provider=' + encodeURIComponent(provider) + '&redirect_to=' + encodeURIComponent(redirectTo || '');
  }

  function parseHash(hash) {
    var s = String(hash || '').replace(/^#/, '');
    if (!s) return null;
    var out = {};
    s.split('&').forEach(function (kv) {
      var i = kv.indexOf('='); if (i < 0) return;
      out[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
    });
    if (!out.access_token) return null;
    return { access_token: out.access_token, refresh_token: out.refresh_token || null, expires_in: out.expires_in ? +out.expires_in : null };
  }

  function otp(email, opts) {
    configure();
    return request(CFG.url + '/auth/v1/otp', {
      method: 'POST', headers: headers(), body: JSON.stringify({ email: email, create_user: true }), fetchImpl: opts && opts.fetchImpl
    });
  }

  function saveSession(s) {
    try { root.localStorage && root.localStorage.setItem(SESSION_KEY, JSON.stringify({
      access_token: s.access_token, refresh_token: s.refresh_token || null,
      user_id: s.user ? s.user.id : (s.user_id || null),
      email: s.user ? s.user.email : (s.email || null),
      saved_at: Date.now()
    })); } catch (e) {}
  }

  function loadSession() {
    try { var raw = root.localStorage && root.localStorage.getItem(SESSION_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  function clearSession() { try { root.localStorage && root.localStorage.removeItem(SESSION_KEY); } catch (e) {} }

  function mergeState(local, remote) {
    if (!remote) return local;
    if (!local) return remote;
    var lu = local.updatedAt || local.updated_at || 0;
    var ru = remote.updatedAt || remote.updated_at || 0;
    if (ru >= lu) return remote;
    return local;
  }

  var API = { configure: configure, signUp: signUp, signIn: signIn, signOut: signOut, push: push, pull: pull,
    oauthUrl: oauthUrl, parseHash: parseHash, otp: otp, saveSession: saveSession, loadSession: loadSession,
    clearSession: clearSession, mergeState: mergeState };
  root.DaywardCloud = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
