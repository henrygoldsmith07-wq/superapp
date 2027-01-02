/* Dayward count roll: when a tick changes the route count, the old number
   trades places with the new one — the old readout lifts, strikes out and
   fades, the new one lands on a spring. Pure, so the view and the test read
   the same rule. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardCountRoll = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function plan(prev, next) {
    var a = prev == null ? '' : String(prev).trim();
    var b = next == null ? '' : String(next).trim();
    if (!a || !b || a === b) return null;
    var pa = parseInt(a, 10), pb = parseInt(b, 10);
    var dir = (isNaN(pa) || isNaN(pb) || pa === pb) ? 0 : (pb > pa ? 1 : -1);
    return { ghost: a, next: b, dir: dir };
  }
  return { plan: plan };
});
