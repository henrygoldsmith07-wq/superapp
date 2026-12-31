/*
 * 30-day challenge — one pick, one check a day, 30 concrete daily goals.
 * Pure helpers only; storage and rendering live in app.js.
 *
 * State shape (stored as state.challenge in dayward.v1):
 *   { id, start, checks: { 'YYYY-MM-DD': true }, pauses: [{ from, to|null }], restarts }
 * Dates are ISO day strings in UTC; a pause freezes the window and
 * shifts every later day forward by the days it lasted.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardChallenge = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAYS = 30;
  var ISO = /^\d{4}-\d{2}-\d{2}$/;
  var MS_DAY = 86400000;

  var LIST = [
    {
      id: 'move', name: '30 days of movement', kicker: 'Move', rgb: '255,149,96',
      line: 'One small session a day, no gym needed.',
      goals: [
        '20-minute walk outside',
        '10 push-ups and 10 squats',
        '15-minute stretch: hips, hamstrings, shoulders',
        '25-minute brisk walk',
        '20 bodyweight squats and a 30-second plank',
        '15-minute cycle or 1,500 steps',
        '20-minute walk before lunch',
        '12 minutes of core: plank, dead bug, side plank',
        'Two 30-second wall sits',
        '25-minute walk with a podcast',
        '15 push-ups and 20 lunges',
        '20-minute yoga or mobility video',
        'Walk 6,000 steps',
        '3 x 10 glute bridges',
        '20 minutes of housework at pace',
        '15-minute jog or 2,000 steps',
        '30-second plank and 10 sit-ups',
        '20-minute walk after dinner',
        '10 minutes of skipping or stair climbs',
        '15 minutes of stretching before bed',
        'Walk 7,000 steps',
        '25-minute cycle, row or swim',
        '3 x 8 push-ups and 3 x 8 rows',
        '20-minute walk, no phone',
        '15-minute full-body mobility',
        'Four 20-second wall sits',
        '20-minute jog or brisk walk',
        '15 minutes of dancing',
        '25-minute walk somewhere new',
        '30-minute walk, then write the month total'
      ]
    },
    {
      id: 'screen', name: '30 days of screen cap', kicker: 'Screen', rgb: '108,203,255',
      line: 'Take an hour back from the phone, one day at a time.',
      goals: [
        'Keep the phone out of the bedroom tonight',
        'No screens for the first 30 minutes after waking',
        'Turn off every non-essential notification',
        'Set a 2-hour social media timer',
        'Charge the phone across the room tonight',
        'One screen-free meal today',
        'Delete one app you open out of habit',
        'Grey-scale the home screen for the day',
        'No phone for the first hour after waking',
        'Move three apps off your home screen',
        '30-minute screen-free walk',
        'Cap total scrolling at 90 minutes',
        'Turn off autoplay on one video app',
        'Read 20 pages of a book instead of scrolling',
        'No screens at the dinner table',
        'Unfollow five accounts that drain you',
        'Fill 15 minutes with a walk instead of the feed',
        'Grey-scale the phone after 21:00',
        'Mute every group chat for the day',
        '45 phone-free minutes before bed',
        'Keep the phone in a bag on the commute',
        'Cap scrolling at 45 minutes today',
        'Pick up the phone only for its purpose',
        '20 minutes of a podcast with the screen off',
        'One phone-free hour in the middle of the day',
        'Cut your home screen down to six apps',
        'One screen-free hour on your feet',
        'No phone in the bathroom',
        'No browsing in bed — read instead',
        'Write the screen rule for next month'
      ]
    },
    {
      id: 'sleep', name: '30 days of sleep', kicker: 'Sleep', rgb: '154,151,255',
      line: 'A steady lights-out and a wake time you can keep.',
      goals: [
        'Lights out by 23:00',
        'No caffeine after 14:00',
        'Screens off 30 minutes before bed',
        'Charge the phone outside the bedroom',
        'Wake at the same time as yesterday',
        '10 minutes of daylight before 10:00',
        'Lights out by 22:45',
        'Write tomorrow\'s top three before bed',
        'No food 2 hours before bed',
        '5-minute wind-down stretch',
        'Lights out by 22:30',
        'No screens after 22:00',
        'Keep the room cool and dark',
        'Get outside within an hour of waking',
        'No afternoon coffee — herbal tea after 15:00',
        'Read 10 pages in bed instead of a screen',
        'No late afternoon nap',
        'Bed by 22:30',
        'A warm shower 90 minutes before bed',
        'Write down the thing on your mind',
        'Dim the lights at 21:30',
        'No alcohol tonight',
        '15 minutes of daylight before 10:00',
        'Screens off 45 minutes before bed',
        'Bed by 22:15',
        'Put the alarm clock across the room',
        'Breathe for 5 minutes at lights-out',
        'Sleep with the window cracked open',
        'Same wake time as yesterday',
        'An 8-hour sleep window, lights out by 22:30'
      ]
    },
    {
      id: 'supps', name: '30 days of supplements', kicker: 'Supps', rgb: '185,232,122',
      line: 'Same time every day, with water and food.',
      goals: [
        'Take your supplements with breakfast',
        'Fill a full water bottle and finish it',
        'Take vitamin D with your first meal',
        'Set a daily supplement reminder',
        'Take magnesium 60 minutes before bed',
        'Fish oil with lunch',
        'Prep tomorrow\'s doses in a pill box',
        'Take your supplements with food, not on an empty stomach',
        'Finish 2 litres of water',
        'Take iron with vitamin C, not with tea',
        'Take vitamin D with breakfast',
        'Refill the pill box for the week',
        'Probiotic before breakfast',
        'Take vitamin C with lunch',
        '2 litres of water and one extra glass',
        'Take magnesium before bed',
        'Take your supplements at the same time as yesterday',
        'Check the label dates and toss anything expired',
        'Take fish oil with your largest meal',
        '10 minutes of daylight with your vitamin D',
        'Take your dose with a full glass of water',
        'Take zinc with lunch',
        'Prep a travel dose for tomorrow',
        'Take your dose with lunch instead of breakfast',
        '30-minute walk after your dose',
        'Magnesium and lights out by 22:30',
        'Take B12 with breakfast',
        'Finish your water bottle before 18:00',
        'Take your supplements with breakfast and a full glass of water',
        'Count what is left and plan next month'
      ]
    }
  ];

  function byId(id) {
    for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i];
    return null;
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function parseISO(iso) {
    if (typeof iso !== 'string' || !ISO.test(iso)) return null;
    var y = +iso.slice(0, 4), m = +iso.slice(5, 7), d = +iso.slice(8, 10);
    var ms = Date.UTC(y, m - 1, d);
    var dt = new Date(ms);
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    return ms;
  }

  function validISO(iso) { return parseISO(iso) !== null; }

  function isoOf(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }

  function addDays(iso, n) {
    var ms = parseISO(iso);
    if (ms === null || typeof n !== 'number' || !isFinite(n)) return null;
    return isoOf(ms + Math.round(n) * MS_DAY);
  }

  function diffDays(a, b) {
    var ma = parseISO(a), mb = parseISO(b);
    if (ma === null || mb === null) return null;
    return Math.round((mb - ma) / MS_DAY);
  }

  function clone(ch) {
    var out = { id: ch.id, start: ch.start, checks: {}, pauses: [], restarts: ch.restarts || 0 };
    Object.keys(ch.checks || {}).forEach(function (k) { if (ch.checks[k] === true) out.checks[k] = true; });
    (ch.pauses || []).forEach(function (p) { out.pauses.push({ from: p.from, to: p.to }); });
    return out;
  }

  function start(id, date) {
    if (!byId(id) || !validISO(date)) return null;
    return { id: id, start: date, checks: {}, pauses: [], restarts: 0 };
  }

  function restart(ch, date) {
    if (!ch || !byId(ch.id) || !validISO(date)) return null;
    var out = start(ch.id, date);
    out.restarts = Math.min(99, (ch.restarts || 0) + 1);
    return out;
  }

  /* normalise(raw): clean a stored blob, or null when it cannot be trusted */
  function normalise(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (!byId(raw.id)) return null;
    var startMs = parseISO(raw.start);
    if (startMs === null) return null;
    var out = { id: raw.id, start: raw.start, checks: {}, pauses: [], restarts: 0 };
    if (raw.checks && typeof raw.checks === 'object' && !Array.isArray(raw.checks)) {
      Object.keys(raw.checks).forEach(function (k) {
        if (raw.checks[k] !== true || !validISO(k)) return;
        var d = diffDays(raw.start, k);
        if (d !== null && d >= 0 && d <= 366) out.checks[k] = true;
      });
    }
    if (Array.isArray(raw.pauses)) {
      raw.pauses.forEach(function (p) {
        if (!p || typeof p !== 'object' || !validISO(p.from)) return;
        if (p.to === null || p.to === undefined) { out.pauses.push({ from: p.from, to: null }); return; }
        if (!validISO(p.to)) return;
        if (diffDays(p.from, p.to) < 0) return;
        out.pauses.push({ from: p.from, to: p.to });
      });
    }
    out.pauses.sort(function (a, b) { return a.from < b.from ? -1 : a.from > b.from ? 1 : 0; });
    var openSeen = false;
    out.pauses = out.pauses.filter(function (p) {
      if (p.to !== null) return true;
      if (openSeen) return false;
      openSeen = true;
      return true;
    });
    if (openSeen && out.pauses.length && out.pauses[out.pauses.length - 1].to !== null) {
      out.pauses.forEach(function (p) { if (p.to === null) p.to = p.from; });
    }
    if (typeof raw.restarts === 'number' && isFinite(raw.restarts)) {
      out.restarts = Math.max(0, Math.min(99, Math.round(raw.restarts)));
    }
    return out;
  }

  function openPause(ch) {
    var ps = (ch && ch.pauses) || [];
    for (var i = ps.length - 1; i >= 0; i--) if (ps[i].to === null) return ps[i];
    return null;
  }

  function isPaused(ch) { return !!openPause(ch); }

  function inSpans(date, spans) {
    for (var i = 0; i < spans.length; i++) {
      if (date >= spans[i].from && date <= spans[i].to) return true;
    }
    return false;
  }

  /* completed pauses plus an open pause frozen at today */
  function spansOf(ch, today) {
    var out = [];
    (ch.pauses || []).forEach(function (p) {
      if (p.to !== null) out.push({ from: p.from, to: p.to });
      else out.push({ from: p.from, to: today && diffDays(p.from, today) >= 0 ? today : p.from });
    });
    return out;
  }

  /* the 30 cells: each is { n, date|null, status } with status
     done | today | missed | upcoming | paused */
  function cells(ch, today) {
    if (!ch || !validISO(ch.start) || !validISO(today)) return [];
    var spans = spansOf(ch, today);
    var paused = isPaused(ch);
    var out = [];
    var cur = ch.start;
    var n = 1;
    var guard = 0;
    while (n <= DAYS && guard < 2000) {
      guard++;
      if (inSpans(cur, spans)) { cur = addDays(cur, 1); continue; }
      if (paused && diffDays(cur, today) < 0) break;
      var status;
      if (ch.checks[cur] === true) status = 'done';
      else if (cur === today) status = 'today';
      else if (diffDays(cur, today) < 0) status = 'upcoming';
      else status = 'missed';
      out.push({ n: n, date: cur, status: status });
      n++;
      cur = addDays(cur, 1);
    }
    while (out.length < DAYS) out.push({ n: out.length + 1, date: null, status: 'upcoming' });
    if (paused) {
      var k = 0;
      while (k < DAYS && out[k].date !== null) k++;
      if (k < DAYS) out[k].status = 'paused';
    }
    return out;
  }

  function progress(ch, today) {
    if (!ch || !validISO(ch.start) || !validISO(today)) return null;
    var cs = cells(ch, today);
    var done = 0, missed = 0, passed = 0;
    cs.forEach(function (c) {
      if (c.status === 'done') done++;
      else if (c.status === 'missed') missed++;
      if (c.date !== null && diffDays(c.date, today) >= 0) passed++;
    });
    var paused = isPaused(ch);
    var status;
    if (done >= DAYS) status = 'complete';
    else if (paused) status = 'paused';
    else if (diffDays(ch.start, today) < 0) status = 'upcoming';
    else if (cs[DAYS - 1].date && diffDays(cs[DAYS - 1].date, today) > 0) status = 'ended';
    else status = 'active';
    var day = Math.min(DAYS, Math.max(1, passed + (paused ? 1 : 0)));
    return {
      status: status, day: day, done: done, missed: missed, left: DAYS - done,
      pct: Math.round(done / DAYS * 100), paused: paused,
      cells: cs, end: cs[DAYS - 1].date
    };
  }

  /* the goal for the day a progress() call is sitting on */
  function goalFor(ch, day) {
    var def = ch && byId(ch.id);
    if (!def) return '';
    var n = Math.max(1, Math.min(DAYS, Math.round(day || 1)));
    return def.goals[n - 1];
  }

  /* one check a day: only today, only inside the window, never while paused */
  function canCheck(ch, date, today) {
    if (!ch || !validISO(date) || !validISO(today)) return false;
    if (date !== today) return false;
    if (isPaused(ch)) return false;
    var cs = cells(ch, today);
    for (var i = 0; i < cs.length; i++) {
      if (cs[i].date === date) return cs[i].status === 'today';
    }
    return false;
  }

  function checkIn(ch, date, today) {
    if (!canCheck(ch, date, today)) return ch;
    var out = clone(ch);
    out.checks[date] = true;
    return out;
  }

  function pause(ch, today) {
    if (!ch || !validISO(today) || isPaused(ch)) return ch;
    var p = progress(ch, today);
    if (!p || p.status !== 'active') return ch;
    var out = clone(ch);
    out.pauses.push({ from: today, to: null });
    return out;
  }

  function resume(ch, today) {
    if (!ch || !validISO(today)) return ch;
    var open = openPause(ch);
    if (!open) return ch;
    var out = clone(ch);
    var end = addDays(today, -1);
    var target = null;
    out.pauses.forEach(function (p) { if (p.to === null) target = p; });
    if (target && diffDays(target.from, end) >= 0) target.to = end;
    out.pauses = out.pauses.filter(function (p) { return p.to === null ? false : true; });
    return out;
  }

  return {
    DAYS: DAYS, LIST: LIST, byId: byId,
    parseISO: parseISO, validISO: validISO, isoOf: isoOf, addDays: addDays, diffDays: diffDays,
    start: start, restart: restart, normalise: normalise, clone: clone,
    isPaused: isPaused, openPause: openPause, spansOf: spansOf,
    cells: cells, progress: progress, goalFor: goalFor,
    canCheck: canCheck, checkIn: checkIn, pause: pause, resume: resume
  };
});
