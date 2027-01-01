/*
 * Dayward — forecast graph. Pure: turns the hourly series (temperature and
 * rain probability, sample or live from weather-live) into SVG geometry and a
 * token-coloured chart string. No gradients, no clock, no network.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWeatherGraph = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function round1(n) { return Math.round(n * 10) / 10; }
  function clamp01(n) { return Math.max(0, Math.min(1, Number(n) || 0)); }

  function geom(hours, opts) {
    opts = opts || {};
    var w = opts.w || 322, h = opts.h || 88, pad = opts.pad == null ? 10 : opts.pad;
    var n = (hours || []).length;
    if (!n) return { pts: [], bars: [], lo: 0, hi: 0, w: w, h: h, pad: pad };
    var lo = Infinity, hi = -Infinity, i;
    for (i = 0; i < n; i++) {
      if (hours[i].t < lo) lo = hours[i].t;
      if (hours[i].t > hi) hi = hours[i].t;
    }
    var span = Math.max(1, hi - lo);
    var base = h - pad;
    var pts = [], bars = [];
    for (i = 0; i < n; i++) {
      var x = pad + (w - 2 * pad) * (n === 1 ? 0.5 : i / (n - 1));
      var y = pad + (h - 2 * pad) * (1 - (hours[i].t - lo) / span);
      pts.push({ x: round1(x), y: round1(y), t: hours[i].t });
      var frac = clamp01(hours[i].rain);
      bars.push({ x: round1(x), frac: frac, px: Math.round(frac * (base - pad)) });
    }
    return { pts: pts, bars: bars, lo: lo, hi: hi, w: w, h: h, pad: pad };
  }

  function axis(hours, every) {
    every = every || 6;
    var out = [];
    for (var i = 0; i < (hours || []).length; i += every) {
      var hh = hours[i].h;
      out.push({ i: i, label: (hh < 10 ? '0' : '') + hh });
    }
    return out;
  }

  function svg(wx, opts) {
    var hours = (wx && wx.hours) || [];
    var g = geom(hours, opts);
    var w = g.w, h = g.h, pad = g.pad;
    var base = h - pad;
    var s = '<svg class="wxg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Hourly temperature and rain probability">';
    s += '<line x1="0" y1="' + base + '" x2="' + w + '" y2="' + base + '" stroke="var(--line)" stroke-width="1"/>';
    g.bars.forEach(function (b) {
      if (b.frac > 0) s += '<rect x="' + (b.x - 3) + '" y="' + (base - b.px) + '" width="6" height="' + b.px + '" rx="2" fill="rgba(var(--screen-rgb),.55)"/>';
    });
    if (g.pts.length) {
      s += '<polyline fill="none" stroke="var(--sun)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="' +
        g.pts.map(function (p) { return p.x + ',' + p.y; }).join(' ') + '"/>';
      var peak = 0;
      for (var i = 1; i < g.pts.length; i++) if (g.pts[i].t > g.pts[peak].t) peak = i;
      s += '<circle cx="' + g.pts[peak].x + '" cy="' + g.pts[peak].y + '" r="3" fill="var(--sun)"/>';
      s += '<text x="' + g.pts[peak].x + '" y="' + Math.max(9, g.pts[peak].y - 6) + '" text-anchor="middle" class="wxg-peak">' + g.pts[peak].t + '&deg;</text>';
    }
    axis(hours).forEach(function (a) {
      var p = g.pts[a.i];
      if (p) s += '<text x="' + p.x + '" y="' + (h - 1) + '" text-anchor="' + (a.i === 0 ? 'start' : 'middle') + '" class="wxg-tick">' + a.label + '</text>';
    });
    s += '</svg>';
    return s;
  }

  function summary(wx) {
    var hours = (wx && wx.hours) || [];
    if (!hours.length) return '';
    var lo = Infinity, hi = -Infinity, rainMax = 0;
    for (var i = 0; i < hours.length; i++) {
      if (hours[i].t < lo) lo = hours[i].t;
      if (hours[i].t > hi) hi = hours[i].t;
      if ((hours[i].rain || 0) > rainMax) rainMax = hours[i].rain || 0;
    }
    return lo + '° to ' + hi + '° · peak rain chance ' + Math.round(Math.min(1, rainMax) * 100) + '%';
  }

  return { geom: geom, axis: axis, svg: svg, summary: summary };
});
