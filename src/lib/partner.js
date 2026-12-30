/*
 * Accountability partner — pure helpers for a one-friend shared streak.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardPartner = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function makeCode(seed) {
    var h = hashStr(String(seed == null ? 'dayward' : seed));
    var out = 'DAY-';
    for (var i = 0; i < 4; i++) { out += ALPHA.charAt(h % ALPHA.length); h = Math.floor(h / ALPHA.length); }
    return out;
  }

  function normalizeCode(input) {
    var s = String(input == null ? '' : input).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (s.indexOf('DAY') === 0) s = s.slice(3);
    if (s.length !== 4) return null;
    for (var i = 0; i < 4; i++) { if (ALPHA.indexOf(s.charAt(i)) < 0) return null; }
    return 'DAY-' + s;
  }

  function sharedStreak(days) {
    var n = 0;
    for (var i = days.length - 1; i >= 0; i--) { if (days[i]) n++; else break; }
    return n;
  }

  function nudge(streak, partnerCode) {
    var code = partnerCode ? (' Partner ' + partnerCode + '.') : '';
    var head = streak > 0
      ? ('Our Dayward streak is ' + streak + ' day' + (streak === 1 ? '' : 's') + '.')
      : 'Time to start our Dayward streak.';
    return head + ' Log today and keep it going.' + code;
  }

  return { makeCode: makeCode, normalizeCode: normalizeCode, sharedStreak: sharedStreak, nudge: nudge };
});
