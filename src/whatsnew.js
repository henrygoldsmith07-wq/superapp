(function () {
  var L = window.DaywardWhatsNew;
  if (!L) return;
  var KEY = 'dayward.v1';
  var FEEDBACK_URL = 'https://github.com/henrygoldsmith07-wq/superapp/issues/new';

  function today() { return new Date().toISOString().slice(0, 10); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function el(id) { return document.getElementById(id); }

  function build() {
    if (el('wnSheet')) return;
    var host = document.createElement('div');
    host.innerHTML =
      '<div class="wn-sheet" id="wnSheet" role="dialog" aria-modal="true" aria-labelledby="wnTitle">' +
        '<div class="wn-card">' +
          '<p class="wn-kicker" id="wnVersion"></p>' +
          '<h2 class="wn-title" id="wnTitle">What is new</h2>' +
          '<ul class="wn-list" id="wnList"></ul>' +
          '<button type="button" class="wn-btn" id="wnClose">Got it</button>' +
        '</div>' +
      '</div>' +
      '<div class="wn-sheet" id="rvSheet" role="dialog" aria-modal="true" aria-labelledby="rvTitle">' +
        '<div class="wn-card">' +
          '<p class="wn-kicker">Review</p>' +
          '<h2 class="wn-title" id="rvTitle">How is Dayward working for you?</h2>' +
          '<div class="wn-stars" id="rvStars" role="group" aria-label="Rate 1 to 5">' +
            '<button type="button" class="wn-star" data-star="1" aria-label="1 star">1</button>' +
            '<button type="button" class="wn-star" data-star="2" aria-label="2 stars">2</button>' +
            '<button type="button" class="wn-star" data-star="3" aria-label="3 stars">3</button>' +
            '<button type="button" class="wn-star" data-star="4" aria-label="4 stars">4</button>' +
            '<button type="button" class="wn-star" data-star="5" aria-label="5 stars">5</button>' +
          '</div>' +
          '<p class="wn-note" id="rvNote">Tap a star to rate.</p>' +
          '<button type="button" class="wn-btn" id="rvCta">Not now</button>' +
          '<button type="button" class="wn-link" id="rvFeedback">Send feedback</button>' +
          '<button type="button" class="wn-link" id="rvClose">Close</button>' +
        '</div>' +
      '</div>';
    while (host.firstChild) document.body.appendChild(host.firstChild);
  }

  function paintStars(n) {
    var stars = document.querySelectorAll('#rvStars .wn-star');
    for (var i = 0; i < stars.length; i++) {
      if (Number(stars[i].getAttribute('data-star')) <= n) stars[i].classList.add('on');
      else stars[i].classList.remove('on');
    }
  }

  function open(id) { var s = el(id); if (s) s.classList.add('open'); }
  function close(id) { var s = el(id); if (s) s.classList.remove('open'); }

  function openWhatsNew() {
    var rel = L.RELEASES[0];
    el('wnVersion').textContent = 'Version ' + L.APP_VERSION;
    el('wnTitle').textContent = rel ? rel.title : 'What is new';
    var list = el('wnList');
    list.innerHTML = '';
    var items = (rel && rel.items) || [];
    for (var i = 0; i < items.length; i++) {
      var li = document.createElement('li');
      li.textContent = items[i];
      list.appendChild(li);
    }
    open('wnSheet');
  }

  function openReview() {
    var st = load();
    paintStars(st.rating || 0);
    el('rvCta').textContent = st.rating ? 'Write a review' : 'Not now';
    el('rvNote').textContent = st.rating ? 'Thanks - a review helps others find Dayward.' : 'Tap a star to rate.';
    open('rvSheet');
  }

  function wire() {
    el('wnClose').addEventListener('click', function () {
      var st = load();
      st.whatsNewSeen = L.APP_VERSION;
      save(st);
      close('wnSheet');
      if (L.shouldAskForReview(st, today())) {
        st = L.recordReviewAsk(st, today());
        save(st);
        openReview();
      }
    });
    var stars = document.querySelectorAll('#rvStars .wn-star');
    for (var i = 0; i < stars.length; i++) {
      stars[i].addEventListener('click', function () {
        var n = Number(this.getAttribute('data-star')) || 0;
        var st = L.recordRating(load(), n, today());
        save(st);
        paintStars(n);
        el('rvCta').textContent = 'Write a review';
        el('rvNote').textContent = n >= 4 ? 'Thanks - a review helps others find Dayward.' : 'Thanks - tell us what to fix.';
      });
    }
    el('rvCta').addEventListener('click', function () {
      var st = load();
      if (st.rating) window.open(FEEDBACK_URL, '_blank', 'noopener');
      close('rvSheet');
    });
    el('rvFeedback').addEventListener('click', function () { window.open(FEEDBACK_URL, '_blank', 'noopener'); });
    el('rvClose').addEventListener('click', function () { close('rvSheet'); });
  }

  window.addEventListener('load', function () {
    build();
    wire();
    var st = load();
    if (L.shouldShowWhatsNew(st, L.APP_VERSION)) openWhatsNew();
    else if (L.shouldAskForReview(st, today())) {
      st = L.recordReviewAsk(st, today());
      save(st);
      openReview();
    }
  });
})();
