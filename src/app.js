/* Dayward — super-app shell. Vanilla JS, no build step, auth-free localStorage. */
(function () {
  'use strict';

  var A = window.DaywardArise;
  var H = window.DaywardHabit;
  var P = window.DaywardPulse;
  var DEMO = window.DaywardDemo;

  var STORE_KEY = 'dayward.v1';
  var TODAY = DEMO.TODAY;
  var HISTORY = DEMO.history;
  var TODAY_DATA = HISTORY[HISTORY.length - 1];
  var LAST7 = HISTORY.slice(-7);
  var DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  var DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var AREAS = ['move', 'screen', 'sleep', 'supps'];

  var MOODS = {
    wired: {
      label: 'Wired',
      readout: '20-min walk. Screens off 21:30.',
      moveTitle: '20-min walk', moveDetail: 'Zone 2 · instead of lifting',
      capMin: 180, capLabel: '3h', curfew: '21:30', magnesium: '21:00', lights: '22:45',
      wind: ['22:15', '22:30', '22:45'],
      route: { tab: 'move', label: 'Move' }
    },
    bright: {
      label: 'Bright',
      readout: 'Push day. Screens off 22:00.',
      moveTitle: 'Push day', moveDetail: '35 min · Arise PPL',
      capMin: 180, capLabel: '3h', curfew: '22:00', magnesium: '21:00', lights: '23:00',
      wind: ['22:30', '22:45', '23:00'],
      route: { tab: 'move', label: 'Move' }
    },
    steady: {
      label: 'Steady',
      readout: 'Push day. Screens off 22:30.',
      moveTitle: 'Push day', moveDetail: '35 min · Arise PPL',
      capMin: 180, capLabel: '3h', curfew: '22:30', magnesium: '21:00', lights: '23:00',
      wind: ['22:30', '22:45', '23:00'],
      route: { tab: 'move', label: 'Move' }
    },
    flat: {
      label: 'Flat',
      readout: '10 minutes outside. Cap screens 2h.',
      moveTitle: '10-min walk outside', moveDetail: 'Daylight first · then decide',
      capMin: 120, capLabel: '2h', curfew: '22:00', magnesium: '21:00', lights: '23:00',
      wind: ['22:30', '22:45', '23:00'],
      route: { tab: 'move', label: 'Move' }
    },
    foggy: {
      label: 'Foggy',
      readout: 'Mobility only. Cap screens 2h.',
      moveTitle: '15-min mobility', moveDetail: 'Hips + shoulders · no lifting',
      capMin: 120, capLabel: '2h', curfew: '21:30', magnesium: '21:00', lights: '23:15',
      wind: ['22:45', '23:00', '23:15'],
      route: { tab: 'sleep', label: 'Sleep' }
    }
  };

  function defaults() {
    return {
      version: 1,
      onboarded: false,
      focus: [true, true, true, true],
      movePick: 'Push day',
      mood: 'steady',
      supps: TODAY_DATA.supps.slice(),
      exercises: DEMO.exercises.map(function () { return true; }),
      screenLogged: false,
      screenTodayMin: TODAY_DATA.screenMin,
      curfew: true,
      wind: [false, false, false],
      sleepPlan: { bedtimeMin: DEMO.sleepPlan.bedtimeMin, wakeMin: DEMO.sleepPlan.wakeMin }
    };
  }

  function loadState() {
    var base = defaults();
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return base;
      var saved = JSON.parse(raw);
      if (!saved || saved.version !== 1) return base;
      if (saved.mood && MOODS[saved.mood]) base.mood = saved.mood;
      if (typeof saved.onboarded === 'boolean') base.onboarded = saved.onboarded;
      if (Array.isArray(saved.focus) && saved.focus.length === 4) base.focus = saved.focus.map(Boolean);
      if (typeof saved.movePick === 'string') base.movePick = saved.movePick;
      if (Array.isArray(saved.supps) && saved.supps.length === 4) base.supps = saved.supps.map(Boolean);
      if (Array.isArray(saved.exercises) && saved.exercises.length === DEMO.exercises.length) base.exercises = saved.exercises.map(Boolean);
      if (typeof saved.screenLogged === 'boolean') base.screenLogged = saved.screenLogged;
      if (Number.isFinite(saved.screenTodayMin)) base.screenTodayMin = Math.max(0, Math.min(720, Math.round(saved.screenTodayMin)));
      if (typeof saved.curfew === 'boolean') base.curfew = saved.curfew;
      if (Array.isArray(saved.wind) && saved.wind.length === 3) base.wind = saved.wind.map(Boolean);
      if (saved.sleepPlan && Number.isFinite(saved.sleepPlan.bedtimeMin) && Number.isFinite(saved.sleepPlan.wakeMin)) {
        base.sleepPlan = { bedtimeMin: saved.sleepPlan.bedtimeMin, wakeMin: saved.sleepPlan.wakeMin };
      }
      return base;
    } catch (e) { return base; }
  }

  var state = loadState();

  function save() {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* private mode: session-only */ }
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function round1(v) { return Math.round(v * 10) / 10; }

  function fmtMin(mins) {
    var m = Math.max(0, Math.round(mins));
    var h = Math.floor(m / 60), r = m % 60;
    return h ? (h + 'h ' + String(r).padStart(2, '0') + 'm') : (r + 'm');
  }
  function fmtClock(mins) {
    var m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }
  function fmtKg(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function fmtDateShort(iso) {
    var p = iso.split('-');
    return DAY_NAMES[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()] + ' ' + (+p[2]) + ' ' + MONTHS[+p[1] - 1];
  }

  /* ---------- derived data ---------- */
  var fMood = P.compareGroups({
    id: 'f-mood', title: 'Mornings you train → mood',
    metricId: 'mood', decimals: 1, value: function (d) { return d.mood; },
    group: function (d) { return d.trainedBefore10 ? 'a' : 'b'; },
    aLabel: 'Trained by 10:00', bLabel: 'Later or rest', days: HISTORY, createdAt: TODAY
  });
  var fScreen = P.compareGroups({
    id: 'f-screen', title: '4h+ screen days → sleep',
    metricId: 'sleepMin', decimals: 0, value: function (d) { return d.sleepMin; },
    group: function (d) { return d.screenMin >= 240 ? 'b' : 'a'; },
    aLabel: 'Under 4h', bLabel: '4h or more', days: HISTORY, createdAt: TODAY,
    format: P.formatMinutes
  });
  var fMag = P.compareGroups({
    id: 'f-mag', title: 'Magnesium days → sleep',
    metricId: 'sleepMin', decimals: 0, value: function (d) { return d.sleepMin; },
    group: function (d) { return d.supps[3] ? 'a' : 'b'; },
    aLabel: 'Magnesium', bLabel: 'No magnesium', days: HISTORY, createdAt: TODAY,
    format: P.formatMinutes
  });
  var fStack = P.compareGroups({
    id: 'f-stack', title: 'Full stack days → mood',
    metricId: 'mood', decimals: 1, value: function (d) { return d.mood; },
    group: function (d) { return d.suppsAll ? 'a' : 'b'; },
    aLabel: 'Full stack', bLabel: 'Partial stack', days: HISTORY, createdAt: TODAY
  });

  function derive() {
    var m = MOODS[state.mood];
    var moveDone = state.exercises.every(Boolean);
    var suppsAM = state.supps[0] && state.supps[1];
    var suppsPM = state.supps[3];
    var sleepDone = state.wind.every(Boolean);
    var remaining = m.capMin - state.screenTodayMin;
    var volumeToday = 0;
    DEMO.exercises.forEach(function (ex, i) {
      if (state.exercises[i]) volumeToday += ex.sets * ex.reps * ex.weightKg * (ex.perHand ? 2 : 1);
    });
    var volumeEarlier = LAST7.slice(0, 6).reduce(function (s, d) { return s + d.volumeKg; }, 0);
    var weekVolume = volumeEarlier + volumeToday;
    var sessions = LAST7.slice(0, 6).filter(function (d) { return d.volumeKg > 0; }).length + (volumeToday > 0 ? 1 : 0);
    var moveTitle = (state.movePick && (state.mood === 'steady' || state.mood === 'bright')) ? state.movePick : m.moveTitle;
    return {
      m: m, moveDone: moveDone, suppsAM: suppsAM, suppsPM: suppsPM, sleepDone: sleepDone,
      remaining: remaining, volumeToday: volumeToday, weekVolume: weekVolume, sessions: sessions,
      moveTitle: moveTitle
    };
  }

  function todayTicks(d) {
    return [d.moveDone ? 1 : 0, d.remaining >= 0 ? 1 : 0, d.sleepDone ? 1 : 0, state.supps.every(Boolean) ? 1 : 0];
  }

  function dayTicks(day, isToday, d) {
    if (isToday) return todayTicks(d);
    return [day.moveDone ? 1 : 0, day.screenOk ? 1 : 0, day.sleepOk ? 1 : 0, day.suppsAll ? 1 : 0];
  }

  function sleepScore() {
    var duration = clamp(100 - Math.abs(TODAY_DATA.sleepMin - 480) / 2.4, 0, 100);
    var beds = LAST7.map(function (d) { return d.bedtimeMin; });
    var mean = beds.reduce(function (a, b) { return a + b; }, 0) / beds.length;
    var variance = beds.reduce(function (s, x) { return s + (x - mean) * (x - mean); }, 0) / beds.length;
    var sd = Math.sqrt(variance);
    var consistency = clamp(100 - sd * 1.6, 0, 100);
    var awake = clamp(100 - TODAY_DATA.wakeups * 9, 0, 100);
    var score = Math.round(0.55 * duration + 0.25 * consistency + 0.20 * awake);
    return {
      score: score,
      parts: [
        { label: 'Duration', value: Math.round(duration) },
        { label: 'Consistency', value: Math.round(consistency) },
        { label: 'Wake-ups', value: Math.round(awake) }
      ]
    };
  }

  function wrappedStats() {
    var d = derive();
    var days = HISTORY.length;
    var logged = 0, checkins = 0, perfect = 0;
    var areas = { move: 0, screen: 0, sleep: 0, supps: 0 };
    HISTORY.forEach(function (day, i) {
      var isToday = i === HISTORY.length - 1;
      var ticks = dayTicks(day, isToday, d);
      var any = ticks.some(Boolean);
      if (any) logged++;
      checkins += ticks.reduce(function (a, b) { return a + b; }, 0);
      if (ticks.every(Boolean)) perfect++;
      areas.move += ticks[0]; areas.screen += ticks[1]; areas.sleep += ticks[2]; areas.supps += ticks[3];
    });
    var loggedDates = [];
    HISTORY.forEach(function (day, i) {
      var ticks = dayTicks(day, i === HISTORY.length - 1, d);
      if (ticks.some(Boolean)) loggedDates.push(day.date);
    });
    var topKey = Object.keys(areas).sort(function (a, b) { return areas[b] - areas[a]; })[0];
    var topNames = { move: 'Move', screen: 'Screen', sleep: 'Sleep', supps: 'Supps' };
    var avgSleep = Math.round(HISTORY.reduce(function (s, day) { return s + day.sleepMin; }, 0) / days);
    return {
      days: days, logged: logged, pct: Math.round(logged / days * 100), checkins: checkins,
      perfect: perfect, bestRun: H.bestStreak(loggedDates), topName: topNames[topKey], topCount: areas[topKey],
      avgSleep: avgSleep
    };
  }

  /* ---------- dot matrix for Wrapped ---------- */
  var GLYPHS = {
    '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
    '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
    '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
    '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
    '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000']
  };

  function dotMatrix(text) {
    var cell = 9, gapX = 4.4, gapY = 3.6, dot = 3.1;
    var chars = String(text).split('');
    var cols = chars.length * 6 - 1;
    var w = cols * (cell + gapX) - gapX;
    var h = 7 * (cell + gapY) - gapY;
    var dots = [];
    chars.forEach(function (ch, idx) {
      var g = GLYPHS[ch];
      if (!g) return;
      for (var r = 0; r < 7; r++) {
        for (var c = 0; c < 5; c++) {
          if (g[r].charAt(c) === '1') {
            var cx = (idx * 6 + c) * (cell + gapX) + dot;
            var cy = r * (cell + gapY) + dot;
            var delay = (idx * 0.035 + r * 0.045 + c * 0.02).toFixed(3);
            dots.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + dot + '" style="animation-delay:' + delay + 's"/>');
          }
        }
      }
    });
    return '<svg viewBox="0 0 ' + w.toFixed(1) + ' ' + h.toFixed(1) + '" fill="currentColor" aria-hidden="true">' + dots.join('') + '</svg>';
  }

  /* ---------- renderers ---------- */
  function renderMood() {
    var m = MOODS[state.mood];
    $$('.mood-btn').forEach(function (b) {
      var on = b.getAttribute('data-mood') === state.mood;
      b.classList.toggle('sel', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('#rtLabel').textContent = m.label;
    var rt = m.readout;
    if (state.movePick && (state.mood === 'steady' || state.mood === 'bright')) rt = rt.replace('Push day', state.movePick);
    $('#rtText').textContent = rt;
    $('#rtGo').textContent = m.route.label;
    $('#readout').setAttribute('aria-label', m.route.label + ' — ' + m.label + ': ' + m.readout);
  }

  function renderToday() {
    var d = derive(), m = d.m;
    var screenDetail = d.remaining >= 0
      ? ('Cap ' + m.capLabel + ' · ' + d.remaining + 'm left')
      : (Math.abs(d.remaining) + 'm over ' + m.capLabel + ' cap');
    var exDone = state.exercises.filter(Boolean).length;
    var stations = {
      move: { done: d.moveDone, title: d.moveTitle, detail: d.moveDone ? m.moveDetail : (exDone + ' of ' + DEMO.exercises.length + ' exercises') },
      suppsAM: { done: d.suppsAM, title: 'Creatine + D3', detail: d.suppsAM ? '2 of 2 taken' : ((state.supps[0] ? 1 : 0) + (state.supps[1] ? 1 : 0)) + ' of 2 taken' },
      screen: { done: state.screenLogged, title: fmtMin(state.screenTodayMin) + ' so far', detail: screenDetail },
      suppsPM: { done: d.suppsPM, title: 'Magnesium 300mg', detail: d.suppsPM ? 'Taken' : 'Evening dose' },
      sleep: { done: d.sleepDone, title: 'Lights out', detail: d.sleepDone ? 'Wind-down done' : (fmtMin(TODAY_DATA.sleepMin) + ' last night') }
    };
    var done = 0;
    $$('.station').forEach(function (st) {
      var key = st.getAttribute('data-key');
      var info = stations[key];
      if (!info) return;
      st.setAttribute('data-done', info.done ? 'true' : 'false');
      var t = $('[data-f="title"]', st), de = $('[data-f="detail"]', st);
      if (t) t.textContent = info.title;
      if (de) de.textContent = info.detail;
      if (info.done) done++;
    });
    var pmTime = $('.station[data-key="suppsPM"] [data-f="time"]');
    if (pmTime) pmTime.textContent = m.magnesium;
    var sleepTime = $('.station[data-key="sleep"] [data-f="time"]');
    if (sleepTime) sleepTime.textContent = m.lights;
    $('#doneCount').textContent = done + ' of 5 done';

    var mini = $('#weaveMini');
    mini.innerHTML = '';
    LAST7.forEach(function (day, i) {
      var isToday = i === LAST7.length - 1;
      var ticks = dayTicks(day, isToday, d);
      var el = document.createElement('div');
      el.className = 'wm-col' + (isToday ? ' today' : '');
      var tk = '<div class="wm-ticks">';
      ticks.forEach(function (v, k) { tk += '<span class="wm-tick' + (v ? '' : ' off') + '" data-a="' + AREAS[k] + '"></span>'; });
      tk += '</div>';
      var dow = new Date(day.date + 'T12:00:00Z').getUTCDay();
      el.innerHTML = tk + '<span class="wm-day">' + DOW[dow] + '</span>';
      mini.appendChild(el);
    });
    var trav = $('#traveller'), dl = $('#dayline');
    if (trav && dl) {
      var nodes = $$('.station .node', dl);
      if (nodes.length > 2) {
        var dlRect = dl.getBoundingClientRect();
        var firstRect = nodes[0].getBoundingClientRect();
        var nowRect = nodes[2].getBoundingClientRect();
        var firstCenter = firstRect.top + firstRect.height / 2;
        var nowCenter = nowRect.top + nowRect.height / 2;
        trav.style.top = (firstCenter - dlRect.top - 3.5) + 'px';
        trav.style.setProperty('--travel', Math.max(0, nowCenter - firstCenter).toFixed(1) + 'px');
      }
    }
    if (fMood) {
      $('#todayInsight').innerHTML = 'Mornings you train: mood <b>' + fMood.effect.aMean + '</b> vs <b>' + fMood.effect.bMean + '</b> · ' + fMood.sampleSize + ' days';
    }
  }

  function renderBars(el, values, opts) {
    opts = opts || {};
    el.innerHTML = '';
    var max = opts.max || Math.max.apply(null, values) || 1;
    values.forEach(function (v, i) {
      var isToday = i === values.length - 1;
      var col = document.createElement('div');
      col.className = 'bar-col' + (isToday ? ' today' : '');
      var pct = v > 0 ? Math.max(4, Math.round(v / max * 100)) : 0;
      var cls = 'bar';
      if (v > 0) cls += (opts.over && opts.over(v)) ? ' over' : ' on';
      var html = '<div class="bar-track">';
      if (opts.capPct) html += '<span class="bar-cap" style="bottom:' + opts.capPct + '%"></span>';
      if (v > 0) html += '<div class="' + cls + '" style="height:' + pct + '%"></div>';
      else html += '<div class="bar" style="height:3px"></div>';
      html += '</div><span class="bar-day">' + opts.labels[i] + '</span>';
      col.innerHTML = html;
      el.appendChild(col);
    });
  }

  function renderMove() {
    var d = derive(), m = d.m;
    var count = state.exercises.filter(Boolean).length;
    $('#moveTitle').textContent = d.moveTitle;
    $('#moveSource').textContent = DEMO.exercises.length + ' exercises · sample';
    $('#moveVol').textContent = fmtKg(d.weekVolume);
    $('#volMeta').textContent = 'Today ' + (d.volumeToday / 1000).toFixed(1) + 'k · kg';
    $('#moveSub').innerHTML = '<b>' + d.sessions + ' sessions</b> · chest leads with 14 of 16 weekly sets';

    var list = $('#exerciseList');
    list.innerHTML = '';
    DEMO.exercises.forEach(function (ex, i) {
      var row = document.createElement('button');
      row.className = 'list-row' + (state.exercises[i] ? ' done' : '');
      row.setAttribute('data-ex', String(i));
      var dots = '';
      for (var s = 0; s < ex.sets; s++) dots += '<i></i>';
      row.innerHTML = '<span class="lr-check"><svg class="ic"><use href="#i-check"/></svg></span>' +
        '<span class="lr-body"><span class="lr-name">' + ex.name + '</span><span class="lr-sub">' +
        ex.sets + ' × ' + ex.reps + ' · ' + ex.weightKg + ' kg' + (ex.perHand ? ' / hand' : '') + '</span></span>' +
        '<span class="lr-dots">' + dots + '</span>';
      list.appendChild(row);
    });
    $('#exCount').textContent = count + ' of ' + DEMO.exercises.length + ' done';

    var cta = $('#moveCta'), txt = $('#moveCtaText');
    if (d.moveDone) { cta.classList.add('done'); txt.textContent = 'Session logged · 35 min'; }
    else { cta.classList.remove('done'); txt.textContent = 'Start session'; }

    var bench = DEMO.exercises[0];
    var bestE1rm = 0;
    DEMO.exercises.forEach(function (ex) {
      if (ex.bodyweight) return;
      var e = A.e1rm(ex.weightKg, ex.reps);
      if (e > bestE1rm) bestE1rm = e;
    });
    var next = A.nearestAchievableLoad(bench.weightKg + 2.5, { equipment: 'barbell' });
    $('#nextLoad').innerHTML = '<span>Next bench <b>' + next.loadKg + ' kg</b> (+' + (next.loadKg - bench.weightKg) + ' kg) · plates ' + next.stack.join(' + ') + '/side</span><span>e1RM <b>' + round1(bestE1rm) + ' kg</b></span>';

    renderBars($('#volBars'), LAST7.map(function (day, i) {
      return i === LAST7.length - 1 ? d.volumeToday : day.volumeKg;
    }), {
      labels: LAST7.map(function (day) { return DOW[new Date(day.date + 'T12:00:00Z').getUTCDay()]; }),
      max: Math.max(d.volumeToday, 1)
    });

    if (fMood) {
      $('#moveInsight').innerHTML = 'Train before 10:00 → mood <b>+' + fMood.effect.value + '</b> · ' + fMood.sampleSize + ' days';
    }
  }

  function renderScreen() {
    var d = derive(), m = d.m;
    $('#screenBig').textContent = fmtMin(state.screenTodayMin);
    $('#screenMeta').textContent = 'Cap ' + m.capLabel + ' today';
    var sub = $('#screenSub');
    if (d.remaining >= 0) sub.innerHTML = '<b>' + d.remaining + 'm left</b> of your ' + m.capLabel + ' cap';
    else sub.innerHTML = '<b style="color:var(--warn)">' + Math.abs(d.remaining) + 'm over</b> your ' + m.capLabel + ' cap';
    var pct = Math.min(100, Math.round(state.screenTodayMin / m.capMin * 100));
    $('#capFill').style.width = pct + '%';
    $('#capbar').classList.toggle('over', d.remaining < 0);
    $('#capNow').textContent = d.remaining < 0 ? 'Now · over cap' : ('Now · ' + pct + '% of cap');
    $('#curfewSub').textContent = m.curfew + ' · grayscale after';
    $('#curfewSwitch').setAttribute('aria-checked', state.curfew ? 'true' : 'false');

    renderBars($('#screenBars'), LAST7.map(function (day, i) {
      return i === LAST7.length - 1 ? state.screenTodayMin : day.screenMin;
    }), {
      labels: LAST7.map(function (day) { return DOW[new Date(day.date + 'T12:00:00Z').getUTCDay()]; }),
      max: 270,
      capPct: 180 / 270 * 100,
      over: function (v) { return v > 180; }
    });

    if (fScreen) {
      $('#screenInsight').innerHTML = '4h+ screen days → <b>' + Math.abs(fScreen.effect.value) + 'm less sleep</b> · ' + fScreen.sampleSize + ' days';
    }
  }

  function renderDial() {
    var svg = $('#dialSvg');
    var cx = 160, cy = 62, r1 = 46, r2 = 56;
    var bedHour = Math.round(state.sleepPlan.bedtimeMin / 60) % 24;
    var wakeHour = Math.round(state.sleepPlan.wakeMin / 60) % 24;
    var parts = [];
    for (var i = 0; i < 24; i++) {
      var ang = Math.PI + (i / 23) * Math.PI; // left (0h) → right (24h)
      var x1 = cx + Math.cos(ang) * r1, y1 = cy + Math.sin(ang) * r1;
      var x2 = cx + Math.cos(ang) * r2, y2 = cy + Math.sin(ang) * r2;
      var cls = 'tick';
      if (i % 6 === 0) cls += ' hour';
      if (i === bedHour) cls += ' bed';
      if (i === wakeHour) cls += ' wake';
      parts.push('<line class="' + cls + '" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>');
    }
    [0, 6, 12, 18, 24].forEach(function (h) {
      var ang = Math.PI + (h / 23) * Math.PI;
      var x = cx + Math.cos(ang) * (r1 - 12), y = cy + Math.sin(ang) * (r1 - 12) + 3;
      parts.push('<text class="dl" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle">' + (h === 24 ? '24' : String(h).padStart(2, '0')) + '</text>');
    });
    svg.innerHTML = parts.join('');
  }

  function renderSleep() {
    var d = derive(), m = d.m;
    var avg7 = Math.round(LAST7.reduce(function (s, day) { return s + day.sleepMin; }, 0) / LAST7.length);
    $('#sleepBig').textContent = fmtMin(TODAY_DATA.sleepMin);
    $('#sleepSource').textContent = '7-day avg ' + fmtMin(avg7);
    $('#sleepSub').textContent = fmtClock(TODAY_DATA.bedtimeMin) + ' → ' + fmtClock(TODAY_DATA.wakeMin);
    $('#sleepWakeups').textContent = TODAY_DATA.wakeups + ' wake-ups';

    var sc = sleepScore();
    $('#scoreBig').textContent = String(sc.score);
    $('#scoreRows').innerHTML = sc.parts.map(function (p) {
      return '<div class="score-line"><span>' + p.label + '</span><span class="track"><span class="fill" style="width:' + p.value + '%;display:block"></span></span><b>' + p.value + '</b></div>';
    }).join('');

    // moon plan
    var bed = state.sleepPlan.bedtimeMin, wake = state.sleepPlan.wakeMin;
    var hours = ((wake - bed) % 1440 + 1440) % 1440;
    if (hours === 0) hours = 1440;
    var frac = clamp((hours - 240) / 300, 0.08, 1);
    $('#moonDark').setAttribute('cx', String(70 + 84 * frac));
    $('#moonGlowC').setAttribute('opacity', String(0.35 + 0.65 * frac));
    $('#planHours').textContent = fmtMin(hours);
    $('#planSub').textContent = fmtClock(bed) + ' → ' + fmtClock(wake) + ' · drag the moon';
    $('#planBed').textContent = fmtClock(bed);
    $('#planWake').textContent = fmtClock(wake);
    renderDial();

    $$('#windList .list-row').forEach(function (row, i) {
      row.classList.toggle('done', !!state.wind[i]);
      var t = $('[data-windtime="' + i + '"]', row);
      if (t) t.textContent = m.wind[i];
    });
    $('#windCount').textContent = state.wind.filter(Boolean).length + ' of 3 done';

    renderBars($('#sleepBars'), LAST7.map(function (day) { return day.sleepMin; }), {
      labels: LAST7.map(function (day) { return DOW[new Date(day.date + 'T12:00:00Z').getUTCDay()]; }),
      max: 540,
      capPct: 450 / 540 * 100
    });

    if (fMag) {
      $('#sleepInsight').innerHTML = 'Magnesium days: <b>' + P.formatMinutes(fMag.effect.aMean) + '</b> vs <b>' + P.formatMinutes(fMag.effect.bMean) + '</b> · ' + fMag.sampleSize + ' days';
    }
  }

  function renderSupps() {
    var d = derive(), m = d.m;
    var count = state.supps.filter(Boolean).length;
    $('#suppCount').textContent = count + ' / ' + DEMO.supps.length;

    var caps = $('#caps');
    caps.innerHTML = '';
    DEMO.supps.forEach(function (s, i) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 36 16');
      svg.setAttribute('class', 'cap-pill' + (state.supps[i] ? '' : ' off'));
      svg.innerHTML = '<g transform="rotate(-18 18 8)"><rect class="half-l" x="1.5" y="2" width="16.5" height="12" rx="6"/><rect class="half-r" x="18" y="2" width="16.5" height="12" rx="6"/><rect class="rim" x="1.5" y="2" width="33" height="12" rx="6"/></g>';
      caps.appendChild(svg);
    });

    var list = $('#suppList');
    list.innerHTML = '';
    DEMO.supps.forEach(function (s, i) {
      var row = document.createElement('button');
      row.className = 'list-row' + (state.supps[i] ? ' done' : '');
      row.setAttribute('data-supp', String(i));
      var time = s.id === 'mag' ? m.magnesium : s.time;
      row.innerHTML = '<span class="lr-check"><svg class="ic"><use href="#i-check"/></svg></span>' +
        '<span class="lr-body"><span class="lr-name">' + s.name + '</span><span class="lr-sub">' + s.dose + ' · ' + s.note + '</span></span>' +
        '<span class="lr-sub">' + time + '</span>';
      list.appendChild(row);
    });

    var magDays = HISTORY.filter(function (day) { return day.supps[3]; }).map(function (day) { return day.date; });
    if (!state.supps[3]) magDays = magDays.filter(function (x) { return x !== TODAY; });
    var magStreak = H.weeklyStreak(magDays, DEMO.supps[3].target, TODAY, '2026-01-01', 1);
    $('#suppMeta').textContent = 'Habit · ' + DEMO.supps[3].target + '/7 days · ' + magStreak.current + '-week run';

    var why = {
      creatine: d.sessions + ' sessions this week · bench e1RM ' + round1(A.e1rm(DEMO.exercises[0].weightKg, DEMO.exercises[0].reps)) + ' kg',
      d3: 'Blood test 14 Nov: 34 nmol/L, below range',
      omega: (state.supps[2] ? 'Taken today' : 'Not taken yet') + ' · no clear sleep signal yet',
      mag: fMag ? (P.formatMinutes(fMag.effect.aMean) + ' vs ' + P.formatMinutes(fMag.effect.bMean) + ' sleep · ' + fMag.sampleSize + ' days') : 'Not enough days yet'
    };
    $('#suppEvidence').innerHTML = DEMO.supps.map(function (s) {
      return '<div class="ev-row"><span class="ev-name">' + s.name + '</span><span class="ev-why">' + (why[s.id] || s.why) + '</span></div>';
    }).join('');

    $('#bloodList').innerHTML = DEMO.blood.map(function (b) {
      return '<div class="blood-row"><span class="bl-marker">' + b.marker + '</span><span class="bl-val' + (b.status === 'low' ? ' low' : '') + '">' + b.value + ' ' + b.unit + (b.status === 'low' ? ' · low' : '') + '</span><span class="bl-range">' + b.range + '</span></div>';
    }).join('');

    var grid = $('#suppGrid');
    grid.innerHTML = '';
    LAST7.forEach(function (day, di) {
      var isToday = di === LAST7.length - 1;
      var ticks = isToday ? state.supps.map(Boolean) : day.supps.slice();
      var el = document.createElement('div');
      el.className = 'g7-col' + (isToday ? ' today' : '');
      var dots = '<div class="g7-dots">';
      ticks.forEach(function (v, i) {
        var cls = v ? 'on' : (isToday && i === 3 ? 'pending' : 'off');
        dots += '<i class="' + cls + '"></i>';
      });
      dots += '</div>';
      var dow = new Date(day.date + 'T12:00:00Z').getUTCDay();
      el.innerHTML = dots + '<span class="g7-day">' + DOW[dow] + '</span>';
      grid.appendChild(el);
    });

    if (fStack) {
      $('#suppInsight').innerHTML = 'Stack on all 4: mood <b>+' + fStack.effect.value + '</b> · ' + fStack.sampleSize + ' days';
    }
  }

  function findingCard(f, opts) {
    opts = opts || {};
    var aPct = clamp(opts.aPct, 0, 100), bPct = clamp(opts.bPct, 0, 100);
    var title = opts.title || f.title;
    return '<div class="card finding" style="--ac:' + opts.rgb + ';--acrgb:' + opts.rgb + '">' +
      '<div class="f-title">' + title + '</div>' +
      '<div class="f-bars">' +
        '<div class="fb-row"><span class="fb-label">' + opts.aLabel + '</span><span class="fb-track"><span class="fb-fill hi" style="width:' + aPct + '%;display:block"></span></span><span class="fb-val">' + opts.aVal + '</span></div>' +
        '<div class="fb-row"><span class="fb-label">' + opts.bLabel + '</span><span class="fb-track"><span class="fb-fill" style="width:' + bPct + '%;display:block"></span></span><span class="fb-val">' + opts.bVal + '</span></div>' +
      '</div>' +
      '<div class="f-meta">' + f.sampleSize + ' days · tends to, not a rule</div>' +
    '</div>';
  }

  function renderWeek() {
    var d = derive();
    var first = LAST7[0].date, last = LAST7[LAST7.length - 1].date;
    var f1 = first.split('-'), f2 = last.split('-');
    $('#weekRange').textContent = fmtDateShort(first).split(' ').slice(0, 2).join(' ') + ' – ' + fmtDateShort(last);

    var big = $('#weaveBig');
    big.innerHTML = '';
    LAST7.forEach(function (day, di) {
      var isToday = di === LAST7.length - 1;
      var ticks = dayTicks(day, isToday, d);
      var el = document.createElement('div');
      el.className = 'wv-col' + (isToday ? ' today' : '');
      var tk = '<div class="wv-ticks">';
      ticks.forEach(function (v, k) { tk += '<span class="wv-tick' + (v ? '' : ' off') + '" data-a="' + AREAS[k] + '"></span>'; });
      tk += '</div>';
      var dow = new Date(day.date + 'T12:00:00Z').getUTCDay();
      el.innerHTML = tk + '<span class="wv-day">' + DOW[dow] + '</span>';
      big.appendChild(el);
    });

    var html = '';
    if (fMood) {
      html += findingCard(fMood, {
        rgb: '255,209,102',
        title: 'Mornings you train → mood +' + fMood.effect.value,
        aLabel: 'Trained by 10:00', bLabel: 'Later or rest',
        aVal: fMood.effect.aMean.toFixed(1), bVal: fMood.effect.bMean.toFixed(1),
        aPct: fMood.effect.aMean / 10 * 100, bPct: fMood.effect.bMean / 10 * 100
      });
    }
    if (fScreen) {
      html += findingCard(fScreen, {
        rgb: '108,203,255',
        title: '4h+ screen days → ' + Math.abs(fScreen.effect.value) + 'm less sleep',
        aLabel: 'Under 4h', bLabel: '4h or more',
        aVal: P.formatMinutes(fScreen.effect.aMean), bVal: P.formatMinutes(fScreen.effect.bMean),
        aPct: fScreen.effect.aMean / 540 * 100, bPct: fScreen.effect.bMean / 540 * 100
      });
    }
    html += '<div class="card finding muted" style="--ac:147,157,178;--acrgb:147,157,178">' +
      '<div class="f-title">Not enough days yet: caffeine after 14:00 · 3 days</div>' +
      '<div class="f-meta" style="margin-top:8px">Pulse waits for 10 days before calling a pattern</div>' +
    '</div>';
    $('#weekFindings').innerHTML = html;

    var w = wrappedStats();
    $('#wrapTeaser').textContent = w.logged + ' days logged · ' + w.checkins + ' check-ins';
  }

  function renderAll() {
    renderMood();
    renderToday();
    renderMove();
    renderScreen();
    renderSleep();
    renderSupps();
    renderWeek();
  }

  /* ---------- navigation ---------- */
  function setTab(name) {
    $$('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === name); });
    $$('.tab').forEach(function (t) {
      var on = t.getAttribute('data-tab') === name;
      t.classList.toggle('active', on);
      if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    $('#nav').classList.remove('hidden');
    var scr = $('.screen[data-screen="' + name + '"]');
    if (scr) scr.scrollTop = 0;
  }

  function openWeek() {
    $$('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'week'); });
    $('#nav').classList.add('hidden');
    var scr = $('.screen[data-screen="week"]');
    if (scr) scr.scrollTop = 0;
  }

  /* ---------- wrapped ---------- */
  var wrapIndex = 0;
  var wrapSlides = [];

  function buildWrapped() {
    var w = wrappedStats();
    wrapSlides = [
      { theme: 'lime', kicker: '2026 wrapped', matrix: dotMatrix('2026'), title: 'Your year in four areas.', sub: 'Move, Screen, Sleep, Supps. Tap through your sample year.' },
      { theme: 'forest', kicker: '3 Jan 2026', dot: true, title: 'It started with one day.', sub: 'One walk, one capsule, one early night.' },
      { theme: 'forest', kicker: 'Then again', matrix: dotMatrix('2026'), title: 'Then you did it again. And again.', sub: w.logged + ' days logged out of ' + w.days + '.' },
      { theme: 'lime', kicker: 'Total check-ins', matrix: dotMatrix(String(w.checkins)), sub: w.pct + '% of days · ' + w.days + ' days in the year.' },
      { theme: 'black', kicker: 'Days you showed up', matrix: dotMatrix(String(w.logged)), sub: 'of ' + w.days + ' days · longest run ' + w.bestRun + ' days.' },
      { theme: 'cream', kicker: 'Perfect days', matrix: dotMatrix(String(w.perfect)), sub: 'All four areas on the same day.' },
      { theme: 'forest', kicker: 'Your strongest thread', title: w.topName + ' showed up most.', sub: w.topCount + ' days · average sleep ' + fmtMin(w.avgSleep) + ' · see you in 2027.', final: true }
    ];
  }

  function renderWrapped() {
    var wrap = $('#wrapped');
    var slide = wrapSlides[wrapIndex];
    wrap.className = 'wrapped open w-' + slide.theme;
    wrap.setAttribute('aria-hidden', 'false');
    var dots = '';
    wrapSlides.forEach(function (s, i) { dots += '<i class="' + (i <= wrapIndex ? 'on' : '') + '"></i>'; });
    $('#wrappedDots').innerHTML = dots;
    var html = '';
    if (slide.dot) html += '<div class="w-bigdot"></div>';
    if (slide.matrix) html += '<div class="w-matrix">' + slide.matrix + '</div>';
    html += '<div class="w-kicker">' + slide.kicker + '</div>';
    if (slide.title) html += '<h2 class="w-title">' + slide.title + '</h2>';
    if (slide.sub) html += '<div class="w-sub">' + slide.sub + '</div>';
    if (slide.final) html += '<button class="w-done" id="wrappedDone">Back to today</button>';
    $('#wrappedStage').innerHTML = html;
    $('#wrappedTap').textContent = slide.final ? 'Done' : 'Tap to continue';
    var done = $('#wrappedDone');
    if (done) done.addEventListener('click', function (ev) { ev.stopPropagation(); closeWrapped(); });
  }

  function openWrapped() {
    buildWrapped();
    wrapIndex = 0;
    renderWrapped();
  }
  function closeWrapped() {
    var wrap = $('#wrapped');
    wrap.className = 'wrapped';
    wrap.setAttribute('aria-hidden', 'true');
  }
  function nextWrapped() {
    if (wrapIndex >= wrapSlides.length - 1) { closeWrapped(); return; }
    wrapIndex += 1;
    renderWrapped();
  }

  /* ---------- actions ---------- */
  function selectMood(key, animate) {
    if (!MOODS[key]) return;
    var changed = state.mood !== key;
    state.mood = key;
    save();
    renderAll();
    if (animate && changed) {
      var line = $('#dayline');
      line.classList.remove('rerouting');
      void line.offsetWidth;
      line.classList.add('rerouting');
      var ro = $('#readout');
      ro.classList.remove('swap');
      void ro.offsetWidth;
      ro.classList.add('swap');
      setTimeout(function () { line.classList.remove('rerouting'); }, 700);
    }
  }

  function toggleStation(key) {
    if (key === 'move') {
      var next = !derive().moveDone;
      state.exercises = state.exercises.map(function () { return next; });
    } else if (key === 'suppsAM') {
      var next2 = !(state.supps[0] && state.supps[1]);
      state.supps[0] = next2; state.supps[1] = next2;
    } else if (key === 'screen') {
      state.screenLogged = !state.screenLogged;
    } else if (key === 'suppsPM') {
      state.supps[3] = !state.supps[3];
    } else if (key === 'sleep') {
      var next3 = !derive().sleepDone;
      state.wind = [next3, next3, next3];
    }
    save();
    renderAll();
  }

  function stepSleepPlan(which, delta) {
    var p = state.sleepPlan;
    var nextBed = p.bedtimeMin, nextWake = p.wakeMin;
    if (which === 'bed') nextBed = ((p.bedtimeMin + delta) % 1440 + 1440) % 1440;
    if (which === 'wake') nextWake = ((p.wakeMin + delta) % 1440 + 1440) % 1440;
    var hours = ((nextWake - nextBed) % 1440 + 1440) % 1440;
    if (hours < 240 || hours > 600) return; // keep the plan between 4h and 10h
    state.sleepPlan = { bedtimeMin: nextBed, wakeMin: nextWake };
    save();
    renderSleep();
  }

  /* ---------- events ---------- */
  $$('.mood-btn').forEach(function (b) {
    b.addEventListener('click', function () { selectMood(b.getAttribute('data-mood'), true); });
  });
  $('#readout').addEventListener('click', function () { setTab(MOODS[state.mood].route.tab); });
  $$('.st-main').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.getAttribute('data-goto')); });
  });
  $$('.st-check').forEach(function (b) {
    b.addEventListener('click', function () { toggleStation(b.getAttribute('data-toggle')); });
  });
  $$('.tab').forEach(function (t) {
    t.addEventListener('click', function () { setTab(t.getAttribute('data-tab')); });
  });
  $('#openWeek').addEventListener('click', openWeek);
  $('#openWeek2').addEventListener('click', openWeek);
  $('#closeWeek').addEventListener('click', function () { setTab('today'); });

  $('#moveCta').addEventListener('click', function () {
    var done = derive().moveDone;
    state.exercises = state.exercises.map(function () { return !done; });
    save();
    renderAll();
  });
  $('#exerciseList').addEventListener('click', function (ev) {
    var row = ev.target.closest('.list-row');
    if (!row) return;
    var i = parseInt(row.getAttribute('data-ex'), 10);
    state.exercises[i] = !state.exercises[i];
    save();
    renderAll();
  });
  $('#screenMinus').addEventListener('click', function () {
    state.screenTodayMin = clamp(state.screenTodayMin - 15, 0, 720);
    save(); renderAll();
  });
  $('#screenPlus').addEventListener('click', function () {
    state.screenTodayMin = clamp(state.screenTodayMin + 15, 0, 720);
    save(); renderAll();
  });
  $('#curfewSwitch').addEventListener('click', function () {
    state.curfew = !state.curfew;
    save(); renderAll();
  });
  $('#windList').addEventListener('click', function (ev) {
    var row = ev.target.closest('.list-row');
    if (!row) return;
    var i = parseInt(row.getAttribute('data-wind'), 10);
    state.wind[i] = !state.wind[i];
    save(); renderAll();
  });
  $('#suppList').addEventListener('click', function (ev) {
    var row = ev.target.closest('.list-row');
    if (!row) return;
    var i = parseInt(row.getAttribute('data-supp'), 10);
    state.supps[i] = !state.supps[i];
    save(); renderAll();
  });
  $('#bedMinus').addEventListener('click', function () { stepSleepPlan('bed', -15); });
  $('#bedPlus').addEventListener('click', function () { stepSleepPlan('bed', 15); });
  $('#wakeMinus').addEventListener('click', function () { stepSleepPlan('wake', -15); });
  $('#wakePlus').addEventListener('click', function () { stepSleepPlan('wake', 15); });

  $('#openWrapped').addEventListener('click', openWrapped);
  $('#wrappedClose').addEventListener('click', function (ev) { ev.stopPropagation(); closeWrapped(); });
  $('#wrappedStage').addEventListener('click', nextWrapped);
  document.addEventListener('keydown', function (ev) {
    var open = $('#wrapped').classList.contains('open');
    if (!open) return;
    if (ev.key === 'Escape') closeWrapped();
    if (ev.key === 'ArrowRight' || ev.key === ' ') { ev.preventDefault(); nextWrapped(); }
    if (ev.key === 'ArrowLeft') { wrapIndex = Math.max(0, wrapIndex - 1); renderWrapped(); }
  });

  (function moonDrag() {
    var moon = $('.moon-svg');
    if (!moon) return;
    var drag = null;
    moon.addEventListener('pointerdown', function (ev) {
      drag = { x: ev.clientX, bed: state.sleepPlan.bedtimeMin, wake: state.sleepPlan.wakeMin };
      try { moon.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    moon.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var steps = Math.round((ev.clientX - drag.x) / 14);
      if (!steps) return;
      var nextBed = ((drag.bed + steps * 15) % 1440 + 1440) % 1440;
      var hours = ((drag.wake - nextBed) % 1440 + 1440) % 1440;
      if (hours < 240 || hours > 600) return;
      if (nextBed !== state.sleepPlan.bedtimeMin) { state.sleepPlan.bedtimeMin = nextBed; renderSleep(); }
    });
    var end = function () { if (drag) { drag = null; save(); } };
    moon.addEventListener('pointerup', end);
    moon.addEventListener('pointercancel', end);
  })();

  $('#openOnboard').addEventListener('click', function () { setTab('today'); openOb(); });

  $('#resetDemo').addEventListener('click', function () {
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    state = defaults();
    save();
    renderAll();
    setTab('today');
  });

  /* ================= onboarding (appkittie-onboarding: one question per screen) ================= */
  var OB = {
    step: 0,
    focus: state.focus.slice(),
    movePick: state.movePick || 'Push day',
    mood: state.mood || 'steady',
    sleep: { bedtimeMin: state.sleepPlan.bedtimeMin, wakeMin: state.sleepPlan.wakeMin },
    steps: ['welcome', 'focus', 'sleep', 'move', 'mood', 'ready']
  };
  var FOCUS_ITEMS = [
    { key: 'move', name: 'Move', sub: 'Workouts, volume, weekly sets', rgb: '255,149,96', icon: 'i-move' },
    { key: 'screen', name: 'Screen', sub: 'Cap, curfew, pickups', rgb: '108,203,255', icon: 'i-screen' },
    { key: 'sleep', name: 'Sleep', sub: 'Stages, score, wind-down', rgb: '154,151,255', icon: 'i-sleep' },
    { key: 'supps', name: 'Supps', sub: 'Stack, streak, blood test', rgb: '185,232,122', icon: 'i-supps' }
  ];
  var MOVE_PICKS = [
    { name: 'Push day', sub: 'Chest, shoulders, triceps · 35 min' },
    { name: 'Pull day', sub: 'Back, biceps · 35 min' },
    { name: 'Leg day', sub: 'Quads, hamstrings, glutes · 40 min' },
    { name: 'Full body', sub: 'Three compounds + accessories · 45 min' },
    { name: 'Walk only', sub: 'Zone 2, 30 min · counts' }
  ];

  function fmtH(min) {
    var h = Math.floor(min / 60), r = min % 60;
    return h + 'h ' + (r < 10 ? '0' : '') + r + 'm';
  }

  function obSleepHours() {
    var h = ((OB.sleep.wakeMin - OB.sleep.bedtimeMin) % 1440 + 1440) % 1440;
    return h === 0 ? 1440 : h;
  }

  function obSleepSvg() {
    var frac = clamp((obSleepHours() - 240) / 300, 0.08, 1);
    return '<svg class="moon-svg" viewBox="0 0 140 140" aria-hidden="true">' +
      '<defs><radialGradient id="obMoonG" cx="38%" cy="34%" r="75%"><stop offset="0%" stop-color="#EDECFF"/><stop offset="55%" stop-color="#B9B6FF"/><stop offset="100%" stop-color="#7C79F2"/></radialGradient>' +
      '<radialGradient id="obMoonGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#8E8CFF" stop-opacity=".55"/><stop offset="100%" stop-color="#8E8CFF" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="obMoonClip"><circle cx="70" cy="70" r="42"/></clipPath></defs>' +
      '<circle cx="70" cy="70" r="66" fill="url(#obMoonGlow)"/>' +
      '<g clip-path="url(#obMoonClip)"><circle cx="70" cy="70" r="42" fill="url(#obMoonG)"/>' +
      '<circle id="obMoonDark" cx="' + (70 + 84 * frac).toFixed(1) + '" cy="70" r="42" fill="#0D1119"/></g>' +
      '<circle cx="70" cy="70" r="42" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1"/></svg>';
  }

  function renderOb() {
    var id = OB.steps[OB.step];
    var prog = '';
    OB.steps.forEach(function (s, i) { prog += '<i class="' + (i <= OB.step ? 'on' : '') + '"></i>'; });
    $('#obProgress').innerHTML = prog;
    $('#obBack').style.visibility = OB.step === 0 ? 'hidden' : 'visible';
    var cta = $('#obCta'), skip = $('#obSkip');
    skip.textContent = 'Skip';
    skip.style.visibility = (OB.step === 0 || OB.step === OB.steps.length - 1) ? 'hidden' : 'visible';
    var html = '';

    if (id === 'welcome') {
      html += '<div class="ob-kicker">Dayward</div>';
      html += '<h2 class="ob-title">One place for your whole day.</h2>';
      html += '<p class="ob-sub">Move, Screen, Sleep, Supps — one route, one mood check. Six taps to set your route. Nothing leaves your phone.</p>';
      html += '<div class="ob-body"><svg class="ob-art" width="250" height="236" viewBox="0 0 250 236" aria-hidden="true">' +
        '<defs><linearGradient id="obLine" gradientUnits="userSpaceOnUse" x1="0" y1="22" x2="0" y2="214"><stop stop-color="#FF9560"/><stop offset=".36" stop-color="#6CCBFF"/><stop offset=".66" stop-color="#B9E87A"/><stop offset="1" stop-color="#9A97FF"/></linearGradient></defs>' +
        '<path d="M70 22v192" stroke="url(#obLine)" stroke-width="3" stroke-linecap="round"/>' +
        '<text x="52" y="26" text-anchor="end" class="ob-t">07:10</text><text x="52" y="82" text-anchor="end" class="ob-t">08:00</text><text x="52" y="138" text-anchor="end" class="ob-t">15:10</text><text x="52" y="194" text-anchor="end" class="ob-t">23:00</text>' +
        '<circle cx="70" cy="22" r="10" fill="#FF9560"/><circle cx="70" cy="78" r="10" fill="#B9E87A"/><circle cx="70" cy="134" r="10" fill="#6CCBFF"/><circle cx="70" cy="190" r="10" fill="#9A97FF"/>' +
        '<text x="92" y="14" class="ob-n">Move</text><text x="92" y="27" class="ob-s">Push day · 35 min</text>' +
        '<text x="92" y="70" class="ob-n">Supps</text><text x="92" y="83" class="ob-s">3 of 4 taken</text>' +
        '<text x="92" y="126" class="ob-n">Screen</text><text x="92" y="139" class="ob-s">2h 18m · cap 3h</text>' +
        '<text x="92" y="182" class="ob-n">Sleep</text><text x="92" y="195" class="ob-s">23:00 lights out</text>' +
        '</svg></div>';
      cta.textContent = 'Get started'; cta.disabled = false;
    } else if (id === 'focus') {
      html += '<div class="ob-kicker">Step 1 · Your areas</div>';
      html += '<h2 class="ob-title">What should Dayward watch?</h2>';
      html += '<p class="ob-sub">Pick the parts of your day you want on the line. Switch any on later.</p>';
      html += '<div class="ob-body"><div class="ob-choices">';
      FOCUS_ITEMS.forEach(function (f, i) {
        html += '<button class="ob-choice' + (OB.focus[i] ? ' sel' : '') + '" data-ob-focus="' + i + '" style="--crgb:' + f.rgb + '" aria-pressed="' + (OB.focus[i] ? 'true' : 'false') + '">' +
          '<span class="oc-tile"><svg class="ic"><use href="#' + f.icon + '"/></svg></span>' +
          '<span class="oc-body"><span class="oc-title">' + f.name + '</span><span class="oc-sub">' + f.sub + '</span></span>' +
          '<span class="oc-tick"><svg class="ic"><use href="#i-check"/></svg></span></button>';
      });
      html += '</div></div>';
      cta.textContent = 'Continue'; cta.disabled = !OB.focus.some(Boolean);
    } else if (id === 'sleep') {
      html += '<div class="ob-kicker">Step 2 · Sleep plan</div>';
      html += '<h2 class="ob-title">When do you usually sleep?</h2>';
      html += '<p class="ob-sub">The moon fills as the night grows. Set a rough bedtime — move it any night.</p>';
      html += '<div class="ob-body"><div class="ob-sleep">' + obSleepSvg() +
        '<div class="ob-sleep-hours"><b id="obSleepHours">' + fmtH(obSleepHours()) + '</b><span>' + fmtClock(OB.sleep.bedtimeMin) + ' → ' + fmtClock(OB.sleep.wakeMin) + '</span></div>' +
        '<div class="plan-rows" style="width:100%;margin-top:10px">' +
        '<div class="plan-row"><span class="plan-label">Bedtime</span><div class="stepper"><button class="step-btn" data-ob-sleep="bed:-15" aria-label="Bedtime earlier">−</button><span class="plan-time" id="obBed">' + fmtClock(OB.sleep.bedtimeMin) + '</span><button class="step-btn" data-ob-sleep="bed:15" aria-label="Bedtime later">+</button></div></div>' +
        '<div class="plan-row"><span class="plan-label">Wake</span><div class="stepper"><button class="step-btn" data-ob-sleep="wake:-15" aria-label="Wake earlier">−</button><span class="plan-time" id="obWake">' + fmtClock(OB.sleep.wakeMin) + '</span><button class="step-btn" data-ob-sleep="wake:15" aria-label="Wake later">+</button></div></div>' +
        '</div></div></div>';
      cta.textContent = 'Continue'; cta.disabled = false;
    } else if (id === 'move') {
      html += '<div class="ob-kicker">Step 3 · Move</div>';
      html += '<h2 class="ob-title">How do you like to train?</h2>';
      html += '<p class="ob-sub">Sets the first station on your route. The mood check can swap it any day.</p>';
      html += '<div class="ob-body"><div class="ob-choices">';
      MOVE_PICKS.forEach(function (p) {
        html += '<button class="ob-choice' + (OB.movePick === p.name ? ' sel' : '') + '" data-ob-move="' + p.name + '" style="--crgb:255,149,96" aria-pressed="' + (OB.movePick === p.name ? 'true' : 'false') + '">' +
          '<span class="oc-tile"><svg class="ic"><use href="#i-move"/></svg></span>' +
          '<span class="oc-body"><span class="oc-title">' + p.name + '</span><span class="oc-sub">' + p.sub + '</span></span>' +
          '<span class="oc-tick"><svg class="ic"><use href="#i-check"/></svg></span></button>';
      });
      html += '</div></div>';
      cta.textContent = 'Continue'; cta.disabled = !OB.movePick;
    } else if (id === 'mood') {
      html += '<div class="ob-kicker">Step 4 · Right now</div>';
      html += '<h2 class="ob-title">What do you feel like?</h2>';
      html += '<p class="ob-sub">This is how every day starts: pick a feel, the rest of the route moves around it.</p>';
      html += '<div class="ob-body"><div class="ob-mood" role="group" aria-label="How do you feel?">';
      [['wired', 'i-bolt', 'Wired'], ['bright', 'i-sun', 'Bright'], ['steady', 'i-steady', 'Steady'], ['flat', 'i-flat', 'Flat'], ['foggy', 'i-fog', 'Foggy']].forEach(function (m) {
        html += '<button class="mood-btn' + (OB.mood === m[0] ? ' sel' : '') + '" data-ob-mood="' + m[0] + '" aria-pressed="' + (OB.mood === m[0] ? 'true' : 'false') + '"><span class="disc"><svg class="ic"><use href="#' + m[1] + '"/></svg></span><span class="m-label">' + m[2] + '</span></button>';
      });
      html += '</div><div class="readout" style="margin-top:16px;cursor:default"><span class="rt-ic"><svg class="ic"><use href="#i-route"/></svg></span><span class="rt-body"><span class="rt-label">' + MOODS[OB.mood].label + '</span><span class="rt-text">' + MOODS[OB.mood].readout + '</span></span></div></div>';
      cta.textContent = 'Build my route'; cta.disabled = false;
    } else {
      var m = MOODS[OB.mood];
      var title = OB.movePick || m.moveTitle;
      var stations = [];
      if (OB.focus[0]) stations.push({ area: 'move', rgb: '255,149,96', icon: 'i-move', time: '07:10', name: title, sub: (OB.focus[0] ? '35 min · sets your week' : '') });
      if (OB.focus[3]) stations.push({ area: 'supps', rgb: '185,232,122', icon: 'i-supps', time: '08:00', name: 'Creatine + D3', sub: '2 of 4 stack' });
      if (OB.focus[1]) stations.push({ area: 'screen', rgb: '108,203,255', icon: 'i-screen', time: '15:10', name: 'Cap ' + m.capLabel + ' a day', sub: 'Curfew ' + m.curfew });
      if (OB.focus[3]) stations.push({ area: 'supps', rgb: '185,232,122', icon: 'i-supps', time: m.magnesium, name: 'Magnesium 300mg', sub: 'before bed' });
      if (OB.focus[2]) stations.push({ area: 'sleep', rgb: '154,151,255', icon: 'i-sleep', time: m.lights, name: 'Lights out', sub: fmtClock(OB.sleep.bedtimeMin) + ' → ' + fmtClock(OB.sleep.wakeMin) + ' · ' + fmtH(obSleepHours()) });
      html += '<div class="ob-kicker">Step 5 · Your route is ready</div>';
      html += '<h2 class="ob-title">' + m.label + ', ' + title.toLowerCase() + '.</h2>';
      html += '<p class="ob-sub">Every station comes from your answers. Change any of them from Today.</p>';
      html += '<div class="ob-body"><div class="ob-ready">';
      stations.forEach(function (s) {
        html += '<div class="ob-line" style="--crgb:' + s.rgb + '"><span class="ol-time">' + s.time + '</span><span class="ol-rail"><span class="ol-node"></span></span>' +
          '<span class="ol-card"><span class="ol-tile"><svg class="ic"><use href="#' + s.icon + '"/></svg></span><span><span class="ol-name">' + s.name + '</span><span class="ol-sub">' + s.sub + '</span></span></span></div>';
      });
      html += '</div></div>';
      cta.textContent = 'Open my day'; cta.disabled = false;
    }
    $('#obStage').innerHTML = html;
  }

  function obStep(delta) {
    var next = OB.step + delta;
    if (next < 0) return;
    if (next >= OB.steps.length) { finishOb(); return; }
    OB.step = next;
    renderOb();
    $('#obStage').scrollTop = 0;
  }

  function finishOb() {
    state.onboarded = true;
    state.focus = OB.focus.slice();
    state.movePick = OB.movePick;
    state.mood = OB.mood;
    state.sleepPlan = { bedtimeMin: OB.sleep.bedtimeMin, wakeMin: OB.sleep.wakeMin };
    save();
    var ob = $('#onboard');
    ob.className = 'onboard';
    ob.setAttribute('aria-hidden', 'true');
    renderAll();
    setTab('today');
  }

  function openOb() {
    OB.step = 0;
    OB.focus = state.focus.slice();
    OB.movePick = state.movePick || 'Push day';
    OB.mood = state.mood || 'steady';
    OB.sleep = { bedtimeMin: state.sleepPlan.bedtimeMin, wakeMin: state.sleepPlan.wakeMin };
    var ob = $('#onboard');
    ob.className = 'onboard open';
    ob.setAttribute('aria-hidden', 'false');
    renderOb();
  }

  $('#obCta').addEventListener('click', function () {
    if (OB.step >= OB.steps.length - 1) { finishOb(); return; }
    obStep(1);
  });
  $('#obBack').addEventListener('click', function () { obStep(-1); });
  $('#obSkip').addEventListener('click', function () { if (OB.step > 0) finishOb(); });
  $('#obStage').addEventListener('click', function (ev) {
    var f = ev.target.closest('[data-ob-focus]');
    if (f) { var i = +f.getAttribute('data-ob-focus'); OB.focus[i] = !OB.focus[i]; renderOb(); return; }
    var mv = ev.target.closest('[data-ob-move]');
    if (mv) { OB.movePick = mv.getAttribute('data-ob-move'); renderOb(); return; }
    var md = ev.target.closest('[data-ob-mood]');
    if (md) { OB.mood = md.getAttribute('data-ob-mood'); renderOb(); return; }
    var sl = ev.target.closest('[data-ob-sleep]');
    if (sl) {
      var parts = sl.getAttribute('data-ob-sleep').split(':');
      var delta = +parts[1];
      var nb = OB.sleep.bedtimeMin, nw = OB.sleep.wakeMin;
      if (parts[0] === 'bed') nb = ((nb + delta) % 1440 + 1440) % 1440;
      if (parts[0] === 'wake') nw = ((nw + delta) % 1440 + 1440) % 1440;
      var hh = ((nw - nb) % 1440 + 1440) % 1440;
      if (hh < 240 || hh > 600) return;
      OB.sleep = { bedtimeMin: nb, wakeMin: nw };
      renderOb();
    }
  });

  // expose for the "set up again" button in Week
  window.__daywardOpenOnboarding = openOb;

  renderAll();
  if (!state.onboarded) openOb();
})();
