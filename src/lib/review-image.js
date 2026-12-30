/*
 * Dayward — "share as image": draws the Sunday review onto a 1080x1350 canvas
 * (lead numeral, 7-bar spark, three stops: Moved / Slipped / Next week) and
 * hands back a PNG blob to download. No network: fonts are the local woff2 faces.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardReviewImage = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var WIDTH = 1080;
  var HEIGHT = 1350;
  var PAD = 84;

  var AREA = {
    move: '255,149,96',
    screen: '108,203,255',
    sleep: '154,151,255',
    supps: '185,232,122',
    sun: '255,209,102'
  };

  function rgb(area) { return 'rgb(' + (AREA[area] || AREA.sun) + ')'; }
  function rgba(area, a) { return 'rgba(' + (AREA[area] || AREA.sun) + ',' + a + ')'; }

  /* The three stops on the image: top moved, top slipped, next week's target. */
  function stopsFrom(rv) {
    var out = [];
    if (!rv || !rv.hasCompare) return out;
    if (rv.moved && rv.moved.length) {
      out.push({ kind: 'moved', area: rv.moved[0].area, label: 'Moved', headline: rv.moved[0].headline, detail: rv.moved[0].detail });
    }
    if (rv.slipped && rv.slipped.length) {
      out.push({ kind: 'slipped', area: rv.slipped[0].area, label: 'Slipped', headline: rv.slipped[0].headline, detail: rv.slipped[0].detail });
    }
    if (rv.target) {
      var extra = rv.lastTarget ? 'Last week\'s target: ' + (rv.lastTarget.met ? 'hit' : 'missed') + ' (' + rv.lastTarget.actualText + ')' : '';
      out.push({ kind: 'target', area: 'sun', label: 'Next week', headline: rv.target.headline, detail: rv.target.detail, extra: extra });
    }
    return out.slice(0, 3);
  }

  function fileName(rv) {
    var end = rv && rv.range && rv.range.end ? rv.range.end : 'week';
    return 'dayward-review-' + end + '.png';
  }

  function wrap(ctx, text, maxWidth) {
    var words = String(text == null ? '' : text).split(' ');
    var lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function roundRectTop(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function spaced(ctx, px) {
    try { ctx.letterSpacing = px + 'px'; } catch (e) { /* older canvas */ }
  }

  function draw(canvas, rv, opts) {
    if (!canvas || !rv || !rv.hasCompare) return null;
    opts = opts || {};
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    var ctx = canvas.getContext('2d');
    var leadArea = rv.lead ? rv.lead.area : 'sun';
    var right = WIDTH - PAD;
    var contentW = right - PAD;

    ctx.fillStyle = '#0B0E14';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    var glow = ctx.createRadialGradient(PAD + 60, 40, 10, PAD + 60, 40, 820);
    glow.addColorStop(0, rgba(leadArea, 0.16));
    glow.addColorStop(1, 'rgba(11,14,20,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    /* header */
    ctx.font = '500 24px "DM Mono", monospace';
    ctx.fillStyle = '#FFD166';
    spaced(ctx, 5);
    ctx.fillText('SUNDAY REVIEW', PAD, 112);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#939DB2';
    ctx.fillText(rv.range.label.toUpperCase(), right, 112);
    spaced(ctx, 0);
    ctx.textAlign = 'left';

    /* lead */
    ctx.font = '700 230px "Bricolage Grotesque", sans-serif';
    ctx.fillStyle = rgb(leadArea);
    spaced(ctx, -8);
    if (rv.lead) ctx.fillText(rv.lead.big, PAD - 6, 356);
    spaced(ctx, 0);
    if (rv.lead) {
      ctx.font = '600 40px "Bricolage Grotesque", sans-serif';
      ctx.fillStyle = '#E7EBF3';
      var cap = rv.lead.caption;
      ctx.fillText(cap, PAD, 420);
      var capW = ctx.measureText(cap).width;
      ctx.font = '400 40px "Bricolage Grotesque", sans-serif';
      ctx.fillStyle = '#939DB2';
      ctx.fillText(' vs last week', PAD + capW, 420);

      /* 7-bar spark with its cap line */
      var ser = rv.lead.series || { values: [], cap: null };
      var top = 468, avail = 124;
      var maxV = Math.max.apply(null, ser.values.concat([ser.cap || 0, 1]));
      var gap = 18;
      var bw = (contentW - gap * (ser.values.length - 1)) / ser.values.length;
      for (var i = 0; i < ser.values.length; i++) {
        var v = ser.values[i];
        var bh = Math.max(5, v / maxV * avail);
        var over = ser.cap != null && v > ser.cap;
        ctx.fillStyle = over ? '#FFB86B' : rgba(leadArea, 0.36);
        roundRectTop(ctx, PAD + i * (bw + gap), top + avail - bh, bw, bh, 8);
        ctx.fill();
      }
      if (ser.cap != null) {
        var cy = top + avail - ser.cap / maxV * avail;
        ctx.save();
        ctx.setLineDash([10, 10]);
        ctx.strokeStyle = rgba(leadArea, 0.6);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(PAD, cy);
        ctx.lineTo(right, cy);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* rule under the lead */
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    ctx.fillRect(PAD, 636, contentW, 2);

    /* three stops on one spine */
    var stops = stopsFrom(rv);
    var y = 706;
    var textX = PAD + 52;
    var textW = right - textX;
    for (var s = 0; s < stops.length; s++) {
      var st = stops[s];
      var startY = y;
      ctx.fillStyle = rgb(st.area);
      ctx.beginPath();
      ctx.arc(PAD + 12, y + 12, 12, 0, Math.PI * 2);
      ctx.fill();

      /* label */
      ctx.font = '500 22px "DM Mono", monospace';
      ctx.fillStyle = rgb(st.area);
      spaced(ctx, 4);
      ctx.fillText(st.label.toUpperCase(), textX, y + 22);
      spaced(ctx, 0);
      y += 54;

      /* headline */
      ctx.font = '600 46px "Bricolage Grotesque", sans-serif';
      ctx.fillStyle = '#E9EDF4';
      spaced(ctx, -1);
      var hl = wrap(ctx, st.headline, textW);
      for (var h1 = 0; h1 < hl.length; h1++) { ctx.fillText(hl[h1], textX, y); y += 54; }
      spaced(ctx, 0);

      /* detail */
      ctx.font = '400 28px "Bricolage Grotesque", sans-serif';
      ctx.fillStyle = '#939DB2';
      var dl = wrap(ctx, st.detail, textW);
      for (var d1 = 0; d1 < dl.length; d1++) { ctx.fillText(dl[d1], textX, y + 2); y += 40; }

      /* extra line (whether last week's target landed) */
      if (st.extra) {
        ctx.font = '400 26px "Bricolage Grotesque", sans-serif';
        ctx.fillStyle = rv.lastTarget && rv.lastTarget.met ? '#B9E87A' : '#939DB2';
        var el = wrap(ctx, st.extra, textW);
        for (var e1 = 0; e1 < el.length; e1++) { ctx.fillText(el[e1], textX, y + 2); y += 36; }
      }

      /* spine down to the next node */
      if (s < stops.length - 1) {
        ctx.strokeStyle = rgba(st.area, 0.42);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(PAD + 12, startY + 30);
        ctx.lineTo(PAD + 12, y + 14);
        ctx.stroke();
      }
      y += 26;
    }

    /* footer */
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    ctx.fillRect(PAD, HEIGHT - 108, contentW, 2);
    ctx.font = '500 21px "DM Mono", monospace';
    ctx.fillStyle = '#939DB2';
    spaced(ctx, 3);
    ctx.fillText('DAYWARD \u00b7 WEEKLY REVIEW', PAD, HEIGHT - 58);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#6E7991';
    ctx.fillText('SAMPLE DATA', right, HEIGHT - 58);
    spaced(ctx, 0);
    ctx.textAlign = 'left';

    return canvas;
  }

  return { WIDTH: WIDTH, HEIGHT: HEIGHT, stopsFrom: stopsFrom, fileName: fileName, draw: draw };
});
