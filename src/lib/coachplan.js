/*
 * Dayward coach plan — turns logged data (sleep, steps, HRV, resting HR, workouts,
 * meals/protein, calendar busy minutes) into a weekly plan and today's one
 * recommendation, each with a plain-language why line. Pure: no DOM, no storage.
 * When the data is too thin it says "not enough data yet" instead of guessing.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardCoachPlan = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var LABEL = 'computed from your inputs';
  var DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var WEEK = [
    { day: 'Mon', focus: 'Push', detail: 'Chest, shoulders, triceps - 5 moves, 35-45 min' },
    { day: 'Tue', focus: 'Walk', detail: 'Easy walk 30 min, nose-breathing pace' },
    { day: 'Wed', focus: 'Pull', detail: 'Back and biceps - 4 moves, 35 min' },
    { day: 'Thu', focus: 'Mobility', detail: '20 min hips and shoulders, no load' },
    { day: 'Fri', focus: 'Legs', detail: 'Squat pattern plus hinge - 4 moves, 35-40 min' },
    { day: 'Sat', focus: 'Long walk', detail: '45-60 min outside, steady pace' },
    { day: 'Sun', focus: 'Rest', detail: 'Rest day - light stretch only' }
  ];

  function n(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function emptyList(x) { return !x || !x.length; }

  function dataDays(inp) {
    var days = 0;
    var sleepDays = n(inp.sleepDays) || 0;
    var hrvDays = n(inp.hrvDays) || 0;
    var stepsDays = n(inp.stepsDays) || 0;
    var workoutDays = n(inp.workoutDays) || 0;
    days = Math.max(sleepDays, hrvDays, stepsDays, workoutDays);
    return days;
  }

  function recoveryBand(inp) {
    var hrv = n(inp.hrvMs), hrvBase = n(inp.hrvBaseMs);
    var rhr = n(inp.restingHr), rhrBase = n(inp.restingHrBase);
    var sleep = n(inp.sleepMin), need = n(inp.sleepNeedMin);
    var parts = [];
    if (hrv && hrvBase) parts.push(Math.max(0, Math.min(100, 50 + (hrv / hrvBase - 1) * 125)));
    if (rhr && rhrBase) parts.push(Math.max(0, Math.min(100, 50 - (rhr - rhrBase) * 8)));
    if (sleep && need) parts.push(Math.max(0, Math.min(100, (sleep / need) * 100)));
    if (!parts.length) return null;
    var avg = parts.reduce(function (a, b) { return a + b; }, 0) / parts.length;
    return { score: Math.round(avg), band: avg >= 80 ? 'Ready' : avg >= 60 ? 'Steady' : avg >= 40 ? 'Ease off' : 'Rest' };
  }

  function workoutFor(score, busyMin) {
    if (score == null) return { focus: 'Walk', minutes: 30, detail: 'Easy walk 30 min - log HRV or sleep to personalise this', why: 'No recovery inputs today, so the plan stays light.' };
    if (score >= 80) return { focus: 'Push', minutes: 45, detail: 'Full session - 5 moves, 35-45 min', why: 'Recovery is high today, so a full session fits.' };
    if (score >= 60) return { focus: 'Pull', minutes: 35, detail: 'Normal session - 4 moves, 35 min', why: 'Recovery is steady today, so train as planned.' };
    if (score >= 40) return { focus: 'Mobility', minutes: 20, detail: 'Easy walk plus 20 min mobility, no heavy load', why: 'Recovery is below baseline today, so keep it light.' };
    return { focus: 'Rest', minutes: 15, detail: 'Rest day - a 15 min walk if you feel like it', why: 'Recovery is low today, so rest is the workout.' };
  }

  function proteinTarget(inp) {
    var kg = n(inp.weightKg);
    if (!kg || kg < 30 || kg > 300) return { ok: false, text: 'Add your weight to get a protein target', grams: null };
    var grams = Math.round(kg * 1.6);
    return { ok: true, text: grams + ' g protein today (1.6 g per kg)', grams: grams };
  }

  function todayPlan(inp, date) {
    inp = inp || {};
    var dow = date ? new Date(date + 'T00:00:00Z').getUTCDay() : null;
    var day = dow != null && !isNaN(dow) ? WEEK[(dow + 6) % 7] : WEEK[0];
    var rec = recoveryBand(inp);
    var busyMin = n(inp.busyMin) || 0;
    var workout;
    if (busyMin >= 120) {
      workout = { focus: 'Short session', minutes: 15, detail: '15 min home session - the calendar is busy today', why: 'You have ' + Math.round(busyMin / 60) + 'h of commitments today, so this is the short version.' };
    } else {
      workout = workoutFor(rec ? rec.score : null, busyMin);
    }
    var protein = proteinTarget(inp);
    var why = [workout.why];
    if (protein.ok) why.push('Protein target: ' + protein.text + '.');
    var loggedG = n(inp.proteinLoggedG);
    if (loggedG != null) why.push('Protein logged today: ' + Math.round(loggedG) + ' g' + (protein.ok ? ' of ' + protein.grams + ' g.' : '.'));
    else why.push('Protein: ' + protein.text + '.');
    if (inp.mealsLogged) why.push('Meals logged today: ' + inp.mealsLogged + '.');
    return {
      ok: true,
      day: day,
      recovery: rec,
      workout: workout,
      protein: protein,
      why: why.join(' '),
      label: LABEL
    };
  }

  function weeklyPlan(inp) {
    inp = inp || {};
    var days = dataDays(inp);
    if (days < 3) {
      return {
        ok: false,
        reason: 'Not enough data yet - log sleep, steps or HRV for 3 days and the week fills in.',
        days: [],
        label: LABEL
      };
    }
    var rec = recoveryBand(inp);
    var busyMin = n(inp.busyMin) || 0;
    var plan = WEEK.map(function (d, i) {
      var w = d;
      if (i === 0) { var t = todayPlan(inp, inp.today); w = { day: d.day, focus: t.workout.focus, detail: t.workout.detail }; }
      else if (rec && rec.score < 40 && (d.focus === 'Push' || d.focus === 'Legs')) { w = { day: d.day, focus: 'Walk', detail: 'Easy walk 30 min - recovery is low this week' }; }
      else if (busyMin >= 120 && d.focus !== 'Rest') { w = { day: d.day, focus: d.focus + ' (short)', detail: '15 min version - the calendar is busy' }; }
      return w;
    });
    return { ok: true, days: plan, today: todayPlan(inp, inp.today), label: LABEL };
  }

  function weeklyReview(inp) {
    inp = inp || {};
    var avg = function (a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; };
    var sessions = n(inp.sessionsThisWeek) || 0;
    var protein = (inp.proteinWeek || []).filter(function (v) { return Number.isFinite(v) && v > 0; });
    var hrv = (inp.hrvWeek || []).filter(function (v) { return Number.isFinite(v) && v > 0; });
    var days = dataDays(inp);
    if (days < 3 && !sessions && !protein.length && !hrv.length) {
      return { ok: false, reason: 'Not enough data yet \u2014 log sleep, steps, HRV or meals for 3 days to see your week.', label: LABEL };
    }
    var proteinAvg = protein.length ? Math.round(avg(protein)) : null;
    var trend = null;
    if (hrv.length >= 4) {
      var half = Math.floor(hrv.length / 2);
      var a = avg(hrv.slice(0, half)), b = avg(hrv.slice(half));
      var pct = a ? Math.round((b / a - 1) * 100) : 0;
      trend = { pct: pct, direction: pct > 2 ? 'up' : pct < -2 ? 'down' : 'flat', text: (pct >= 0 ? '+' : '') + pct + '% HRV vs earlier this week' };
    }
    var week = weeklyPlan(inp);
    return { ok: true, sessions: sessions, proteinAvg: proteinAvg, trend: trend, nextWeek: week.ok ? week.days : [], label: LABEL };
  }

  return { todayPlan: todayPlan, weeklyPlan: weeklyPlan, recoveryBand: recoveryBand, proteinTarget: proteinTarget, dataDays: dataDays, weeklyReview: weeklyReview, LABEL: LABEL, DAY_NAMES: DAY_NAMES };
});
