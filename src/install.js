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

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
})();
