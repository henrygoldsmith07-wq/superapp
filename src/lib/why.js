/*
 * Why this number — plain-language explanations for every big-numeral anchor.
 * Pure copy + arithmetic: app.js gathers live values into a plain ctx and calls explain().
 * No DOM, no clock, no state: unit-tested in tests/logic.test.mjs.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWhy = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var KEYS = [
    'today', 'today-water', 'today-food',
    'move', 'move-test',
    'screen',
    'sleep', 'sleep-score', 'sleep-light', 'sleep-plan',
    'supps',
    'study', 'study-recall',
    'week', 'yearlog', 'calendar', 'money', 'wrapped', 'session'
  ];

  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function safe(v, fallback) { return v == null || v === '' ? fallback : v; }
  function round1(v) { return Math.round(v * 10) / 10; }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function fmtInt(n) {
    return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function fmtMin(mins) {
    var m = Math.max(0, Math.round(Number(mins) || 0));
    var h = Math.floor(m / 60), r = m % 60;
    return h ? h + 'h ' + String(r).padStart(2, '0') + 'm' : r + 'm';
  }
  function fmtKg(n) { return fmtInt(n); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtClock(mins) {
    if (!isNum(mins)) return '–';
    var m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60);
  }
  function fmtL(ml) {
    var l = Math.max(0, Math.round(Number(ml) || 0) / 1000);
    return l.toFixed(2).replace(/(\.\d)0$/, '$1') + ' L';
  }
  function average(list) {
    if (!list || !list.length) return 0;
    var s = 0;
    for (var i = 0; i < list.length; i++) s += Number(list[i]) || 0;
    return s / list.length;
  }
  function pct(part, whole) {
    if (!(whole > 0)) return 0;
    return Math.round((Number(part) || 0) / whole * 100);
  }
  function duration(bedMin, wakeMin) {
    if (!isNum(bedMin) || !isNum(wakeMin)) return 0;
    var d = ((wakeMin - bedMin) % 1440 + 1440) % 1440;
    return d === 0 ? 1440 : d;
  }
  /* sets x reps x weight, summed; a per-hand weight counts twice */
  function volume(exercises) {
    var total = 0;
    (exercises || []).forEach(function (ex) {
      if (!ex || ex.done === false) return;
      total += (Number(ex.sets) || 0) * (Number(ex.reps) || 0) * (Number(ex.weightKg) || 0) * (ex.perHand ? 2 : 1);
    });
    return total;
  }
  function row(label, value) { return { label: String(label), value: String(value) }; }

  function result(key, kicker, title, value, what, how, inputs, note) {
    return {
      key: key, kicker: kicker, title: title, value: String(value),
      what: what, how: how, inputs: inputs || [], note: note || ''
    };
  }

  function explainToday(ctx) {
    var parts = (ctx.energyParts || []).map(function (p) {
      return row(p.label || p.id, (p.value != null ? p.value : p.raw) + ' / 100');
    });
    return result('today', 'Today', 'Energy bank', safe(ctx.energy, '–') + ' / 100',
      'One number for how much charge you have left today.',
      'Starts from last night\'s sleep, then weighs strain against your 7-day average, screen time against today\'s cap, and supplements taken.',
      parts.length ? parts : [
        row('Sleep', safe(ctx.sleepMin, 0) + ' min vs 7h 30m'),
        row('Screen', fmtMin(ctx.screenMin) + ' of ' + fmtMin(ctx.screenCapMin)),
        row('Supps', safe(ctx.suppsTaken, 0) + ' of ' + safe(ctx.suppsTotal, 0))
      ],
      'Sample formula · sleep 40% · strain 25% · screen 20% · supps 15%');
  }

  function explainWater(ctx) {
    var target = isNum(ctx.waterTarget) ? ctx.waterTarget : 2000;
    var ml = isNum(ctx.waterMl) ? ctx.waterMl : 0;
    var left = Math.max(0, target - ml);
    var label = left > 0 ? fmtL(left) + ' left' : (ml > target ? fmtL(ml - target) + ' over' : 'Target met');
    return result('today-water', 'Today', 'Water left', safe(ctx.waterLabel, label),
      'How much more water to reach today\'s 2.0 L target.',
      'Target minus the water you have logged today. Each +250, +500 or +750 button adds that much.',
      [row('Target', fmtL(target)), row('Logged today', fmtL(ml)), row('Left', fmtL(left))]);
  }

  function explainFood(ctx) {
    var meals = ctx.meals || [];
    var inputs = meals.map(function (m) { return row(m.name, fmtInt(m.kcal) + ' kcal'); });
    if (ctx.protein != null) inputs.push(row('Protein', ctx.protein + ' g'));
    return result('today-food', 'Today', 'Calories today', safe(ctx.kcal, 0) + ' kcal',
      'The calories in today\'s meal plan.',
      'Adds up the ' + (meals.length || 3) + ' meals planned for today.' + (ctx.variantLabel ? ' Plan ' + ctx.variantLabel + '.' : ''),
      inputs.length ? inputs : [row('Meals planned', 3)]);
  }

  function explainMove(ctx) {
    var exs = ctx.exercises || [];
    var computed = volume(exs);
    var total = isNum(ctx.moveVolume) ? ctx.moveVolume : computed;
    var inputs = [];
    if (ctx.sessions != null) inputs.push(row('Sessions this week', ctx.sessions));
    exs.forEach(function (ex) {
      inputs.push(row(ex.name, fmtKg(volume([ex])) + ' kg'));
    });
    if (ctx.sessions == null && !exs.length) inputs.push(row('Total', fmtKg(total) + ' kg'));
    return result('move', 'Move', 'Lifted this week', fmtKg(total) + ' kg',
      'Total weight you have lifted in the last 7 days.',
      'Sets × reps × weight for each exercise, summed over the week. A weight per hand counts twice.',
      inputs);
  }

  function explainMoveTest(ctx) {
    var days = Number(ctx.testDays) || 0;
    var inputs = [row('Scheduled for', safe(ctx.testDate, '–'))];
    if (ctx.targets != null) inputs.push(row('Targets to beat', ctx.targets));
    if (ctx.best) inputs.push(row('Best in history', ctx.best));
    return result('move-test', 'Move', 'Test day', days + (days === 1 ? ' day' : ' days'),
      'Days until your next strength-test day.',
      'Counts down from today to the test date you scheduled.',
      inputs);
  }

  function explainScreen(ctx) {
    var min = Number(ctx.screenMin) || 0;
    var cap = Number(ctx.capMin) || 180;
    var picked = ctx.pickups != null ? ctx.pickups : 0;
    return result('screen', 'Screen', 'Screen time today', fmtMin(min),
      'Time logged on your phone today.',
      'Your screen log for ' + safe(ctx.dateLabel, 'today') + '. The cap comes from how you said you feel: ' + safe(ctx.capLabel, fmtMin(cap)) + '.',
      [row('Logged today', fmtMin(min)), row('Cap', safe(ctx.capLabel, fmtMin(cap))),
       row(min <= cap ? 'Left' : 'Over', fmtMin(Math.abs(cap - min))),
       row('Pickups', picked)]);
  }

  function explainSleep(ctx) {
    var mins = isNum(ctx.sleepMin) ? ctx.sleepMin : duration(ctx.bedtimeMin, ctx.wakeMin);
    var inputs = [
      row('Bedtime', fmtClock(ctx.bedtimeMin)),
      row('Wake', fmtClock(ctx.wakeMin)),
      row('Wake-ups', safe(ctx.wakeups, 0))
    ];
    if (ctx.avg7 != null) inputs.push(row('7-night average', fmtMin(ctx.avg7)));
    return result('sleep', 'Sleep', 'Last night\'s sleep', fmtMin(mins),
      'How long you slept last night.',
      'Wake time minus bedtime, from lights-out to wake.',
      inputs);
  }

  function explainSleepScore(ctx) {
    var parts = ctx.scoreParts || [];
    var inputs = parts.map(function (p) { return row(p.label || p.id, Math.round(p.value != null ? p.value : p.raw * 100) + ' / 100'); });
    if (!inputs.length) {
      inputs = [row('Duration', safe(ctx.duration, '–') + ' / 100'),
        row('Consistency', safe(ctx.consistency, '–') + ' / 100'),
        row('Wake-ups', safe(ctx.awake, '–') + ' / 100')];
    }
    return result('sleep-score', 'Sleep', 'Sleep score', safe(ctx.score, '–'),
      'A 0–100 reading of how good last night was.',
      '55% duration (sleep vs 8h) + 25% consistency (how steady bedtime was over 7 nights) + 20% wake-ups.',
      inputs, 'Sample formula · 0–100');
  }

  function explainLight(ctx) {
    var mins = Number(ctx.lightMin) || 0;
    var inputs = [row('Today', mins + 'm'), row('Target', safe(ctx.targetMin, 20) + 'm')];
    if (ctx.avg7 != null) inputs.push(row('7-day average', Math.round(ctx.avg7) + 'm'));
    return result('sleep-light', 'Sleep', 'Morning light', mins + 'm',
      'Daylight minutes outside before 10:00 today.',
      'Counted from your morning light check-in. The scale runs 0–60m and the marker line sits at ' + safe(ctx.targetMin, 20) + 'm.',
      inputs);
  }

  function explainPlan(ctx) {
    var hours = isNum(ctx.planHours) ? ctx.planHours : duration(ctx.bedMin, ctx.wakeMin);
    return result('sleep-plan', 'Sleep', 'Tonight\'s sleep plan', fmtMin(hours),
      'The sleep you get between your plan\'s bedtime and wake time.',
      'Wake time minus bedtime, across midnight. The moon fills as the plan gets longer.',
      [row('Bedtime', fmtClock(ctx.bedMin)), row('Wake', fmtClock(ctx.wakeMin)),
       row('Moon fill', (isNum(ctx.moonPct) ? ctx.moonPct : Math.round(clamp((hours - 240) / 300, 0.08, 1) * 100)) + '%')]);
  }

  function explainSupps(ctx) {
    var taken = ctx.taken || [];
    var total = ctx.total != null ? ctx.total : (taken.length + (ctx.missed || []).length);
    return result('supps', 'Supps', 'Supplements taken', taken.length + ' / ' + total,
      'How many of today\'s supplements you have taken.',
      'Each supplement row you tick today counts one. The unchecked rows are the gap.',
      [row('Taken', taken.length ? taken.join(', ') : 'none'),
       row('Missed', (ctx.missed || []).length ? ctx.missed.join(', ') : 'none')]);
  }

  function explainStudy(ctx) {
    var due = Number(ctx.due) || 0;
    var value = due ? due + (due === 1 ? ' card due' : ' cards due') : 'All caught up';
    return result('study', 'Study', 'Cards due', value,
      'How many cards are waiting for review today.',
      'Cards whose review date is today, plus any Again card still in this session. SM-2 sets each next date.',
      [row('Due today', ctx.queue != null ? ctx.queue : due),
       row('In this session', safe(ctx.extra, 0)),
       row('Decks', safe(ctx.decks, 0)),
       row('Cards', safe(ctx.cards, 0))]);
  }

  function explainRecall(ctx) {
    var r = ctx.recall || null;
    var value = r ? r.pct + '%' : '–';
    var inputs = r
      ? [row('Reviews', r.reviews), row('Good', safe(r.good, 0)), row('Easy', safe(r.easy, 0)), row('Again', safe(r.again, 0))]
      : [row('Reviews', 'none yet')];
    return result('study-recall', 'Study', 'Recall', value,
      'How often you remember a card when it comes back.',
      'Share of your graded reviews that were Good or Easy.',
      inputs);
  }

  function explainWeek(ctx) {
    var inputs = [];
    if (ctx.range) inputs.push(row('This week', ctx.range));
    if (ctx.prevRange) inputs.push(row('Compared with', ctx.prevRange));
    if (ctx.target) inputs.push(row('Next week', ctx.target));
    return result('week', 'Last 7 days', 'Sunday review', safe(ctx.lead, '–'),
      'The biggest change between this week and the week before.',
      'Each week is read from its 7 days. The lead is the change with the biggest gap between the two weekly averages.',
      inputs.length ? inputs : [row('Weeks', 'this week vs last week')]);
  }

  function explainYearlog(ctx) {
    var avg = Number(ctx.avg) || 0;
    var inputs = [row('30-day average', round1(avg).toFixed(1))];
    if (ctx.yearAvg != null) inputs.push(row('Year average', Number(ctx.yearAvg).toFixed(1)));
    if (ctx.today != null) inputs.push(row('Today', Number(ctx.today).toFixed(1) + (ctx.todayBand ? ' · ' + ctx.todayBand : '')));
    if (ctx.high != null) inputs.push(row('High', Number(ctx.high).toFixed(1)));
    if (ctx.low != null) inputs.push(row('Low', Number(ctx.low).toFixed(1)));
    return result('yearlog', 'Year log', '30-day mood average', round1(avg).toFixed(1) + ' / 10',
      'The average of your daily mood scores for the last 30 days.',
      'Every daily mood score is on a 0–10 scale. This is the plain mean of the last 30 days.',
      inputs);
  }

  function explainCalendar(ctx) {
    var logged = Number(ctx.logged) || 0;
    var days = Number(ctx.daysSoFar != null ? ctx.daysSoFar : ctx.days) || 0;
    var p = pct(logged, days);
    var inputs = [row('Days logged', logged + ' of ' + days), row('Days in month', safe(ctx.days, days))];
    if (ctx.perfect != null) inputs.push(row('Perfect days', ctx.perfect));
    return result('calendar', 'Calendar', safe(ctx.month, 'Month') + ' consistency', p + '%',
      'The share of days this month with at least one tick.',
      'Days with any area tick ÷ days so far this month.',
      inputs);
  }

  function explainMoney(ctx) {
    var inputs = [row('Entries', safe(ctx.count, 0)), row('Budget', safe(ctx.budgetLabel, '–'))];
    if (ctx.leftLabel) inputs.push(row('Left', ctx.leftLabel));
    if (ctx.daysLeft != null) inputs.push(row('Days to go', ctx.daysLeft));
    return result('money', 'Money', 'Spent this month', safe(ctx.totalLabel, '–'),
      'Everything you have spent this month.',
      'Every spend entry in ' + safe(ctx.monthName, 'the month') + ' added up. The budget bar shows that total against your monthly budget.',
      inputs);
  }

  function wrappedSlide(index, st) {
    st = st || {};
    var logged = Number(st.logged) || 0, days = Number(st.days) || 0;
    if (index === 1) {
      return result('wrapped', '2026 Wrapped', 'It started with one day', safe(st.firstLabel, '3 Jan 2026'),
        'The first day you logged this year.',
        'Every later day counts forward from this one.', [row('First day', safe(st.firstLabel, '3 Jan 2026')), row('Days logged', logged + ' of ' + days)]);
    }
    if (index === 2) {
      return result('wrapped', '2026 Wrapped', 'Then again. And again.', logged + ' days',
        'The days you logged out of the year so far.',
        'Counted from your year log: a day counts when at least one area is ticked.',
        [row('Days logged', logged + ' of ' + days), row('Share', pct(logged, days) + '%')]);
    }
    if (index === 3) {
      return result('wrapped', '2026 Wrapped', 'Total check-ins', safe(st.checkins, 0),
        'Every area tick added up across the year.',
        'Counted from your year log: each area ticked on a day counts one check-in.',
        [row('Check-ins', safe(st.checkins, 0)), row('Days logged', logged + ' of ' + days),
         row('Average per day', logged ? round1((Number(st.checkins) || 0) / logged) : 0)]);
    }
    if (index === 4) {
      return result('wrapped', '2026 Wrapped', 'Days you showed up', logged + ' days',
        'Each day with at least one area tick.',
        'Counted from your year log, out of the days so far this year.',
        [row('Days logged', logged + ' of ' + days), row('Longest run', safe(st.bestRun, 0) + ' days')]);
    }
    if (index === 5) {
      return result('wrapped', '2026 Wrapped', 'Perfect days', safe(st.perfect, 0),
        'Days where all four areas were ticked.',
        'Counted from your year log: Move, Screen, Sleep and Supps all logged on the same day.',
        [row('Perfect days', safe(st.perfect, 0)), row('Days logged', logged + ' of ' + days)]);
    }
    if (index === 6) {
      return result('wrapped', '2026 Wrapped', safe(st.topName, 'Strongest') + ' showed up most', safe(st.topCount, 0) + ' days',
        'The area that appeared most often in your year.',
        'Counted from your year log: the area with the most ticks across the year.',
        [row('Strongest area', safe(st.topName, '–')), row('Days', safe(st.topCount, 0)),
         row('Average sleep', fmtMin(st.avgSleep))]);
    }
    return result('wrapped', '2026 Wrapped', 'Your year in four areas', '2026',
      'A whole year of Move, Screen, Sleep and Supps on one page.',
      'Counted from your year log: days logged, check-ins, perfect days and longest run.',
      [row('Days logged', logged + ' of ' + days), row('Check-ins', safe(st.checkins, 0)),
       row('Perfect days', safe(st.perfect, 0)), row('Longest run', safe(st.bestRun, 0) + ' days')]);
  }

  function explainWrapped(ctx) {
    return wrappedSlide(Number(ctx.wrappedIndex) || 0, ctx.wrappedStats || null);
  }

  function explainSession(ctx) {
    var s = ctx.session || {};
    var exs = s.exercises || [];
    var inputs = [];
    if (s.minutes != null) inputs.push(row('Minutes', s.minutes));
    if (s.sets != null) inputs.push(row('Sets', s.sets));
    if (s.bestE1rm != null) inputs.push(row('Best e1RM', Number(s.bestE1rm).toFixed(1) + ' kg · ' + safe(s.bestE1rmName, '–')));
    exs.slice(0, 6).forEach(function (ex) { inputs.push(row(ex.name, fmtKg(volume([ex])) + ' kg')); });
    if (!inputs.length) inputs.push(row('Volume', fmtKg(s.volumeKg) + ' kg'));
    return result('session', 'Move', 'This session', fmtKg(s.volumeKg) + ' kg',
      'The weight you lifted in this session.',
      'Sets × reps × weight for every set you logged. A weight per hand counts twice.',
      inputs);
  }

  function explain(key, ctx) {
    ctx = ctx || {};
    switch (key) {
      case 'today': return explainToday(ctx);
      case 'today-water': return explainWater(ctx);
      case 'today-food': return explainFood(ctx);
      case 'move': return explainMove(ctx);
      case 'move-test': return explainMoveTest(ctx);
      case 'screen': return explainScreen(ctx);
      case 'sleep': return explainSleep(ctx);
      case 'sleep-score': return explainSleepScore(ctx);
      case 'sleep-light': return explainLight(ctx);
      case 'sleep-plan': return explainPlan(ctx);
      case 'supps': return explainSupps(ctx);
      case 'study': return explainStudy(ctx);
      case 'study-recall': return explainRecall(ctx);
      case 'week': return explainWeek(ctx);
      case 'yearlog': return explainYearlog(ctx);
      case 'calendar': return explainCalendar(ctx);
      case 'money': return explainMoney(ctx);
      case 'wrapped': return explainWrapped(ctx);
      case 'session': return explainSession(ctx);
      default: return null;
    }
  }

  return {
    KEYS: KEYS,
    explain: explain,
    volume: volume,
    duration: duration,
    pct: pct,
    average: average,
    fmtInt: fmtInt,
    fmtMin: fmtMin,
    fmtKg: fmtKg,
    fmtClock: fmtClock,
    fmtL: fmtL
  };
});
