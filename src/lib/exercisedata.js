/*
 * Exercise dataset helpers (pure, no DOM).
 * Data: MoveKit exercise data via hasaneyldrm/exercises-dataset data/exercises.json
 * (c) MoveKit (https://movekit.com) - CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
 * Media (images/, videos/) is not included: the source repo LICENSE limits MoveKit media
 * to private prototyping, personal learning and non-commercial evaluation, and forbids
 * hotlinking and off-GitHub mirroring.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardExerciseData = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var ATTRIBUTION = 'Exercise data \u00a9 MoveKit (https://movekit.com), CC BY 4.0';
  var SOURCE = 'https://github.com/hasaneyldrm/exercises-dataset';
  function low(s) { return String(s == null ? '' : s).toLowerCase(); }
  function uniqSorted(values) {
    var seen = {}, out = [];
    (values || []).forEach(function (v) { if (v && !seen[v]) { seen[v] = 1; out.push(v); } });
    return out.sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
  }
  function muscles(list) {
    var out = [];
    (list || []).forEach(function (e) { out = out.concat(e.primary || []); });
    return uniqSorted(out);
  }
  function equipment(list) {
    var out = [];
    (list || []).forEach(function (e) { out = out.concat(e.equipment || []); });
    return uniqSorted(out);
  }
  function matchesQuery(e, q) {
    if (!q) return true;
    return low(e.name).indexOf(q) >= 0 || (e.primary || []).some(function (m) { return low(m).indexOf(q) >= 0; });
  }
  function filter(list, opts) {
    opts = opts || {};
    var muscle = opts.muscle && opts.muscle !== 'All' ? opts.muscle : '';
    var equip = opts.equipment && opts.equipment !== 'All' ? opts.equipment : '';
    var q = low(opts.query).trim();
    return (list || []).filter(function (e) {
      if (muscle && (e.primary || []).indexOf(muscle) < 0 && (e.secondary || []).indexOf(muscle) < 0) return false;
      if (equip && (e.equipment || []).indexOf(equip) < 0) return false;
      return matchesQuery(e, q);
    });
  }
  function byId(list, id) {
    var arr = list || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }
  return { ATTRIBUTION: ATTRIBUTION, SOURCE: SOURCE, muscles: muscles, equipment: equipment, filter: filter, byId: byId };
});
