/* Dayward — install chip + service worker registration for the offline shell. */
(function () {
  'use strict';

  var chip = document.getElementById('installChip');
  var label = document.getElementById('installLabel');
  var deferred = null;
  var LABEL_INSTALL = 'Install';
  var LABEL_IOS = 'Add to Home';
  var LABEL_IOS_TIP = 'Share › Add';
  var isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var tipTimer = null;

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  }

  function hide() {
    if (chip) chip.hidden = true;
  }

  function show() {
    if (!chip || isStandalone()) return;
    chip.hidden = false;
  }

  if (chip) {
    window.addEventListener('beforeinstallprompt', function (ev) {
      ev.preventDefault();
      deferred = ev;
      label.textContent = LABEL_INSTALL;
      show();
    });

    window.addEventListener('appinstalled', function () {
      deferred = null;
      hide();
    });

    if (isIOS && !isStandalone()) {
      document.documentElement.className += ' ios-install';
      label.textContent = LABEL_IOS;
      show();
    }

    chip.addEventListener('click', function () {
      if (deferred) {
        var prompt = deferred;
        deferred = null;
        prompt.prompt();
        if (prompt.userChoice && prompt.userChoice.then) {
          prompt.userChoice.then(function (choice) {
            if (choice && choice.outcome === 'accepted') hide();
          }).catch(function () {});
        }
        return;
      }
      if (isIOS) {
        label.textContent = LABEL_IOS_TIP;
        window.clearTimeout(tipTimer);
        tipTimer = window.setTimeout(function () { label.textContent = LABEL_IOS; }, 4200);
      }
    });
  }

  /* ---------- update flow: quiet chip while a new shell installs, then Refresh ---------- */
  var updateChip = document.getElementById('updateChip');
  var updateLabel = document.getElementById('updateLabel');
  var updateReady = false;
  var appHost = document.querySelector('.app');
  if (appHost && updateChip && updateChip.parentNode !== appHost) appHost.appendChild(updateChip);

  function setUpdate(text, busy) {
    if (!updateChip) return;
    updateChip.hidden = false;
    updateChip.setAttribute('aria-busy', busy ? 'true' : 'false');
    updateChip.classList.toggle('is-busy', !!busy);
    if (updateLabel) updateLabel.textContent = text;
  }
  function hideUpdate() {
    if (!updateChip) return;
    updateChip.hidden = true;
    updateChip.removeAttribute('aria-busy');
  }
  function refreshForUpdate() {
    if (updateReady) return;
    updateReady = true;
    setUpdate('Refreshing…', true);
    window.setTimeout(function () { window.location.reload(); }, 120);
  }

  if (updateChip) updateChip.addEventListener('click', refreshForUpdate);

  if ('serviceWorker' in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }
      setUpdate('Update ready · Refresh', false);
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').then(function (reg) {
        function watch(worker) {
          if (!worker) return;
          var first = !navigator.serviceWorker.controller;
          worker.addEventListener('statechange', function () {
            if (worker.state === 'installing' && !first) setUpdate('Updating…', true);
            else if (worker.state === 'installed' && !first) setUpdate('Update ready · Refresh', false);
            else if (worker.state === 'redundant' && !updateReady) hideUpdate();
          });
        }
        reg.addEventListener('updatefound', function () { watch(reg.installing); });
        window.addEventListener('focus', function () { try { reg.update(); } catch (e) {} });
      }).catch(function () {});
    });
  }
})();
