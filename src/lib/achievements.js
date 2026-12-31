/*
 * Dayward achievements: 24 milestones across Move, Sleep, Screen, Supps, Study and Life.
 * Each has three tiers (bronze, silver, gold); its value is computed from the year
 * history plus saved state. Pure functions only, no DOM.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardAchievements = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TIER_KEYS = ['bronze', 'silver', 'gold'];
  var AREA_ORDER = ['move', 'sleep', 'screen', 'supps', 'study', 'life'];
  var AREAS = {
    move: { label: 'Move' },
    sleep: { label: 'Sleep' },
    screen: { label: 'Screen' },
    supps: { label: 'Supps' },
    study: { label: 'Study' },
    life: { label: 'Life' }
  };

  function days(ctx) {
    return (ctx && Array.isArray(ctx.history)) ? ctx.history : [];
  }
  function st(ctx) {
    return (ctx && ctx.state && typeof ctx.state === 'object') ? ctx.state : {};
  }
  function count(list, fn) {
    var n = 0;
    for (var i = 0; i < list.length; i++) if (fn(list[i])) n++;
    return n;
  }
  function sum(list, fn) {
    var n = 0;
    for (var i = 0; i < list.length; i++) n += Number(fn(list[i])) || 0;
    return n;
  }
  function bestRun(list, fn) {
    var best = 0, run = 0;
    for (var i = 0; i < list.length; i++) {
      if (fn(list[i])) { run++; if (run > best) best = run; } else run = 0;
    }
    return best;
  }
  function asArray(v) {
    if (Array.isArray(v)) return v;
    if (v && typeof v === 'object') return Object.keys(v).map(function (k) { return v[k]; });
    return [];
  }
  function litres(v) {
    return Array.isArray(v) ? v.filter(function (n) { return Number.isFinite(Number(n)); }) : [];
  }
  function habitTicks(state) {
    var n = 0;
    asArray(state.habits).forEach(function (h) {
      if (!h || !h.done || typeof h.done !== 'object') return;
      Object.keys(h.done).forEach(function (k) { if (h.done[k]) n++; });
    });
    return n;
  }

  var ACHIEVEMENTS = [
    /* Move */
    { id: 'training-days', area: 'move', icon: 'i-move', title: 'Training days', blurb: 'Days with a session logged', unit: 'days',
      tiers: [10, 100, 200],
      value: function (c) { return count(days(c), function (d) { return !!d.moveDone; }); } },
    { id: 'volume-lifted', area: 'move', icon: 'i-bolt', title: 'Volume lifted', blurb: 'Kilograms moved across the year', unit: 'kg',
      tiers: [200000, 1000000, 2000000],
      value: function (c) { return sum(days(c), function (d) { return d.volumeKg; }); } },
    { id: 'early-sessions', area: 'move', icon: 'i-sun', title: 'Early sessions', blurb: 'Trained before 10:00', unit: 'days',
      tiers: [25, 100, 200],
      value: function (c) { return count(days(c), function (d) { return !!d.trainedBefore10; }); } },
    { id: 'training-streak', area: 'move', icon: 'i-bolt', title: 'Longest streak', blurb: 'Days in a row with a session', unit: 'days',
      tiers: [7, 14, 30],
      value: function (c) { return bestRun(days(c), function (d) { return !!d.moveDone; }); } },
    { id: 'perfect-days', area: 'move', icon: 'i-spark', title: 'Perfect days', blurb: 'Move, screen cap, 7.5h sleep, four supps', unit: 'days',
      tiers: [1, 5, 15],
      value: function (c) { return count(days(c), function (d) { return !!d.perfect; }); } },
    { id: 'personal-bests', area: 'move', icon: 'i-medal', title: 'Personal bests', blurb: 'Medals earned on a session PB or run', unit: 'medals',
      tiers: [1, 5, 12],
      value: function (c) { return asArray(st(c).medals).length; } },
    /* Sleep */
    { id: 'eight-hour-nights', area: 'sleep', icon: 'i-sleep', title: 'Eight-hour nights', blurb: 'Nights with 8+ hours of sleep', unit: 'nights',
      tiers: [1, 7, 30],
      value: function (c) { return count(days(c), function (d) { return d.sleepMin >= 480; }); } },
    { id: 'sleep-streak', area: 'sleep', icon: 'i-sleep', title: 'Sleep streak', blurb: 'Nights in a row of 7.5h or more', unit: 'nights',
      tiers: [3, 7, 14],
      value: function (c) { return bestRun(days(c), function (d) { return d.sleepMin >= 450; }); } },
    { id: 'early-nights', area: 'sleep', icon: 'i-sleep', title: 'Early nights', blurb: 'In bed before 22:45', unit: 'nights',
      tiers: [25, 75, 150],
      value: function (c) { return count(days(c), function (d) { return d.bedtimeMin <= 1350; }); } },
    { id: 'morning-light', area: 'sleep', icon: 'i-sun', title: 'Morning light', blurb: 'Days with 20+ minutes outside before 10:00', unit: 'days',
      tiers: [50, 150, 250],
      value: function (c) { return count(days(c), function (d) { return d.lightMin >= 20; }); } },
    /* Screen */
    { id: 'under-cap', area: 'screen', icon: 'i-screen', title: 'Under the cap', blurb: 'Days with screens under 3h', unit: 'days',
      tiers: [30, 120, 200],
      value: function (c) { return count(days(c), function (d) { return !!d.screenOk; }); } },
    { id: 'screen-streak', area: 'screen', icon: 'i-screen', title: 'Screen streak', blurb: 'Days in a row under 3h', unit: 'days',
      tiers: [3, 7, 14],
      value: function (c) { return bestRun(days(c), function (d) { return !!d.screenOk; }); } },
    { id: 'low-screen-days', area: 'screen', icon: 'i-screen', title: 'Low-screen days', blurb: 'Days with screens under 2h', unit: 'days',
      tiers: [1, 5, 15],
      value: function (c) { return count(days(c), function (d) { return d.screenMin <= 120; }); } },
    /* Supps */
    { id: 'full-stack', area: 'supps', icon: 'i-supps', title: 'Full stack', blurb: 'Days with all four supplements taken', unit: 'days',
      tiers: [20, 75, 150],
      value: function (c) { return count(days(c), function (d) { return !!d.suppsAll; }); } },
    { id: 'stack-streak', area: 'supps', icon: 'i-supps', title: 'Stack streak', blurb: 'Days in a row with all four', unit: 'days',
      tiers: [3, 7, 14],
      value: function (c) { return bestRun(days(c), function (d) { return !!d.suppsAll; }); } },
    /* Study + mood */
    { id: 'study-time', area: 'study', icon: 'i-study', title: 'Study time', blurb: 'Hours of study logged', unit: 'h',
      tiers: [60, 300, 600],
      value: function (c) { return Math.round(sum(days(c), function (d) { return d.studyMin; }) / 60); } },
    { id: 'study-streak', area: 'study', icon: 'i-study', title: 'Study streak', blurb: 'Days in a row with 20+ minutes', unit: 'days',
      tiers: [7, 21, 45],
      value: function (c) { return bestRun(days(c), function (d) { return d.studyMin >= 20; }); } },
    { id: 'cards-reviewed', area: 'study', icon: 'i-study', title: 'Cards reviewed', blurb: 'Spaced-repetition reviews logged', unit: 'cards',
      tiers: [10, 100, 500],
      value: function (c) { return asArray(st(c).reviewLog).length; } },
    { id: 'bright-moods', area: 'study', icon: 'i-sun', title: 'Bright days', blurb: 'Days your mood scored 7 or higher', unit: 'days',
      tiers: [25, 75, 150],
      value: function (c) { return count(days(c), function (d) { return d.mood >= 7; }); } },
    /* Life */
    { id: 'day-notes', area: 'life', icon: 'i-note', title: 'Day notes', blurb: 'One-line notes kept', unit: 'notes',
      tiers: [5, 25, 100],
      value: function (c) { var n = st(c).notes; return n && typeof n === 'object' ? Object.keys(n).length : 0; } },
    { id: 'check-ins', area: 'life', icon: 'i-steady', title: 'Check-ins', blurb: 'Reflections completed', unit: 'check-ins',
      tiers: [1, 5, 20],
      value: function (c) { return asArray(st(c).checkins).filter(function (e) { return e && e.done === true; }).length; } },
    { id: 'habit-checkoffs', area: 'life', icon: 'i-check', title: 'Habit check-offs', blurb: 'Steps ticked across your habits', unit: 'ticks',
      tiers: [50, 500, 1500],
      value: function (c) { return habitTicks(st(c)); } },
    { id: 'hydration', area: 'life', icon: 'i-food', title: 'Hydration', blurb: 'Days this week at 1.5 L or more', unit: 'days',
      tiers: [2, 4, 7],
      value: function (c) { return litres(st(c).water).filter(function (v) { return Number(v) >= 1500; }).length; } },
    { id: 'outdoor-runs', area: 'life', icon: 'i-route', title: 'Outdoor runs', blurb: 'Runs logged on the Move screen', unit: 'runs',
      tiers: [1, 3, 10],
      value: function (c) { return asArray(st(c).runs).length; } }
  ];

  function tierFor(value, tiers) {
    var v = Number(value) || 0, tier = 0;
    for (var i = 0; i < tiers.length; i++) if (v >= tiers[i]) tier = i + 1;
    return tier;
  }

  function progress(ach, value) {
    var v = Math.max(0, Number(value) || 0);
    var tiers = ach.tiers;
    var tier = tierFor(v, tiers);
    var floor = tier === 0 ? 0 : tiers[tier - 1];
    var next = tier >= tiers.length ? null : tiers[tier];
    var pct = next === null ? 1 : Math.max(0, Math.min(1, (v - floor) / (next - floor)));
    return { value: v, tier: tier, key: tier === 0 ? 'locked' : TIER_KEYS[tier - 1], floor: floor, next: next, pct: pct };
  }

  function fmt(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function line(ach, p) {
    if (p.next === null) return fmt(p.value) + ' ' + ach.unit;
    return fmt(p.value) + ' / ' + fmt(p.next) + ' ' + ach.unit;
  }

  function evaluate(ctx) {
    return ACHIEVEMENTS.map(function (ach) {
      var p = progress(ach, ach.value(ctx));
      return {
        id: ach.id, area: ach.area, icon: ach.icon, title: ach.title, blurb: ach.blurb,
        unit: ach.unit, tiers: ach.tiers.slice(),
        value: p.value, tier: p.tier, key: p.key, next: p.next, pct: p.pct,
        line: line(ach, p)
      };
    });
  }

  function summary(results) {
    var out = { total: results.length, earned: 0, locked: 0, bronze: 0, silver: 0, gold: 0, pct: 0 };
    results.forEach(function (r) {
      if (!r.tier) out.locked++;
      else {
        out.earned++;
        if (r.tier === 1) out.bronze++;
        else if (r.tier === 2) out.silver++;
        else out.gold++;
      }
    });
    out.pct = out.total ? Math.round(out.earned / out.total * 100) : 0;
    return out;
  }

  function group(results) {
    return AREA_ORDER.map(function (area) {
      return {
        area: area,
        label: AREAS[area].label,
        items: results.filter(function (r) { return r.area === area; })
      };
    }).filter(function (g) { return g.items.length > 0; });
  }

  return {
    ACHIEVEMENTS: ACHIEVEMENTS,
    TIER_KEYS: TIER_KEYS,
    AREAS: AREAS,
    AREA_ORDER: AREA_ORDER,
    tierFor: tierFor,
    progress: progress,
    evaluate: evaluate,
    summary: summary,
    group: group
  };
});
