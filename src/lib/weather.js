/*
 * Dayward — weather helpers. Pure: the greeting line, the high/low and the
 * strip geometry for the hourly chart. No clock, no network, no randomness.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWeatherLib = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function round1(n) { return Math.round(n * 10) / 10; }
  function fmtHour(h) { return (h < 10 ? '0' : '') + h + ':00'; }

  function hiLo(hours) {
    var hi = -Infinity, lo = Infinity;
    for (var i = 0; i < hours.length; i++) {
      if (hours[i].t > hi) hi = hours[i].t;
      if (hours[i].t < lo) lo = hours[i].t;
    }
    return { hi: hi, lo: lo };
  }

  function firstRain(hours) {
    for (var i = 0; i < hours.length; i++) if ((hours[i].rain || 0) > 0) return i;
    return -1;
  }

  function dayLine(wx) {
    var rain = firstRain(wx.hours || []);
    if (rain >= 0 && rain <= 20) return 'Rain at ' + fmtHour(rain) + ' — walk before it.';
    if (wx.uv >= 6) return 'UV ' + wx.uv + ' — sunscreen.';
    if (wx.hi <= 3) return 'Cold all day — move indoors.';
    if (wx.hi - wx.lo >= 10) return 'Big swing today — a layer on, a layer off.';
    return 'Dry all day — take the walk outside.';
  }

  function stripGeom(hours, opts) {
    opts = opts || {};
    var w = opts.w || 100, h = opts.h || 40, pad = opts.pad == null ? 0 : opts.pad;
    var n = hours.length;
    var hl = hiLo(hours);
    var span = Math.max(1, hl.hi - hl.lo);
    var pts = [];
    var maxRain = 0;
    var i;
    for (i = 0; i < n; i++) {
      var x = pad + (w - 2 * pad) * (n === 1 ? 0.5 : i / (n - 1));
      var y = pad + (h - 2 * pad) * (1 - (hours[i].t - hl.lo) / span);
      pts.push({ x: round1(x), y: round1(y), t: hours[i].t });
      if ((hours[i].rain || 0) > maxRain) maxRain = hours[i].rain || 0;
    }
    var bars = [];
    for (i = 0; i < n; i++) {
      var r = hours[i].rain || 0;
      bars.push({ x: pts[i].x, rain: r, frac: maxRain ? Math.round((r / maxRain) * 100) / 100 : 0 });
    }
    return { pts: pts, bars: bars, lo: hl.lo, hi: hl.hi, maxRain: maxRain };
  }

  function weekLine(wx) {
    var days = (wx && wx.days) || [];
    if (!days.length) return '';
    var wet = 0, hiMin = Infinity, hiMax = -Infinity, loMin = Infinity;
    for (var i = 0; i < days.length; i++) {
      var d = days[i];
      if (d.cond === 'rain') wet += 1;
      if (d.hi < hiMin) hiMin = d.hi;
      if (d.hi > hiMax) hiMax = d.hi;
      if (d.lo < loMin) loMin = d.lo;
    }
    var wetPart = wet === 0 ? 'No rain' : wet === 1 ? 'One wet day' : wet === 2 ? 'Two wet days' : wet + ' wet days';
    var hiPart = hiMin === hiMax ? 'highs ' + hiMax + '\u00b0' : 'highs ' + hiMin + '\u2013' + hiMax + '\u00b0';
    return wetPart + ', ' + hiPart + ', coldest night ' + loMin + '\u00b0.';
  }

  return { hiLo: hiLo, firstRain: firstRain, dayLine: dayLine, stripGeom: stripGeom, fmtHour: fmtHour, weekLine: weekLine };
});
