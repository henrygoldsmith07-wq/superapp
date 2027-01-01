/* Dayward Longevity: the weekly training track on Move - zone 2 cardio for VO2 max,
   strength for muscle mass, and mobility and balance. Pure logic, no DOM.
   Weekly targets follow the WHO 2020 guidelines on physical activity for adults:
   150-300 minutes of moderate aerobic activity a week, muscle-strengthening activity
   on 2 or more days a week, and balance training 3 or more days a week for adults 65+. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardLongevity = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var KINDS = ['zone2', 'strength', 'mobility'];

  var PLAN = [
    { dow: 0, kind: 'strength', title: 'Strength A', minutes: 45, steps: ['Goblet squat 3 x 8', 'Romanian deadlift 3 x 8', 'Push-up 3 x 10', 'One-arm row 3 x 10 a side', 'Carry 2 x 40 m'] },
    { dow: 1, kind: 'zone2', title: 'Zone 2', minutes: 45, steps: ['Warm up 5 min easy', 'Hold a pace you could still talk through - 35 min', 'Cool down 5 min'] },
    { dow: 2, kind: 'mobility', title: 'Mobility', minutes: 15, steps: ['Hip opener 2 x 40 s a side', 'Thoracic rotation 2 x 8 a side', 'Ankle rocks 2 x 10 a side', 'Stand on one leg 2 x 30 s a side'] },
    { dow: 3, kind: 'strength', title: 'Strength B', minutes: 45, steps: ['Split squat 3 x 8 a side', 'Hip thrust 3 x 10', 'Overhead press 3 x 8', 'Lat pulldown 3 x 10', 'Plank 3 x 40 s'] },
    { dow: 4, kind: 'zone2', title: 'Zone 2', minutes: 45, steps: ['Warm up 5 min easy', 'Hold a pace you could still talk through - 35 min', 'Cool down 5 min'] },
    { dow: 5, kind: 'zone2', title: 'Long zone 2', minutes: 60, steps: ['Warm up 8 min easy', 'Steady effort you can talk through - 45 min', 'Cool down 7 min'] },
    { dow: 6, kind: 'mobility', title: 'Mobility', minutes: 15, steps: ['Deep squat hold 3 x 45 s', 'Hamstring sweep 2 x 8 a side', 'Shoulder wall slide 2 x 10', 'Balance walk 2 x 20 steps'] }
  ];

  var TRACKS = [
    { key: 'zone2', label: 'Cardio - zone 2', unit: 'min', target: 150, short: 'Zone 2' },
    { key: 'strength', label: 'Strength', unit: 'sessions', target: 2, short: 'Strength' },
    { key: 'mobility', label: 'Mobility & balance', unit: 'sessions', target: 2, short: 'Mobility' }
  ];

  var KIND_LABEL = { zone2: 'Zone 2', strength: 'Strength', mobility: 'Mobility' };

  function isoDate(d) {
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  function parseIso(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  }
  function addDays(iso, n) {
    var d = parseIso(iso);
    if (!d) return '';
    d.setUTCDate(d.getUTCDate() + n);
    return isoDate(d);
  }
  /* 0 = Monday .. 6 = Sunday */
  function dayIndex(iso) {
    var d = parseIso(iso);
    if (!d) return -1;
    return (d.getUTCDay() + 6) % 7;
  }
  function weekStart(iso) {
    var i = dayIndex(iso);
    if (i < 0) return '';
    return addDays(iso, -i);
  }
  function planFor(iso) {
    var i = dayIndex(iso);
    return i < 0 ? null : PLAN[i];
  }
  function kindLabel(kind) { return KIND_LABEL[kind] || String(kind || ''); }

  function cleanSessions(list) {
    return (Array.isArray(list) ? list : []).filter(function (s) {
      return s && KINDS.indexOf(s.kind) >= 0 && Number(s.minutes) > 0 && parseIso(s.date);
    }).map(function (s) {
      return { id: s.id || ('l' + s.date + s.kind), date: s.date, kind: s.kind, minutes: Math.round(Number(s.minutes)) };
    });
  }

  function logSession(list, s) {
    var next = cleanSessions(list);
    var entry = cleanSessions([s])[0];
    if (!entry) return next;
    return next.concat([entry]).slice(-400);
  }

  function inWeek(dateIso, startIso) {
    if (!parseIso(dateIso) || !parseIso(startIso)) return false;
    var end = addDays(startIso, 6);
    return dateIso >= startIso && dateIso <= end;
  }

  function weekTotals(sessions, startIso) {
    var out = { zone2: 0, strength: 0, mobility: 0, sessions: 0, minutes: 0 };
    cleanSessions(sessions).forEach(function (s) {
      if (!inWeek(s.date, startIso)) return;
      out.sessions += 1;
      out.minutes += s.minutes;
      if (s.kind === 'zone2') out.zone2 += s.minutes;
      else out[s.kind] += 1;
    });
    return out;
  }

  function trackProgress(totals) {
    var t = totals || {};
    return TRACKS.map(function (tr) {
      var value = Number(t[tr.key] || 0);
      var pct = tr.target > 0 ? Math.min(100, Math.round((value / tr.target) * 100)) : 0;
      return { key: tr.key, label: tr.label, short: tr.short, unit: tr.unit, value: value, target: tr.target, pct: pct, met: value >= tr.target };
    });
  }

  /* Readiness is only scored when last night's sleep is on record. */
  function readiness(input) {
    input = input || {};
    var sleepMin = Number(input.sleepMin);
    if (!(sleepMin > 0)) return null;
    var target = Number(input.targetMin) > 0 ? Number(input.targetMin) : 450;
    var short = Math.max(0, target - sleepMin);
    var sleepPenalty = Math.min(35, Math.round(short / 15) * 5);
    var hard = Math.max(0, Math.min(3, Math.round(Number(input.trainedLast2) || 0)));
    var loadPenalty = hard * 10;
    var score = Math.max(35, Math.min(100, 100 - sleepPenalty - loadPenalty));
    var band = score >= 80 ? 'Ready' : (score >= 60 ? 'Steady' : 'Recover');
    return {
      score: score,
      band: band,
      sleepMin: Math.round(sleepMin),
      targetMin: Math.round(target),
      sleepPenalty: sleepPenalty,
      loadPenalty: loadPenalty,
      basis: fmtHm(sleepMin) + ' asleep, target ' + fmtHm(target) + ' - ' + hard + (hard === 1 ? ' session' : ' sessions') + ' in the last 2 days'
    };
  }

  function fmtHm(min) {
    var m = Math.max(0, Math.round(Number(min) || 0));
    var h = Math.floor(m / 60), r = m % 60;
    return h ? h + 'h ' + String(r).padStart(2, '0') + 'm' : r + ' min';
  }

  function fmtTimer(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  /* Seconds elapsed on an active session. */
  function elapsed(active, nowMs) {
    if (!active || !active.startedAt) return 0;
    return Math.max(0, Math.round((Number(nowMs) - Number(active.startedAt)) / 1000));
  }

  /* Minutes to log when a session is stopped: at least 1, at most 240. */
  function minutesFrom(sec) {
    var s = Math.max(0, Number(sec) || 0);
    return Math.max(1, Math.min(240, Math.round(s / 60)));
  }

  /* Completed sessions per week for the last n weeks, oldest first. */
  function series(sessions, todayIso, n) {
    var start = weekStart(todayIso);
    if (!start) return [];
    var count = Math.max(1, Math.min(12, Number(n) || 4));
    var out = [];
    for (var i = count - 1; i >= 0; i--) {
      var ws = addDays(start, -7 * i);
      var t = weekTotals(sessions, ws);
      out.push({ start: ws, sessions: t.sessions, minutes: t.minutes, zone2: t.zone2, strength: t.strength, mobility: t.mobility });
    }
    return out;
  }

  return {
    KINDS: KINDS, PLAN: PLAN, TRACKS: TRACKS,
    dayIndex: dayIndex, weekStart: weekStart, addDays: addDays, planFor: planFor,
    kindLabel: kindLabel, cleanSessions: cleanSessions, logSession: logSession,
    weekTotals: weekTotals, trackProgress: trackProgress, readiness: readiness,
    fmtHm: fmtHm, fmtTimer: fmtTimer, elapsed: elapsed, minutesFrom: minutesFrom, series: series
  };
});
