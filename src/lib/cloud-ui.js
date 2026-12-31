/* Account section in Settings: email+password, OAuth redirect, magic link, sync now. */
(function () {
  var C = window.DaywardCloud;
  if (!C) return;
  C.configure(window.DAYWARD_CLOUD || undefined);

  function el(id) { return document.getElementById(id); }
  function say(text, kind) { var m = el('acctMsg'); if (!m) return; m.textContent = text || ''; m.className = 'acct-msg' + (kind ? ' ' + kind : ''); }

  function stateBlob() {
    var out = {};
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('dayward') === 0) out[k] = localStorage.getItem(k); } } catch (e) {}
    return out;
  }

  function render() {
    var s = C.loadSession();
    var st = el('acctStatus');
    if (!st) return;
    if (s && s.access_token) {
      st.textContent = 'Signed in as ' + (s.email || 'account');
      var last = s.synced_at ? new Date(s.synced_at).toLocaleString() : 'not yet';
      say('Last synced: ' + last);
      ['acctSignOut', 'acctSync'].forEach(function (id) { var b = el(id); if (b) b.hidden = false; });
    } else {
      st.textContent = 'Local only';
      ['acctSignOut', 'acctSync'].forEach(function (id) { var b = el(id); if (b) b.hidden = true; });
    }
  }

  function credentials() {
    var email = (el('acctEmail') || {}).value || '';
    var password = (el('acctPassword') || {}).value || '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say('Enter an email address like you@example.com', 'bad'); return null; }
    return { email: email.trim(), password: password };
  }

  function handleHash() {
    var s = C.parseHash(location.hash);
    if (!s) return false;
    C.saveSession(s);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    say('Signed in.', 'good');
    render();
    return true;
  }

  function init() {
    if (!el('acctCard')) return;
    handleHash();
    render();
    var up = el('acctSignUp'), inn = el('acctSignIn'), out = el('acctSignOut'), sync = el('acctSync'), magic = el('acctMagic');
    if (up) up.addEventListener('click', function () {
      var c = credentials(); if (!c) return;
      if ((c.password || '').length < 6) { say('Use a password of at least 6 characters.', 'bad'); return; }
      say('Creating your account…');
      C.signUp(c.email, c.password).then(function () { say('Check your email to confirm, then sign in.', 'good'); })
        .catch(function (e) { say(e.message || 'Could not sign up.', 'bad'); });
    });
    if (inn) inn.addEventListener('click', function () {
      var c = credentials(); if (!c) return;
      say('Signing in…');
      C.signIn(c.email, c.password).then(function () { say('Signed in.', 'good'); render(); })
        .catch(function (e) { say(e.message || 'Could not sign in.', 'bad'); });
    });
    if (out) out.addEventListener('click', function () {
      C.signOut().then(function () { say('Signed out. This device keeps your data.'); render(); })
        .catch(function (e) { say(e.message || 'Could not sign out.', 'bad'); });
    });
    if (sync) sync.addEventListener('click', function () {
      var s = C.loadSession(); if (!s) return;
      say('Syncing…');
      C.push(s.user_id, s.access_token, stateBlob()).then(function () {
        s.synced_at = Date.now(); C.saveSession(s); say('Synced just now.', 'good'); render();
      }).catch(function (e) { say(e.message || 'Sync failed — your data is safe on this device.', 'bad'); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-provider]'), function (b) {
      b.addEventListener('click', function () {
        location.href = C.oauthUrl(b.getAttribute('data-provider'), location.origin + location.pathname);
      });
    });
    if (magic) magic.addEventListener('click', function () {
      var c = credentials(); if (!c) return;
      C.otp(c.email).then(function () { say('Check your email for the sign-in link.', 'good'); })
        .catch(function (e) { say(e.message || 'Could not send the link.', 'bad'); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
