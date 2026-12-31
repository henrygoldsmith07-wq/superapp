/* Dayward · overlay focus trap + z-layer helper.
   Pure parts (tabTarget, topmost, buried, isOpen) are unit-tested in tests/logic.test.mjs.
   install(doc) wires the live behaviour: the topmost overlay traps Tab / Shift+Tab, takes focus,
   makes the page behind it inert for sighted keyboard and screen readers, closes on Esc (when
   dismissible) and hands focus back to the control that opened it. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardFocus = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  /* One layer scale, mirroring the --z-* tokens in src/styles.css. */
  var TIERS = { sheet: 40, modal: 50, palette: 60, toast: 70, tooltip: 80 };
  var OVERLAYS = [
    { sel: '#cook', tier: 'sheet' },
    { sel: '#ask', tier: 'palette' },
    { sel: '#noteSheet', tier: 'sheet' },
    { sel: '#runner', tier: 'sheet', dismiss: false },
    { sel: '#daySheet', tier: 'sheet' },
    { sel: '#routineSheet', tier: 'sheet' },
    { sel: '#medalScreen', tier: 'sheet' },
    { sel: '#wrapped', tier: 'sheet' },
    { sel: '#onboard', tier: 'modal', dismiss: false },
    { sel: '#checkin', tier: 'modal', dismiss: false }
  ];
  var CLOSE_HINT = 'button[aria-label^="Close"],button[aria-label^="Exit"],button[aria-label^="End"],button[aria-label^="Back"],button[aria-label^="Skip"],[data-close]';

  /* index of the focusable the Tab key lands on, and whether it crossed an edge */
  function tabTarget(index, count, shift) {
    if (count <= 0) return { index: -1, wrap: false };
    if (index < 0) return { index: shift ? count - 1 : 0, wrap: true };
    var raw = index + (shift ? -1 : 1);
    var wrap = raw < 0 || raw >= count;
    return { index: (raw + count) % count, wrap: wrap };
  }

  /* highest tier wins; on a tie the layer opened last wins */
  function topmost(layers) {
    var top = null;
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      if (!top || l.z > top.z || (l.z === top.z && l.order > top.order)) top = l;
    }
    return top;
  }

  /* every open layer that is not the top one must be inert */
  function buried(layers) {
    var top = topmost(layers);
    return layers.filter(function (l) { return l !== top; });
  }

  /* an overlay is open when aria-hidden says so, or it carries the .open class */
  function isOpen(ariaHidden, className) {
    if (ariaHidden === 'false') return true;
    if (ariaHidden === 'true') return false;
    return (' ' + (className || '') + ' ').indexOf(' open ') !== -1;
  }

  function install(doc) {
    if (!doc || doc.__daywardFocus) return;
    doc.__daywardFocus = true;
    var win = doc.defaultView;
    var layers = [];
    var seq = 0;
    var lastOutside = null;
    var bgSel = ['main.screens', '#nav'];

    function focusables(el) {
      var out = [];
      var nodes = el.querySelectorAll(FOCUSABLE);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (n.disabled || n.tabIndex < 0 || n.closest('[hidden]')) continue;
        var cs = win.getComputedStyle(n);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        out.push(n);
      }
      return out;
    }

    function focusInto(el) {
      var items = focusables(el);
      if (items.length) { items[0].focus(); return; }
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus();
    }

    function current() { return topmost(layers); }

    function layerOf(el) {
      for (var i = 0; i < layers.length; i++) if (layers[i].el === el) return layers[i];
      return null;
    }

    function applyInert() {
      var top = current();
      var on = !!top;
      bgSel.forEach(function (sel) {
        var el = doc.querySelector(sel);
        if (!el) return;
        if (on) {
          if (!el.hasAttribute('data-dw-aria')) el.setAttribute('data-dw-aria', el.getAttribute('aria-hidden') || '');
          el.inert = true;
          el.setAttribute('aria-hidden', 'true');
        } else {
          el.inert = sel === '#nav' && el.classList.contains('hidden');
          var prev = el.getAttribute('data-dw-aria');
          if (prev === '') el.removeAttribute('aria-hidden');
          else if (prev !== null) el.setAttribute('aria-hidden', prev);
          el.removeAttribute('data-dw-aria');
        }
      });
      layers.forEach(function (l) { l.el.inert = l !== top; });
    }

    function openLayer(el, cfg) {
      var here = current();
      var active = doc.activeElement;
      var trigger = here && here.el.contains(active) ? active : (lastOutside && lastOutside !== doc.body ? lastOutside : active);
      layers.push({ el: el, z: TIERS[cfg.tier] || TIERS.sheet, order: ++seq, dismiss: cfg.dismiss !== false, trigger: trigger });
      if (!el.contains(doc.activeElement)) focusInto(el);
      applyInert();
    }

    function closeLayer(layer) {
      var i = layers.indexOf(layer);
      if (i === -1) return;
      layers.splice(i, 1);
      layer.el.inert = false;
      applyInert();
      var t = layer.trigger;
      if (t) lastOutside = t;
      var active = doc.activeElement;
      if (t && doc.contains(t) && (!active || active === doc.body || layer.el.contains(active))) {
        try { t.focus(); } catch (e) {}
      }
    }

    function sync() {
      OVERLAYS.forEach(function (cfg) {
        var el = doc.querySelector(cfg.sel);
        if (!el) return;
        var open = isOpen(el.getAttribute('aria-hidden'), el.className);
        var layer = layerOf(el);
        if (open && !layer) openLayer(el, cfg);
        else if (!open && layer) closeLayer(layer);
      });
    }

    function inAnyOverlay(node) {
      for (var i = 0; i < OVERLAYS.length; i++) {
        var el = doc.querySelector(OVERLAYS[i].sel);
        if (el && el.contains(node)) return true;
      }
      return false;
    }

    doc.addEventListener('focusin', function (ev) {
      var top = current();
      if (!top) { if (!inAnyOverlay(ev.target)) lastOutside = ev.target; return; }
      if (!top.el.contains(ev.target)) focusInto(top.el);
    }, true);

    doc.addEventListener('keydown', function (ev) {
      var top = current();
      if (!top) return;
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        if (!top.dismiss) return;
        var btn = top.el.querySelector(CLOSE_HINT);
        if (!btn) return;
        ev.preventDefault();
        ev.stopPropagation();
        btn.click();
        return;
      }
      if (ev.key !== 'Tab') return;
      var items = focusables(top.el);
      if (!items.length) { ev.preventDefault(); return; }
      var at = items.indexOf(doc.activeElement);
      var step = tabTarget(at, items.length, ev.shiftKey);
      if (at === -1 || step.wrap) { ev.preventDefault(); items[step.index].focus(); }
    }, true);

    new win.MutationObserver(sync).observe(doc.documentElement, { subtree: true, attributes: true, attributeFilter: ['class', 'aria-hidden'] });
    sync();
  }

  return { TIERS: TIERS, OVERLAYS: OVERLAYS, tabTarget: tabTarget, topmost: topmost, buried: buried, isOpen: isOpen, install: install };
});
