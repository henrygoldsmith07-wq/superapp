/*
 * Dayward — Account section controller.
 * Local-first: works without an account; signing in adds sync via the Supabase adapter.
 */
(function () {
  'use strict';
  var C = window.DaywardCloud;
  if (!C || typeof document === 'undefined') return;
  var cfg = window.DAYWARD_CLOUD || {};
  var STATE_KEY = 'dayward.v1';
  var SYNCED_KEY = 'dayward.account.lastSynced';
  var RELOAD_KEY = 'dayward.account.reloaded';
  var syncTimer = null;
  var busy = false;

  function $(id) { return document.getElementById(id); }
  function rawSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function rawGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function rawRemove(k) { try { window.localStorage.removeItem(k); } catch (e) {} }

  function setStatus(text, kind) {
    var el = $('acctStatus');
    if (!el) return;
    el.textContent = text;
    el.dataset.kind = kind || '';
  }

  function ago(iso) {
    if (!iso) return '';
    var ms = Date.now() - new Date(iso).getTime();
    if (!isFinite(ms) || ms < 0) return 'just now';
    var min = Math.floor(ms / 60000);
    if (min < 1) return 'just now';
    if (min < 60) return min + ' min ago';
    var h = Math.floor(min / 60);
    if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    return Math.floor(h / 24) + 'd ago';
  }

  function readState() {
    try { return JSON.parse(rawGet(STATE_KEY) || 'null'); } catch (e) { return null; }
  }

  function render() {
    var s = C.loadSession(window.localStorage);
    var signed = !!(s && s.access_token);
    var fields = $('acctFields'), social = $('acctSocial'), signedBox = $('acctSigned'), note = $('acctNote');
    if (fields) fields.hidden = signed;
    if (social) social.hidden = signed;
    if (signedBox) signedBox.hidden = !signed;
    if (note) note.hidden = signed;
    if (signed) {
      var who = $('acctWho');
      if (who) who.textContent = 'Signed in as ' + (s.email || 'your account');
      var last = rawGet(SYNCED_KEY);
      var meta = $('acctMeta');
      if (meta) meta.textContent = last ? 'Synced ' + ago(last) : 'Signed in';
    } else {
      var m2 = $('acctMeta');
      if (m2) m2.textContent = 'Local only';
    }
  }

  function validate(email, password, forSignUp) {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address';
    if (!password || password.length < 6) return 'Password needs at least 6 characters';
    if (forSignUp && password.length < 8) return 'Use at least 8 characters for a new account';
    return '';
  }

  function afterSignIn(session, message) {
    C.saveSession(window.localStorage, session);
    render();
    setStatus(message || 'Signed in — syncing…', 'ok');
    syncNow({ silent: true });
  }

  function emailAuth(kind) {
    if (busy) return;
    var email = ($('acctEmail') && $('acctEmail').value || '').trim();
    var password = $('acctPassword') && $('acctPassword').value || '';
    var err = validate(email, password, kind === 'signup');
    if (err) { setStatus(err, 'err'); return; }
    if (!navigator.onLine) { setStatus('You are offline — connect to sign in', 'err'); return; }
    busy = true;
    setStatus(kind === 'signup' ? 'Creating account…' : 'Signing in…');
    var call = kind === 'signup' ? C.signUp(cfg, { email: email, password: password }) : C.signIn(cfg, { email: email, password: password });
    call.then(function (res) {
      busy = false;
      if (res.ok && res.session) { afterSignIn(res.session, res.message || 'Signed in'); return; }
      if (res.ok && res.needsConfirmation) { setStatus(res.message || 'Check your email to confirm your account', 'ok'); return; }
      setStatus(res.error || 'Could not sign you in', 'err');
    });
  }

  function syncNow(opts) {
    opts = opts || {};
    var s = C.loadSession(window.localStorage);
    if (!s || !s.access_token) return;
    if (!navigator.onLine) {
      C.markPending(window.localStorage, true);
      if (!opts.silent) setStatus('Offline — your changes will sync when you are back online', '');
      return;
    }
    if (busy) return;
    busy = true;
    if (!opts.silent) setStatus('Syncing…');
    C.pull(cfg, s).then(function (res) {
      if (!res.ok) throw new Error(res.error || 'Could not reach sync');
      var local = readState();
      var remoteState = res.row ? res.row.state : null;
      var merged = C.mergeState(local, remoteState);
      var changedLocally = remoteState && JSON.stringify(merged) !== JSON.stringify(local);
      if (changedLocally) rawSet(STATE_KEY, JSON.stringify(merged));
      return C.push(cfg, s, merged).then(function (p) {
        if (!p.ok) throw new Error(p.error || 'Could not save your state');
        C.markPending(window.localStorage, false);
        rawSet(SYNCED_KEY, new Date().toISOString());
        busy = false;
        render();
        setStatus('Synced · ' + ago(rawGet(SYNCED_KEY)), 'ok');
        if (changedLocally && !sessionStorage.getItem(RELOAD_KEY)) {
          sessionStorage.setItem(RELOAD_KEY, '1');
          window.location.reload();
        }
      });
    }).catch(function (err) {
      busy = false;
      C.markPending(window.localStorage, true);
      setStatus((err && err.message) || 'Sync failed — will retry', 'err');
    });
  }

  function schedulePush() {
    var s = C.loadSession(window.localStorage);
    if (!s || !s.access_token) return;
    C.markPending(window.localStorage, true);
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(function () { syncTimer = null; syncNow({ silent: true }); }, 1600);
  }

  function handleHash() {
    if (!window.location.hash) return;
    var parsed = C.parseHash(window.location.hash);
    if (!parsed) return;
    try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
    if (parsed.error) { setStatus(parsed.error, 'err'); return; }
    var s = { access_token: parsed.access_token, refresh_token: parsed.refresh_token, expires_at: parsed.expires_at, user_id: '', email: '' };
    setStatus('Finishing sign-in…');
    C.getUser(cfg, s).then(function (res) {
      if (res.ok && res.user) { s.user_id = res.user.id; s.email = res.user.email; }
      afterSignIn(s, 'Signed in');
    });
  }

  function oauth(provider) {
    var url = C.oauthUrl(cfg, provider, window.location.origin + window.location.pathname);
    if (!url) { setStatus('That provider is not configured', 'err'); return; }
    window.location.href = url;
  }

  function magic() {
    var email = ($('acctEmail') && $('acctEmail').value || '').trim();
    if (!email) { setStatus('Enter your email first', 'err'); return; }
    if (!navigator.onLine) { setStatus('You are offline — connect to request a link', 'err'); return; }
    setStatus('Sending sign-in link…');
    C.magicLink(cfg, email).then(function (res) {
      setStatus(res.ok ? (res.message || 'Check your email for the sign-in link') : (res.error || 'Could not send the link'), res.ok ? 'ok' : 'err');
    });
  }

  function init() {
    var signInBtn = $('acctSignIn'), signUpBtn = $('acctSignUp');
    if (signInBtn) signInBtn.addEventListener('click', function () { emailAuth('signin'); });
    if (signUpBtn) signUpBtn.addEventListener('click', function () { emailAuth('signup'); });
    ['google', 'apple', 'github'].forEach(function (p) {
      var b = $('acct' + p.charAt(0).toUpperCase() + p.slice(1));
      if (b) b.addEventListener('click', function () { oauth(p); });
    });
    var magicBtn = $('acctMagic');
    if (magicBtn) magicBtn.addEventListener('click', magic);
    var syncBtn = $('acctSync');
    if (syncBtn) syncBtn.addEventListener('click', function () { syncNow({ silent: false }); });
    var outBtn = $('acctSignOut');
    if (outBtn) outBtn.addEventListener('click', function () {
      var s = C.loadSession(window.localStorage);
      C.signOut(cfg, s).then(function () {
        C.saveSession(window.localStorage, null);
        render();
        setStatus('Signed out — your log stays on this device', '');
      });
    });
    var pw = $('acctPassword');
    if (pw) pw.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') emailAuth('signin'); });

    render();
    handleHash();
    window.addEventListener('online', function () { if (C.loadSession(window.localStorage)) syncNow({ silent: true }); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && C.loadSession(window.localStorage)) syncNow({ silent: true }); });

    try {
      var proto = window.Storage && window.Storage.prototype;
      if (proto && !proto.__daywardAccountHooked) {
        var orig = proto.setItem;
        proto.setItem = function (k, v) {
          orig.apply(this, arguments);
          if (k === STATE_KEY) schedulePush();
        };
        proto.__daywardAccountHooked = true;
      }
    } catch (e) {}

    if (C.loadSession(window.localStorage)) syncNow({ silent: true });
    else if (C.isPending(window.localStorage)) setStatus('Last sync did not finish — you can sync again when online', '');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
