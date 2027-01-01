/*
 * Dayward AI context — a pure builder that turns the current Dayward state + the
 * deterministic demo data into one compact, model-readable summary (JSON + text).
 * No DOM, no storage, no network; safe to run in Node or the browser.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardContext = { buildContext: factory().buildContext };
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MAX_TEXT_BYTES = 1200;
  var MOOD_LABELS = { wired: 'Wired', bright: 'Bright', steady: 'Steady', flat: 'Flat', foggy: 'Foggy' };
  var MOOD_PLAN = {
    wired:  { capMin: 180, capLabel: '3h', curfew: '21:30', magnesium: '21:00', lights: '22:45', move: '20-min walk' },
    bright: { capMin: 180, capLabel: '3h', curfew: '22:00', magnesium: '21:00', lights: '23:00', move: 'Push day' },
    steady: { capMin: 180, capLabel: '3h', curfew: '22:30', magnesium: '21:00', lights: '23:00', move: 'Push day' },
    flat:   { capMin: 120, capLabel: '2h', curfew: '22:00', magnesium: '21:00', lights: '23:00', move: '10-min walk outside' },
    foggy:  { capMin: 120, capLabel: '2h', curfew: '21:30', magnesium: '21:00', lights: '23:15', move: '15-min mobility' }
  };
  var OPTIONAL = ['money', 'weather', 'study', 'nutrition', 'water', 'miles', 'medals'];
  var SECRET_KEY = /(pass(word)?|secret|token|api[-_]?key|authorization|auth|cookie|session|e-?mail|phone|ssn|card|iban|address)/i;
  var DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function round1(v) { return Math.round(v * 10) / 10; }
  function mean(arr) {
    if (!arr.length) return null;
    return arr.reduce(function (a, b) { return a + b; }, 0) / arr.length;
  }
  function fmtMin(mins) {
    if (!Number.isFinite(mins)) return '—';
    var m = Math.max(0, Math.round(mins));
    var h = Math.floor(m / 60), r = m % 60;
    return h ? (h + 'h ' + String(r).padStart(2, '0') + 'm') : (r + 'm');
  }
  function fmtClock(mins) {
    if (!Number.isFinite(mins)) return '—';
    var m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }
  function fmtKg(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function utf8Bytes(s) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s).length;
    return unescape(encodeURIComponent(s)).length;
  }
  function dayName(iso) {
    var p = String(iso).split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    if (isNaN(d.getTime())) return iso;
    return DAY_NAMES[d.getUTCDay()] + ' ' + (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0];
  }
  function clean(value, depth) {
    if (depth > 3) return undefined;
    if (value == null) return value;
    if (typeof value === 'string') return value.length > 160 ? value.slice(0, 157) + '...' : value;
    if (typeof value === 'number' || typeof value === 'boolean') return value;
    if (Array.isArray(value)) {
      return value.slice(0, 12).map(function (v) { return clean(v, depth + 1); }).filter(function (v) { return v !== undefined; });
    }
    if (typeof value === 'object') {
      var out = {};
      Object.keys(value).slice(0, 20).forEach(function (k) {
        if (SECRET_KEY.test(k)) return;
        var v = clean(value[k], depth + 1);
        if (v !== undefined) out[k] = v;
      });
      return out;
    }
    return undefined;
  }
  function sleepScoreFor(day, last7) {
    if (!day) return null;
    var duration = clamp(100 - Math.abs(day.sleepMin - 480) / 2.4, 0, 100);
    var beds = last7.map(function (d) { return d.bedtimeMin; });
    var m = beds.reduce(function (a, b) { return a + b; }, 0) / (beds.length || 1);
    var variance = beds.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (beds.length || 1);
    var consistency = clamp(100 - Math.sqrt(variance) * 1.6, 0, 100);
    var awake = clamp(100 - day.wakeups * 9, 0, 100);
    return Math.round(0.55 * duration + 0.25 * consistency + 0.20 * awake);
  }

  function pickWindow(DEMO, today) {
    var history = Array.isArray(DEMO.history) ? DEMO.history : [];
    var todayIso = typeof today === 'string' ? today : (today && today.date) || DEMO.TODAY || (history.length ? history[history.length - 1].date : '');
    var idx = -1;
    for (var i = 0; i < history.length; i++) if (history[i].date === todayIso) { idx = i; break; }
    if (idx < 0) idx = history.length - 1;
    return {
      todayIso: todayIso,
      day: (today && typeof today === 'object') ? today : (history[idx] || null),
      last7: history.slice(Math.max(0, idx - 6), idx + 1)
    };
  }

  function buildData(state, DEMO, win) {
    var todayIso = win.todayIso, day = win.day, last7 = win.last7;
    var moodKey = MOOD_LABELS[state.mood] ? state.mood : 'steady';
    var plan = MOOD_PLAN[moodKey];
    var exercises = Array.isArray(state.exercises) ? state.exercises : (DEMO.exercises || []).map(function () { return true; });
    var supps = Array.isArray(state.supps) ? state.supps : ((day && day.supps) ? day.supps : [false, false, false, false]);
    var wind = Array.isArray(state.wind) ? state.wind : [false, false, false];
    var screenMin = Number.isFinite(state.screenTodayMin) ? state.screenTodayMin : (day ? day.screenMin : 0);
    var sleepPlan = state.sleepPlan || DEMO.sleepPlan || null;

    var moveDone = exercises.length > 0 && exercises.every(Boolean);
    var volumeToday = 0;
    (DEMO.exercises || []).forEach(function (ex, i) {
      if (exercises[i]) volumeToday += ex.sets * ex.reps * ex.weightKg * (ex.perHand ? 2 : 1);
    });
    var earlier = last7.slice(0, Math.max(0, last7.length - 1));
    var volumeWeek = earlier.reduce(function (s, d) { return s + d.volumeKg; }, 0) + volumeToday;
    var sessionsWeek = earlier.filter(function (d) { return d.volumeKg > 0; }).length + (volumeToday > 0 ? 1 : 0);

    var suppNames = (DEMO.supps || []).map(function (s) { return s.name; });
    var suppsTaken = 0, taken = [], missing = [];
    supps.forEach(function (v, i) {
      if (v) { suppsTaken++; taken.push(suppNames[i] || ('supp ' + (i + 1))); }
      else missing.push(suppNames[i] || ('supp ' + (i + 1)));
    });

    var moodScore = day && Number.isFinite(day.mood) ? round1(day.mood) : null;
    var moodWeekAvg = last7.length ? round1(mean(last7.map(function (d) { return d.mood; }))) : null;
    var sleepScore = sleepScoreFor(day, last7);
    var sleepAvg = last7.length ? Math.round(mean(last7.map(function (d) { return d.sleepMin; }))) : null;
    var capLeft = plan.capMin - screenMin;
    var energy = (sleepScore != null && moodScore != null)
      ? Math.round(0.5 * sleepScore + 0.3 * moodScore * 10 + 0.1 * (moveDone ? 100 : 0) + 0.1 * (capLeft >= 0 ? 100 : 0))
      : null;
    var moveTitle = (state.movePick && (moodKey === 'steady' || moodKey === 'bright')) ? state.movePick : plan.move;

    var route = [
      { key: 'move', time: '07:10', title: moveTitle, done: moveDone },
      { key: 'suppsAM', time: '08:00', title: 'Creatine + D3', done: !!(supps[0] && supps[1]) },
      { key: 'screen', time: '15:10', title: fmtMin(screenMin) + ' so far', done: !!state.screenLogged },
      { key: 'suppsPM', time: plan.magnesium, title: 'Magnesium 300mg', done: !!supps[3] },
      { key: 'sleep', time: plan.lights, title: 'Lights out', done: wind.every(Boolean) }
    ];

    var data = {
      app: 'Dayward',
      date: todayIso,
      day: todayIso ? dayName(todayIso) : '',
      sample: true,
      mood: { checkin: moodKey, label: MOOD_LABELS[moodKey], score: moodScore, weekAvg: moodWeekAvg },
      route: route,
      sleep: {
        lastNightMin: day ? day.sleepMin : null,
        weekAvgMin: sleepAvg,
        score: sleepScore,
        plan: sleepPlan ? { bed: fmtClock(sleepPlan.bedtimeMin), wake: fmtClock(sleepPlan.wakeMin) } : null
      },
      energy: { score: energy, basis: 'sleep score 50% + mood 30% + move 10% + screen-in-cap 10%' },
      move: { done: moveDone, sessionsWeek: sessionsWeek, volumeTodayKg: volumeToday, volumeWeekKg: volumeWeek },
      screen: { todayMin: screenMin, capMin: plan.capMin, capLeftMin: capLeft, curfew: plan.curfew },
      supps: { taken: suppsTaken, total: supps.length, takenNames: taken, missingNames: missing },
      last7: {
        dates: last7.map(function (d) { return d.date; }),
        mood: last7.map(function (d) { return round1(d.mood); }),
        sleepMin: last7.map(function (d) { return d.sleepMin; }),
        screenMin: last7.map(function (d) { return d.screenMin; }),
        volumeKg: last7.map(function (d) { return d.volumeKg; })
      }
    };
    if (Array.isArray(DEMO.blood) && DEMO.blood.length) {
      data.labs = DEMO.blood.map(function (b) { return { marker: b.marker, value: b.value, unit: b.unit, status: b.status }; });
    }
    OPTIONAL.forEach(function (key) {
      var src = state[key] != null ? state[key] : (DEMO[key] != null ? DEMO[key] : null);
      if (src == null) return;
      var cleaned = clean(src, 0);
      if (cleaned == null) return;
      var empty = (typeof cleaned === 'object' && !Array.isArray(cleaned) && Object.keys(cleaned).length === 0);
      if (!empty) data[key] = cleaned;
    });

    return {
      data: data,
      sections: Object.keys(data).filter(function (k) { return ['app', 'date', 'day', 'sample'].indexOf(k) < 0; }).length,
      facts: {
        day: day, moodScore: moodScore, moodWeekAvg: moodWeekAvg, sleepScore: sleepScore, sleepAvg: sleepAvg,
        energy: energy, moveDone: moveDone, volumeToday: volumeToday, volumeWeek: volumeWeek, sessionsWeek: sessionsWeek,
        screenMin: screenMin, capLeft: capLeft, plan: plan, suppsTaken: suppsTaken, suppsTotal: supps.length,
        taken: taken, missing: missing, sleepPlan: sleepPlan
      }
    };
  }

  function buildLines(data, f) {
    var lines = [
      'DAYWARD CONTEXT — ' + data.date + ' (' + data.day + ') · sample data',
      'Mood: ' + data.mood.label + ' · score ' + (f.moodScore == null ? '—' : f.moodScore + '/10') + ' · 7-day avg ' + (f.moodWeekAvg == null ? '—' : f.moodWeekAvg),
      'Today\'s route: ' + data.route.map(function (s) { return s.time + ' ' + s.title + (s.done ? ' [x]' : ' [ ]'); }).join(' → '),
      'Sleep: last night ' + fmtMin(f.day ? f.day.sleepMin : NaN) + ' · score ' + (f.sleepScore == null ? '—' : f.sleepScore + '/100') + ' · 7-day avg ' + fmtMin(f.sleepAvg) +
        (f.sleepPlan ? ' · plan ' + fmtClock(f.sleepPlan.bedtimeMin) + '→' + fmtClock(f.sleepPlan.wakeMin) : ''),
      'Energy: ' + (f.energy == null ? '—' : f.energy + '/100') + ' (sleep 50%, mood 30%, move 10%, screen-in-cap 10%)',
      'Move: ' + (f.moveDone ? 'done' : 'not done') + ' · today ' + fmtKg(f.volumeToday) + ' kg · week ' + fmtKg(f.volumeWeek) + ' kg in ' + f.sessionsWeek + ' sessions',
      'Screen: ' + fmtMin(f.screenMin) + ' of ' + f.plan.capLabel + ' cap · ' + (f.capLeft >= 0 ? f.capLeft + 'm left' : Math.abs(f.capLeft) + 'm over') + ' · curfew ' + f.plan.curfew,
      'Supps: ' + f.suppsTaken + '/' + f.suppsTotal + (f.taken.length ? ' (' + f.taken.join(', ') + ')' : '') + (f.missing.length ? ' · missing ' + f.missing.join(', ') : '')
    ];
    var labsLine = data.labs ? 'Labs: ' + data.labs.map(function (b) { return b.marker + ' ' + b.value + ' ' + b.unit + ' ' + b.status; }).join(' · ') : null;
    if (labsLine) lines.push(labsLine);
    var lastLine = 'Last 7 days: mood ' + data.last7.mood.join('/') + ' · sleepMin ' + data.last7.sleepMin.join('/') + ' · screenMin ' + data.last7.screenMin.join('/') + ' · volumeKg ' + data.last7.volumeKg.join('/');
    var lastLineNoVol = 'Last 7 days: mood ' + data.last7.mood.join('/') + ' · sleepMin ' + data.last7.sleepMin.join('/') + ' · screenMin ' + data.last7.screenMin.join('/');
    lines.push(lastLine);
    OPTIONAL.forEach(function (key) {
      if (data[key] !== undefined) lines.push(key.charAt(0).toUpperCase() + key.slice(1) + ': ' + JSON.stringify(data[key]));
    });
    return { lines: lines, labsLine: labsLine, lastLine: lastLine, lastLineNoVol: lastLineNoVol };
  }

  function trimText(built) {
    var lines = built.lines;
    var text = lines.join('\n');
    var trimSteps = [
      function () { // drop the optional pass-through lines
        var cut = OPTIONAL.map(function (k) { return k.charAt(0).toUpperCase() + k.slice(1) + ': '; });
        lines = lines.filter(function (l) { return !cut.some(function (c) { return l.indexOf(c) === 0; }); });
        return lines.join('\n');
      },
      function () { // drop labs
        lines = lines.filter(function (l) { return l !== built.labsLine; });
        return lines.join('\n');
      },
      function () { // shorten the last-7-days line
        lines = lines.map(function (l) { return l === built.lastLine ? built.lastLineNoVol : l; });
        return lines.join('\n');
      }
    ];
    for (var t = 0; t < trimSteps.length && utf8Bytes(text) > MAX_TEXT_BYTES; t++) text = trimSteps[t]();
    return text;
  }

  function buildContext(state, DEMO, today) {
    state = state || {};
    DEMO = DEMO || {};
    var win = pickWindow(DEMO, today);
    var built = buildData(state, DEMO, win);
    var text = trimText(buildLines(built.data, built.facts));
    return {
      app: 'Dayward',
      date: win.todayIso,
      data: built.data,
      text: text,
      bytes: utf8Bytes(text),
      sections: built.sections
    };
  }

  return { buildContext: buildContext, MAX_TEXT_BYTES: MAX_TEXT_BYTES };
});
