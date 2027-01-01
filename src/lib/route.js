/*
 * Dayward — route geometry for a walk or run (OsmAnd / traccar style track maths).
 * Pure: polyline → distance, pace, bounding box, projected SVG path and elevation stub.
 * Reference: haversine great-circle distance; track simplification by Douglas-Peucker.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardRoute = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var EARTH_R = 6371000;
  var R = Math.PI / 180;

  function rad(d) { return d * R; }

  function haversine(a, b) {
    var dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(s)));
  }

  function pathDistance(points) {
    var d = 0;
    for (var i = 1; i < (points || []).length; i++) d += haversine(points[i - 1], points[i]);
    return d;
  }

  function pace(distanceM, durationSec) {
    if (!distanceM || !durationSec) return null;
    return durationSec / (distanceM / 1000);
  }

  function fmtPace(secPerKm) {
    if (secPerKm == null || !isFinite(secPerKm)) return '—';
    var s = Math.round(secPerKm);
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r + ' /km';
  }

  function bounds(points) {
    if (!points || !points.length) return null;
    var b = { minLat: Infinity, maxLat: -Infinity, minLon: Infinity, maxLon: -Infinity };
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if (p.lat < b.minLat) b.minLat = p.lat;
      if (p.lat > b.maxLat) b.maxLat = p.lat;
      if (p.lon < b.minLon) b.minLon = p.lon;
      if (p.lon > b.maxLon) b.maxLon = p.lon;
    }
    return b;
  }

  /* Map lat/lon onto an SVG box (w × h, pad inside). North is up. */
  function project(points, w, h, pad) {
    var b = bounds(points);
    if (!b) return [];
    var W = w || 100, H = h || 100, P = pad == null ? 0 : pad;
    var spanLon = Math.max(1e-6, b.maxLon - b.minLon);
    var spanLat = Math.max(1e-6, b.maxLat - b.minLat);
    var scale = Math.min((W - 2 * P) / spanLon, (H - 2 * P) / spanLat);
    var offX = (W - spanLon * scale) / 2;
    var offY = (H - spanLat * scale) / 2;
    return points.map(function (p) {
      return {
        x: Math.round((offX + (p.lon - b.minLon) * scale) * 10) / 10,
        y: Math.round((offY + (b.maxLat - p.lat) * scale) * 10) / 10
      };
    });
  }

  function svgPath(points, w, h, pad) {
    var pts = project(points, w, h, pad);
    if (!pts.length) return '';
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x + ' ' + p.y; }).join(' ');
  }

  function startOfDay(ts) { var d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }

  function dayBucket(points) {
    var out = {};
    for (var i = 0; i < (points || []).length; i++) {
      var p = points[i];
      if (p.t == null) continue;
      var k = new Date(startOfDay(p.t)).toISOString().slice(0, 10);
      (out[k] = out[k] || []).push(p);
    }
    return out;
  }

  /* Elevation stub: gain/loss from optional per-point `ele` metres, else null. */
  function elevation(points) {
    var has = false;
    for (var i = 0; i < (points || []).length; i++) if (points[i].ele != null) { has = true; break; }
    if (!has) return null;
    var gain = 0, loss = 0, prev = null;
    for (var j = 0; j < points.length; j++) {
      var e = points[j].ele;
      if (e == null) continue;
      if (prev != null) { if (e > prev) gain += e - prev; else loss += prev - e; }
      prev = e;
    }
    return { gain: Math.round(gain), loss: Math.round(loss) };
  }

  function summary(points, opts) {
    opts = opts || {};
    var dist = pathDistance(points);
    var dur = opts.durationSec != null ? opts.durationSec : null;
    var p = pace(dist, dur);
    return {
      distanceM: Math.round(dist),
      distanceKm: Math.round(dist) / 1000,
      durationSec: dur,
      paceSecPerKm: p == null ? null : Math.round(p),
      pace: p == null ? null : fmtPace(p),
      bounds: bounds(points),
      elevation: elevation(points),
      points: (points || []).length
    };
  }

  return {
    EARTH_R: EARTH_R,
    haversine: haversine,
    pathDistance: pathDistance,
    pace: pace,
    fmtPace: fmtPace,
    bounds: bounds,
    project: project,
    svgPath: svgPath,
    dayBucket: dayBucket,
    elevation: elevation,
    summary: summary
  };
});
