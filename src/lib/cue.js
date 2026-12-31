/*
 * Dayward action cues — three tiers, one per weight of action (Ana, 30 Dec 2026):
 * tick     low-stakes tap: one quiet, high note, short decay
 * confirm  a value was saved: two notes, mid root, medium decay
 * complete finished a session / closed the day: multi-note, lower root, long decay
 * The plan is pure data so tests can check the hierarchy without audio hardware.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardCue = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PLANS = {
    tick: {
      tier: 'tick', voice: 'triangle',
      notes: [
        { freq: 1760.00, gain: 0.030, decay: 0.045, delay: 0 }
      ]
    },
    confirm: {
      tier: 'confirm', voice: 'sine',
      notes: [
        { freq: 880.00, gain: 0.055, decay: 0.150, delay: 0 },
        { freq: 1318.51, gain: 0.045, decay: 0.200, delay: 0.070 }
      ]
    },
    complete: {
      tier: 'complete', voice: 'sine',
      notes: [
        { freq: 523.25, gain: 0.075, decay: 0.420, delay: 0 },
        { freq: 659.25, gain: 0.065, decay: 0.480, delay: 0.110 },
        { freq: 783.99, gain: 0.060, decay: 0.540, delay: 0.220 },
        { freq: 1046.50, gain: 0.055, decay: 0.680, delay: 0.340 }
      ]
    }
  };

  var TIERS = ['tick', 'confirm', 'complete'];

  var ACTIONS = {
    habit: 'tick', filter: 'tick', step: 'tick', water: 'tick', station: 'confirm',
    mood: 'confirm', meal: 'confirm', cooked: 'confirm', theme: 'tick',
    session: 'complete', day: 'complete', tonight: 'complete', quiet: 'complete', week: 'complete'
  };

  function tierFor(action) {
    return ACTIONS[action] || 'tick';
  }

  function plan(tier) {
    var p = PLANS[tier] || PLANS.tick;
    return {
      tier: p.tier,
      voice: p.voice,
      notes: p.notes.map(function (n) { return { freq: n.freq, gain: n.gain, decay: n.decay, delay: n.delay }; }),
      root: p.notes[0].freq,
      count: p.notes.length,
      gain: p.notes.reduce(function (s, n) { return s + n.gain; }, 0),
      decay: p.notes[p.notes.length - 1].delay + p.notes[p.notes.length - 1].decay
    };
  }

  function allowed(state, reducedMotion) {
    if (state && state.sound === false) return false;
    if (reducedMotion) return false;
    return true;
  }

  return {
    TIERS: TIERS,
    ACTIONS: ACTIONS,
    tierFor: tierFor,
    plan: plan,
    allowed: allowed
  };
});
