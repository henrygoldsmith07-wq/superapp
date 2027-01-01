/* Dayward - first-run jury. Pure: counts five judge votes from the user's answers. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardJury = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ORDER = ['mover', 'watcher', 'sleeper', 'keeper', 'sunner'];
  var LABELS = { mover: 'Move', watcher: 'Screen', sleeper: 'Sleep', keeper: 'Supps', sunner: 'Mood' };

  function cast(a) {
    a = a || {};
    var days = Number(a.days) || 0;
    var strict = Number(a.strictness);
    if (!isFinite(strict)) strict = 1;
    var blockers = Array.isArray(a.blockers) ? a.blockers : [];
    var hasGoal = !!a.goal;
    var harsh = strict >= 2 && days <= 2;
    return ORDER.map(function (id) {
      var verdict = 'free';
      if (id === 'mover') verdict = hasGoal ? 'free' : 'cash';
      if (id === 'watcher') verdict = blockers.length ? 'free' : 'cash';
      if (id === 'sleeper') verdict = harsh ? 'cash' : 'free';
      if (id === 'keeper') verdict = days >= 3 ? 'free' : 'cash';
      if (id === 'sunner') verdict = 'cash';
      return { id: id, verdict: verdict };
    });
  }

  function tally(votes) {
    var free = 0, cash = 0;
    (votes || []).forEach(function (v) { if (v && v.verdict === 'cash') cash++; else free++; });
    return { free: free, cash: cash, majority: free >= cash ? 'free' : 'cash' };
  }

  function result(answers) {
    var votes = cast(answers);
    var t = tally(votes);
    var dissent = votes.filter(function (v) { return v.verdict !== t.majority; }).map(function (v) { return v.id; });
    return { votes: votes, free: t.free, cash: t.cash, majority: t.majority, dissent: dissent };
  }

  return { ORDER: ORDER, LABELS: LABELS, cast: cast, tally: tally, result: result };
});
