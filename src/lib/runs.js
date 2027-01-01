/*
 * Dayward runs — a run log and route recorder modelled on OpenTracks
 * (Apache-2.0, https://github.com/OpenTracksApp/OpenTracks):
 *   - a track is a list of timestamped points; distance is the great-circle
 *     distance between consecutive points (TrackPoint.distanceToPrevious)
 *   - moving time excludes idle segments (TrackStatisticsUpdater.addTrackPoint)
 *   - kilometre splits are interpolated at the 1 km crossing
 *   - the route is stored as a Google-encoded polyline string
 * Pure: no DOM, no storage.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardRuns = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MOVING_SPEED_MPS = 0.5;
  var EARTH_R = 6371000;

  function rad(d) { return d * Math.PI / 180; }

  function haversine(a, b) {
    var dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(s)));
  }

  function parseTime(str) {
    if (str == null) return null;
    var s = String(str).trim();
    if (!s) return null;
    if (/^\d+(\.\d+)?$/.test(s)) return Math.round(parseFloat(s) * 60);
    var parts = s.split(':').map(Number);
    if (parts.some(isNaN)) return null;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return null;
  }

  function parseKm(str) {
    if (str == null) return null;
    var s = String(str).trim().replace(',', '.');
    if (!s) return null;
    var v = parseFloat(s);
    if (!isFinite(v) || v <= 0) return null;
    return Math.round(v * 100) / 100;
  }

  function paceSec(km, sec) {
    if (!(km > 0) || !(sec > 0)) return null;
    return Math.round(sec / km);
  }

  function fmtClock(sec) {
    if (sec == null) return '—';
    var s = Math.max(0, Math.round(sec));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    var mm = String(m).padStart(2, '0'), ss = String(r).padStart(2, '0');
    return h ? h + ':' + mm + ':' + ss : m + ':' + ss;
  }

  function paceText(sec) {
    if (sec == null) return '—';
    var m = Math.floor(sec / 60), s = Math.round(sec % 60);
    if (s === 60) { m += 1; s = 0; }
    return m + ':' + String(s).padStart(2, '0') + ' /km';
  }

  /* points: [{lat, lon, t}] with t in seconds from the start. */
  function timeAt(cum, times, d) {
    if (d <= 0) return 0;
    var i = 1;
    while (i < cum.length && cum[i] < d) i++;
    if (i >= cum.length) return times[times.length - 1];
    var span = cum[i] - cum[i - 1];
    var frac = span > 0 ? (d - cum[i - 1]) / span : 1;
    return times[i - 1] + frac * (times[i] - times[i - 1]);
  }

  function analyse(points) {
    var pts = Array.isArray(points) ? points : [];
    var out = { points: pts.length, distanceM: 0, durationS: 0, movingS: 0, paceSec: null, splits: [] };
    if (pts.length < 2) return out;
    var cum = [0], times = [0], moving = 0;
    for (var i = 1; i < pts.length; i++) {
      var d = haversine(pts[i - 1], pts[i]);
      var dt = Math.max(0, (pts[i].t || 0) - (pts[i - 1].t || 0));
      cum.push(cum[i - 1] + d);
      times.push(times[i - 1] + dt);
      if (dt > 0 && d / dt >= MOVING_SPEED_MPS) moving += dt;
    }
    var total = cum[cum.length - 1];
    out.durationS = Math.round(times[times.length - 1]);
    out.distanceM = Math.round(total);
    out.movingS = moving > 0 ? Math.round(moving) : out.durationS;
    out.paceSec = total > 0 ? Math.round(out.movingS / (total / 1000)) : null;
    var prevT = 0;
    for (var k = 1000; k <= total; k += 1000) {
      var tCross = timeAt(cum, times, k);
      out.splits.push({ km: out.splits.length + 1, sec: Math.round(tCross - prevT) });
      prevT = tCross;
    }
    return out;
  }

  function encodePolyline(points) {
    var pts = Array.isArray(points) ? points : [];
    var out = '', prevLat = 0, prevLon = 0;
    for (var i = 0; i < pts.length; i++) {
      var lat = Math.round(pts[i].lat * 1e5), lon = Math.round(pts[i].lon * 1e5);
      out += encSigned(lat - prevLat) + encSigned(lon - prevLon);
      prevLat = lat; prevLon = lon;
    }
    return out;
  }

  function encSigned(v) {
    var x = v < 0 ? ~(v << 1) : (v << 1);
    var out = '';
    while (x >= 0x20) { out += String.fromCharCode((0x20 | (x & 0x1f)) + 63); x >>= 5; }
    out += String.fromCharCode(x + 63);
    return out;
  }

  function decodePolyline(str) {
    var pts = [], i = 0, lat = 0, lon = 0, s = String(str || '');
    while (i < s.length) {
      var b, shift = 0, result = 0;
      do { b = s.charCodeAt(i++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
      lat += (result & 1) ? ~(result >> 1) : (result >> 1);
      shift = 0; result = 0;
      do { b = s.charCodeAt(i++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
      lon += (result & 1) ? ~(result >> 1) : (result >> 1);
      pts.push({ lat: lat / 1e5, lon: lon / 1e5 });
    }
    return pts;
  }

  /* A saved run: {id, date, km, sec, paceSec, route?, points?, splits?} */
  function makeRun(input) {
    input = input || {};
    var km = parseKm(input.km);
    var sec = input.sec != null ? input.sec : parseTime(input.time);
    if ((!(km > 0) || !(sec > 0)) && Array.isArray(input.points) && input.points.length > 1) {
      var a = analyse(input.points);
      km = Math.round((a.distanceM / 1000) * 100) / 100;
      sec = a.durationS;
      if (!(km > 0) || !(sec > 0)) return null;
      return {
        id: input.id || ('r' + Date.now().toString(36)),
        date: input.date || '',
        km: km,
        sec: Math.round(sec),
        paceSec: a.paceSec,
        splits: a.splits,
        points: input.points.map(function (q) { return { lat: q.lat, lon: q.lon, t: Math.round(q.t || 0) }; }),
        route: encodePolyline(input.points)
      };
    }
    if (!(km > 0) || !(sec > 0)) return null;
    var run = {
      id: input.id || ('r' + Date.now().toString(36)),
      date: input.date || '',
      km: km,
      sec: Math.round(sec),
      paceSec: paceSec(km, sec)
    };
    if (input.route) run.route = String(input.route);
    if (Array.isArray(input.splits)) run.splits = input.splits;
    return run;
  }

  /* GPX 1.1 export of a run's points. Points are {lat, lon, t} with t in seconds
     from the run's start; the start stamp uses the run date at 00:00 UTC. */
  function xmlEsc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toGpx(name, points, date) {
    var pts = Array.isArray(points) ? points.filter(function (p) { return p && isFinite(p.lat) && isFinite(p.lon); }) : [];
    var base = '';
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) base = Date.parse(date + 'T00:00:00Z');
    var out = '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<gpx version="1.1" creator="Dayward" xmlns="http://www.topografix.com/GPX/1/1">\n' +
      '  <trk>\n    <name>' + xmlEsc(name || 'Dayward run') + '</name>\n    <trkseg>\n';
    for (var i = 0; i < pts.length; i++) {
      out += '      <trkpt lat="' + pts[i].lat.toFixed(6) + '" lon="' + pts[i].lon.toFixed(6) + '">';
      if (isFinite(pts[i].t)) {
        var t = base ? new Date(base + Math.round(pts[i].t) * 1000).toISOString() : null;
        if (t) out += '<time>' + t + '</time>';
      }
      out += '</trkpt>\n';
    }
    out += '    </trkseg>\n  </trk>\n</gpx>\n';
    return out;
  }

  /* Reads a GPX track: <trkpt lat lon> with optional <time>. Returns {ok, name, points, timed}
     where t is seconds from the first point (0 when the file has no times). */
  function parseGpx(xml) {
    var s = String(xml || '');
    if (s.indexOf('<gpx') < 0) return { ok: false, error: 'That is not a GPX file.' };
    var nameM = s.match(/<name>([\s\S]*?)<\/name>/);
    var pts = [];
    var re = /<trkpt\b[^>]*\blat="([-0-9.]+)"[^>]*\blon="([-0-9.]+)"[^>]*>([\s\S]*?)<\/trkpt>/g;
    var reSelf = /<trkpt\b[^>]*\blat="([-0-9.]+)"[^>]*\blon="([-0-9.]+)"[^>]*\/>/g;
    var m;
    while ((m = re.exec(s))) {
      var tm = m[3].match(/<time>([\s\S]*?)<\/time>/);
      pts.push({ lat: parseFloat(m[1]), lon: parseFloat(m[2]), time: tm ? Date.parse(tm[1]) : NaN });
    }
    if (!pts.length) {
      while ((m = reSelf.exec(s))) pts.push({ lat: parseFloat(m[1]), lon: parseFloat(m[2]), time: NaN });
    }
    if (pts.length < 2) return { ok: false, error: 'That GPX has no track points.' };
    var t0 = pts[0].time;
    var hasTime = isFinite(t0) && pts.every(function (p) { return isFinite(p.time); });
    var points = pts.map(function (p) { return { lat: p.lat, lon: p.lon, t: hasTime ? Math.max(0, Math.round((p.time - t0) / 1000)) : 0 }; });
    return { ok: true, name: nameM ? nameM[1].trim() : '', points: points, timed: hasTime };
  }

  /* Fit a track into a w x h box (y up = north) and return an SVG path string. */
  function routePath(points, w, h, pad) {
    if (!Array.isArray(points) || points.length < 2) return '';
    w = w || 100; h = h || 56; pad = pad == null ? 4 : pad;
    var i, lat0 = 0;
    for (i = 0; i < points.length; i++) {
      if (!isFinite(points[i].lat) || !isFinite(points[i].lon)) return '';
      lat0 += points[i].lat;
    }
    lat0 /= points.length;
    var kx = Math.cos(lat0 * Math.PI / 180);
    var xs = [], ys = [], minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (i = 0; i < points.length; i++) {
      var px = points[i].lon * kx, py = points[i].lat;
      xs.push(px); ys.push(py);
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    var spanX = maxX - minX, spanY = maxY - minY;
    var sx = spanX > 0 ? (w - pad * 2) / spanX : Infinity;
    var sy = spanY > 0 ? (h - pad * 2) / spanY : Infinity;
    var s = Math.min(sx, sy);
    if (!isFinite(s)) return '';
    var ox = (w - spanX * s) / 2, oy = (h - spanY * s) / 2;
    var d = '';
    for (i = 0; i < points.length; i++) {
      var x = (ox + (xs[i] - minX) * s).toFixed(1);
      var y = (h - (oy + (ys[i] - minY) * s)).toFixed(1);
      d += (i ? 'L' : 'M') + x + ' ' + y + (i < points.length - 1 ? ' ' : '');
    }
    return d;
  }

  /* Bar width per split, 100 = the fastest kilometre. */
  function splitBars(splits) {
    if (!Array.isArray(splits) || !splits.length) return [];
    var best = Infinity, i;
    for (i = 0; i < splits.length; i++) {
      var sec = splits[i] && splits[i].sec;
      if (sec > 0 && sec < best) best = sec;
    }
    if (!isFinite(best) || !(best > 0)) return splits.map(function () { return 0; });
    return splits.map(function (sp) {
      var sec = sp && sp.sec;
      return sec > 0 ? Math.round((best / sec) * 100) : 0;
    });
  }

  function summary(runs) {
    var list = Array.isArray(runs) ? runs : [];
    var out = { count: list.length, totalKm: 0, bestKm: 0, fastestPaceSec: null };
    list.forEach(function (r) {
      if (!r || !(r.km > 0)) return;
      out.totalKm += r.km;
      if (r.km > out.bestKm) out.bestKm = r.km;
      var p = r.paceSec != null ? r.paceSec : (r.sec > 0 ? paceSec(r.km, r.sec) : null);
      if (p != null && (out.fastestPaceSec == null || p < out.fastestPaceSec)) out.fastestPaceSec = p;
    });
    out.totalKm = Math.round(out.totalKm * 100) / 100;
    out.bestKm = Math.round(out.bestKm * 100) / 100;
    return out;
  }

  return {
    MOVING_SPEED_MPS: MOVING_SPEED_MPS,
    haversine: haversine, parseTime: parseTime, parseKm: parseKm,
    paceSec: paceSec, paceText: paceText, fmtClock: fmtClock,
    analyse: analyse, encodePolyline: encodePolyline, decodePolyline: decodePolyline, routePath: routePath, splitBars: splitBars,
    makeRun: makeRun, summary: summary, toGpx: toGpx, parseGpx: parseGpx
  };
});
