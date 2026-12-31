/*
 * Sleep tips — ten tips, each tied to one part of the sleep score
 * (duration 55%, consistency 25%, wake-ups 20%). The weakest part picks the tip.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardSleepTips = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PARTS = ['duration', 'consistency', 'awake'];
  var PART_LABEL = { duration: 'Duration', consistency: 'Consistency', awake: 'Wake-ups' };

  var TIPS = [
    { id: 't1', part: 'duration', tip: 'Count back from your alarm: in bed 8 hours before you need to be up.', why: 'Duration is 55% of the score; 480 minutes is the full-credit mark.' },
    { id: 't2', part: 'duration', tip: 'Move bedtime 15 minutes earlier this week. An hour rarely sticks.', why: 'Small steps hold; big jumps collapse by Wednesday.' },
    { id: 't3', part: 'duration', tip: 'Short on sleep? A 20-minute nap before 15:00 beats a lie-in.', why: 'A lie-in shifts tonight\u2019s bedtime later and shrinks the next night.' },
    { id: 't4', part: 'duration', tip: 'Last coffee by 14:00. Caffeine has a 5-6 hour half-life.', why: 'Caffeine still in the blood at bedtime delays falling asleep.' },
    { id: 't5', part: 'consistency', tip: 'Same wake time tomorrow, even after a late night.', why: 'Wake time anchors the body clock more than bedtime does.' },
    { id: 't6', part: 'consistency', tip: 'Set a wind-down alarm 45 minutes before bed.', why: 'Consistency is scored on bedtime spread across 7 nights.' },
    { id: 't7', part: 'consistency', tip: 'Aim to be in bed within 30 minutes of last night.', why: 'Every tighter night lowers the 7-night bedtime spread.' },
    { id: 't8', part: 'awake', tip: 'Keep the room cool (about 18 \u00b0C) and dark.', why: 'Core temperature has to drop to stay asleep.' },
    { id: 't9', part: 'awake', tip: 'Skip big drinks in the hour before bed.', why: 'Fewer trips to the loo means fewer wake-ups.' },
    { id: 't10', part: 'awake', tip: 'Wake in the night? Do not check the phone.', why: 'Light and novelty reset the clock and stretch the awake gap.' }
  ];

  function byPart(part) {
    return TIPS.filter(function (t) { return t.part === part; });
  }

  function weakest(raw) {
    var out = PARTS[0], low = Infinity;
    PARTS.forEach(function (p) {
      var v = raw && Number.isFinite(raw[p]) ? raw[p] : Infinity;
      if (v < low) { low = v; out = p; }
    });
    return out;
  }

  function pickFor(raw) {
    var part = weakest(raw);
    var list = byPart(part);
    if (!list.length) return null;
    var tip = Object.assign({}, list[0]);
    tip.partLabel = PART_LABEL[part];
    return tip;
  }

  function label(part) { return PART_LABEL[part] || part; }

  return { TIPS: TIPS, PARTS: PARTS, PART_LABEL: PART_LABEL, byPart: byPart, weakest: weakest, pickFor: pickFor, label: label };
});
