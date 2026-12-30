/*
 * Dayward themes — presets, auto-by-time and the ground colour for each.
 * Auto-by-time: dawn before 08:00, dusk after 19:00; daytime falls back to the system ground.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardTheme = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PRESETS = ['dusk', 'dawn', 'forest'];
  var GROUND = { dusk: '#0B0E14', dawn: '#16110D', forest: '#08120D', paper: '#F3F5F7' };
  var DAWN_BEFORE = 8;
  var DUSK_AFTER = 19;

  function isPreset(name) {
    return PRESETS.indexOf(name) !== -1;
  }

  function timeTheme(hour) {
    if (hour < DAWN_BEFORE) return 'dawn';
    if (hour >= DUSK_AFTER) return 'dusk';
    return null;
  }

  function pickTheme(saved, autoTime, hour, prefersLight) {
    if (isPreset(saved)) return saved;
    if (autoTime) {
      var byTime = timeTheme(hour);
      if (byTime) return byTime;
    }
    return prefersLight ? 'paper' : 'dusk';
  }

  return {
    PRESETS: PRESETS,
    GROUND: GROUND,
    DAWN_BEFORE: DAWN_BEFORE,
    DUSK_AFTER: DUSK_AFTER,
    isPreset: isPreset,
    timeTheme: timeTheme,
    pickTheme: pickTheme
  };
});
