/*
 * Goal video for Dayward: a shareable 1080x1920 progress poster and a 30fps, 6s film.
 * Pure model + deterministic timeline (no DOM, no timers, no randomness).
 * The renderer uses canvas and MediaRecorder where available, and falls back to
 * a poster PNG (also the reduced-motion variant).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardGoalVideo = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var WIDTH = 1080;
  var HEIGHT = 1920;
  var FPS = 30;
  var DURATION_MS = 6000;
  var POSTER_PROGRESS = 0.92;
  var TAU = Math.PI * 2;
  var SANS = '"Bricolage Grotesque","Bricolage","Segoe UI",system-ui,sans-serif';
  var MONO = '"DM Mono","Consolas",monospace';
  var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  var BEATS = {
    header: [0.00, 0.12],
    title: [0.04, 0.26],
    count: [0.10, 0.46],
    route: [0.30, 0.68],
    stats: [0.58, 0.82],
    stamp: [0.70, 0.90]
  };

  var THEMES = {
    paper: { bg: '#F3EDDF', ink: '#1B1A17', mute: '#6E675A', line: '#D6CEBD', accent: '#D65F38', accentInk: '#FFF7EA' },
    dusk: { bg: '#171612', ink: '#F3EDDF', mute: '#A8A08E', line: '#3B372D', accent: '#F08A62', accentInk: '#231710' },
    forest: { bg: '#ECF0E7', ink: '#18231A', mute: '#5C6B5F', line: '#C8D1C2', accent: '#3E6F4B', accentInk: '#F5FAF0' },
    dawn: { bg: '#F8E9E1', ink: '#2B1A16', mute: '#8A6A62', line: '#E4C8BF', accent: '#B3482F', accentInk: '#FFF6F0' }
  };

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function num(value, fallback) {
    var n = Number(value);
    return isFinite(n) ? n : fallback;
  }

  function hashString(str) {
    var h = 2166136261;
    var s = String(str);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function formatNumber(value) {
    var n = num(value, 0);
    var rounded = Math.abs(n - Math.round(n)) < 0.05 ? Math.round(n) : Math.round(n * 10) / 10;
    var parts = String(rounded).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  function dateLabelFrom(input) {
    if (input.dateLabel) return String(input.dateLabel).toUpperCase().slice(0, 32);
    if (!input.date) return '';
    var raw = input.date;
    var d = raw instanceof Date ? raw : (/^\d{4}-\d{2}-\d{2}$/.test(String(raw))
      ? new Date(String(raw) + 'T00:00:00Z') : new Date(String(raw)));
    if (isNaN(d.getTime())) return String(raw).toUpperCase().slice(0, 32);
    return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }

  function buildModel(input) {
    input = input || {};
    var title = String(input.title || input.name || input.goal || 'My goal').trim().slice(0, 90) || 'My goal';
    var rawCurrent = input.current != null ? input.current : input.value;
    var current = Math.max(0, num(rawCurrent, 0));
    var target = num(input.target != null ? input.target : input.total, 0);
    if (!(target > 0)) target = rawCurrent != null ? Math.max(1, current) : 100;
    if (rawCurrent == null && input.progress != null) {
      var p = num(input.progress, 0);
      current = p > 1 ? target * (p / 100) : target * p;
    } else if (rawCurrent == null && input.done != null) {
      current = input.done ? target : 0;
    }
    current = Math.max(0, num(current, 0));

    var ratio = current / target;
    var completed = current >= target;
    var rawPercent = target > 0 ? Math.round(ratio * 100) : 0;
    var percent = clamp(rawPercent, 0, 100);
    var remaining = Math.max(0, target - current);
    var unit = String(input.unit || '').trim().slice(0, 14);
    var themeName = THEMES[input.theme] ? input.theme : (input.dark ? 'dusk' : 'paper');
    var palette = {};
    var base = THEMES[themeName];
    for (var key in base) if (Object.prototype.hasOwnProperty.call(base, key)) palette[key] = base[key];
    if (input.palette && typeof input.palette === 'object') {
      var keys = ['bg', 'ink', 'mute', 'line', 'accent', 'accentInk'];
      for (var k = 0; k < keys.length; k++) {
        var val = input.palette[keys[k]];
        if (typeof val === 'string' && val.length <= 32) palette[keys[k]] = val;
      }
    }
    if (typeof input.accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(input.accent)) palette.accent = input.accent;

    var seed = num(input.seed, NaN);
    seed = isFinite(seed) ? (Math.floor(Math.abs(seed)) >>> 0) : hashString(title + '|' + target + '|' + current + '|' + unit);
    if (!seed) seed = 1;

    var streak = Math.max(0, Math.floor(num(input.streak, 0)));
    var dateLabel = dateLabelFrom(input);
    var kicker = String(input.kicker || (completed ? 'GOAL MET' : 'GOAL IN MOTION')).toUpperCase().slice(0, 32);
    var caption = String(input.caption || (completed ? 'Done. On to the next one.' : 'Progress, one day at a time.')).slice(0, 120);

    return {
      version: 1,
      title: title,
      kicker: kicker,
      caption: caption,
      current: current,
      target: target,
      unit: unit,
      progress: clamp(ratio, 0, 1),
      percent: percent,
      remaining: remaining,
      completed: completed,
      streak: streak,
      dateLabel: dateLabel,
      theme: themeName,
      palette: palette,
      seed: seed,
      shareText: input.shareText || (title + ': ' + percent + '%' + (unit ? ' of ' + formatNumber(target) + ' ' + unit : '') + ' on Dayward.')
    };
  }

  function easeOutCubic(t) {
    t = clamp(t, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutBack(t) {
    t = clamp(t, 0, 1);
    var c1 = 1.70158;
    var c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function buildTimeline(model, options) {
    options = options || {};
    var reduced = !!options.reducedMotion;
    var fps = Math.round(clamp(num(options.fps, FPS), 1, 60));
    var durationMs = Math.round(clamp(num(options.durationMs, DURATION_MS), 1000, 30000));
    if (reduced) durationMs = 0;
    var frameCount = reduced ? 1 : Math.max(1, Math.round(durationMs / 1000 * fps));
    var frames = [];
    for (var i = 0; i < frameCount; i++) {
      var timeMs = reduced || frameCount === 1 ? 0 : durationMs * i / (frameCount - 1);
      frames.push({ index: i, timeMs: timeMs, progress: reduced ? 1 : timeMs / durationMs });
    }
    var posterIndex = reduced ? 0 : Math.round((frameCount - 1) * POSTER_PROGRESS);
    return {
      version: 1,
      width: WIDTH,
      height: HEIGHT,
      fps: fps,
      durationMs: durationMs,
      frameCount: frameCount,
      reducedMotion: reduced,
      posterTime: frames[posterIndex].timeMs,
      frameMs: reduced ? 0 : 1000 / fps,
      beats: BEATS,
      frames: frames,
      seed: model && model.seed ? model.seed : 1
    };
  }

  function stateAt(model, timeline, timeMs) {
    timeline = timeline || buildTimeline(model);
    var reduced = !!timeline.reducedMotion;
    var u = reduced ? 1 : clamp(num(timeMs, 0) / (timeline.durationMs || 1), 0, 1);

    function beat(name) {
      var b = BEATS[name];
      return reduced ? 1 : clamp((u - b[0]) / (b[1] - b[0]), 0, 1);
    }

    var header = reduced ? 1 : easeOutCubic(beat('header'));
    var title = reduced ? 1 : easeOutCubic(beat('title'));
    var countT = beat('count');
    var routeT = reduced ? 1 : easeInOutCubic(beat('route'));
    var stampRaw = beat('stamp');
    var stampT = reduced ? 1 : easeOutBack(stampRaw);
    var numberT = reduced ? 1 : easeOutCubic(countT);
    var percentT = reduced ? 1 : easeOutCubic(clamp((u - 0.30) / 0.34, 0, 1));
    var stats = [];
    for (var i = 0; i < 3; i++) {
      if (reduced) stats.push(1);
      else {
        var start = BEATS.stats[0] + i * 0.03;
        stats.push(easeOutCubic(clamp((u - start) / (BEATS.stats[1] - BEATS.stats[0]), 0, 1)));
      }
    }
    var settle = reduced ? 1 : easeOutCubic(clamp((u - 0.86) / 0.07, 0, 1));

    return {
      timeMs: reduced ? 0 : num(timeMs, 0),
      u: u,
      settle: settle,
      header: header,
      title: title,
      numberT: numberT,
      number: reduced ? model.current : model.current * numberT,
      numberPop: reduced ? 1 : 0.92 + 0.08 * easeOutBack(clamp((u - 0.10) / 0.22, 0, 1)),
      routeT: routeT,
      route: reduced ? model.progress : model.progress * routeT,
      percentT: percentT,
      percent: reduced ? model.percent : model.percent * percentT,
      stats: stats,
      stampRaw: stampRaw,
      stamp: stampRaw,
      stampScale: reduced ? 1 : 1.5 - 0.5 * stampT,
      stampOpacity: reduced ? 1 : clamp(stampRaw * 8, 0, 1),
      pulse: reduced ? 0 : 0.5 + 0.5 * Math.sin(u * TAU * 1.5),
      routePulse: reduced ? 0 : Math.max(0, Math.sin(u * Math.PI * 2)) * 0.5
    };
  }

  function stateAtFrame(model, timeline, index) {
    var i = clamp(Math.round(num(index, 0)), 0, timeline.frameCount - 1);
    return stateAt(model, timeline, timeline.frames[i].timeMs);
  }

  function posterTime(timeline) {
    return timeline && timeline.posterTime || 0;
  }

  function cubicPoint(p0, p1, p2, p3, t) {
    var u = 1 - t;
    var a = u * u * u;
    var b = 3 * u * u * t;
    var c = 3 * u * t * t;
    var d = t * t * t;
    return {
      x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
      y: a * p0.y + b * p1.y + c * p2.y + d * p3.y
    };
  }

  var ROUTE = (function () {
    var p0 = { x: 126, y: 1438 };
    var p1 = { x: 300, y: 982 };
    var p2 = { x: 672, y: 1498 };
    var p3 = { x: 916, y: 1136 };
    var pts = [];
    for (var i = 0; i <= 96; i++) pts.push(cubicPoint(p0, p1, p2, p3, i / 96));
    return pts;
  })();

  function routePointAt(f) {
    f = clamp(f, 0, 1);
    var pos = f * (ROUTE.length - 1);
    var i = Math.floor(pos);
    var t = pos - i;
    var a = ROUTE[i];
    var b = ROUTE[Math.min(ROUTE.length - 1, i + 1)];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }

  function fontSpec(weight, size) {
    return weight + ' ' + size + 'px ' + SANS;
  }

  function monoSpec(weight, size) {
    return weight + ' ' + size + 'px ' + MONO;
  }

  function trackedText(ctx, text, x, y, spacing) {
    var cursor = x;
    var str = String(text || '');
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      ctx.fillText(ch, cursor, y);
      cursor += ctx.measureText(ch).width + spacing;
    }
  }

  function trackedTextRight(ctx, text, rightX, y, spacing) {
    var str = String(text || '');
    var width = 0;
    for (var i = 0; i < str.length; i++) width += ctx.measureText(str.charAt(i)).width + (i < str.length - 1 ? spacing : 0);
    trackedText(ctx, str, rightX - width, y, spacing);
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    var words = String(text || '').split(/\s+/).filter(Boolean);
    var lines = [];
    var line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (!line || ctx.measureText(test).width <= maxWidth) {
        line = test;
        if (ctx.measureText(line).width > maxWidth && lines.length < maxLines - 1) {
          lines.push(line);
          line = '';
        }
      } else {
        lines.push(line);
        line = words[i];
        if (lines.length >= maxLines) break;
      }
    }
    if (line && lines.length < maxLines) lines.push(line);
    return lines.length ? lines : [''];
  }

  function truncateLine(ctx, line, maxWidth) {
    var text = String(line || '');
    if (ctx.measureText(text).width <= maxWidth) return text;
    while (text.length > 1 && ctx.measureText(text + '\u2026').width > maxWidth) text = text.slice(0, -1);
    return text + '\u2026';
  }

  function measureLayout(ctx, model) {
    var titleSize = 86;
    var lines;
    for (;;) {
      ctx.font = fontSpec(700, titleSize);
      lines = wrapLines(ctx, model.title, 906, 4);
      if (lines.length <= 3 || titleSize <= 54) break;
      titleSize -= 4;
    }
    if (lines.length > 3) {
      lines = lines.slice(0, 3);
      ctx.font = fontSpec(700, titleSize);
      lines[2] = truncateLine(ctx, lines[2], 906);
    }
    var numberText = formatNumber(model.current);
    var numberSize = 330;
    var maxNumWidth = model.unit ? 650 : 850;
    while (numberSize > 120) {
      ctx.font = fontSpec(800, numberSize);
      if (ctx.measureText(numberText).width <= maxNumWidth) break;
      numberSize -= 8;
    }
    var lineHeight = Math.round(titleSize * 1.08);
    return {
      titleSize: titleSize,
      titleLines: lines,
      titleLineHeight: lineHeight,
      titleTop: 342,
      numberSize: numberSize,
      numberBaseline: 900
    };
  }

  function makeCanvas(width, height) {
    if (typeof document === 'undefined') throw new Error('Canvas needs a browser document');
    var canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function paintBackground(ctx, model) {
    var p = model.palette;
    var rnd = mulberry32(model.seed ^ 0x6D2B79F5);
    ctx.save();
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = p.ink;
    for (var i = 0; i < 2400; i++) {
      ctx.globalAlpha = 0.015 + rnd() * 0.026;
      ctx.fillRect(Math.floor(rnd() * WIDTH), Math.floor(rnd() * HEIGHT), 1 + Math.floor(rnd() * 3), 1 + Math.floor(rnd() * 2));
    }
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 1;
    for (var f = 0; f < 34; f++) {
      ctx.globalAlpha = 0.022 + rnd() * 0.03;
      var x0 = rnd() * WIDTH;
      var y0 = rnd() * HEIGHT;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + 12 + rnd() * 40, y0 + (rnd() - 0.5) * 5);
      ctx.stroke();
    }

    ctx.fillStyle = p.line;
    ctx.globalAlpha = 0.55;
    for (var gy = 196; gy < 1738; gy += 46) {
      for (var gx = 92; gx < 1000; gx += 46) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.5, 0, TAU);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 0.14;
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(48, 156); ctx.lineTo(48, 1764); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1032, 156); ctx.lineTo(1032, 1764); ctx.stroke();
    ctx.globalAlpha = 0.22;
    ctx.beginPath(); ctx.moveTo(84, 152); ctx.lineTo(996, 152); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(84, 1764); ctx.lineTo(996, 1764); ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.fillStyle = p.accent;
    ctx.fillRect(84, 84, 62, 8);
    ctx.fillStyle = p.ink;
    ctx.font = monoSpec(500, 21);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    trackedText(ctx, 'DAYWARD', 84, 130, 5);
    ctx.fillStyle = p.mute;
    ctx.font = monoSpec(400, 19);
    trackedTextRight(ctx, model.dateLabel || 'GOAL FILM', 996, 130, 3);

    ctx.save();
    ctx.translate(1014, 1648);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = p.mute;
    ctx.globalAlpha = 0.58;
    ctx.font = monoSpec(400, 16);
    ctx.textAlign = 'left';
    trackedText(ctx, 'PROGRESS, NOT PERFECTION', 0, 0, 2.4);
    ctx.restore();

    ctx.fillStyle = p.ink;
    ctx.globalAlpha = 0.72;
    ctx.font = monoSpec(500, 17);
    ctx.textAlign = 'left';
    trackedText(ctx, 'DAYWARD / GOALS', 84, 1812, 2.6);
    ctx.fillStyle = p.mute;
    trackedTextRight(ctx, model.completed ? 'GOAL MET' : 'KEEP GOING', 996, 1812, 2.6);
    ctx.restore();
  }

  function drawRoute(ctx, model, timeline, state) {
    var p = model.palette;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([2, 15]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = p.mute;
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.moveTo(ROUTE[0].x, ROUTE[0].y);
    for (var i = 1; i < ROUTE.length; i++) ctx.lineTo(ROUTE[i].x, ROUTE[i].y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    var filled = clamp(state.route, 0, 1);
    var endI = Math.floor(filled * (ROUTE.length - 1));
    if (filled > 0.002) {
      ctx.beginPath();
      ctx.moveTo(ROUTE[0].x, ROUTE[0].y);
      for (var j = 1; j <= endI; j++) ctx.lineTo(ROUTE[j].x, ROUTE[j].y);
      var endPoint = routePointAt(filled);
      ctx.lineTo(endPoint.x, endPoint.y);
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 11;
      ctx.stroke();
    }

    var marks = [0, 0.25, 0.5, 0.75, 1];
    for (var m = 0; m < marks.length; m++) {
      var mp = routePointAt(marks[m]);
      var passed = filled + 0.0001 >= marks[m];
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, passed ? 10 : 8, 0, TAU);
      ctx.fillStyle = passed ? p.accent : p.bg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = passed ? p.accent : p.mute;
      ctx.stroke();
    }

    if (filled > 0.002) {
      var point = routePointAt(filled);
      if (!timeline.reducedMotion) {
        ctx.globalAlpha = 0.16 + state.pulse * 0.12;
        ctx.fillStyle = p.accent;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 24 + state.pulse * 10, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = p.accent;
      ctx.beginPath(); ctx.arc(point.x, point.y, 15, 0, TAU); ctx.fill();
      ctx.fillStyle = p.bg;
      ctx.beginPath(); ctx.arc(point.x, point.y, 5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function drawStamp(ctx, model, timeline, state) {
    if (state.stampOpacity <= 0.001) return;
    var p = model.palette;
    var cx = 852;
    var cy = 1524;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.15 + (1 - state.settle) * 0.16);
    ctx.scale(state.stampScale, state.stampScale);
    ctx.globalAlpha = state.stampOpacity;

    ctx.fillStyle = p.line;
    ctx.globalAlpha = state.stampOpacity * 0.55;
    ctx.beginPath(); ctx.arc(0, 10, 96, 0, TAU); ctx.fill();
    ctx.globalAlpha = state.stampOpacity;
    ctx.fillStyle = p.accent;
    ctx.beginPath(); ctx.arc(0, 0, 96, 0, TAU); ctx.fill();
    ctx.strokeStyle = p.accentInk;
    ctx.globalAlpha = state.stampOpacity * 0.72;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 82, 0, TAU); ctx.stroke();

    ctx.fillStyle = p.accentInk;
    ctx.globalAlpha = state.stampOpacity;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (model.completed) {
      ctx.font = fontSpec(800, 34);
      ctx.fillText('GOAL', 0, -20);
      ctx.font = fontSpec(800, 56);
      ctx.fillText('MET', 0, 28);
    } else {
      ctx.font = fontSpec(800, 28);
      ctx.fillText('ON', 0, -25);
      ctx.fillText('THE WAY', 0, 10);
      ctx.font = monoSpec(500, 13);
      ctx.fillText('IN MOTION', 0, 42);
    }
    ctx.restore();

    if (!timeline.reducedMotion) {
      var sp = clamp((state.stampRaw - 0.35) / 0.55, 0, 1);
      if (sp > 0 && sp < 1) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.translate(0, 10);
        ctx.transform(1, 0, -0.15, 1, 0, 0);
        ctx.strokeStyle = p.accent;
        ctx.lineCap = 'round';
        ctx.lineWidth = 4;
        var rnd = mulberry32(model.seed ^ 0x51ED270B);
        for (var i = 0; i < 12; i++) {
          var ang = rnd() * TAU;
          var inner = 112 + sp * 34 + rnd() * 10;
          var outer = inner + 8 + rnd() * 12;
          ctx.globalAlpha = (1 - sp) * 0.7;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
          ctx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function drawDynamic(ctx, model, timeline, state, layout) {
    var p = model.palette;
    var i;

    ctx.save();
    ctx.globalAlpha = state.header;
    ctx.translate(0, (1 - state.header) * 10);
    ctx.fillStyle = p.accent;
    ctx.fillRect(84, 210, 34, 6);
    ctx.fillStyle = p.ink;
    ctx.font = monoSpec(500, 23);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    trackedText(ctx, model.kicker, 132, 228, 2.2);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = p.ink;
    ctx.font = fontSpec(700, layout.titleSize);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    for (i = 0; i < layout.titleLines.length; i++) {
      var lt = clamp(state.title * (1 + i * 0.35) - i * 0.35, 0, 1);
      ctx.save();
      ctx.globalAlpha = lt;
      ctx.fillText(layout.titleLines[i], 84, layout.titleTop + i * layout.titleLineHeight + (1 - lt) * 18);
      ctx.restore();
    }
    ctx.fillStyle = p.accent;
    ctx.fillRect(84, layout.titleTop + (layout.titleLines.length - 1) * layout.titleLineHeight + 32, 62 * state.title, 6);
    ctx.restore();

    ctx.save();
    var appear = clamp(state.numberT * 3, 0, 1);
    ctx.globalAlpha = appear;
    ctx.translate(84, layout.numberBaseline + (1 - appear) * 22);
    ctx.scale(state.numberPop, state.numberPop);
    var numberText = formatNumber(state.number);
    ctx.font = fontSpec(800, layout.numberSize);
    ctx.fillStyle = p.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(numberText, 0, 0);
    var numberWidth = ctx.measureText(numberText).width;
    if (model.unit) {
      ctx.font = fontSpec(600, 46);
      ctx.fillStyle = p.mute;
      ctx.fillText(model.unit, numberWidth + 22, -14);
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = clamp(state.numberT * 2, 0, 1);
    ctx.fillStyle = p.mute;
    ctx.font = fontSpec(500, 36);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('of ' + formatNumber(model.target) + (model.unit ? ' ' + model.unit : ''), 84, 974);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = clamp((state.u - 0.16) / 0.12, 0, 1);
    ctx.fillStyle = p.mute;
    ctx.font = monoSpec(500, 19);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    trackedText(ctx, 'THE ROUTE', 84, 1046, 2.4);
    ctx.textAlign = 'right';
    ctx.fillStyle = p.accent;
    ctx.font = fontSpec(800, 62);
    ctx.fillText(Math.round(state.percent) + '%', 996, 1048);
    ctx.fillStyle = p.mute;
    ctx.font = monoSpec(500, 15);
    ctx.textAlign = 'left';
    trackedTextRight(ctx, 'COMPLETE', 996, 1080, 2);
    ctx.restore();

    drawRoute(ctx, model, timeline, state);

    var stats = [
      { label: 'TO GO', value: formatNumber(model.remaining) + (model.unit ? ' ' + model.unit : '') },
      { label: 'STREAK', value: formatNumber(model.streak) + (model.streak === 1 ? ' day' : ' days') }
    ];
    var xs = [84, 390];
    for (i = 0; i < stats.length; i++) {
      var st = state.stats[i];
      ctx.save();
      ctx.globalAlpha = clamp(st, 0, 1);
      ctx.translate(xs[i], (1 - st) * 18);
      ctx.fillStyle = p.accent;
      ctx.fillRect(0, 1542, 24, 4);
      ctx.fillStyle = p.mute;
      ctx.font = monoSpec(500, 18);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      trackedText(ctx, stats[i].label, 0, 1582, 2.2);
      ctx.fillStyle = p.ink;
      ctx.font = fontSpec(700, 52);
      ctx.fillText(stats[i].value, 0, 1648);
      ctx.restore();
    }

    drawStamp(ctx, model, timeline, state);
  }

  function renderFrame(ctx, model, timeline, timeMs, options) {
    options = options || {};
    var bg = options.background;
    if (!bg) {
      var bgCanvas = makeCanvas(WIDTH, HEIGHT);
      paintBackground(bgCanvas.getContext('2d'), model);
      bg = bgCanvas;
    }
    var layout = options.layout || measureLayout(ctx, model);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.drawImage(bg, 0, 0);
    var state = stateAt(model, timeline, timeMs);
    drawDynamic(ctx, model, timeline, state, layout);
    ctx.restore();
    return state;
  }

  function createRenderer(model, options) {
    options = options || {};
    var timeline = options.timeline || buildTimeline(model, options);
    var canvas = options.canvas || makeCanvas(WIDTH, HEIGHT);
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    var ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    var bg = makeCanvas(WIDTH, HEIGHT);
    paintBackground(bg.getContext('2d'), model);
    var layout = measureLayout(ctx, model);

    function paint(timeMs) {
      return renderFrame(ctx, model, timeline, timeMs, { background: bg, layout: layout });
    }
    function paintFrame(index) {
      var i = clamp(Math.round(num(index, 0)), 0, timeline.frameCount - 1);
      return paint(timeline.frames[i].timeMs);
    }
    function paintPoster() {
      return paint(timeline.posterTime);
    }
    return {
      canvas: canvas,
      ctx: ctx,
      timeline: timeline,
      layout: layout,
      paint: paint,
      paintFrame: paintFrame,
      paintPoster: paintPoster
    };
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve, reject) {
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (blob) resolve(blob);
          else reject(new Error('Canvas export failed'));
        }, type || 'image/png', quality);
        return;
      }
      try {
        var dataUrl = canvas.toDataURL(type || 'image/png', quality);
        var parts = dataUrl.split(',');
        var bin = atob(parts[1]);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        resolve(new Blob([bytes], { type: type || 'image/png' }));
      } catch (err) {
        reject(err);
      }
    });
  }

  function pickMimeType(MediaRecorderImpl) {
    if (!MediaRecorderImpl || typeof MediaRecorderImpl.isTypeSupported !== 'function') return '';
    var types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    for (var i = 0; i < types.length; i++) {
      try {
        if (MediaRecorderImpl.isTypeSupported(types[i])) return types[i];
      } catch (err) {}
    }
    return '';
  }

  function supportsRecording(win) {
    if (!win) return false;
    return typeof win.MediaRecorder === 'function' &&
      !!(win.HTMLCanvasElement && win.HTMLCanvasElement.prototype && win.HTMLCanvasElement.prototype.captureStream);
  }

  function isReducedMotion(win) {
    try {
      var w = win || (typeof window !== 'undefined' ? window : null);
      return !!(w && w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (err) {
      return false;
    }
  }

  function makePosterBlob(model, timeline) {
    var renderer = createRenderer(model, { timeline: timeline });
    renderer.paint(timeline.posterTime);
    return canvasToBlob(renderer.canvas, 'image/png');
  }

  function renderPoster(model, options) {
    options = options || {};
    var win = options.window || (typeof window !== 'undefined' ? window : null);
    var timeline = options.timeline || buildTimeline(model, {
      fps: options.fps,
      durationMs: options.durationMs,
      reducedMotion: options.reducedMotion != null ? !!options.reducedMotion : isReducedMotion(win)
    });
    return makePosterBlob(model, timeline);
  }

  function recordVideo(model, options) {
    options = options || {};
    return new Promise(function (resolve, reject) {
      var win = options.window || (typeof window !== 'undefined' ? window : null);
      if (!supportsRecording(win)) {
        reject(new Error('Video recording is not supported in this browser'));
        return;
      }
      var timeline = options.timeline || buildTimeline(model, { fps: options.fps, durationMs: options.durationMs });
      if (timeline.reducedMotion) {
        reject(new Error('Reduced motion uses the poster path'));
        return;
      }
      var renderer = createRenderer(model, { timeline: timeline });
      var stream;
      try {
        stream = renderer.canvas.captureStream(timeline.fps);
      } catch (err) {
        reject(err);
        return;
      }
      var mime = pickMimeType(win.MediaRecorder);
      if (!mime) mime = 'video/webm';
      var rec;
      try {
        rec = new win.MediaRecorder(stream, {
          mimeType: mime,
          videoBitsPerSecond: options.bitsPerSecond || 8000000
        });
      } catch (err2) {
        try {
          rec = new win.MediaRecorder(stream);
          mime = rec.mimeType || mime;
        } catch (err3) {
          try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
          reject(err3);
          return;
        }
      }
      var chunks = [];
      var finished = false;
      function cleanup() {
        try {
          stream.getTracks().forEach(function (t) { t.stop(); });
        } catch (err) {}
      }
      rec.ondataavailable = function (event) {
        if (event.data && event.data.size) chunks.push(event.data);
      };
      rec.onerror = function (event) {
        if (finished) return;
        finished = true;
        cleanup();
        reject(event && event.error ? event.error : new Error('Recording failed'));
      };
      rec.onstop = function () {
        if (finished) return;
        finished = true;
        cleanup();
        resolve({
          blob: new Blob(chunks, { type: rec.mimeType || mime }),
          mime: rec.mimeType || mime,
          durationMs: timeline.durationMs,
          timeline: timeline
        });
      };

      renderer.paint(0);
      try {
        rec.start();
      } catch (err4) {
        cleanup();
        reject(err4);
        return;
      }

      function finish() {
        renderer.paint(timeline.durationMs);
        setTimeout(function () {
          try {
            rec.stop();
          } catch (err5) {
            if (!finished) {
              finished = true;
              cleanup();
              reject(err5);
            }
          }
        }, 150);
      }

      if (typeof win.requestAnimationFrame === 'function') {
        var startedAt = null;
        function step(ts) {
          if (startedAt == null) startedAt = ts;
          var elapsed = ts - startedAt;
          if (elapsed >= timeline.durationMs) {
            finish();
            return;
          }
          renderer.paint(elapsed);
          win.requestAnimationFrame(step);
        }
        win.requestAnimationFrame(step);
      } else {
        var t0 = Date.now();
        var timer = win.setInterval(function () {
          var elapsed2 = Date.now() - t0;
          if (elapsed2 >= timeline.durationMs) {
            win.clearInterval(timer);
            finish();
          } else {
            renderer.paint(elapsed2);
          }
        }, Math.max(16, 1000 / timeline.fps));
      }
    });
  }

  function exportGoalVideo(model, options) {
    options = options || {};
    var win = options.window || (typeof window !== 'undefined' ? window : null);
    var reduced = options.reducedMotion != null ? !!options.reducedMotion : isReducedMotion(win);
    var timeline = buildTimeline(model, {
      fps: options.fps,
      durationMs: options.durationMs,
      reducedMotion: reduced
    });
    var poster = makePosterBlob(model, timeline);
    if (reduced || !supportsRecording(win)) {
      return poster.then(function (blob) {
        return {
          mode: 'poster',
          reducedMotion: reduced,
          timeline: timeline,
          poster: blob,
          video: null,
          mime: null
        };
      });
    }
    return Promise.all([
      poster,
      recordVideo(model, {
        timeline: timeline,
        window: win,
        bitsPerSecond: options.bitsPerSecond
      })
    ]).then(function (out) {
      return {
        mode: 'video',
        reducedMotion: false,
        timeline: timeline,
        poster: out[0],
        video: out[1].blob,
        mime: out[1].mime
      };
    }, function (err) {
      return poster.then(function (blob) {
        return {
          mode: 'poster',
          reducedMotion: false,
          timeline: timeline,
          poster: blob,
          video: null,
          mime: null,
          warning: String(err && err.message || err)
        };
      });
    });
  }

  function slugify(text) {
    var s = String(text || 'goal').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    return s || 'goal';
  }

  function makeFile(blob, name, type, win) {
    var FileImpl = win && win.File;
    if (!FileImpl && typeof File !== 'undefined') FileImpl = File;
    if (!FileImpl) return null;
    try {
      return new FileImpl([blob], name, { type: type });
    } catch (err) {
      return null;
    }
  }

  function downloadBlob(blob, filename, win) {
    var w = win || (typeof window !== 'undefined' ? window : null);
    var doc = w && w.document;
    var URLImpl = w && w.URL;
    if (!doc || !URLImpl || typeof URLImpl.createObjectURL !== 'function') return false;
    var url = URLImpl.createObjectURL(blob);
    var link = doc.createElement('a');
    link.href = url;
    link.download = filename || 'goal';
    link.rel = 'noopener';
    if (doc.body) doc.body.appendChild(link);
    link.click();
    if (link.parentNode) link.parentNode.removeChild(link);
    setTimeout(function () {
      try { URLImpl.revokeObjectURL(url); } catch (err) {}
    }, 4000);
    return true;
  }

  function shareGoalVideo(model, options) {
    options = options || {};
    return exportGoalVideo(model, options).then(function (result) {
      var win = options.window || (typeof window !== 'undefined' ? window : null);
      var base = slugify(model.title);
      var videoExt = /mp4/i.test(result.mime || '') ? 'mp4' : 'webm';
      var videoName = base + '-goal.' + videoExt;
      var posterName = base + '-goal-poster.png';
      var files = [];
      if (result.video) {
        var vf = makeFile(result.video, videoName, result.mime || ('video/' + videoExt), win);
        if (vf) files.push(vf);
      }
      if (result.poster) {
        var pf = makeFile(result.poster, posterName, 'image/png', win);
        if (pf) files.push(pf);
      }
      var nav = win && win.navigator;
      var canShare = !!(nav && typeof nav.share === 'function');
      if (canShare && files.length && typeof nav.canShare === 'function') {
        try {
          canShare = nav.canShare({ files: files });
        } catch (err) {
          canShare = false;
        }
      }
      function fallback() {
        if (!win || !win.document) return { method: 'none', result: result };
        var blob = result.video || result.poster;
        var name = result.video ? videoName : posterName;
        if (blob && downloadBlob(blob, name, win)) {
          return { method: 'download', result: result, filename: name };
        }
        return { method: 'none', result: result };
      }
      if (canShare) {
        var data = {
          title: model.title,
          text: model.shareText,
          files: files
        };
        return nav.share(data).then(function () {
          return { method: 'share', result: result };
        }, function (err) {
          if (err && err.name === 'AbortError') return { method: 'cancelled', result: result };
          return fallback();
        });
      }
      return fallback();
    });
  }

  return {
    WIDTH: WIDTH,
    HEIGHT: HEIGHT,
    FPS: FPS,
    DURATION_MS: DURATION_MS,
    BEATS: BEATS,
    THEMES: THEMES,
    buildModel: buildModel,
    buildTimeline: buildTimeline,
    stateAt: stateAt,
    stateAtFrame: stateAtFrame,
    posterTime: posterTime,
    formatNumber: formatNumber,
    pickMimeType: pickMimeType,
    supportsRecording: supportsRecording,
    isReducedMotion: isReducedMotion,
    renderFrame: renderFrame,
    createRenderer: createRenderer,
    renderPoster: renderPoster,
    recordVideo: recordVideo,
    exportGoalVideo: exportGoalVideo,
    downloadBlob: downloadBlob,
    shareGoalVideo: shareGoalVideo
  };
});
