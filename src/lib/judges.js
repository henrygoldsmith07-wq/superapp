/*
 * Dayward — the five judges.
 * One tiny character per area: its own silhouette, colour role and prop.
 * Reads a Sunday review (moved / slipped) and gives each area a verdict.
 * Flat inline SVG: no gradients, no glow, no image files. Pure: no DOM, no clock.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardJudges = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var JUDGES = [
    { id: 'mover', area: 'move', label: 'Move', name: 'the Lifter', prop: 'dumbbell', hue: '--move' },
    { id: 'watcher', area: 'screen', label: 'Screen', name: 'the Watcher', prop: 'phone', hue: '--screen' },
    { id: 'sleeper', area: 'sleep', label: 'Sleep', name: 'the Sleeper', prop: 'moon', hue: '--sleep' },
    { id: 'keeper', area: 'supps', label: 'Supps', name: 'the Keeper', prop: 'capsule', hue: '--supps' },
    { id: 'sunner', area: 'mood', label: 'Mood', name: 'the Sun', prop: 'sun', hue: '--sun' }
  ];

  function verdicts(rv) {
    var up = {}, down = {};
    var has = !!(rv && rv.hasCompare);
    if (has) {
      (rv.moved || []).forEach(function (it) { if (it && it.area) up[it.area] = true; });
      (rv.slipped || []).forEach(function (it) { if (it && it.area) down[it.area] = true; });
    }
    return JUDGES.map(function (j, i) {
      var v = !has ? 'rest' : up[j.area] ? 'up' : down[j.area] ? 'down' : 'level';
      return { id: j.id, area: j.area, label: j.label, name: j.name, prop: j.prop, hue: j.hue, verdict: v, index: i };
    });
  }

  function caption(res) {
    res = res || verdicts(null);
    if (res.every(function (r) { return r.verdict === 'rest'; })) return 'Waiting for a full week.';
    return res.map(function (r) { return r.label + ' ' + r.verdict; }).join(', ') + '.';
  }

  function describe(res) {
    res = res || verdicts(null);
    if (res.every(function (r) { return r.verdict === 'rest'; })) return 'The five judges are waiting for a full week.';
    return 'The five judges: ' + caption(res);
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function eyes(y) {
    return '<circle cx="-3.1" cy="' + y + '" r="1.35" fill="var(--bg)"/><circle cx="3.1" cy="' + y + '" r="1.35" fill="var(--bg)"/>';
  }
  function feet(x1, x2) {
    return '<rect x="' + x1 + '" y="86.5" width="10" height="6" rx="3" fill="var(--text)" opacity=".42"/>' +
      '<rect x="' + x2 + '" y="86.5" width="10" height="6" rx="3" fill="var(--text)" opacity=".42"/>';
  }

  function figure(id) {
    if (id === 'mover') {
      return feet(-13, 3) +
        '<path d="M-13 60 L-21 30 M13 60 L21 30" fill="none" stroke="var(--move)" stroke-width="4.4" stroke-linecap="round"/>' +
        '<path d="M-15 58 L15 58 L11 87 L-11 87 Z" fill="var(--move)"/>' +
        '<circle cx="0" cy="47" r="8.4" fill="var(--text)"/>' + eyes(47.6) +
        '<path d="M-12 42 L12 42 L8 35.2 L-8 35.2 Z" fill="var(--move)"/>' +
        '<rect x="-15" y="41" width="30" height="3.2" rx="1.6" fill="var(--move)"/>' +
        '<g class="jd-prop jd-prop-dumbbell">' +
          '<rect x="-24" y="25.4" width="48" height="3.4" rx="1.7" fill="var(--text)"/>' +
          '<rect x="-30" y="18.4" width="7" height="17.6" rx="3.2" fill="var(--text)"/>' +
          '<rect x="23" y="18.4" width="7" height="17.6" rx="3.2" fill="var(--text)"/>' +
          '<rect x="-20.6" y="21.4" width="4.4" height="11.6" rx="2" fill="var(--move)"/>' +
          '<rect x="16.2" y="21.4" width="4.4" height="11.6" rx="2" fill="var(--move)"/>' +
        '</g>';
    }
    if (id === 'watcher') {
      return feet(-13, 3) +
        '<path d="M-10.5 87 L-10.5 56 Q-10.5 50 -4.5 50 L4.5 50 Q10.5 50 10.5 56 L10.5 87 Z" fill="var(--screen)"/>' +
        '<path d="M-12 53 Q-12 32 0 32 Q12 32 12 53 Z" fill="var(--screen)"/>' +
        '<circle cx="0" cy="45.5" r="7.4" fill="var(--text)"/>' + eyes(46) +
        '<g class="jd-prop jd-prop-phone">' +
          '<rect x="-26" y="55" width="12" height="20" rx="2.6" fill="var(--text)"/>' +
          '<rect x="-24" y="57.5" width="8" height="12.8" rx="1.2" fill="var(--screen)"/>' +
          '<circle cx="-20" cy="73" r="1.1" fill="var(--screen)"/>' +
        '</g>' +
        '<path d="M-9.5 63 L-15 64" fill="none" stroke="var(--screen)" stroke-width="4.4" stroke-linecap="round"/>';
    }
    if (id === 'sleeper') {
      return feet(-12, 3) +
        '<path d="M-14 87 Q-15 64 0 59 Q15 64 14 87 Z" fill="var(--sleep)"/>' +
        '<path d="M-12 62 L-18 57" fill="none" stroke="var(--sleep)" stroke-width="4.4" stroke-linecap="round"/>' +
        '<g class="jd-prop jd-prop-moon">' +
          '<path d="M-21 51 A 7.6 7.6 0 1 0 -21 65.2 A 6.4 6.4 0 1 1 -21 51 Z" fill="var(--text)"/>' +
        '</g>' +
        '<circle cx="0" cy="49" r="8.6" fill="var(--text)"/>' +
        '<path d="M-5.2 50 Q-3 52.2 -0.8 50 M0.8 50 Q3 52.2 5.2 50" fill="none" stroke="var(--bg)" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M-9 44 L1 24 Q8.5 32 9.2 43.5 Z" fill="var(--sleep)"/>' +
        '<circle cx="1.6" cy="23.4" r="3.1" fill="var(--text)"/>';
    }
    if (id === 'keeper') {
      return feet(-13, 3) +
        '<rect x="-13" y="63" width="26" height="25" rx="12" fill="var(--supps)"/>' +
        '<path d="M-11 70 L-17.5 64" fill="none" stroke="var(--supps)" stroke-width="4.4" stroke-linecap="round"/>' +
        '<g class="jd-prop jd-prop-capsule" transform="translate(-22 53) rotate(-24)">' +
          '<rect x="-5" y="-11" width="10" height="22" rx="5" fill="var(--text)"/>' +
          '<path d="M-5 0 L5 0 L5 5.5 A5 5 0 0 1 -5 5.5 Z" fill="var(--supps)"/>' +
        '</g>' +
        '<circle cx="0" cy="54" r="8.2" fill="var(--text)"/>' + eyes(54.6) +
        '<path d="M-8.4 46 Q0 37.6 8.4 46 Z" fill="var(--supps)"/>' +
        '<rect x="-13.5" y="44.4" width="27" height="3.6" rx="1.8" fill="var(--supps)"/>';
    }
    return feet(-11.5, 2.5) +
      '<path d="M0 60 L15 87 L-15 87 Z" fill="var(--sun)"/>' +
      '<path d="M-11 72 L-19 68" fill="none" stroke="var(--sun)" stroke-width="4.4" stroke-linecap="round"/>' +
      '<g class="jd-prop jd-prop-sun">' +
        '<circle cx="-22" cy="58" r="6.2" fill="var(--sun)"/>' +
        '<path d="M-22 64.4 V73" fill="none" stroke="var(--sun)" stroke-width="2.6" stroke-linecap="round"/>' +
      '</g>' +
      '<path d="M0 36.6 V32.2 M8.4 39 L11.2 35.6 M12.4 47 H16.8 M-8.4 39 L-11.2 35.6 M-12.4 47 H-16.8" fill="none" stroke="var(--sun)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="0" cy="47" r="8.4" fill="var(--sun)"/>' +
      '<circle cx="0" cy="47" r="5.8" fill="var(--text)"/>' + eyes(47.4);
  }

  var ARM = { mover: [13, 61], watcher: [10, 62], sleeper: [13, 66], keeper: [13, 72], sunner: [8, 74] };

  function card(r) {
    var hue = 'var(' + r.hue + ')';
    if (r.verdict === 'rest') {
      return '<g class="jd-card" style="--i:' + r.index + '">' +
        '<path d="M23.5 46 L23.5 76" fill="none" stroke="var(--muted)" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
        '<rect x="15" y="31" width="17" height="15" rx="4" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="2.4 2.6"/>' +
        '</g>';
    }
    var glyph = r.verdict === 'up' ? 'M19.4 40.4 L23.5 36 L27.6 40.4'
      : r.verdict === 'down' ? 'M19.4 36 L23.5 40.4 L27.6 36'
      : 'M19.4 38.2 H27.6';
    var arm = ARM[r.id] || [13, 62];
    return '<g class="jd-card" style="--i:' + r.index + '">' +
      '<path d="M' + arm[0] + ' ' + arm[1] + ' L22 64" fill="none" stroke="' + hue + '" stroke-width="4.4" stroke-linecap="round"/>' +
      '<path d="M23.5 46 L23.5 76" fill="none" stroke="var(--text)" stroke-opacity=".38" stroke-width="2.2" stroke-linecap="round"/>' +
      '<rect x="15" y="31" width="17" height="15" rx="4" fill="' + hue + '"/>' +
      '<path d="' + glyph + '" fill="none" stroke="var(--bg)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</g>';
  }

  function svg(res) {
    res = res || verdicts(null);
    var out = '<svg class="judges-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 100" role="img" aria-label="' + esc(describe(res)) + '">';
    res.forEach(function (r) {
      out += '<g transform="translate(' + (36 + r.index * 67) + ' 0)"><g class="jd jd-' + r.id + '" style="--i:' + r.index + '">' +
        '<ellipse cx="0" cy="92.5" rx="20" ry="3.4" fill="#000" opacity=".22"/>' +
        figure(r.id) + card(r) +
        '</g></g>';
    });
    return out + '</svg>';
  }

  return { JUDGES: JUDGES, verdicts: verdicts, describe: describe, caption: caption, svg: svg, figure: figure };
});
