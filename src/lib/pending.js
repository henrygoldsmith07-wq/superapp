/* Dayward · pending — one timing rule behind every placeholder.
   Nothing appears for the first 150 ms (a fast job should never flash a skeleton),
   and once a placeholder is up it stays at least 250 ms so it cannot blink. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardPending = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var SHOW_AFTER_MS = 150;
  var HOLD_MS = 250;

  var COPY = {
    import: { busy: 'Reading the file…', label: 'Reading the backup file' },
    update: { busy: 'Update ready · Refresh', label: 'A new version of Dayward is ready' },
    export: { busy: 'Writing the backup…', label: 'Writing the backup' },
    screen: { busy: 'Loading…', label: 'Loading' }
  };

  function shouldShow(elapsed) { return elapsed >= SHOW_AFTER_MS; }

  function holdLeft(elapsedSinceShown) {
    return Math.max(0, HOLD_MS - Math.max(0, elapsedSinceShown));
  }

  /* Pure answer for a finished wait: did it ever show, and how long must it stay? */
  function plan(elapsed) {
    var e = Math.max(0, Number(elapsed) || 0);
    if (!shouldShow(e)) return { shows: false, holdMs: 0 };
    return { shows: true, holdMs: holdLeft(e - SHOW_AFTER_MS) };
  }

  function copy(key) { return COPY[key] || COPY.screen; }

  function busy(on) { return on ? 'true' : 'false'; }

  /* Static placeholder markup: muted bars shaped like the content they stand in for.
     No shimmer — CSS does the pulse and stops it under prefers-reduced-motion. */
  function bars(rows, opts) {
    var n = Math.max(1, Math.min(6, Math.round(Number(rows) || 3)));
    var o = opts || {};
    var out = '<span class="skel' + (o.cls ? ' ' + o.cls : '') + '" aria-hidden="true">';
    for (var i = 0; i < n; i += 1) out += '<i class="skel-bar' + (i === n - 1 ? ' short' : '') + '"></i>';
    return out + '</span>';
  }

  /* Timer wrapper: show after the grace window, hide no sooner than HOLD_MS.
     Returns { finish(), shown() }. */
  function begin(key, hooks) {
    var h = hooks || {};
    var t0 = Date.now();
    var shown = false;
    var ended = false;
    var showT = setTimeout(function () {
      showT = null;
      if (ended) return;
      shown = true;
      if (h.onShow) h.onShow(copy(key));
    }, SHOW_AFTER_MS);
    function hide() { if (h.onHide) h.onHide(copy(key)); }
    function finish() {
      if (ended) return;
      ended = true;
      if (showT) { clearTimeout(showT); showT = null; }
      var p = plan(Date.now() - t0);
      if (!p.shows) return;
      if (p.holdMs > 0) setTimeout(hide, p.holdMs); else hide();
    }
    return { finish: finish, shown: function () { return shown; }, key: key };
  }

  return {
    SHOW_AFTER_MS: SHOW_AFTER_MS,
    HOLD_MS: HOLD_MS,
    shouldShow: shouldShow,
    holdLeft: holdLeft,
    plan: plan,
    copy: copy,
    busy: busy,
    bars: bars,
    begin: begin
  };
});
