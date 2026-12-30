/*
 * Dayward Wrapped sound — pure scheduling helpers for the WebAudio bed (no asset files).
 * padChord / chimeFreq pick a soft root per slide; tickPlan thins the day-dot cascade;
 * springEase drives the count-up titles.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardSound = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PAD_ROOTS = [110, 98, 123.47, 130.81, 146.83, 164.81, 98];
  var CHIME_ROOTS = [523.25, 392, 440, 493.88, 329.63, 587.33, 392];
  var TICK_MAX = 26;

  function padChord(index) {
    var root = PAD_ROOTS[((index % PAD_ROOTS.length) + PAD_ROOTS.length) % PAD_ROOTS.length];
    return [root, root * 1.5, root * 2, root * 3];
  }

  function chimeFreq(index) {
    return CHIME_ROOTS[((index % CHIME_ROOTS.length) + CHIME_ROOTS.length) % CHIME_ROOTS.length];
  }

  function tickFreq(i) {
    return 1150 + ((i * 137) % 950);
  }

  function tickPlan(delays, max) {
    max = max || TICK_MAX;
    var total = delays.length;
    var n = Math.min(total, max);
    var out = [];
    for (var k = 0; k < n; k++) {
      var idx = n === total ? k : Math.floor(k * total / n);
      out.push({ delay: delays[idx], freq: tickFreq(idx) });
    }
    return out;
  }

  function springEase(p) {
    if (p >= 1) return 1;
    if (p <= 0) return 0;
    return 1 - Math.exp(-6 * p) * Math.cos(9 * p);
  }

  return {
    PAD_ROOTS: PAD_ROOTS,
    CHIME_ROOTS: CHIME_ROOTS,
    TICK_MAX: TICK_MAX,
    padChord: padChord,
    chimeFreq: chimeFreq,
    tickFreq: tickFreq,
    tickPlan: tickPlan,
    springEase: springEase
  };
});
