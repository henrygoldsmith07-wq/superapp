/*
 * Dayward station accents by time — each station's accent warms toward 14:00 and cools toward 02:00.
 * Pure helpers: hourOf("07:10") -> 7.17, hourTemp(h) in [-1, 1], accentFor(area, hour) -> mixed rgb.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardStationTemp = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var AREA_RGB = { move: [255, 149, 96], screen: [108, 203, 255], sleep: [154, 151, 255], supps: [185, 232, 122] };
  var WARM = [255, 184, 107];
  var COOL = [124, 200, 255];
  var MIX = 0.5;

  function hourTemp(hour) {
    return Math.sin(((hour - 8) / 24) * Math.PI * 2);
  }

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }

  function accentFor(area, hour) {
    var base = AREA_RGB[area] || AREA_RGB.move;
    var t = hourTemp(hour);
    var target = t >= 0 ? WARM : COOL;
    return { rgb: mix(base, target, Math.abs(t) * MIX), warm: t >= 0, t: t };
  }

  function hourOf(time) {
    var p = String(time == null ? '' : time).trim().split(':');
    if (p.length !== 2) return 12;
    var h = parseInt(p[0], 10), m = parseInt(p[1], 10);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return 12;
    return h + m / 60;
  }

  return { AREA_RGB: AREA_RGB, WARM: WARM, COOL: COOL, MIX: MIX, hourTemp: hourTemp, mix: mix, accentFor: accentFor, hourOf: hourOf };
});
