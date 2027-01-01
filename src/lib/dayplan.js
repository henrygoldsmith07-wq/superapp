/* Dayward Day Plan: the Today timeline maths — the day arc and its dot lane, the
   one contextual nudge line, and the one-tap "I took..." chip.
   Pure: no DOM, no storage. Every number is read from the stations already on
   Today, so the arc, the nudge and the chip can never disagree with the list. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardDayPlan = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ARC = { w: 300, h: 46, pad: 10 };

  function parseClock(t) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(t == null ? '' : t).trim());
    if (!m) return null;
    var h = Number(m[1]), mi = Number(m[2]);
    if (h > 23 || mi > 59) return null;
    return h * 60 + mi;
  }

  function fmtClock(min) {
    var m = ((Math.round(Number(min) || 0) % 1440) + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  /* "20 minutes" under an hour, "2h 20m" above it. */
  function fmtGap(min) {
    var m = Math.max(0, Math.round(Number(min) || 0));
    if (m < 60) return m + ' minute' + (m === 1 ? '' : 's');
    var h = Math.floor(m / 60), r = m % 60;
    return h + 'h' + (r ? ' ' + r + 'm' : '');
  }

  function clean(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (s) {
      if (!s || !s.key) return;
      var min = parseClock(s.time);
      if (min == null) return;
      out.push({
        key: String(s.key),
        area: String(s.area || ''),
        time: fmtClock(min),
        min: min,
        label: String(s.label || s.title || s.key),
        done: !!s.done
      });
    });
    out.sort(function (a, b) { return a.min - b.min; });
    return out;
  }

  function bez(t, y0, y1) {
    return (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y0;
  }

  /* The day arc: a shallow dome from the first station to the last, one dot per
     station at its own time, plus a now marker when the clock is inside the day. */
  function arc(stations, opts) {
    opts = opts || {};
    var list = clean(stations);
    if (list.length < 2) return { ok: false, dots: [], path: '', now: null, w: 0, h: 0 };
    var w = Number(opts.w) || ARC.w, h = Number(opts.h) || ARC.h, pad = Number(opts.pad) || ARC.pad;
    var startMin = list[0].min, endMin = list[list.length - 1].min;
    var span = endMin - startMin;
    if (!(span > 0)) return { ok: false, dots: [], path: '', now: null, w: 0, h: 0 };
    var y0 = h - 12, y1 = y0 - (h - 2);
    var x = function (t) { return pad + (w - 2 * pad) * t; };
    var y = function (t) { return bez(t, y0, y1); };
    var dots = list.map(function (s) {
      var t = (s.min - startMin) / span;
      return { key: s.key, area: s.area, time: s.time, done: s.done, t: t, x: x(t), y: y(t) };
    });
    var nowMin = Number(opts.nowMin);
    var now = null;
    if (isFinite(nowMin) && nowMin >= startMin && nowMin <= endMin) {
      var tn = (nowMin - startMin) / span;
      now = { t: tn, x: x(tn), y: y(tn), min: nowMin, time: fmtClock(nowMin) };
    }
    return {
      ok: true, w: w, h: h, startMin: startMin, endMin: endMin, span: span,
      path: 'M' + x(0).toFixed(1) + ' ' + y0 + ' Q' + (w / 2).toFixed(1) + ' ' + y1 + ' ' + x(1).toFixed(1) + ' ' + y0,
      base: { x1: pad, x2: w - pad, y: h - 6 },
      dots: dots, now: now
    };
  }

  /* The one contextual nudge. First choice: the gap the plan left before a real
     calendar event today ("I left 20 minutes between Study and your 13:00 call").
     Second choice: the gap between two upcoming undone stations. Nothing to say
     when neither exists — the line stays hidden. */
  function nudge(stations, opts) {
    opts = opts || {};
    var list = clean(stations);
    if (list.length < 2) return null;
    var nowMin = Number(opts.nowMin);
    var hasNow = isFinite(nowMin);
    var events = [];
    (Array.isArray(opts.events) ? opts.events : []).forEach(function (e) {
      if (!e) return;
      var s = parseClock(e.start);
      if (s == null) return;
      events.push({ title: String(e.title || 'event').trim(), min: s });
    });
    events.sort(function (a, b) { return a.min - b.min; });

    if (events.length) {
      for (var j = 0; j < events.length; j++) {
        var ev = events[j];
        if (hasNow && ev.min < nowMin) continue;
        var best = null;
        for (var i = 0; i < list.length; i++) {
          var gap = ev.min - list[i].min;
          if (gap >= 5 && gap <= 120 && (!best || gap < best.gap)) best = { gap: gap, st: list[i] };
        }
        if (best) {
          return {
            kind: 'event', gapMin: best.gap, a: best.st.key, b: ev.title,
            text: 'I left ' + fmtGap(best.gap) + ' between your ' + best.st.label +
              ' and your ' + fmtClock(ev.min) + ' ' + ev.title + '.'
          };
        }
      }
    }

    var upcoming = list.filter(function (s) { return !s.done && (!hasNow || s.min >= nowMin); });
    var pool = upcoming.length >= 2 ? upcoming : list.filter(function (s) { return !s.done; });
    var tightest = null;
    for (var k = 0; k + 1 < pool.length; k++) {
      var g = pool[k + 1].min - pool[k].min;
      if (g > 0 && g <= 240 && (!tightest || g < tightest.gap)) tightest = { gap: g, a: pool[k], b: pool[k + 1] };
    }
    if (tightest) {
      return {
        kind: 'plan', gapMin: tightest.gap, a: tightest.a.key, b: tightest.b.key,
        text: 'I left ' + fmtGap(tightest.gap) + ' between your ' + tightest.a.label +
          ' and your ' + tightest.b.label + '.'
      };
    }
    return null;
  }

  var CHIP = {
    suppsAM: 'I took my morning pack',
    suppsPM: 'I took my evening pack',
    screen: 'I logged my screen time',
    study: 'I did the study block',
    sleep: 'I am winding down'
  };

  /* The one-tap completion chip: the first station still undone, worded the way
     you would say it, so the tap is the whole interaction. */
  function chip(stations) {
    var list = clean(stations);
    for (var i = 0; i < list.length; i++) {
      if (list[i].done) continue;
      var s = list[i];
      var text = s.key === 'move' ? ('I did ' + s.label) : (CHIP[s.key] || ('I did ' + s.label));
      return { key: s.key, text: text };
    }
    return null;
  }

  return {
    parseClock: parseClock, fmtClock: fmtClock, fmtGap: fmtGap,
    clean: clean, arc: arc, nudge: nudge, chip: chip
  };
});
