/* Dayward — super-app shell. Vanilla JS, no build step, auth-free localStorage. */
(function () {
  'use strict';

  var A = window.DaywardArise;
  var H = window.DaywardHabit;
  var P = window.DaywardPulse;
  var E = window.DaywardEnergy;
  var BD = window.DaywardBestDay;
  var FM = window.DaywardMoney;
  var BG = window.DaywardEnvelopes;
  var CG = window.DaywardChart;
  var PD = window.DaywardPriceDrop;
  var X = window.DaywardExcuse;
  var M = window.DaywardMoodlog;
  var F = window.DaywardFood;
  var NU = window.DaywardNutrition;
  var S = window.DaywardStudy;
  var SRS = window.DaywardSeries;
  var DW = window.DaywardWord;
  var FSR = window.DaywardFSRS;
  var CAL = window.DaywardCalendar;
  var CVE = window.DaywardCalviews;
  var R = window.DaywardRoutine;
  var DEMO = window.DaywardDemo;
 var I18n = window.DaywardI18n;
  var N = window.DaywardNotes;
  var MD = window.DaywardMarkdown;
  var RO = window.DaywardReorder;
  var CH = window.DaywardChallenge;
 var RV = window.DaywardReview;
  var B = window.DaywardBackup;
  var T = window.DaywardTheme;
  var C = window.__daywardCoachLegacy || window.DaywardCoach;
  var BRIEF_ORDER = [
    ['move', 'move', 'Move'],
    ['suppsAM', 'supps', 'Supps'],
    ['screen', 'screen', 'Screen'],
    ['study', 'study', 'Study'],
    ['suppsPM', 'supps', 'Supps'],
    ['sleep', 'sleep', 'Sleep']
  ];
  var BRIEF_NAMES = { move: 'training', suppsAM: 'morning stack', screen: 'screen log', suppsPM: 'magnesium', sleep: 'wind-down' };
  var CO = window.DaywardCoach;
  var HB = window.DaywardHabits;
  var LOOP = window.DaywardLoop;
  var HT = window.DaywardHeatmap;
  var L = window.DaywardLearn;
  var RC = window.DaywardRecap;
  var LIB = window.DaywardLibrary;
  var EXD = window.DaywardExerciseData;
  var REC = window.DaywardRecords;
  var MI = window.DaywardMiles;
  var WL = window.DaywardWeatherLib;
  var MW = window.DaywardMoodWeather;
  var ASK = window.DaywardAsk;
  var SRC = window.DaywardSources;
  var SRCP = window.DaywardSourcesParse;
  var ST = window.DaywardStationTemp;
  var TK = window.DaywardTasks;
  var W = window.DaywardWater;
  var WXD = window.DaywardWeather;
  var WXL = window.DaywardWeatherLive;
  var SND = window.DaywardSound;
  var SLE = window.DaywardSaveLater;
  var DG = window.DaywardDigest;
  var AC = window.DaywardAchievements;
  var BODY = window.DaywardBody;
  var BGT = window.DaywardBudget;
  var RM = window.DaywardReminders;
  var CRS = window.DaywardCourses;
  var AIP = window.DaywardAiPlan;
  var CANON = window.CANON || [];
  var LN = window.DaywardLineage;
  var TC = window.DaywardTeacher;

  var STORE_KEY = 'dayward.v1';
  var TODAY = DEMO.TODAY;
  var HISTORY = DEMO.history;
  var TODAY_DATA = HISTORY[HISTORY.length - 1];
  var NOW_MIN = DEMO.nowMin;
  var TOMORROW_PICKS = ['Push day', 'Pull day', 'Leg day', 'Full body', 'Walk only'];
  var WAKE_PICKS = [360, 375, 390, 405, 420];
  var PRIO_PICKS = ['Train by 10:00', 'Screens off 22:00', 'Lights out 23:00', 'No coffee after 13:30'];
  var LAST7 = HISTORY.slice(-7);
  var PREV7 = HISTORY.slice(-8, -1);
  var AVG_VOLUME7 = Math.round(PREV7.reduce(function (s, d) { return s + d.volumeKg; }, 0) / PREV7.length);
  var DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  var DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var AREAS = ['move', 'screen', 'sleep', 'supps'];
  var AREA_NAMES = ['Move', 'Screen', 'Sleep', 'Supps'];
  var BY_DATE = {};
  HISTORY.forEach(function (d) { BY_DATE[d.date] = d; });
  function emptyState(copy, label, act) {
    return '<div class="empty-state" role="status">' +
      '<p class="empty-copy">' + copy + '</p>' +
      '<button type="button" class="empty-act" data-empty-act="' + act + '">' + label + '</button>' +
    '</div>';
  }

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

  function freshDefaults() {
    return {
      version: B.SCHEMA,
      dayKey: TODAY,
      onboarded: false,
      sample: false,
      focus: [true, true, true, true],
      movePick: 'Push day',
      mood: 'steady',
      supps: [false, false, false, false],
      exercises: [],
      screenLogged: false,
      screenTodayMin: 0,
      curfew: true,
      light: false,
      reviewOpen: false,
      reviewIndex: 0,
      savedReviews: {},
      wind: [false, false, false],
      foodVariant: 0,
      foodOrderOpen: false,
      sleepPlan: { bedtimeMin: 1380, wakeMin: 390 },
      excuses: [],
      notes: {},
      checkins: {},
      challenge: null,
      connections: {},
      sourceDays: {},
      events: [],
      spend: [],
      pricedrops: [],
      decks: [],
      reviewLog: [],
      bodyEntries: [],
      studyDone: false,
      series: SRS.clean(null, TODAY),
      wordMarks: {},
      theme: null,
      lang: 'en',
      sessions: [],
      routines: R.normalise(null, []),
      routineTemplate: null,
      autoTime: false,
      foodFridge: false,
      targets: { budget: 40, kcal: 2000, protein: 120 },
      ntLog: [],
      suppLog: [],
      weights: [],
      barcodeRecent: [],
      sessionDraft: null,
      medals: [],
      runs: [],
      foodCooked: {},
      foodWeekShift: 0,
      foodQuery: '',
      foodSlot: 'all',
      foodCanMake: false,
      foodBought: {},
      foodPantry: [],
      foodPantry: (F.FRIDGE || []).slice(),
      foodGrocery: { budget: F.GROCERY_WEEK, spends: [] },
      foodQuick: {},
      rests: [],
      sound: true,
      dayTemp: false,
      miles: { byDay: {}, total: 0, week: 0, claimed: false },
      streakRepairs: [],
      streakDeclines: [],
      habits: [],
      savelater: [],
      health: null,
      word: { date: '', pick: null },
      learned: {},
      flow: { enabled: true, strictness: 'full', vocab: [] },
      dayNote: '',
      tasks: [],
      game: { level: 1, xp: 0 },
      waterMl: 0,
      partner: { code: '', linked: '' },
      testDay: { date: '2027-01-17', result: null },
      billSaved: 0,
      water: [0, 0, 0, 0, 0, 0, 0],
      quietMin: 0,
      courses: {},
      teacher: { runs: 0, best: 0, answered: 0, correct: 0 },
      teacher: { runs: 0, best: 0, answered: 0, correct: 0 },
      teacher: { runs: 0, best: 0, answered: 0, correct: 0 },
      tomorrow: null,
      aiKey: '',
      birthYear: null
    };
  }

  function sampleSeed(s) {
    s.sample = true;
    s.supps = TODAY_DATA.supps.slice();
    s.exercises = DEMO.exercises.map(function () { return true; });
    s.screenTodayMin = TODAY_DATA.screenMin;
    s.notes = N.normalise(DEMO.notes);
    s.spend = DEMO.spend.entries.map(function (e) { return { date: e.date, merchant: e.merchant, category: e.category, amount: e.amount }; });
    s.pricedrops = PD.normalise(DEMO.pricedrops);
    s.decks = cloneDecks(DEMO.study.decks);
    s.reviewLog = DEMO.study.reviewLog.map(function (e) { return Object.assign({}, e); });
    s.routines = R.normalise(null, DEMO.routines);
    s.foodCooked = (F.sampleCooked ? F.sampleCooked(TODAY) : {});
    s.habits = (HB && HB.seed ? HB.seed(HISTORY) : []);
    s.water = (W && W.normaliseWeek ? W.normaliseWeek(DEMO.water) : [0, 0, 0, 0, 0, 0, 0]);
    return s;
  }

  function defaults(sample) {
    var s = freshDefaults();
    return sample ? sampleSeed(s) : s;
  }

  function cleanCheckins(raw) {
    var out = {};
    Object.keys(raw || {}).forEach(function (date) {
      var e = raw[date];
      if (!e || typeof e !== 'object') return;
      var str = function (v) { return typeof v === 'string' ? v.slice(0, 280) : ''; };
      out[date] = {
        happened: str(e.happened), assuming: str(e.assuming), alternative: str(e.alternative),
        next: str(e.next), prediction: str(e.prediction),
        probability: Number.isFinite(e.probability) ? clamp(Math.round(e.probability), 0, 100) : 60,
        checkDate: typeof e.checkDate === 'string' ? e.checkDate : null,
        done: !!e.done
      };
    });
    return out;
  }

  function cloneDecks(decks) {
    return decks.map(function (d) {
      return { id: d.id, name: d.name, cards: d.cards.map(function (c) { return Object.assign({}, c); }) };
    });
  }

  /* ---------- notices: one-line strip for storage + anything that broke ---------- */
  var noticeEl = document.getElementById('notice');
  var noticeText = document.getElementById('noticeText');
  var noticeClose = document.getElementById('noticeClose');
  var noticeTimer = null;
  var stickyMsg = null, stickyTone = null;

  function hideNotice() {
    if (!noticeEl) return;
    if (noticeTimer) { clearTimeout(noticeTimer); noticeTimer = null; }
    noticeEl.className = 'notice';
    noticeEl.setAttribute('aria-hidden', 'true');
  }

  function showNotice(message, tone, sticky) {
    if (!noticeEl || !noticeText) return;
    if (noticeTimer) { clearTimeout(noticeTimer); noticeTimer = null; }
    noticeText.textContent = message;
    noticeEl.className = 'notice show' + (tone ? ' ' + tone : '');
    noticeEl.setAttribute('aria-hidden', 'false');
    if (sticky) { stickyMsg = message; stickyTone = tone; return; }
    noticeTimer = setTimeout(function () {
      hideNotice();
      if (stickyMsg) showNotice(stickyMsg, stickyTone, true);
    }, 8000);
  }

  if (noticeClose) noticeClose.addEventListener('click', function () {
    stickyMsg = null;
    hideNotice();
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && noticeEl && noticeEl.className.indexOf('show') !== -1) {
      stickyMsg = null;
      hideNotice();
    }
  });

  var lastBrokeAt = 0;
  function broke() {
    var now = Date.now();
    if (now - lastBrokeAt < 1200) return;
    lastBrokeAt = now;
    showNotice('Something broke — your day is still here.', 'broke', false);
  }
  window.onerror = function () { broke(); return false; };
  window.addEventListener('unhandledrejection', function () { broke(); });

  var storeDown = false;
  var storeState = '';
  var store = window.DaywardStore.createStore({
    onChange: function (s) {
      var key = s.persistent + '|' + s.reason + '|' + s.pending;
      if (key === storeState) return;
      storeState = key;
      if (!s.persistent) {
        storeDown = true;
        var base = s.reason === 'quota' ? 'Storage is full' : 'Storage is off';
        showNotice(s.pending
          ? base + ' — ' + s.pending + (s.pending === 1 ? ' change' : ' changes') + ' queued.'
          : base + ' — changes will retry.', 'storage', true);
      } else if (storeDown) {
        storeDown = false;
        showNotice('Saved — your changes are stored again.', 'storage', false);
      }
    }
  });

  /* writes that failed are queued in the store; retry when the tab is back or the network returns, and every 5 s while anything waits */
  function flushStore() { if (store.pending) store.flush(); }
  window.addEventListener('online', flushStore);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) flushStore(); });
  setInterval(flushStore, 5000);

  /* one-call diagnostic: toggles a quota fault against a fake backend and asserts the queue flushes */
  window.__daywardSelfTest = function () { return window.DaywardStore.selfTest(); };

  function loadState() {
    var base = defaults();
    try {
      var raw = store.read(STORE_KEY);
      if (!raw) return base;
      var saved = store.readJSON(STORE_KEY, null);
      if (saved === null || typeof saved !== 'object') {
        showNotice("Saved data couldn't be read — starting fresh.", 'storage', false);
        return base;
      }

      if (Number.isFinite(saved.version) && saved.version > B.SCHEMA) {
        showNotice('Saved data is a newer version — starting fresh.', 'storage', false);
        return base;
      }
      var next = B.read(raw, base, TODAY).state;
      if (typeof saved.light === 'boolean') next.light = saved.light;
      if (typeof saved.reviewOpen === 'boolean') next.reviewOpen = saved.reviewOpen;
      if (saved.checkins && typeof saved.checkins === 'object' && !Array.isArray(saved.checkins)) next.checkins = cleanCheckins(saved.checkins);
      if (Array.isArray(saved.spend)) next.spend = cleanSpend(saved.spend);
      if (Array.isArray(saved.bodyEntries)) next.bodyEntries = BODY.normalise(saved.bodyEntries);
      if (Array.isArray(saved.pricedrops)) next.pricedrops = PD.normalise(saved.pricedrops);
      if (Array.isArray(saved.excuses)) {
        next.excuses = saved.excuses
          .filter(function (e) { return e && typeof e.date === 'string' && typeof e.text === 'string'; })
          .map(function (e) { return { date: e.date.slice(0, 10), text: e.text.slice(0, 120), real: !!e.real }; });
      }
      if (saved.notes && typeof saved.notes === 'object') next.notes = N.normalise(saved.notes);
      if (saved.challenge) next.challenge = CH ? CH.normalise(saved.challenge) : null;
      if (SRC) next.connections = SRC.normalise(saved.connections);
      if (SRCP) next.sourceDays = SRCP.normalise(saved.sourceDays);
      if (Array.isArray(saved.events)) next.events = CVE ? CVE.normaliseEvents(saved.events) : [];
      if (Number.isFinite(saved.foodVariant)) next.foodVariant = Math.max(0, Math.min(F.VARIANTS - 1, Math.round(saved.foodVariant)));
      if (typeof saved.foodOrderOpen === 'boolean') next.foodOrderOpen = saved.foodOrderOpen;
      if (Array.isArray(saved.decks) && saved.decks.length && saved.decks.every(function (d) { return d && typeof d.id === 'string' && Array.isArray(d.cards); })) next.decks = saved.decks;
      if (Array.isArray(saved.reviewLog)) next.reviewLog = saved.reviewLog;
      if (typeof saved.studyDone === 'boolean') next.studyDone = saved.studyDone;
      if (saved.word && typeof saved.word === 'object' && saved.word.date) next.word = saved.word;
      if (saved.series) next.series = SRS.clean(saved.series, TODAY);
      if (saved.wordMarks && typeof saved.wordMarks === 'object') next.wordMarks = DW.normaliseMarks(saved.wordMarks);
      if (saved.theme === 'dusk' || saved.theme === 'dawn' || saved.theme === 'forest') next.theme = saved.theme;
      if (Array.isArray(saved.sessions)) {
        next.sessions = saved.sessions.filter(function (x) {
          return x && typeof x === 'object' && Array.isArray(x.exercises) && Number.isFinite(x.volumeKg);
        }).slice(-60);
      }
      if (saved.routines) next.routines = R.normalise(saved.routines, DEMO.routines);
      if (saved.routineTemplate === null || typeof saved.routineTemplate === 'string') next.routineTemplate = saved.routineTemplate;
      if (T.isPreset(saved.theme)) next.theme = saved.theme;
      if (typeof saved.autoTime === 'boolean') next.autoTime = saved.autoTime;
      if (saved.lang === 'en' || saved.lang === 'cy') next.lang = saved.lang;
      if (typeof saved.foodFridge === 'boolean') next.foodFridge = saved.foodFridge;
      if (Array.isArray(saved.ntLog)) next.ntLog = saved.ntLog.filter(function (e) { return e && typeof e === 'object' && e.date; }).slice(-300);
      if (Array.isArray(saved.suppLog)) next.suppLog = saved.suppLog.filter(function (e) { return e && typeof e === 'object' && e.name; }).slice(-400);
      if (Array.isArray(saved.weights)) next.weights = saved.weights.filter(function (e) { return e && typeof e === 'object' && e.date && isFinite(e.kg); }).slice(-400);
      if (saved.targets && typeof saved.targets === 'object') next.targets = { budget: Number(saved.targets.budget) || 40, kcal: Number(saved.targets.kcal) || 2000, protein: Number(saved.targets.protein) || 120 };
      if (saved.foodGrocery && typeof saved.foodGrocery === 'object') {
        var gb = Math.round(Number(saved.foodGrocery.budget));
        next.foodGrocery = {
          budget: isFinite(gb) && gb >= 0 && gb <= 100000 ? gb : F.GROCERY_WEEK,
          spends: (Array.isArray(saved.foodGrocery.spends) ? saved.foodGrocery.spends : []).filter(function (s) {
            return s && isFinite(s.amount) && s.amount > 0 && /^\d{4}-\d{2}-\d{2}$/.test(String(s.date || ''));
          }).map(function (s) {
            return { id: String(s.id || ''), date: String(s.date), amount: Math.round(s.amount), note: String(s.note || '').slice(0, 40) };
          })
        };
      }
      if (Array.isArray(saved.barcodeRecent)) next.barcodeRecent = saved.barcodeRecent.filter(function (c) { return typeof c === 'string'; }).slice(0, 5);
      if (Array.isArray(saved.foodPantry)) next.foodPantry = saved.foodPantry.filter(function (n) { return typeof n === 'string' && n; }).slice(0, 80);
      if (saved.foodQuick && typeof saved.foodQuick === 'object' && !Array.isArray(saved.foodQuick)) {
        var fq = {};
        Object.keys(saved.foodQuick).forEach(function (d) {
          var day = saved.foodQuick[d];
          if (!day || typeof day !== 'object') return;
          var clean = {};
          F.SLOTS.forEach(function (s) {
            var id = day[s.key];
            if (typeof id === 'string' && F.RECIPES.some(function (r) { return r.id === id && r.slot === s.key; })) clean[s.key] = id;
          });
          if (Object.keys(clean).length) fq[d] = clean;
        });
        next.foodQuick = fq;
      }
      if (saved.sessionDraft && Array.isArray(saved.sessionDraft.logged) && saved.sessionDraft.logged.length === DEMO.exercises.length) next.sessionDraft = saved.sessionDraft;
      if (Array.isArray(saved.medals)) next.medals = saved.medals.filter(function (m) { return m && typeof m === 'object' && m.kind && Array.isArray(m.route) && Number.isFinite(m.value); }).slice(-40);
      if (Array.isArray(saved.savelater)) next.savelater = SLE ? SLE.normalise(saved.savelater) : [];
      if (Array.isArray(saved.runs)) next.runs = saved.runs.filter(function (r) { return r && Number.isFinite(r.km) && r.km > 0; }).slice(-40);
      if (typeof saved.aiKey === 'string') next.aiKey = saved.aiKey.slice(0, 120);
      if (typeof saved.sample === 'boolean') next.sample = saved.sample;
      if (Array.isArray(saved.tasks)) next.tasks = TK.normalise(saved.tasks);
      if (saved.game) next.game = TK.normaliseGame(saved.game);
      return next;
    } catch (e) { return base; }
  }

  var state = loadState();
  var D = DEMO;
  function blankData() {
    var zeros = [0, 0, 0, 0, 0, 0, 0];
    var history = DEMO.history.map(function (d) {
      return { date: d.date, dow: d.dow, trainedBefore10: false, moveDone: false, volumeKg: 0, screenMin: 0, sleepMin: 0, bedtimeMin: 0, lightMin: 0, foodKcal: 0, studyMin: 0, wakeMin: 0, wakeups: 0, supps: [false, false, false, false], suppsCount: 0, suppsAll: false, mood: 0, screenOk: false, sleepOk: false, perfect: false, logged: false };
    });
    return {
      TODAY: DEMO.TODAY, nowMin: DEMO.nowMin, history: history, checkins: {},
      exercises: [], supps: [], blood: [], studyDeck: [], testHistory: [],
      sleepPlan: { bedtimeMin: 1380, wakeMin: 390 },
      LIGHT_BEFORE10_MIN: DEMO.LIGHT_BEFORE10_MIN, LIGHT_SCALE_MAX: DEMO.LIGHT_SCALE_MAX,
      notes: {}, spend: { entries: [] }, pricedrops: [], notePins: {},
      water: zeros.slice(), routines: R.normalise(null, []), templates: [],
      study: { decks: [], minutes: zeros.slice(), target: 0, reviewLog: [], words: [] }
    };
  }
  function bindData() {
    D = state.sample ? DEMO : blankData();
    TODAY = D.TODAY; HISTORY = D.history; TODAY_DATA = HISTORY[HISTORY.length - 1]; NOW_MIN = D.nowMin;
    LAST7 = HISTORY.slice(-7); PREV7 = HISTORY.slice(-8, -1);
    AVG_VOLUME7 = Math.round(PREV7.reduce(function (s, d) { return s + d.volumeKg; }, 0) / Math.max(1, PREV7.length));
    BY_DATE = {};
    HISTORY.forEach(function (d) { BY_DATE[d.date] = d; });
    computeDerived();
  }
  bindData();

  function save(action) {
    store.writeJSON(STORE_KEY, state);
    if (action && window.DaywardOffline) window.DaywardOffline.record(action);
  }

  /* ---------- themes: dusk (ink blue), dawn (warm charcoal + orange), forest (deep green ink). Auto = system (paper on light); Auto by time = dawn before 08:00, dusk after 19:00, system in between ---------- */
  var THEME_COLOR = T.GROUND;
  var mqLight = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  function effectiveTheme() {
    return T.pickTheme(state.theme, state.autoTime, new Date().getHours(), !!(mqLight && mqLight.matches));
  }

  function applyTheme() {
    var eff = effectiveTheme();
    document.documentElement.setAttribute('data-theme', eff);
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', THEME_COLOR[eff]);
    renderTheme();
  }

  function renderTheme() {
    if (!$('#themes')) return;
    var eff = effectiveTheme();
    var auto = !state.theme;
    $$('.theme-pick').forEach(function (b) {
      b.setAttribute('aria-checked', state.theme === b.getAttribute('data-theme') ? 'true' : 'false');
      b.classList.toggle('is-auto', auto && eff === b.getAttribute('data-theme'));
    });
    var sys = $('#themeAuto'), byTime = $('#themeAutoTime');
    sys.setAttribute('aria-pressed', auto && !state.autoTime ? 'true' : 'false');
    sys.classList.toggle('on', auto && !state.autoTime);
    byTime.setAttribute('aria-pressed', auto && state.autoTime ? 'true' : 'false');
    byTime.classList.toggle('on', auto && state.autoTime);
  }

  function setTheme(name) {
    state.theme = T.isPreset(name) ? name : null;
    state.autoTime = false;
    save();
    applyTheme();
  }

  save(); // persist a migrated (schema 1 → 2) or first-run state straight away

  function setAuto(byTime) {
    state.theme = null;
    state.autoTime = !!byTime;
    save();
    applyTheme();
  }

  /* ---------- themes: dusk (ink blue), dawn (warm charcoal + orange), forest (deep green ink). Auto = system (paper on light); Auto by time = dawn before 08:00, dusk after 19:00, system in between ---------- */
  var THEME_COLOR = T.GROUND;
  var mqLight = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  function effectiveTheme() {
    return T.pickTheme(state.theme, state.autoTime, new Date().getHours(), !!(mqLight && mqLight.matches));
  }

  function applyTheme() {
    var eff = effectiveTheme();
    document.documentElement.setAttribute('data-theme', eff);
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', THEME_COLOR[eff]);
    renderTheme();
  }

  function renderTheme() {
    if (!$('#themes')) return;
    var eff = effectiveTheme();
    var auto = !state.theme;
    $$('.theme-pick').forEach(function (b) {
      b.setAttribute('aria-checked', state.theme === b.getAttribute('data-theme') ? 'true' : 'false');
      b.classList.toggle('is-auto', auto && eff === b.getAttribute('data-theme'));
    });
    var sys = $('#themeAuto'), byTime = $('#themeAutoTime');
    sys.setAttribute('aria-pressed', auto && !state.autoTime ? 'true' : 'false');
    sys.classList.toggle('on', auto && !state.autoTime);
    byTime.setAttribute('aria-pressed', auto && state.autoTime ? 'true' : 'false');
    byTime.classList.toggle('on', auto && state.autoTime);
  }

  function setTheme(name) {
    state.theme = T.isPreset(name) ? name : null;
    state.autoTime = false;
    save();
    applyTheme();
  }

  function setAuto(byTime) {
    state.theme = null;
    state.autoTime = !!byTime;
    save();
    applyTheme();
  }

  /* ---------- language: English (default) / Cymraeg, saved as state.lang ---------- */
  function currentLang() { return I18n.pickLang(state.lang); }

  var TAB_LABEL_KEY = { move: 'nav.move', supps: 'nav.supps', screen: 'nav.screen', study: 'nav.study', sleep: 'nav.sleep' };
  function tabLabel(tab, fallback) {
    return currentLang() === 'cy' && TAB_LABEL_KEY[tab] ? I18n.t(TAB_LABEL_KEY[tab], 'cy') : fallback;
  }

  function renderLangToggle() {
    var seg = $('#langSeg');
    if (!seg) return;
    $$('.lang-btn', seg).forEach(function (b) {
      var on = currentLang() === b.getAttribute('data-lang');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('on', on);
    });
  }

  function applyLang() {
    var lang = currentLang();
    document.documentElement.setAttribute('lang', lang);
    document.title = I18n.t('app.title', lang);
    $$('[data-i18n]').forEach(function (el) { el.textContent = I18n.t(el.getAttribute('data-i18n'), lang); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', I18n.t(el.getAttribute('data-i18n-aria'), lang)); });
    $$('[data-i18n-placeholder]').forEach(function (el) { el.setAttribute('placeholder', I18n.t(el.getAttribute('data-i18n-placeholder'), lang)); });
    renderLangToggle();
    renderAll();
    renderNudge();
  }

  function setLang(lang) {
    state.lang = I18n.isLang(lang) ? lang : 'en';
    save('language');
    applyLang();
  }

  var langSeg = $('#langSeg');
  if (langSeg) langSeg.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.lang-btn') : null;
    if (!b) return;
    setLang(b.getAttribute('data-lang'));
  });

  save(); // persist a migrated (schema 1 → 2) or first-run state straight away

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
  var fMood, fScreen, fScreenMore, fMag, fStack, fLight, topFindings, allFindings, fSleepMood = null, DAY_METRICS, METRIC_BY_ID, METRIC_PAIRS;
  function findAllFindings() {
    var allFindings = P.compareMetrics({ days: HISTORY, metrics: DAY_METRICS, minPerGroup: 10, createdAt: TODAY });
    return allFindings;
  }
  function computeDerived() {
  fMood = P.compareGroups({
    id: 'f-mood', title: 'Mornings you train → mood',
    metricId: 'mood', decimals: 1, value: function (d) { return d.mood; },
    group: function (d) { return d.trainedBefore10 ? 'a' : 'b'; },
    aLabel: 'Trained by 10:00', bLabel: 'Later or rest', days: HISTORY, createdAt: TODAY
  });
  fScreen = P.compareGroups({
    id: 'f-screen', title: '4h+ screen days → sleep',
    metricId: 'sleepMin', decimals: 0, value: function (d) { return d.sleepMin; },
    group: function (d) { return d.screenMin >= 240 ? 'b' : 'a'; },
    aLabel: 'Under 4h', bLabel: '4h or more', days: HISTORY, createdAt: TODAY,
    format: P.formatMinutes
  });
  fScreenMore = window.DaywardScreenInsights ? window.DaywardScreenInsights.build(P, HISTORY, TODAY) : [];
  fMag = P.compareGroups({
    id: 'f-mag', title: 'Magnesium days → sleep',
    metricId: 'sleepMin', decimals: 0, value: function (d) { return d.sleepMin; },
    group: function (d) { return d.supps[3] ? 'a' : 'b'; },
    aLabel: 'Magnesium', bLabel: 'No magnesium', days: HISTORY, createdAt: TODAY,
    format: P.formatMinutes
  });
  fStack = P.compareGroups({
    id: 'f-stack', title: 'Full stack days → mood',
    metricId: 'mood', decimals: 1, value: function (d) { return d.mood; },
    group: function (d) { return d.suppsAll ? 'a' : 'b'; },
    aLabel: 'Full stack', bLabel: 'Partial stack', days: HISTORY, createdAt: TODAY
  });
  fLight = P.compareGroups({
    id: 'f-light', title: 'Light before 10:00 → earlier falling asleep',
    metricId: 'bedtimeMin', decimals: 0, value: function (d) { return d.bedtimeMin; },
    group: function (d) { return (d.lightMin || 0) >= D.LIGHT_BEFORE10_MIN ? 'a' : 'b'; },
    aLabel: 'Light before 10:00', bLabel: 'Darker mornings', days: HISTORY, createdAt: TODAY,
    format: function (m) { return fmtClock(m); }
  });

  DAY_METRICS = [
    { id: 'train', name: 'train days', value: function (d) { return d.trainedBefore10 ? 1 : 0; },
      split: function (d) { return d.trainedBefore10; }, aLabel: 'Trained by 10:00', bLabel: 'Later or rest', decimals: 2, scaleMax: 1, rgb: '255,149,96' },
    { id: 'screen', name: 'screen time', value: function (d) { return d.screenMin; },
      split: function (d) { return d.screenMin >= 240; }, aLabel: '4h+ screen', bLabel: 'Under 4h', decimals: 0, format: P.formatMinutes, scaleMax: 480, rgb: '108,203,255' },
    { id: 'supps', name: 'supps taken', value: function (d) { return d.suppsCount; },
      split: function (d) { return d.suppsAll; }, aLabel: 'Full stack', bLabel: 'Partial stack', decimals: 1, scaleMax: 4, rgb: '185,232,122' },
    { id: 'light', name: 'daylight', value: function (d) { return d.lightMin; },
      split: function (d) { return d.lightMin >= D.LIGHT_BEFORE10_MIN; }, aLabel: 'Light before 10:00', bLabel: 'Darker mornings', decimals: 0, format: P.formatMinutes, scaleMax: 120, rgb: '255,209,102' },
    { id: 'food', name: 'calories', value: function (d) { return d.foodKcal; },
      split: function (d) { return d.foodKcal >= 2100; }, aLabel: '2100+ kcal', bLabel: 'Under 2100 kcal', decimals: 0, scaleMax: 2600, rgb: '255,149,96' },
    { id: 'study', name: 'study minutes', value: function (d) { return d.studyMin; },
      split: function (d) { return d.studyMin >= 20; }, aLabel: 'Studied 20m+', bLabel: 'Under 20m', decimals: 0, format: P.formatMinutes, scaleMax: 60, rgb: '154,151,255' },
    { id: 'sleep', name: 'sleep', value: function (d) { return d.sleepMin; },
      split: function (d) { return d.sleepMin >= 450; }, aLabel: '7h 30m+ sleep', bLabel: 'Under 7h 30m', decimals: 0, format: P.formatMinutes, scaleMax: 540, rgb: '154,151,255' },
    { id: 'mood', name: 'mood', value: function (d) { return d.mood; },
      split: function (d) { return d.mood >= 7; }, aLabel: 'Mood 7+', bLabel: 'Mood under 7', decimals: 1, scaleMax: 10, rgb: '255,209,102' }

  ];
  METRIC_BY_ID = {};
  DAY_METRICS.forEach(function (m) { METRIC_BY_ID[m.id] = m; });
  METRIC_PAIRS = DAY_METRICS.length * (DAY_METRICS.length - 1) / 2;
  topFindings = P.compareMetrics({ days: HISTORY, metrics: DAY_METRICS, minPerGroup: 10, createdAt: TODAY, topN: 3 });
  allFindings = findAllFindings();
  fSleepMood = null;
  allFindings.forEach(function (f) { if (f.splitterId === 'sleep' && f.outcomeId === 'mood') fSleepMood = f; });
  }
  computeDerived();
  var allPairsOpen = false;

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('#allPairsBtn') : null;
    if (!btn) return;
    allPairsOpen = !allPairsOpen;
    var list = document.getElementById('allPairs');
    if (list) list.hidden = !allPairsOpen;
    btn.setAttribute('aria-expanded', allPairsOpen ? 'true' : 'false');
    btn.textContent = (allPairsOpen ? 'Hide the ' : 'Show all ') + allFindings.length + ' pairs';
  });

  function derive() {
    var m = MOODS[state.mood];
    var moveDone = state.exercises.every(Boolean);
    var suppsAM = state.supps[0] && state.supps[1];
    var suppsPM = state.supps[3];
    var sleepDone = state.wind.every(Boolean);
    var remaining = m.capMin - state.screenTodayMin;
    var volumeToday = 0;
    D.exercises.forEach(function (ex, i) {
      if (state.exercises[i]) volumeToday += ex.sets * ex.reps * ex.weightKg * (ex.perHand ? 2 : 1);
    });
    var volumeEarlier = LAST7.slice(0, 6).reduce(function (s, d) { return s + d.volumeKg; }, 0);
    var weekVolume = volumeEarlier + volumeToday;
    var sessions = LAST7.slice(0, 6).filter(function (d) { return d.volumeKg > 0; }).length + (volumeToday > 0 ? 1 : 0);
var moveTitle = (state.movePick && (state.mood === 'steady' || state.mood === 'bright')) ? state.movePick : m.moveTitle;
var studyLeft = S.dueCount(state.decks, TODAY) + studyExtra().length;
      return {
      m: m, moveDone: moveDone, suppsAM: suppsAM, suppsPM: suppsPM, sleepDone: sleepDone,
      remaining: remaining, volumeToday: volumeToday, weekVolume: weekVolume, sessions: sessions,
moveTitle: moveTitle, studyLeft: studyLeft, studyDone: studyLeft === 0 || !!state.studyDone
    };
  }

  function todayTicks(d) {
    return [d.moveDone ? 1 : 0, state.screenLogged ? 1 : 0, d.sleepDone ? 1 : 0, state.supps.every(Boolean) ? 1 : 0];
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
      raw: { duration: duration, consistency: consistency, awake: awake, sd: sd },
      parts: [
        { label: 'Duration', value: Math.round(duration) },
        { label: 'Consistency', value: Math.round(consistency) },
        { label: 'Wake-ups', value: Math.round(awake) }
      ]
    };
  }

  function renderSleepTip(sc) {
    var T = window.DaywardSleepTips;
    var el = $('#sleepTip'), list = $('#sleepTipList');
    if (!T || !el) return;
    var tip = T.pickFor(sc.raw);
    if (tip) el.innerHTML = '<b>' + esc(tip.partLabel) + ' ' + Math.round(sc.raw[tip.part]) + ' / 100</b> · ' + esc(tip.tip);
    if (list && !list.getAttribute('data-done')) {
      list.innerHTML = T.TIPS.map(function (t) {
        return '<li class="stip-item"><span class="stip-part">' + esc(T.label(t.part)) + '</span><span class="stip-text">' + esc(t.tip) + '</span></li>';
      }).join('');
      list.setAttribute('data-done', '1');
    }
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
      perfect: perfect, bestRun: H.bestStreakWithPauses(loggedDates, state.rests.map(function (r) { return r.date; })), topName: topNames[topKey], topCount: areas[topKey],
      areaCounts: areas,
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
            dots.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + dot + '" data-d="' + delay + '" style="animation-delay:' + delay + 's"/>');
          }
        }
      }
    });
    return '<svg viewBox="0 0 ' + w.toFixed(1) + ' ' + h.toFixed(1) + '" fill="currentColor" aria-hidden="true">' + dots.join('') + '</svg>';
  }

  /* ---------- routines ---------- */
  var ROUTINE_NAMES = { morning: 'Morning routine', evening: 'Evening routine' };
  var ROUTINE_TIMES = { morning: '06:40', evening: '21:30' };
  var AREA_NAMES = { move: 'Move', screen: 'Screen', sleep: 'Sleep', supps: 'Supps' };
  var AREA_ICONS = { move: 'i-move', screen: 'i-screen', sleep: 'i-sleep', supps: 'i-supps' };
  var routineOpen = { morning: false, evening: false };
  var rbKind = 'morning';

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderRoutines() {
    R.KINDS.forEach(function (kind) {
      var list = state.routines[kind];
      var p = R.progress(list);
      var dots = $('[data-routine-dots="' + kind + '"]');
      if (dots) {
        dots.innerHTML = list.map(function (s) {
          return '<i data-area="' + s.area + '" class="' + (s.done ? 'on' : '') + '"></i>';
        }).join('');
      }
      $$('[data-routine-toggle="' + kind + '"]').forEach(function (b) {
        b.setAttribute('aria-expanded', routineOpen[kind] ? 'true' : 'false');
        b.setAttribute('aria-label', (routineOpen[kind] ? 'Hide ' : 'Show ') + ROUTINE_NAMES[kind].toLowerCase() + ' steps, ' + p.done + ' of ' + p.total + ' done');
        b.title = (routineOpen[kind] ? 'Hide ' : 'Show ') + ROUTINE_NAMES[kind].toLowerCase() + ' steps';
        b.classList.toggle('open', !!routineOpen[kind]);
      });
      var sub = $('[data-substeps="' + kind + '"]');
      if (sub) {
        sub.hidden = !routineOpen[kind];
        var times = R.startTimes(list, R.START_MIN[kind]);
        var span = list.length ? (fmtClock(times[0]) + '–' + fmtClock(times[0] + R.totalMin(list))) : '';
        sub.innerHTML =
          '<div class="sub-head"><span class="sub-title">' + ROUTINE_NAMES[kind] + '</span><span class="sub-sum">' + list.length + ' steps · ' + span + ' · ' + p.done + ' of ' + p.total + ' done</span></div>' +
          list.map(function (s, i) {
            return '<button class="substep' + (s.done ? ' done' : '') + '" data-step="' + kind + ':' + escHtml(s.id) + '" data-area="' + s.area + '" aria-pressed="' + (s.done ? 'true' : 'false') + '" aria-label="' + escHtml(s.label) + ', ' + AREA_NAMES[s.area] + ', ' + s.min + ' minutes">' +
              '<span class="sub-rail"><i class="sub-dot"></i></span>' +
              '<span class="sub-body"><span class="sub-label">' + escHtml(s.label) + '</span><span class="sub-meta">' + AREA_NAMES[s.area] + ' · ' + s.min + ' min</span></span>' +
              '<span class="sub-time">' + fmtClock(times[i]) + '</span>' +
              '<svg class="ic sub-check"><use href="#i-check"/></svg>' +
            '</button>';
          }).join('') +
          '<button class="sub-edit" data-edit-routine="' + kind + '"><svg class="ic"><use href="#i-route"/></svg>Edit ' + kind + ' routine</button>';
      }
    });
  }

  function toggleRoutineStep(key) {
    var parts = String(key).split(':');
    var kind = parts[0], id = parts.slice(1).join(':');
    if (!state.routines[kind]) return;
    state.routines[kind] = R.toggleDone(state.routines[kind], id);
    save();
    var sub = $('[data-substeps="' + kind + '"]');
    if (sub) sub.classList.remove('anim');
    renderRoutines();
    renderToday();
  }

  function renderBuilder() {
    var list = state.routines[rbKind];
    $$('.rb-tab').forEach(function (b) {
      var on = b.getAttribute('data-rb-tab') === rbKind;
      b.classList.toggle('sel', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('#rbCount').textContent = list.length + ' of ' + R.MAX_STEPS + ' steps';
    $('#rbLead').textContent = ROUTINE_NAMES[rbKind] + ' · ' + list.length + ' steps · ' + R.totalMin(list) + ' min';
    var tplEl = $('#rbTpl');
    if (tplEl) {
      tplEl.innerHTML = (D.templates || []).map(function (t) {
        var on = state.routineTemplate === t.id;
        return '<button class="rb-tpl-btn' + (on ? ' sel' : '') + '" data-rb-tpl="' + escHtml(t.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '" title="' + escHtml(t.note || '') + '">' + escHtml(t.name) + '</button>';
      }).join('');
    }
    var full = list.length >= R.MAX_STEPS;
    $('#rbStage').innerHTML = list.map(function (s, i) {
      var dots = R.AREAS.map(function (a) {
        return '<button class="rb-adot" data-rb-setarea="' + escHtml(s.id) + ':' + a + '" data-a="' + a + '" aria-pressed="' + (s.area === a ? 'true' : 'false') + '" aria-label="' + AREA_NAMES[a] + '"><svg class="ic"><use href="#' + AREA_ICONS[a] + '"/></svg></button>';
      }).join('');
      return '<div class="rb-row" data-area="' + s.area + '" data-rb-id="' + escHtml(s.id) + '">' +
        '<div class="rb-top">' +
          '<span class="rb-area" aria-hidden="true"><svg class="ic"><use href="#' + AREA_ICONS[s.area] + '"/></svg></span>' +
          '<input class="rb-label" data-rb-label="' + escHtml(s.id) + '" type="text" maxlength="' + R.LABEL_MAX + '" value="' + escHtml(s.label) + '" aria-label="Step label" autocomplete="off" spellcheck="false">' +
          '<button class="rb-remove" data-rb-remove="' + escHtml(s.id) + '" aria-label="Remove ' + escHtml(s.label) + '"' + (list.length <= R.MIN_STEPS ? ' disabled' : '') + '><svg class="ic"><use href="#i-close"/></svg></button>' +
        '</div>' +
        '<div class="rb-sub">' +
          '<div class="rb-min" role="group" aria-label="Minutes for ' + escHtml(s.label) + '">' +
            '<button data-rb-min="' + escHtml(s.id) + ':-5" aria-label="5 minutes less"' + (s.min <= 0 ? ' disabled' : '') + '>&minus;</button>' +
            '<span>' + s.min + 'm</span>' +
            '<button data-rb-min="' + escHtml(s.id) + ':+5" aria-label="5 minutes more"' + (s.min >= 180 ? ' disabled' : '') + '>+</button>' +
          '</div>' +
          '<div class="rb-areas" role="group" aria-label="Area for ' + escHtml(s.label) + '">' + dots + '</div>' +
          '<div class="rb-order">' +
            '<button data-rb-move="' + escHtml(s.id) + ':-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '><svg class="ic"><use href="#i-left"/></svg></button>' +
            '<button data-rb-move="' + escHtml(s.id) + ':+1" aria-label="Move down"' + (i === list.length - 1 ? ' disabled' : '') + '><svg class="ic"><use href="#i-right"/></svg></button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
    var add = $('#rbAdd');
    add.disabled = full;
    add.textContent = full ? '6 of 6 steps — limit reached' : 'Add step';
  }

  function openRoutine(kind) {
    if (R.KINDS.indexOf(kind) === -1) return;
    rbKind = kind;
    renderBuilder();
    var sh = $('#routineSheet');
    sh.classList.add('open');
    sh.setAttribute('aria-hidden', 'false');
    $('#rbClose').focus();
  }

  function closeRoutine() {
    var sh = $('#routineSheet');
    if (!sh.classList.contains('open')) return;
    sh.classList.remove('open');
    sh.setAttribute('aria-hidden', 'true');
    renderRoutines();
    var back = $('.rt-btn[data-routine-toggle="' + rbKind + '"]');
    if (back) back.focus();
  }

  function commitBuilder() {
    state.routineTemplate = null;
    save();
    renderBuilder();
    renderRoutines();
  }

  function routineAction(ev) {
    var t;
    if ((t = ev.target.closest('[data-edit-routine]'))) { openRoutine(t.getAttribute('data-edit-routine')); return; }
    if ((t = ev.target.closest('.substep'))) { toggleRoutineStep(t.getAttribute('data-step')); return; }
    if ((t = ev.target.closest('[data-routine-toggle]'))) {
      var k = t.getAttribute('data-routine-toggle');
      routineOpen[k] = !routineOpen[k];
      var subEl = $('[data-substeps="' + k + '"]');
      if (subEl) subEl.classList.toggle('anim', routineOpen[k]);
      renderRoutines();
    }
  }

  /* ---------- renderers ---------- */
  function demoOnly(list) { return state.sample ? list : []; }
  var WEEK_SETS_MUSCLE = { Chest: 'Chest', Shoulders: 'Shoulders', Triceps: 'Arms', Back: 'Back' };
  var WEEK_SETS = [
    { name: 'Chest', done: 14, target: 16 },
    { name: 'Shoulders', done: 12, target: 12 },
    { name: 'Triceps', done: 10, target: 10 },
    { name: 'Back', done: 8, target: 16 }
  ];
  var SCREEN_APPS = [
    { name: 'Instagram', min: 48 },
    { name: 'YouTube', min: 37 },
    { name: 'TikTok', min: 29 },
    { name: 'Safari', min: 24 }
  ];
  var SLEEP_STAGES = [
    { key: 'awake', name: 'Awake', min: 22, w: 5 },
    { key: 'rem', name: 'REM', min: 94, w: 10 },
    { key: 'light', name: 'Light', min: 232, w: 15 },
    { key: 'deep', name: 'Deep', min: 92, w: 20 }
  ];

  function renderMood() {
    var m = MOODS[state.mood];
    $$('.mood-btn').forEach(function (b) {
      var on = b.getAttribute('data-mood') === state.mood;
      b.classList.toggle('sel', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var rt = I18n.t('mood.' + state.mood + '.readout', currentLang());
    if (state.movePick && (state.mood === 'steady' || state.mood === 'bright')) rt = rt.replace('Push day', state.movePick).replace('Diwrnod gwthio', state.movePick);
    $('#rtText').textContent = rt;
    $('#rtGo').textContent = tabLabel(m.route.tab, m.route.label);
  }

  function excuseCtx() {
    var d = derive(), m = d.m;
    return {
      sleepMin: TODAY_DATA.sleepMin,
      sleepTargetMin: 450,
      moveDone: d.moveDone,
      moveTitle: d.moveTitle,
      volumeKg: d.volumeToday,
      screenMin: state.screenTodayMin,
      capMin: m.capMin,
      capLabel: m.capLabel,
      supps: { creatine: state.supps[0], d3: state.supps[1], omega: state.supps[2], mag: state.supps[3] },
      magTime: m.magnesium,
      lights: m.lights
    };
  }

  var excuseLogOpen = false;
  var excuseListAll = false;

  function renderExcuse() {
    var t = X.tally(state.excuses, TODAY.slice(0, 7));
    var month = TODAY.slice(0, 7);
    var tallyEl = $("#excuseTally");
    if (tallyEl) {
      tallyEl.textContent = t.total + " this month · " + t.real + " real";
      tallyEl.setAttribute("aria-expanded", excuseLogOpen ? "true" : "false");
    }
    var reply = $("#excuseReply");
    if (!reply) return;
    var last = state.excuses.length ? state.excuses[state.excuses.length - 1] : null;
    var res = last && last.date.slice(0, 7) === TODAY.slice(0, 7) ? X.check(last.text, excuseCtx()) : null;
    reply.hidden = !res;
    reply.classList.toggle("real", !!(res && res.real));
    if (res) {
      reply.textContent = "";
      var dot = document.createElement("span");
      dot.className = "cr-dot";
      var txt = document.createElement("span");
      txt.textContent = res.fact;
      reply.appendChild(dot);
      reply.appendChild(txt);
      reply.classList.remove("fresh");
      void reply.offsetWidth;
      reply.classList.add("fresh");
    }
    var list = $("#excuseList");
    if (!list) return;
    list.hidden = !excuseLogOpen;
    if (!excuseLogOpen) return;
    list.textContent = "";
    var monthItems = state.excuses.filter(function (e) { return e.date.slice(0, 7) === month; });
    var head = document.createElement("li");
    head.className = "cl-head";
    head.textContent = MONTHS[+month.slice(5, 7) - 1] + " · " + t.total + " excuse" + (t.total === 1 ? "" : "s") + " · " + t.real + " real";
    list.appendChild(head);
    if (!monthItems.length) {
      var empty = document.createElement("li");
      empty.className = "cl-empty";
      empty.textContent = "No excuses yet this month. Keep it that way.";
      list.appendChild(empty);
      return;
    }
    var ordered = monthItems.slice().reverse();
    var shown = excuseListAll ? ordered : ordered.slice(0, 5);
    shown.forEach(function (e) {
      var li = document.createElement("li");
      if (e.real) li.className = "real";
      var dot = document.createElement("span"); dot.className = "cl-dot";
      var txt = document.createElement("span"); txt.className = "cl-text"; txt.textContent = e.text;
      var tag = document.createElement("span"); tag.className = "cl-tag"; tag.textContent = e.real ? "real" : "caught";
      li.appendChild(dot); li.appendChild(txt); li.appendChild(tag);
      list.appendChild(li);
    });
    if (monthItems.length > 5) {
      var more = document.createElement("li");
      more.className = "cl-more";
      var moreBtn = document.createElement("button");
      moreBtn.type = "button";
      moreBtn.id = "excuseMore";
      moreBtn.className = "cl-more-btn";
      moreBtn.setAttribute("aria-expanded", excuseListAll ? "true" : "false");
      moreBtn.textContent = excuseListAll ? "Show latest 5" : "Show all " + monthItems.length + " excuses";
      more.appendChild(moreBtn);
      list.appendChild(more);
    }
  }

  function renderEnergy() {
    var d = derive(), m = d.m;
    var taken = state.supps.filter(Boolean).length;
    var b = E.bank({
      sleepMin: TODAY_DATA.sleepMin, volumeKg: d.volumeToday, avgVolumeKg: AVG_VOLUME7,
      screenMin: state.screenTodayMin, screenCapMin: m.capMin,
      suppsTaken: taken, suppsTotal: D.supps.length
    });
    $('#energyNum').textContent = String(b.score);
    $('#energyFill').style.width = b.score + '%';
    $('#energyBank').setAttribute('aria-label', 'Energy bank ' + b.score + ' of 100');
    var strain = AVG_VOLUME7 > 0 ? d.volumeToday / AVG_VOLUME7 : 0;
    var cyE = currentLang() === 'cy';
    $('#energySub').textContent = (cyE ? 'Cwsg ' : 'Sleep ') + fmtMin(TODAY_DATA.sleepMin) + (cyE ? ' · Straen ' : ' · Strain ') + strain.toFixed(1) + '× · ' + (cyE ? 'Sgrin ' : 'Screen ') + Math.round(state.screenTodayMin / m.capMin * 100) + '% · ' + (cyE ? 'Atch. ' : 'Supps ') + taken + '/' + D.supps.length;
  }

  function renderFood() {
    var plan = F.planFor(TODAY, state.foodVariant, state.foodFridge, F.quickPicks(state.foodQuick, TODAY));
    $('#foodKcal').textContent = plan.totals.kcal.toLocaleString('en-GB');
    $('#foodProtein').textContent = plan.totals.protein + ' g';
    var rows = '';
    plan.meals.forEach(function (m, i) {
      rows += '<button type="button" class="fc-meal" data-food-meal="' + i + '" aria-label="Cook ' + m.name + '">' +
        '<span class="fc-time">' + m.clock + '</span>' +
        '<span class="fc-dot"></span>' +
        '<span class="fc-name">' + m.name + '</span>' +
        '<span class="fc-macro">' + m.kcal + ' kcal · ' + m.protein + ' g</span>' +
        '<svg class="ic fc-go" aria-hidden="true"><use href="#i-right"/></svg>' +
      '</button>';
    });
    $('#foodMeals').innerHTML = rows;
    var split = '';
    plan.meals.forEach(function (m, i) {
      split += '<i style="flex:' + m.kcal + ';opacity:' + [1, 0.62, 0.36][i] + '"></i>';
    });
    $('#foodSplit').innerHTML = split;
    $$('#foodPlan [data-food-variant]').forEach(function (b) {
      var on = +b.getAttribute('data-food-variant') === state.foodVariant;
      b.classList.toggle('sel', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var fb = $('#foodFridge');
    fb.classList.toggle('on', state.foodFridge);
    fb.setAttribute('aria-checked', state.foodFridge ? 'true' : 'false');
    var open = state.foodOrderOpen;
    var ob = $('#foodOrder');
    ob.setAttribute('aria-expanded', open ? 'true' : 'false');
    var dots = '';
    for (var i = 0; i < plan.order.length; i++) dots += '<i class="fc-chip"></i>';
    $('#foodOrderDots').innerHTML = dots;
    var label = plan.order.length === 0
      ? (state.foodFridge ? 'Nothing to order — the fridge covers it' : 'Nothing to order')
      : '<b>' + plan.order.length + '</b> ' + (plan.order.length === 1 ? 'thing' : 'things') + ' to order';
    $('#foodOrderLabel').innerHTML = label;
    $('#foodOrderList').innerHTML = plan.order.map(function (name) { return '<li>' + name + '</li>'; }).join('');
    $('#foodOrderList').hidden = !open || plan.order.length === 0;
    ob.setAttribute('aria-label', plan.order.length ? plan.order.length + ' things to order: ' + plan.order.join(', ') : 'Nothing to order');
    ob.disabled = plan.order.length === 0;
    renderEaten();
    renderFoodQuick();
  }

  var fqOpen = false;

  function renderFoodQuick() {
    var list = F.recipesFromPantry(state.foodPantry);
    var ready = 0;
    list.forEach(function (r) { if (!r.missing.length) ready++; });
    $('#fqCount').textContent = ready ? ready + ' ready now' : (list.length ? list.length + ' within one' : '');
    var picks = F.quickPicks(state.foodQuick, TODAY);
    var html = '';
    list.slice(0, 4).forEach(function (r) {
      var queued = picks[r.slot] === r.id;
      var miss = r.missing.length ? '1 missing · ' + esc(r.missing[0]) : '0 missing';
      html += '<div class="fq-row' + (r.missing.length ? ' near' : '') + '">' +
        '<span class="fq-name">' + esc(r.name) + '</span>' +
        '<span class="fq-meta">' + miss + ' · ' + r.time + ' min</span>' +
        '<button type="button" class="fq-add' + (queued ? ' on' : '') + '" data-fquick="' + esc(r.id) + '" aria-pressed="' + (queued ? 'true' : 'false') + '">' + (queued ? 'Queued' : 'Cook') + '</button>' +
      '</div>';
    });
    if (!list.length) html = '<p class="fq-empty">Tick what you have and this list fills in.</p>';
    $('#fqList').innerHTML = html;
    var chips = '';
    F.ingredientGroups().forEach(function (g) {
      var aisleKey = { Produce: 'aisle.produce', Protein: 'aisle.protein', Dairy: 'aisle.dairy', Bakery: 'aisle.bakery', Pantry: 'aisle.pantry', Other: 'aisle.other' }[g.aisle];
      chips += '<div class="fq-grp"><span class="fq-gname">' + esc(currentLang() === 'cy' && aisleKey ? I18n.t(aisleKey, 'cy') : g.aisle) + '</span><div class="fq-chips">';
      g.items.forEach(function (name) {
        var on = F.inPantry(state.foodPantry, name);
        chips += '<button type="button" class="fq-chip' + (on ? ' on' : '') + '" data-fchip="' + esc(name) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(name) + '</button>';
      });
      chips += '</div></div>';
    });
    $('#fqChips').innerHTML = chips;
    $('#fqChips').hidden = !fqOpen;
    var tb = $('#fqToggle');
    tb.classList.toggle('open', fqOpen);
    tb.setAttribute('aria-expanded', fqOpen ? 'true' : 'false');
    $('#fqHand').textContent = state.foodPantry.length + (state.foodPantry.length === 1 ? ' item' : ' items');
  }

  function quickAddToDay(id) {
    var recipe = F.RECIPES.filter(function (r) { return r.id === id; })[0];
    if (!recipe) return;
    state.foodQuick = F.quickAdd(state.foodQuick, TODAY, id);
    save();
    renderFood();
    var idx = 0;
    F.SLOTS.forEach(function (s, i) { if (s.key === recipe.slot) idx = i; });
    openCook(idx);
  }


  var COOK_C = 2 * Math.PI * 52;
  var cook = { idx: 0, total: 0, left: 0, running: false, step: 0, timer: null, plan: null, servings: 0 };

  function cookFmt(sec) {
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    var mm = (m < 10 ? '0' : '') + m, ss = (s < 10 ? '0' : '') + s;
    return h > 0 ? h + ':' + mm + ':' + ss : m + ':' + ss;
  }

  /* ---------- Barcode lookup sheet: typed entry, offline samples ---------- */
  var BC = window.DaywardBarcode;

  function barcodeRecent() {
    return Array.isArray(state.barcodeRecent) ? state.barcodeRecent : [];
  }

  function renderBarcodeResult() {
    var box = $('#bcResult');
    var raw = $('#bcInput').value;
    if (!raw.trim()) {
      box.innerHTML = '<p class="bc-msg">Type the digits under the bars, then Check. Nothing leaves this device.</p>';
      return;
    }
    var v = BC.validate(raw);
    if (!v.ok) {
      box.innerHTML = '<p class="bc-msg bad">' + v.message + '</p>';
      return;
    }
    var html = '<div class="bc-code"><span class="bc-format">' + v.format + '</span><span class="bc-digits">' + BC.format(v.code) + '</span><span class="bc-tick" aria-hidden="true">✓</span></div>';
    var p = BC.lookupSample(v.code);
    if (p) {
      html += '<div class="bc-card"><span class="bc-tag">' + p.label + ' · offline table</span><strong class="bc-name">' + p.name + '</strong><span class="bc-macros"><b>' + p.kcal + '</b> kcal · <b>' + p.protein + '</b> g protein <em>' + p.unit + '</em></span></div>';
    } else {
      html += '<p class="bc-msg">Valid ' + v.format + ', but not one of the five offline samples.</p>';
    }
    html += '<p class="bc-what">A live lookup would send <b>' + v.code + '</b> to Open Food Facts and fill this card from the public product record.</p>';
    html += '<button type="button" class="bc-live" disabled aria-disabled="true">Live lookup · not connected</button>';
    box.innerHTML = html;
  }

  function barcodeInput() {
    var code = BC.normalize($('#bcInput').value);
    if (code.length === 8 || code.length === 12 || code.length === 13) { renderBarcodeResult(); return; }
    $('#bcResult').innerHTML = '<p class="bc-msg">Type the digits under the bars, then Check. Nothing leaves this device.</p>';
  }

  function renderBarcodeRecent() {
    var list = barcodeRecent();
    var el = $('#bcRecent');
    el.hidden = list.length === 0;
    el.innerHTML = list.length
      ? '<span class="bc-recent-lbl">Recent</span>' + list.map(function (c) {
          return '<button type="button" class="bc-chip" data-bc-recent="' + c + '">' + BC.format(c) + '</button>';
        }).join('')
      : '';
  }

  function openBarcode() {
    var sh = $('#bcSheet');
    renderBarcodeRecent();
    renderBarcodeResult();
    sh.classList.add('open');
    sh.setAttribute('aria-hidden', 'false');
    $('#bcInput').focus();
  }

  function closeBarcode() {
    var sh = $('#bcSheet');
    sh.classList.remove('open');
    sh.setAttribute('aria-hidden', 'true');
  }

  function barcodeSubmit(e) {
    if (e) e.preventDefault();
    var v = BC.validate($('#bcInput').value);
    if (v.ok) $('#bcInput').value = v.code;
    renderBarcodeResult();
    if (!v.ok) return;
    state.barcodeRecent = BC.recent(barcodeRecent(), v.code);
    save('barcode');
    renderBarcodeRecent();
  }

  var OFF = window.DaywardOFF;
  var offCache = OFF ? OFF.createCache(window.localStorage) : null;

  function renderBarcodeOnline(res) {
    var box = $('#bcOnline');
    if (!box) return;
    if (res.status === 'offline') {
      box.innerHTML = '<p class="bc-msg bad">Could not reach Open Food Facts. Check the connection and try again.</p>';
      return;
    }
    if (res.status === 'not_found') {
      box.innerHTML = '<p class="bc-msg">Open Food Facts has no product for that barcode yet.</p>';
      return;
    }
    var p = res.product;
    var grams = p.perServing ? p.perServing.grams : 100;
    var html = '<div class="bc-card">' +
      (p.image ? '<img class="bc-photo" src="' + esc(p.image) + '" alt="" loading="lazy">' : '') +
      '<span class="bc-tag">Open Food Facts' + (res.cached ? ' · saved copy' : '') + '</span>' +
      '<strong class="bc-name">' + esc(p.name) + '</strong>' +
      (p.brand || p.quantity ? '<span class="bc-macros">' + esc(p.brand) + (p.quantity ? ' · ' + esc(p.quantity) : '') + '</span>' : '') +
      '<span class="bc-macros"><b>' + (p.per100.kcal == null ? '—' : p.per100.kcal) + '</b> kcal / 100 g' +
        (p.per100.protein != null ? ' · <b>' + p.per100.protein + '</b> g protein' : '') + '</span>' +
      (p.nutriscore || p.nova ? '<span class="bc-badges">' +
        (p.nutriscore ? '<span class="bc-badge">Nutri-Score ' + p.nutriscore.toUpperCase() + '</span>' : '') +
        (p.nova ? '<span class="bc-badge">NOVA ' + p.nova + '</span>' : '') + '</span>' : '') +
      (p.ingredients ? '<span class="bc-ing">' + esc(p.ingredients.slice(0, 180)) + '</span>' : '') +
      (p.allergens.length ? '<span class="bc-macros"><em>Allergens: ' + esc(p.allergens.join(', ')) + '</em></span>' : '') +
      '</div>' +
      '<form class="bc-form" id="bcPortionForm">' +
        '<input class="bc-input" id="bcGrams" type="number" min="1" max="2000" step="1" value="' + grams + '" aria-label="Portion in grams">' +
        '<button type="submit" class="bc-go" id="bcAddLog">Add to today</button>' +
      '</form>' +
      '<p class="bc-note">Open Food Facts data · ODbL · text goes only when you ask for a lookup</p>';
    box.innerHTML = html;
  }

  function runBarcodeLookup() {
    if (!OFF) return;
    var v = BC.validate($('#bcInput').value);
    var box = $('#bcOnline');
    if (!v.ok) { box.innerHTML = '<p class="bc-msg bad">Enter a valid barcode first.</p>'; return; }
    var cached = offCache ? offCache.get(v.code) : null;
    if (cached) { renderBarcodeOnline({ status: 'ok', product: cached, cached: true }); return; }
    box.innerHTML = '<p class="bc-msg">Looking up ' + v.code + '…</p>';
    OFF.lookup(v.code).then(function (res) {
      if (res.status === 'ok' && offCache) offCache.put(v.code, res.product);
      renderBarcodeOnline(res);
    });
  }

  function addBarcodeToToday(ev) {
    if (ev) ev.preventDefault();
    var box = $('#bcOnline');
    var card = box ? box.querySelector('.bc-card') : null;
    if (!card) return;
    var grams = Number(box.querySelector('#bcGrams') && box.querySelector('#bcGrams').value);
    var name = card.querySelector('.bc-name') ? card.querySelector('.bc-name').textContent : 'Product';
    if (!(grams > 0)) return;
    state.barcodeLogged = Array.isArray(state.barcodeLogged) ? state.barcodeLogged : [];
    state.barcodeLogged = state.barcodeLogged.slice(-30).concat([{ date: TODAY, name: name, grams: grams }]);
    save('barcode log');
    var note = box.querySelector('.bc-note');
    if (note) note.textContent = 'Added ' + name + ' · ' + grams + ' g to today';
  }

  function openCook(i) {
    var plan = F.planFor(TODAY, state.foodVariant, state.foodFridge, F.quickPicks(state.foodQuick, TODAY));
    var m = plan.meals[i];
    if (!m) return;
    if (cook.timer) { clearInterval(cook.timer); cook.timer = null; }
    cook.idx = i;
    cook.plan = plan;
    cook.total = m.minutes * 60;
    cook.left = cook.total;
    cook.running = false;
    cook.step = 0;
    cook.servings = m.servings || 1;
    $('#cookKicker').textContent = m.label + ' · ' + m.clock;
    $('#cookName').textContent = m.name;
    $('#cookMeta').textContent = m.kcal + ' kcal · ' + m.protein + ' g protein · ' + m.minutes + ' min';
    var cs = $('#cookSeason');
    if (!cs) {
      var meta = $('#cookMeta');
      if (meta && meta.parentNode) {
        cs = document.createElement('p');
        cs.id = 'cookSeason';
        cs.className = 'cook-season';
        meta.parentNode.insertBefore(cs, meta.nextSibling);
      }
    }
    if (cs) cs.textContent = F.seasonNote(m.id, TODAY).note;
    renderCook();
    var ck = $('#cook');
    ck.classList.add('open');
    ck.setAttribute('aria-hidden', 'false');
    $('#cookClose').focus();
  }

  function renderCook() {
    var m = cook.plan.meals[cook.idx];
    var frac = cook.total ? cook.left / cook.total : 0;
    $('#cookRing').style.strokeDashoffset = String(COOK_C * frac);
    $('#cookTime').textContent = cookFmt(cook.left);
    $('#cookStep').textContent = cook.left === 0 ? 'Time is up' : 'Step ' + (cook.step + 1) + ' of ' + m.steps.length;
    $('#cookText').textContent = cook.left === 0 ? 'Time is up — check it, then press Finish.' : m.steps[cook.step];
    $('#cookNext').textContent = cook.step === m.steps.length - 1 ? 'Finish' : 'Next step';
    var tbtn = $('#cookToggle');
    tbtn.textContent = cook.running ? 'Pause' : (cook.left === 0 ? 'Restart' : 'Start timer');
    tbtn.setAttribute('aria-pressed', cook.running ? 'true' : 'false');
    $('#cook').classList.toggle('done', cook.left === 0);
    var pips = '', s;
    for (s = 0; s < m.steps.length; s++) pips += '<i class="' + (s === cook.step ? 'on' : (s < cook.step ? 'done' : '')) + '"></i>';
    $('#cookPips').innerHTML = pips;
    renderCookIng(m);
  }

  function cookScaleQty(q, factor) {
    if (factor === 1) return q;
    return String(q).replace(/(\d+)\/(\d+)|(\d+(?:\.\d+)?)/, function (mt, a, b, c) {
      var v = a ? parseFloat(a) / parseFloat(b) : parseFloat(c);
      return String(Math.round(v * factor * 100) / 100);
    });
  }

  function renderCookIng(m) {
    var base = m.servings || 1;
    var n = cook.servings || base;
    var factor = n / base;
    var li = '';
    for (var i = 0; i < m.ingredients.length; i++) {
      li += '<li><span class="cook-ing-name">' + m.ingredients[i] + '</span><span class="cook-ing-qty">' + cookScaleQty(m.qty[i] || '', factor) + '</span></li>';
    }
    $('#cookIng').innerHTML = li;
    $('#cookServes').textContent = 'Serves ' + n;
    $('#cookMinus').disabled = n <= 1;
    $('#cookPlus').disabled = n >= 12;
  }

  function stepCookServings(delta) {
    var m = cook.plan && cook.plan.meals[cook.idx];
    if (!m) return;
    var base = m.servings || 1;
    var n = Math.max(1, Math.min(12, (cook.servings || base) + delta));
    if (n === cook.servings) return;
    cook.servings = n;
    renderCookIng(m);
  }

  function tickCook() {
    if (!cook.running) return;
    cook.left = Math.max(0, cook.left - 1);
    if (cook.left === 0) {
      cook.running = false;
      if (cook.timer) { clearInterval(cook.timer); cook.timer = null; }
    }
    renderCook();
  }

  function toggleCookTimer() {
    if (cook.running) {
      cook.running = false;
      if (cook.timer) { clearInterval(cook.timer); cook.timer = null; }
      renderCook();
      return;
    }
    if (cook.left === 0) cook.left = cook.total;
    cook.running = true;
    if (cook.timer) clearInterval(cook.timer);
    cook.timer = setInterval(tickCook, 1000);
    renderCook();
  }

  function nextCookStep() {
    var m = cook.plan.meals[cook.idx];
    if (cook.step >= m.steps.length - 1) {
      if (cook.timer) { clearInterval(cook.timer); cook.timer = null; }
      cook.running = false;
      closeCook();
      logCooked(m.id);
      var row = document.querySelector('.fc-meal[data-food-meal="' + cook.idx + '"]');
      if (row) row.focus();
      return;
    }
    cook.step += 1;
    renderCook();
  }

  function closeCook() {
    if (cook.timer) { clearInterval(cook.timer); cook.timer = null; }
    cook.running = false;
    var ck = $('#cook');
    ck.classList.remove('open');
    ck.setAttribute('aria-hidden', 'true');
  }


  /* ---------- AI subs: the local coach strip + Ask Dayward ---------- */
  var FOOD_TARGET = { kcal: 2100, protein: 110 };
  var MOVE_TARGET = 5;
  var COACH_AT = { move: 'move', suppsAM: 'hydra', screen: 'screen', study: 'study', suppsPM: 'money', sleep: 'sleep' };

  function avgOf(arr) {
    if (!arr || !arr.length) return null;
    return arr.reduce(function (a, b) { return a + b; }, 0) / arr.length;
  }

  function coachCtx() {
    var d = derive();
    var m = MOODS[state.mood];
    var plan = F.planFor(TODAY, state.foodVariant, state.foodFridge);
    var ret = S.retention(state.reviewLog);
    var topApp = demoOnly(SCREEN_APPS).slice().sort(function (a, b) { return b.min - a.min; })[0];
    var top = topFindings && topFindings[0];
    return {
      move: {
        done: d.moveDone, sessions: d.sessions, targetSessions: MOVE_TARGET,
        weekVolumeKg: d.weekVolume, prs: (state.medals || []).length
      },
      food: { kcal: plan.totals.kcal, targetKcal: FOOD_TARGET.kcal, protein: plan.totals.protein, targetProtein: FOOD_TARGET.protein },
      study: { due: d.studyLeft, retentionPct: ret ? ret.pct : null },
      sleep: {
        avgMin: avgOf(LAST7.map(function (x) { return x.sleepMin; })),
        targetMin: 450,
        lightAvgMin: avgOf(LAST7.map(function (x) { return x.lightMin; }))
      },
      screen: { usedMin: state.screenTodayMin, capMin: m.capMin, topApp: topApp ? topApp.name : null },
      mood: { weekAvg: avgOf(LAST7.map(function (x) { return x.mood; })), topMover: top ? top.outcomeName : null },
      money: null,
      weather: null,
      hydra: null
    };
  }

  function coachLine(host, topic, res, afterSel, cls) {
    if (!host) return;
    var line = host.querySelector('.coach-line[data-coach="' + topic + '"]');
    if (!res) { if (line) line.hidden = true; return; }
    if (!line) {
      line = document.createElement('span');
      line.className = 'coach-line' + (cls ? ' ' + cls : '');
      line.setAttribute('data-coach', topic);
      line.innerHTML = '<i class="cl-dot" aria-hidden="true"></i><span class="cl-text"></span>';
      var anchor = afterSel ? host.querySelector(afterSel) : null;
      if (anchor && anchor.parentNode === host) host.insertBefore(line, anchor.nextSibling);
      else host.appendChild(line);
    }
    line.hidden = false;
    line.setAttribute('data-tone', res.tone);
    var txt = line.querySelector('.cl-text');
    if (txt) txt.textContent = res.text;
  }

  function renderCoach() {
    if (!C) return;
    var ctx = coachCtx();
    $$('.station').forEach(function (st) {
      var topic = COACH_AT[st.getAttribute('data-key')];
      if (!topic) return;
      var fn = C[topic + 'Coach'];
      var res = fn ? fn(ctx[topic]) : null;
      var old = st.querySelector('.coach-line');
      if (!res) { if (old) old.hidden = true; return; }
      var el = old;
      if (!el) {
        el = document.createElement('span');
        el.className = 'coach-line';
        el.setAttribute('data-coach', topic);
        el.innerHTML = '<i class="cl-dot" aria-hidden="true"></i><span class="cl-text"></span>';
        var card = st.querySelector('.st-card');
        if (card && card.nextSibling) st.insertBefore(el, card.nextSibling);
        else st.appendChild(el);
      }
      el.hidden = false;
      el.setAttribute('data-tone', res.tone);
      var t = el.querySelector('.cl-text');
      if (t) t.textContent = res.text;
    });
    coachLine(document.querySelector('.screen[data-screen="today"] .mood'), 'mood', C.moodCoach(ctx.mood), '.readout');
    coachLine(document.querySelector('.food-card'), 'food', C.foodCoach(ctx.food), '.fc-split');
    var chip = $('#askChipEnergy');
    if (chip) {
      var score = C.energyScore(ctx);
      var q = 'Why is my energy ' + (score == null ? 59 : score) + '?';
      chip.textContent = q;
      chip.setAttribute('data-ask', q);
    }
  }

  /* ---------- per-station coach tips: one rotating tip per station, opened from its Dayline time ---------- */
  var tipKey = null;
  var tipStep = 0;
  var tipRefocus = null;

  function renderStationTips() {
    if (!C || !C.tipFor) return;
    $$('#dayline .station .st-tip').forEach(function (btn) {
      var key = btn.getAttribute('data-tip');
      var tip = C.tipFor(key, TODAY);
      btn.classList.toggle('no-tip', !tip);
      btn.disabled = !tip;
      btn.setAttribute('tabindex', tip ? '0' : '-1');
      if (!tip) return;
      var title = $('[data-f="title"]', btn.closest('.station'));
      btn.setAttribute('aria-label', 'Coach tip for ' + (title && title.textContent ? title.textContent : tip.label) + ', tip ' + (tip.index + 1) + ' of ' + tip.count);
    });
  }

  function paintTipSheet(tip, station) {
    var panel = $('#tipPanel');
    if (!panel || !tip || !station) return;
    panel.setAttribute('data-area', station.getAttribute('data-area') || 'move');
    $('#tipKicker').textContent = 'Coach tip · ' + tip.label;
    var title = $('[data-f="title"]', station);
    $('#tipTitle').textContent = title && title.textContent ? title.textContent : tip.label;
    $('#tipText').textContent = tip.text;
    $('#tipCount').textContent = 'Tip ' + (tip.index + 1) + ' of ' + tip.count + ' · rotates daily';
  }

  function tipTick() {
    if (!soundOn() || (mqReduce && mqReduce.matches)) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    playTick(ctx, ctx.currentTime + 0.002, SND.tickFreq(0));
  }

  function openTip(key, trigger) {
    if (!C || !C.tipFor) return;
    var tip = C.tipFor(key, TODAY);
    var station = $('#dayline .station[data-key="' + key + '"]');
    if (!tip || !station) return;
    tipKey = key; tipStep = 0;
    paintTipSheet(tip, station);
    var el = $('#tipSheet');
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    tipRefocus = trigger || null;
    if ($('#tipClose')) $('#tipClose').focus();
    tipTick();
  }

  function closeTip() {
    var el = $('#tipSheet');
    if (!el || !el.classList.contains('open')) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (tipRefocus && document.body.contains(tipRefocus) && tipRefocus.focus) tipRefocus.focus();
    tipRefocus = null;
    tipKey = null;
  }

  function nextTip() {
    if (!tipKey || !C || !C.tipFor) return;
    tipStep += 1;
    var tip = C.tipFor(tipKey, TODAY, tipStep);
    var station = $('#dayline .station[data-key="' + tipKey + '"]');
    if (tip && station) paintTipSheet(tip, station);
    tipTick();
  }

  function askReply(question) {
    var res = ASK.answer(question, askContext());
    if (res.fallback && res.reason !== 'empty') {
      var c = C.route(question, coachCtx());
      if (c && c.topic && c.topic !== 'unknown' && c.topic !== 'empty' && c.text) {
        return { intent: c.topic, text: c.text, tone: c.tone || 'nudge', fallback: false, reason: null, confidence: 1, nearest: null, boundary: null, examples: [] };
      }
    }
    return res;
  }

  function askTick() {
    if (!soundOn() || (mqReduce && mqReduce.matches)) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    playTick(ctx, ctx.currentTime, 1380);
  }

  function askReset() {
    var log = $('#askLog');
    if (log) log.innerHTML = '';
    var res = ASK.answer('', askContext());
    askAddBubble('bot', res.text);
    renderAskChips(res.examples);
    var bound = $('#askBoundary');
    if (bound) bound.textContent = res.boundary || ASK.BOUNDARY_SHORT;
  }

  function openAsk() {
    var el = $('#ask');
    if (!el) return;
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    askReset();
    var inp = $('#askInput');
    if (inp) inp.focus();
  }

  function closeAsk() {
    var el = $('#ask');
    if (!el) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
  }

  function renderAiKey() {
    var inp = $('#aiKeyInput');
    var st = $('#aiKeyStatus');
    if (inp && document.activeElement !== inp) inp.value = state.aiKey || '';
    if (st) st.textContent = state.aiKey ? 'Key saved on this device only · never sent anywhere' : 'No key saved · local coach works without one';
  }

  var daylineEl = $('#dayline');
  if (daylineEl) daylineEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest('.st-tip[data-tip]');
    if (!btn || btn.disabled) return;
    openTip(btn.getAttribute('data-tip'), btn);
  });
  var tipScrimEl = $('#tipScrim'); if (tipScrimEl) tipScrimEl.addEventListener('click', closeTip);
  var tipCloseEl = $('#tipClose'); if (tipCloseEl) tipCloseEl.addEventListener('click', closeTip);
  var tipNextEl = $('#tipNext'); if (tipNextEl) tipNextEl.addEventListener('click', nextTip);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && $('#tipSheet') && $('#tipSheet').classList.contains('open')) closeTip();
  });

  $('#askBtn').addEventListener('click', openAsk);
  $('#askClose').addEventListener('click', closeAsk);
  $('#askBackdrop').addEventListener('click', closeAsk);
  $('#askChips').addEventListener('click', function (ev) {
    var chip = ev.target.closest('[data-ask]');
    if (chip) askSend(chip.getAttribute('data-ask'));
  });
  $('#askLog').addEventListener('click', function (ev) {
    var chip = ev.target.closest('[data-ask]');
    if (chip) askSend(chip.getAttribute('data-ask'));
  });
  $('#askForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var inp = $('#askInput');
    if (!inp) return;
    if (!String(inp.value || '').trim()) { inp.focus(); return; }
    var q = inp.value;
    inp.value = '';
    askSend(q);
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var el = $('#ask');
    if (el && el.classList.contains('open')) closeAsk();
  });
  $('#aiKeyInput').addEventListener('input', function () {
    state.aiKey = String(this.value || '').trim().slice(0, 120);
    save('ai key');
    renderAiKey();
  });
  $('#aiKeyClear').addEventListener('click', function () {
    state.aiKey = '';
    var inp = $('#aiKeyInput');
    if (inp) inp.value = '';
    save('ai key cleared');
    renderAiKey();
  });

  function briefText(d) {
    var m = d.m;
    var cy = currentLang() === 'cy';
    var moveTxt = (state.movePick && (state.mood === 'steady' || state.mood === 'bright')) ? state.movePick : m.moveTitle;
    if (cy && OB_MOVE_KEY[moveTxt]) moveTxt = I18n.t(OB_MOVE_KEY[moveTxt], 'cy');
    var s1 = cy
      ? ('Cwsg ' + fmtMin(TODAY_DATA.sleepMin) + ', ' + TODAY_DATA.wakeups + ' ddihun.')
      : ('Slept ' + fmtMin(TODAY_DATA.sleepMin) + ', ' + TODAY_DATA.wakeups + ' wake-ups.');
    var s2 = (cy ? I18n.t('mood.' + state.mood, 'cy') : m.label) + ': ' + moveTxt + (cy ? ', sgrin i ffwrdd ' : ', screens off ') + m.curfew + '.';
    var left = [];
    BRIEF_ORDER.forEach(function (row) {
      if (briefDone(d, row[0])) return;
      if (row[0] === 'study') left.push(cy ? (d.studyLeft + ' cerdyn') : (d.studyLeft + (d.studyLeft === 1 ? ' card' : ' cards')));
      else left.push(cy ? I18n.t('brief.' + row[0], 'cy') : BRIEF_NAMES[row[0]]);
    });
    var s3 = left.length ? ((cy ? 'Ar ôl: ' : 'Left: ') + left.join(', ') + '.') : (cy ? I18n.t('brief.allDone', 'cy') : 'All six stations done.');
    return s1 + ' ' + s2 + ' ' + s3;
  }


  /* ---------- reminders: the day's schedule, derived from the live station times ---------- */
  function reminderNowMin() {
    var d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }

  function remDayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function reminderInput() {
    var stations = [];
    $$('.station').forEach(function (st) {
      var timeEl = st.querySelector('[data-f="time"]');
      var titleEl = st.querySelector('[data-f="title"]');
      var detailEl = st.querySelector('[data-f="detail"]');
      if (!timeEl || !titleEl) return;
      stations.push({
        key: st.getAttribute('data-key'),
        area: st.getAttribute('data-area'),
        time: (timeEl.textContent || '').trim(),
        title: (titleEl.textContent || '').trim(),
        detail: (detailEl && detailEl.textContent || '').trim(),
        done: st.getAttribute('data-done') === 'true'
      });
    });
    var m = MOODS[state.mood] || {};
    var snoozes = null;
    if (state.remSnooze && state.remSnooze.day === remDayKey() && state.remSnooze.id != null) {
      snoozes = {};
      snoozes[state.remSnooze.id] = state.remSnooze.min;
    }
    return {
      stations: stations,
      plan: { curfew: m.curfew, magnesium: m.magnesium, lights: m.lights, wind: m.wind },
      sleepPlan: state.sleepPlan,
      focus: state.focus,
      snoozes: snoozes,
      repeats: state.remRepeat || null,
      nowMin: reminderNowMin()
    };
  }

  function reminderRow(r) {
    var cls = 'rem-row' + (r.past ? ' past' : '') + (r.isNext ? ' next' : '');
    var go = r.area ? ' data-rem-go="' + r.area + '"' : '';
    var gap = r.isNext ? 'Next' : (r.past ? '' : RM.gapText(r.gap));
    var detail = (r.detail || (r.kind === 'plan' ? "From today's plan" : '')) + (r.snoozed ? ' · Snoozed' : '') + (r.repeat ? ' · Daily' : '');
    return '<li class="' + cls + '" data-area="' + r.area + '">' +
      '<span class="rem-time">' + r.time + '</span>' +
      '<span class="rem-rail" aria-hidden="true"><span class="rem-node"></span></span>' +
      '<button class="rem-body" type="button"' + go + '>' +
        '<span class="rem-title">' + r.title + '</span>' +
        '<span class="rem-detail">' + detail + '</span>' +
      '</button>' +
      '<span class="rem-gap">' + gap + '</span>' +
    '</li>';
  }

  function renderReminders() {
    if (!RM) return;
    var host = $('#remList');
    if (!host) return;
    var sched = RM.buildSchedule(reminderInput());
    var hero = $('#remHero'), empty = $('#remEmpty'), meta = $('#remMeta');
    if (sched.empty) {
      hero.hidden = true;
      empty.hidden = false;
      host.innerHTML = '';
      if (meta) meta.textContent = 'No stations set';
      renderReminderNotify();
      scheduleReminderNotification();
      return;
    }
    hero.hidden = false;
    empty.hidden = true;
    var timeEl = $('#remNextTime'), titleEl = $('#remNextTitle'), subEl = $('#remNextSub'), kicker = $('#remNextKicker');
    if (sched.next) {
      kicker.textContent = 'Next reminder';
      timeEl.textContent = sched.next.time;
      titleEl.textContent = sched.next.title;
      subEl.textContent = RM.gapText(sched.next.gap) + (sched.next.detail ? ' · ' + sched.next.detail : '');
    } else {
      kicker.textContent = 'Done for today';
      timeEl.textContent = sched.reminders[0].time;
      titleEl.textContent = 'Nothing left today';
      subEl.textContent = 'First one tomorrow at ' + sched.reminders[0].time;
    }
    host.innerHTML = sched.reminders.map(reminderRow).join('');
    if (meta) meta.textContent = sched.done + ' of ' + sched.total + ' done · now ' + sched.nowTime;
    var act = $('#remActions');
    if (act) act.hidden = !sched.next;
    var rep = $('#remRepeat');
    if (rep) {
      var isRep = !!(sched.next && state.remRepeat && state.remRepeat[sched.next.id]);
      rep.setAttribute('aria-pressed', isRep ? 'true' : 'false');
      rep.textContent = isRep ? 'Repeats daily' : 'Repeat daily';
    }
    renderReminderNotify();
    scheduleReminderNotification();
  }

  var NT = window.DaywardNotify;
  var remNotifyTimer = null;

  function reminderNotifyState() {
    var supported = typeof window !== 'undefined' && typeof window.Notification !== 'undefined';
    var perm = supported ? window.Notification.permission : '';
    return NT ? NT.permission({ supported: supported, permission: perm }) : 'unsupported';
  }

  function renderReminderNotify() {
    var btn = $('#remNotify');
    if (!btn || !NT) return;
    var st = reminderNotifyState();
    var on = state.reminderNotify === true && st === 'granted';
    btn.textContent = on ? 'Notifications on' : NT.permissionLabel(st);
    btn.setAttribute('data-state', st);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.disabled = st === 'denied' || st === 'unsupported';
  }

  function scheduleReminderNotification() {
    if (remNotifyTimer) { clearTimeout(remNotifyTimer); remNotifyTimer = null; }
    if (!NT || !RM) return;
    if (!NT.canFire(reminderNotifyState(), state.reminderNotify)) return;
    var p = NT.plan(RM.buildSchedule(reminderInput()), reminderNowMin(), null);
    if (!p || p.waitMin > 24 * 60) return;
    var fire = function () {
      remNotifyTimer = null;
      var n = NT.build(p.next);
      NT.safe(function () { return new Notification(n.title, { body: n.body, tag: n.tag }); });
      renderReminderNotify();
    };
    remNotifyTimer = setTimeout(fire, Math.max(1000, p.waitMin * 60000));
  }

  window.addEventListener('load', function () {
    if (location.hash === '#reminders') openReminders();
  });

  var remTick = null;
  function stopReminderTick() {
    if (remTick) { clearInterval(remTick); remTick = null; }
  }
  function openReminders() {
    renderReminders();
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'reminders'); });
    $('#nav').classList.add('hidden');
    $('#nav').inert = true;
    var scr = $('.screen[data-screen="reminders"]');
    if (scr) scr.scrollTop = 0;
    var back = $('#closeReminders');
    if (back) back.focus();
    stopReminderTick();
    remTick = setInterval(function () {
      var active = $('.screen.active');
      if (active && active.getAttribute('data-screen') === 'reminders') renderReminders();
      else stopReminderTick();
    }, 30000);
  }

  function closeReminders() { stopReminderTick(); setTab('today'); }


  function renderTodayDigest(d, m) {
    var host = $('#todayDigest');
    var textEl = $('#digestText');
    if (!host || !textEl || !DG) return;
    if (!DG.digestModel) {
      textEl.textContent = DG.todayDigest(state, DEMO, { studyLeft: d.studyLeft, m: m, lang: currentLang() });
      return;
    }
    var model = DG.digestModel(state, DEMO, { studyLeft: d.studyLeft, m: m, lang: currentLang() });
    host.setAttribute('title', model.why);
    if (model.next && model.next.screen) {
      textEl.innerHTML = '';
      textEl.appendChild(document.createTextNode(model.before));
      var go = document.createElement('button');
      go.type = 'button';
      go.className = 'dg-next';
      go.setAttribute('data-digest-go', model.next.screen);
      go.setAttribute('aria-label', model.next.phrase + ' \u2014 open ' + model.next.name);
      go.textContent = model.next.phrase;
      textEl.appendChild(go);
      textEl.appendChild(document.createTextNode(model.after));
    } else {
      textEl.textContent = model.text;
    }
  }

  /* wx:job2 — hourly forecast strip on Today (next hours from now) */
  function renderWxHourly() {
    var WX = window.DaywardWeather;
    var HW = window.DaywardWeatherHourly;
    var row = $('#wxJob2Row'), line = $('#wxJob2Line');
    if (!WX || !HW || !row) return;
    var list = HW.nextHours(WX.hours, WX.nowHour, 7);
    var fracs = HW.rainFracs(list);
    var parts = [], html = '';
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      var mm = h.rain ? (Math.round(h.rain * 10) / 10) + ' mm rain' : 'no rain';
      parts.push((h.now ? 'now' : HW.clockLabel(h.h)) + ' ' + h.t + ' degrees, ' + mm);
      html += '<li class="wxh-col' + (h.now ? ' now' : '') + '">' +
        '<span class="wxh-h">' + HW.hourLabel(h) + '</span>' +
        '<b class="wxh-t">' + h.t + '&deg;</b>' +
        '<span class="wxh-bar' + (h.rain ? '' : ' dry') + '"><i style="height:' + Math.round(fracs[i] * 100) + '%"></i></span>' +
        '</li>';
    }
    row.innerHTML = html;
    row.setAttribute('aria-label', 'Hourly forecast, sample: ' + parts.join('; ') + '.');
    if (line) line.textContent = HW.rainLine(list);
  }

  /* wx:job3 — what to wear: one plain line from the sample weather */
  function renderWxJob3() {
    var el = $('#wxJob3Wear');
    if (!el) return;
    var wx = window.DaywardWeather, wear = window.DaywardWeatherWear;
    if (!wx || !wear) { el.hidden = true; return; }
    var w = wear.wear(wx);
    var txt = $('#wxJob3Text'), use = $('#wxJob3Use');
    if (txt) txt.textContent = w.text;
    if (use) use.setAttribute('href', '#' + w.icon);
    el.setAttribute('aria-label', 'What to wear: ' + w.text + ' · ' + wx.SAMPLE_NOTE);
  }

  /* wx:job4 — sunrise/sunset line on Today; maths in src/lib/weather-sun.js */
  function renderWxJob4() {
    var wx = window.DaywardWeather, WS = window.DaywardWeatherSun;
    var root = document.getElementById('wxJob4');
    if (!wx || !WS || !root) return;
    var c = WS.copy(wx);
    var put = function (id, text) { var el = document.getElementById(id); if (el) el.textContent = text; };
    put('wxJob4Rise', c.rise);
    put('wxJob4Set', c.set);
    put('wxJob4Daylight', c.daylight);
    put('wxJob4Count', c.countdown);
    var dot = document.getElementById('wxJob4Dot');
    if (dot) {
      var f = WS.dayFrac(wx);
      dot.setAttribute('cx', (22 - 19 * Math.cos(Math.PI * f)).toFixed(1));
      dot.setAttribute('cy', (14 - 10 * Math.sin(Math.PI * f)).toFixed(1));
    }
    root.setAttribute('aria-label', 'Sunrise ' + c.rise + ', sunset ' + c.set + ', ' + c.daylight + '. ' + c.countdown + '. Sample weather.');
  }

  function renderToday() {
    var d = derive(), m = d.m;
    var cy = currentLang() === 'cy';
    var screenDetail = d.remaining >= 0
      ? ((cy ? 'Terfyn ' : 'Cap ') + m.capLabel + ' · ' + d.remaining + 'm ' + (cy ? 'ar ôl' : 'left'))
      : (Math.abs(d.remaining) + 'm ' + (cy ? 'dros derfyn ' : 'over ') + m.capLabel + (cy ? '' : ' cap'));
    var exDone = state.exercises.filter(Boolean).length;
    var suppsTaken = (state.supps[0] ? 1 : 0) + (state.supps[1] ? 1 : 0);
    var moveMinM = /(\d+)\s*min/.exec(m.moveDetail || '');
    var sleepGoalMin = 450;
    if (state.sleepPlan && isFinite(state.sleepPlan.wakeMin) && isFinite(state.sleepPlan.bedtimeMin)) {
      sleepGoalMin = ((state.sleepPlan.wakeMin - state.sleepPlan.bedtimeMin + 1440) % 1440) || 450;
    }
    var doseFor = {
      move: moveMinM ? (moveMinM[1] + ' min') : '',
      suppsAM: '2 to take',
      screen: 'cap ' + m.capLabel,
      study: d.studyLeft ? (d.studyLeft + ' ' + I18n.t(d.studyLeft === 1 ? 'station.cardDue' : 'station.cardsDue', currentLang())) : '',
      suppsPM: '1 to take',
      sleep: fmtMin(sleepGoalMin)
    };
    var stations = {
      move: { done: d.moveDone, title: d.moveTitle, detail: d.moveDone ? m.moveDetail : (exDone + (cy ? ' o ' + D.exercises.length + ' ymarferiad' : ' of ' + D.exercises.length + ' exercises')) },
      suppsAM: { done: d.suppsAM, title: D.supps.length ? 'Creatine + D3' : 'Morning supplements', detail: D.supps.length ? (cy ? ((d.suppsAM ? 2 : suppsTaken) + " o 2 wedi'u cymryd") : (d.suppsAM ? '2 of 2 taken' : (suppsTaken + ' of 2 taken'))) : 'Nothing logged yet' },
      screen: { done: state.screenLogged, title: fmtMin(state.screenTodayMin) + (cy ? ' hyd yma' : ' so far'), detail: screenDetail },
      suppsPM: { done: d.suppsPM, title: D.supps.length ? 'Magnesium 300mg' : 'Evening supplements', detail: D.supps.length ? (cy ? (d.suppsPM ? 'Wedi cymryd' : 'Dos yr hwyr') : (d.suppsPM ? 'Taken' : 'Evening dose')) : 'Nothing logged yet' },
      sleep: { done: d.sleepDone, title: I18n.t('station.lightsOut', currentLang()), detail: d.sleepDone ? (cy ? "Ymlacio'n barod" : 'Wind-down done') :(fmtMin(TODAY_DATA.sleepMin) + ' ' + I18n.t('station.lastNight', currentLang())) },
        study: {
          done: d.studyDone,
          title: d.studyLeft ? (d.studyLeft + ' ' + I18n.t(d.studyLeft === 1 ? 'station.cardDue' : 'station.cardsDue', currentLang())) : I18n.t('station.allCaughtUp', currentLang()),
          detail: d.studyLeft ? ((cy ? 'Adolygu · ' : 'Revise · ') + state.decks.length + (cy ? ' dec' : ' decks')) : ((cy ? 'Nesaf ' : 'Next due ') + fmtDateShort(S.nextDue(state.decks, TODAY) || TODAY))
        }
      };
    var done = 0;
    $$('.station').forEach(function (st) {
      var key = st.getAttribute('data-key');
      var info = stations[key];
      if (!info) return;
      st.setAttribute('data-done', info.done ? 'true' : 'false');
      var t = $('[data-f="title"]', st), de = $('[data-f="detail"]', st), dose = $('[data-f="dose"]', st);
      if (t) t.textContent = info.title;
      if (de) de.textContent = info.detail;
      if (dose) dose.textContent = doseFor[key] || '';
      if (info.done) done++;
    });
    var pmTime = $('.station[data-key="suppsPM"] [data-f="time"]');
    if (pmTime) pmTime.textContent = m.magnesium;
    var sleepTime = $('.station[data-key="sleep"] [data-f="time"]');
    if (sleepTime) sleepTime.textContent = m.lights;
    var rp = R.overall(state.routines);
    $('#doneCount').textContent = currentLang() === 'cy'
      ? (done + rp.done) + ' o ' + (5 + rp.total) + " wedi'u gwneud"
      : (done + rp.done) + ' of ' + (5 + rp.total) + ' done';
    renderTodayDigest(d, m);
    renderNoteAffordance();
    renderWxHourly(); /* wx:job2 */
    renderWxJob3(); /* wx:job3 */
    renderWxJob4(); /* wx:job4 */
    renderTodayHealth();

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
      var nodes = $('.station .node', dl);
      var nowNode = $('.station.now .node', dl);
      if (nodes.length > 2 && nowNode) {
        var dlRect = dl.getBoundingClientRect();
        var firstRect = nodes[0].getBoundingClientRect();
        var nowRect = nowNode.getBoundingClientRect();
        var firstCenter = firstRect.top + firstRect.height / 2;
        var nowCenter = nowRect.top + nowRect.height / 2;
        trav.style.top = (firstCenter - dlRect.top - 3.5) + 'px';
        trav.style.setProperty('--travel', Math.max(0, nowCenter - firstCenter).toFixed(1) + 'px');
      }
    }
    var bt = briefNextTab(d);
    var btLab = tabLabel(bt.tab, bt.label);
    $('#rtText').textContent = briefText(d);
    $('#rtGo').textContent = btLab;
    $('#readout').setAttribute('aria-label', (cy ? 'Crynodeb y dydd: ' : 'Day brief: ') + briefText(d) + (cy ? ' Agor ' : ' Open ') + btLab + '.');
    if (fMood) {
      $('#todayInsight').innerHTM
      $('#todayInsight').innerHTML = cy
        ? 'Boreau\'r ymarfer: hwyl <b>' + fMood.effect.aMean + '</b> vs <b>' + fMood.effect.bMean + '</b> · ' + fMood.sampleSize + ' diwrnod'
        : 'Mornings you train: mood <b>' + fMood.effect.aMean + '</b> vs <b>' + fMood.effect.bMean + '</b> · ' + fMood.sampleSize + ' days';
    }
    var lightLine = $('#todayLightLine');
    if (lightLine) {
      var sunOut = TODAY_DATA.lightMin >= D.LIGHT_BEFORE10_MIN;
      lightLine.style.display = sunOut ? '' : 'none';
      if (sunOut && fLight) {
        $('#todayLightInsight').innerHTML = cy
          ? 'Golau cyn 10:00 → <b>' + Math.round(fLight.effect.bMean - fLight.effect.aMean) + 'm yn gynt</b> i gysgu · ' + fLight.sampleSize + ' diwrnod'
          : 'Light before 10:00 → <b>' + Math.round(fLight.effect.bMean - fLight.effect.aMean) + 'm earlier</b> asleep · ' + fLight.sampleSize + ' days';
      }
    }
    renderStationTips();
    renderDayPlan();
  }

  var DP_LABEL = { move: '', suppsAM: 'morning pack', screen: 'screen check', study: 'study block', suppsPM: 'evening pack', sleep: 'wind-down' };

  /* ---------- the day arc, the one contextual nudge and the one-tap chip ----------
     Everything is read back off the six mounted stations, so the arc, the nudge and the
     chip can never disagree with the list above them. */
  function dayPlanList() {
    var out = [];
    $$('#dayline .station').forEach(function (st) {
      var key = st.getAttribute('data-key');
      var timeEl = st.querySelector('[data-f="time"]');
      var titleEl = st.querySelector('[data-f="title"]');
      var title = titleEl ? (titleEl.textContent || '').trim() : '';
      out.push({
        key: key,
        area: st.getAttribute('data-area') || '',
        time: timeEl ? (timeEl.textContent || '').trim() : '',
        title: title,
        label: DP_LABEL[key] || title,
        done: st.getAttribute('data-done') === 'true'
      });
    });
    return out;
  }

  function renderDayPlan() {
    var DP = window.DaywardDayPlan;
    if (!DP) return;
    var list = dayPlanList();
    var host = $('#dayArc');
    if (host) {
      var wpx = Math.max(240, Math.round(host.clientWidth || 300));
      var a = DP.arc(list, { nowMin: NOW_MIN, w: wpx });
      if (!a.ok) {
        host.hidden = true;
        host.innerHTML = '';
      } else {
        host.hidden = false;
        host.innerHTML = '<svg viewBox="0 0 ' + a.w + ' ' + a.h + '" width="100%" height="' + a.h + '" aria-hidden="true" focusable="false">' +
          '<line class="arc-base" x1="' + a.base.x1 + '" y1="' + a.base.y + '" x2="' + a.base.x2 + '" y2="' + a.base.y + '"/>' +
          '<path class="arc-line" d="' + a.path + '"/>' +
          (a.now ? '<circle class="arc-now" cx="' + a.now.x.toFixed(1) + '" cy="' + a.now.y.toFixed(1) + '" r="4"/>' : '') +
          a.dots.map(function (d) {
            return '<circle class="arc-dot' + (d.done ? ' on' : '') + '" data-area="' + d.area + '" cx="' + d.x.toFixed(1) + '" cy="' + d.y.toFixed(1) + '" r="' + (d.done ? 3.6 : 3) + '"/>';
          }).join('') +
        '</svg>';
      }
    }
    var nEl = $('#dayNudge');
    if (nEl) {
      var todayEvents = (Array.isArray(state.events) ? state.events : []).filter(function (e) { return e && e.date === TODAY; });
      var n = DP.nudge(list, { nowMin: NOW_MIN, events: todayEvents });
      if (n) { nEl.textContent = n.text; nEl.hidden = false; }
      else { nEl.textContent = ''; nEl.hidden = true; }
    }
    var chipEl = $('#planChip');
    if (chipEl) {
      var c = DP.chip(list);
      if (c) {
        chipEl.hidden = false;
        chipEl.textContent = c.text + ' \u2191';
        chipEl.setAttribute('data-chip-key', c.key);
        chipEl.setAttribute('aria-label', c.text + ' \u2014 mark it done');
      } else {
        chipEl.hidden = true;
        chipEl.textContent = '';
        chipEl.removeAttribute('data-chip-key');
      }
    }
  }

  var planChipEl = $('#planChip');
  if (planChipEl) planChipEl.addEventListener('click', function () {
    var key = planChipEl.getAttribute('data-chip-key');
    if (key) toggleStation(key);
  });

  /* morning-light reminder: the Screen station is in its morning state until its check is ticked
     and no morning light is logged; while it is, the nudge fires on Today. */
  function screenMorning() {
    return !state.screenLogged && !state.light;
  }

  function renderNudge() {
    var el = $('#lightNudge');
    if (!el) return;
    var active = $('.screen.active');
    var onToday = !!active && active.getAttribute('data-screen') === 'today';
    var show = onToday && screenMorning();
    el.classList.toggle('show', show);
    el.setAttribute('aria-hidden', show ? 'false' : 'true');
    el.tabIndex = show ? 0 : -1;
    $('#nudgeSub').textContent = (fLight && fLight.effect) ? ('Sun is out · ' + TODAY_DATA.lightMin + 'm · ' + Math.round(fLight.effect.bMean - fLight.effect.aMean) + 'm earlier to sleep') : 'Log morning light to see the effect';
  }


  /* ---------- hydration: the water glass ---------- */
  function renderWater() {
    var week = state.water, todayMl = week[6], t = W.TARGET;
    var water = $('#wtWater');
    if (!water) return;
    var f = W.frac(todayMl, t);
    water.style.transform = 'translateY(' + (58 * (1 - f)).toFixed(1) + 'px)';
    $('#waterLeft').textContent = W.leftLabel(todayMl, t);
    $('#waterTarget').textContent = W.fmtL(t) + ' target';
    var bars = $('#waterBars');
    bars.innerHTML = week.map(function (ml, i) {
      var h = Math.max(2, Math.round(W.frac(ml, t) * 18));
      return '<span class="wt-bar' + (i === 6 ? ' today' : '') + '" style="height:' + h + 'px" title="' + W.fmtL(ml) + '"></span>';
    }).join('');
    $('#waterCard').classList.toggle('done', todayMl >= t);
  }

  function logWater(ml) {
    state.water = state.water.slice();
    state.water[6] = W.add(state.water[6], ml);
    save();
    renderWater();
  }



  /* ---------- quiet hour: ten minutes, no numbers ---------- */
  var QUIET_MS = 10 * 60 * 1000;
  var QUIET_LINES = [
    'Just breathe. Nothing to fix.',
    'Let the day wait.',
    'Nothing to check. Nowhere to be.',
    'One slow breath, then another.'
  ];
  var quietTick = null, quietLineTimer = null, quietStart = 0, quietEnded = false;

  function setQuietLine(i) {
    var el = $('#qLine');
    if (el) el.textContent = QUIET_LINES[i % QUIET_LINES.length];
  }

  function openQuiet() {
    var ov = $('#quiet');
    if (!ov) return;
    quietEnded = false;
    quietStart = Date.now();
    $('#quietDone').hidden = true;
    $('#quietExit').hidden = false;
    $('.q-stage').hidden = false;
    ov.classList.add('open');
    ov.setAttribute('aria-hidden', 'false');
    setQuietLine(0);
    var li = 0;
    quietLineTimer = setInterval(function () { li++; setQuietLine(li); }, 45000);
    quietTick = setInterval(function () {
      if (!quietEnded && Date.now() - quietStart >= QUIET_MS) finishQuiet();
    }, 500);
  }

  function finishQuiet() {
    quietEnded = true;
    clearInterval(quietTick); quietTick = null;
    clearInterval(quietLineTimer); quietLineTimer = null;
    state.quietMin = (state.quietMin || 0) + Math.round(QUIET_MS / 60000);
    save();
    $('.q-stage').hidden = true;
    $('#quietExit').hidden = true;
    $('#quietDone').hidden = false;
  }

  function closeQuiet() {
    clearInterval(quietTick); quietTick = null;
    clearInterval(quietLineTimer); quietLineTimer = null;
    var ov = $('#quiet');
    if (!ov) return;
    ov.classList.remove('open');
    ov.setAttribute('aria-hidden', 'true');
  }

  var quietBtnEl = $('#quietBtn'); if (quietBtnEl) quietBtnEl.addEventListener('click', openQuiet);
  var quietExitEl = $('#quietExit'); if (quietExitEl) quietExitEl.addEventListener('click', closeQuiet);
  var quietBackEl = $('#quietBack'); if (quietBackEl) quietBackEl.addEventListener('click', closeQuiet);


  /* ---------- hydration: the water glass ---------- */
  function renderWater() {
    var week = state.water, todayMl = week[6], t = W.TARGET;
    var water = $('#wtWater');
    if (!water) return;
    var f = W.frac(todayMl, t);
    water.style.transform = 'translateY(' + (58 * (1 - f)).toFixed(1) + 'px)';
    $('#waterLeft').textContent = W.leftLabel(todayMl, t);
    $('#waterTarget').textContent = W.fmtL(t) + ' target';
    var bars = $('#waterBars');
    bars.innerHTML = week.map(function (ml, i) {
      var h = Math.max(2, Math.round(W.frac(ml, t) * 18));
      return '<span class="wt-bar' + (i === 6 ? ' today' : '') + '" style="height:' + h + 'px" title="' + W.fmtL(ml) + '"></span>';
    }).join('');
    $('#waterCard').classList.toggle('done', todayMl >= t);
  }

  function logWater(ml) {
    state.water = state.water.slice();
    state.water[6] = W.add(state.water[6], ml);
    save();
    renderWater();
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
      if (v > 0) cls += (opts.over && opts.over(v)) ? ' over' : ((opts.off && opts.off(v)) ? '' : ' on');
      var html = '<div class="bar-track">';
      if (opts.capPct) html += '<span class="bar-cap" style="bottom:' + opts.capPct + '%"></span>';
      if (v > 0) html += '<div class="' + cls + '" style="height:' + pct + '%"></div>';
      else html += '<div class="bar" style="height:3px"></div>';
      html += '</div><span class="bar-day">' + opts.labels[i] + '</span>';
      col.innerHTML = html;
      el.appendChild(col);
    });
  }

  function fmtRunTime(sec) {
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function parseRunTime(input) {
    var m = String(input || '').trim().match(/^(\d{1,2}):([0-5]\d)$/);
    return m ? (+m[1]) * 60 + (+m[2]) : null;
  }
  function fmtTestDate(iso) {
    return fmtDateShort(iso) + ' ' + iso.slice(0, 4);
  }
  function daysUntilTest(iso) {
    var a = D.TODAY.split('-').map(Number), b = iso.split('-').map(Number);
    return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 86400000);
  }
  function testTargets() {
    var best = { benchKg: 0, squatKg: 0, runSec: 0, benchDate: '', squatDate: '', runDate: '' };
    (D.testHistory || []).forEach(function (t) {
      if (t.bench5rmKg > best.benchKg) { best.benchKg = t.bench5rmKg; best.benchDate = t.date; }
      if (t.squat5rmKg > best.squatKg) { best.squatKg = t.squat5rmKg; best.squatDate = t.date; }
      if (!best.runSec || t.run5kSec < best.runSec) { best.runSec = t.run5kSec; best.runDate = t.date; }
    });
    return best;
  }
  function medalFor(result, target) {
    var beat = [result.benchKg > target.benchKg, result.squatKg > target.squatKg, result.runSec < target.runSec];
    var n = beat.filter(Boolean).length;
    var keys = ['finisher', 'bronze', 'silver', 'gold'];
    var labels = ['Finisher medal', 'Bronze medal', 'Silver medal', 'Gold medal'];
    return { key: keys[n], label: labels[n], beat: beat, count: n };
  }
  function renderTestDay() {
    var target = testTargets();
    var dateInput = $('#testDate');
    var date = state.testDay.date;
    dateInput.min = D.TODAY;
    dateInput.value = date;
    var diff = daysUntilTest(date);
    $('#testCount').textContent = diff > 0 ? String(diff) : '0';
    $('#testCountUnit').textContent = diff > 0 ? (diff === 1 ? 'day' : 'days') : (diff === 0 ? 'today' : 'passed');
    $('#testMeta').textContent = diff > 0 ? diff + ' ' + (diff === 1 ? 'day' : 'days') + ' out' : (diff === 0 ? 'Today' : 'Passed');
    $('#testDateLabel').textContent = fmtTestDate(date);
    function row(label, value, src) {
      return '<div class="test-beat-row"><span class="test-beat-name">' + label + '</span>' +
        '<span class="test-beat-val">' + value + '</span>' +
        '<span class="test-beat-src">' + src + '</span></div>';
    }
    $('#testTargetRows').innerHTML =
      row('Bench 5RM', target.benchKg + ' <em>kg</em>', 'best · ' + fmtDateShort(target.benchDate)) +
      row('Squat 5RM', target.squatKg + ' <em>kg</em>', 'best · ' + fmtDateShort(target.squatDate)) +
      row('5k run', fmtRunTime(target.runSec), 'best · ' + fmtDateShort(target.runDate));
    var res = state.testDay.result;
    var medal = $('#testMedal'), actions = $('#testActions'), form = $('#testForm');
    if (res) {
      var m = medalFor(res, target);
      $('#testMedalIcon').setAttribute('data-medal', m.key);
      $('#testMedalName').textContent = m.label;
      $('#testMedalSub').textContent = m.count + ' of 3 targets beaten · logged ' + fmtDateShort(res.loggedOn);
      $('#testMedalDots').innerHTML = m.beat.map(function (b) { return '<i class="' + (b ? 'on' : '') + '"></i>'; }).join('');
      medal.hidden = false;
      $('#openTestLogText').textContent = 'Update result';
    } else {
      medal.hidden = true;
      $('#openTestLogText').textContent = 'Log test';
    }
    actions.hidden = !form.hidden;
  }
  function openTestForm() {
    var res = state.testDay.result;
    $('#testBench').value = res ? res.benchKg : '';
    $('#testSquat').value = res ? res.squatKg : '';
    $('#testRun').value = res ? fmtRunTime(res.runSec) : '';
    $('#testError').hidden = true;
    $('#testForm').hidden = false;
    $('#testActions').hidden = true;
    $('#testBench').focus();
  }
  function closeTestForm() {
    $('#testForm').hidden = true;
    $('#testActions').hidden = false;
    $('#openTestLog').focus();
  }

  function renderBody() {
    var host = $("#bodyCard");
    if (!host || !BODY) return;
    var s = BODY.summary(state.bodyEntries, { heightCm: 178, goalKg: 78 });
    var meta = $("#bodyMeta"), w = $("#bodyWeight"), dlt = $("#bodyDelta"), trend = $("#bodyTrend"), tiles = $("#bodyTiles"), goal = $("#bodyGoal");
    if (s.empty) {
      w.textContent = "\u2013"; dlt.textContent = "";
      meta.textContent = "No weigh-ins yet";
      tiles.innerHTML = "";
      trend.innerHTML = "";
      goal.innerHTML = "<p class=\"body-empty\">No weight logged yet. Add today\u2019s weight below or import a scale CSV.</p>";
      return;
    }
    w.textContent = s.latest.kg.toFixed(1);
    meta.textContent = s.n + (s.n === 1 ? " reading" : " readings") + " \u00b7 last " + fmtDateShort(s.latest.date).split(" ").slice(0, 2).join(" ");
    dlt.textContent = s.change7 === null ? "" : (s.change7 > 0 ? "+" : "") + s.change7.toFixed(1) + " kg vs a week ago";
    var vals = s.trend.map(function (p) { return p.v; });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    var span = Math.max(0.5, hi - lo);
    var pts = vals.map(function (v, i) {
      var x = 4 + (i / Math.max(1, vals.length - 1)) * 292;
      var y = 40 - ((v - lo) / span) * 32;
      return (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
    }).join(" ");
    var goalY = s.goalKg === null ? null : 40 - ((s.goalKg - lo) / span) * 32;
    var goalLine = goalY === null ? "" : "<line x1=\"4\" y1=\"" + Math.max(0, Math.min(46, goalY)).toFixed(1) + "\" x2=\"296\" y2=\"" + Math.max(0, Math.min(46, goalY)).toFixed(1) + "\" class=\"body-goal-line\"></line>";
    trend.innerHTML = goalLine + "<path d=\"" + pts + "\" class=\"body-path\"></path>";
    var l = { fat: s.latest.fat !== null ? s.latest.fat : s.lastKnown.fat, muscle: s.latest.muscle !== null ? s.latest.muscle : s.lastKnown.muscle, water: s.latest.water !== null ? s.latest.water : s.lastKnown.water };
    var cells = [
      ["Body fat", l.fat === null ? "\u2013" : l.fat.toFixed(1) + "<i>%</i>"],
      ["Muscle", l.muscle === null ? "\u2013" : l.muscle.toFixed(1) + "<i>%</i>"],
      ["Water", l.water === null ? "\u2013" : l.water.toFixed(1) + "<i>%</i>"],
      ["BMI", s.bmi === null ? "\u2013" : s.bmi.toFixed(1) + "<i>" + s.band.label + "</i>"]
    ];
    tiles.innerHTML = cells.map(function (c) { return "<div class=\"body-tile\"><span class=\"body-tile-k\">" + c[0] + "</span><span class=\"body-tile-v\">" + c[1] + "</span></div>"; }).join("");
    goal.innerHTML = s.goalKg === null ? "" : (s.progress === null
      ? "<p class=\"body-goal-copy\">Goal " + s.goalKg.toFixed(1) + " kg \u00b7 " + Math.abs(s.toGoal).toFixed(1) + " kg " + (s.toGoal > 0 ? "to go" : "below") + "</p>"
      : "<p class=\"body-goal-copy\">Goal " + s.goalKg.toFixed(1) + " kg \u00b7 " + s.progress + "% of the way \u00b7 " + Math.abs(s.toGoal).toFixed(1) + " kg to go</p>");
  }

  function renderMove() {
    var d = derive(), m = d.m;
    var count = state.exercises.filter(Boolean).length;
    $('#moveTitle').textContent = d.moveTitle;
    $('#moveSource').textContent = D.exercises.length ? (D.exercises.length + ' exercises' + (state.sample ? ' · sample' : '')) : 'Nothing logged yet';
    $('#moveVol').textContent = fmtKg(d.weekVolume);
    $('#volMeta').textContent = 'Today ' + (d.volumeToday / 1000).toFixed(1) + 'k · kg';
    $('#moveSub').innerHTML = D.exercises.length ? ('<b>' + d.sessions + ' sessions</b> · chest leads with 14 of 16 weekly sets') : ('<b>' + d.sessions + ' sessions</b> · nothing logged yet');
    renderTestDay();

    var plates = $('#setPlates');
    if (plates) {
      plates.innerHTML = demoOnly(WEEK_SETS).map(function (g) {
        var stack = '';
        var slots = Math.max(g.done, g.target);
        for (var i = 1; i <= slots; i++) stack += '<i class="' + (i <= g.done ? 'on' : 'off') + '"></i>';
        return '<div class="plate-col"><div class="plate-stack-in">' + stack + '</div>' +
          '<span class="plate-val">' + g.done + '/' + g.target + '</span>' +
          '<span class="plate-name">' + g.name + '</span></div>';
      }).join('');
    }

    var mvBar = $('#moveBar');
    if (mvBar) {
      var dayVols = LAST7.map(function (day, i) { return i === LAST7.length - 1 ? d.volumeToday : day.volumeKg; });
      var maxV = Math.max.apply(null, dayVols.concat([1]));
      var barSvg = '<rect class="mv-track" x="4" y="33" width="312" height="3" rx="1.5"/>';
      var barTxt = '';
      dayVols.forEach(function (v, i) {
        var cx = 26 + i * 44;
        var dn = DOW[new Date(LAST7[i].date + 'T12:00:00Z').getUTCDay()];
        if (v > 0) {
          var h = 9 + 30 * (v / maxV);
          var op = i === dayVols.length - 1 ? 1 : (0.52 + 0.25 * (v / maxV));
          barSvg += '<rect class="mv-plate" x="' + (cx - 12) + '" y="' + (33 - h).toFixed(1) + '" width="24" height="' + h.toFixed(1) + '" rx="5" fill="rgb(var(--ac))" fill-opacity="' + op.toFixed(2) + '"/>';
          barSvg += '<rect x="' + (cx - 4) + '" y="' + (38 - h).toFixed(1) + '" width="8" height="' + Math.max(2, h - 10).toFixed(1) + '" rx="3" fill="rgba(0,0,0,.25)"/>';
          barTxt += dn + ' ' + fmtKg(v) + ' kg; ';
        } else {
          barSvg += '<rect class="mv-zero" x="' + (cx - 12) + '" y="29" width="24" height="6" rx="3"/>';
        }
        barSvg += '<text x="' + cx + '" y="52" text-anchor="middle" class="mv-day">' + dn + '</text>';
      });
      mvBar.innerHTML = barSvg;
      mvBar.setAttribute('aria-label', 'Daily lifted volume on a bar: ' + barTxt);
    }

    var plates = $('#setPlates');
    if (plates) {
      plates.innerHTML = demoOnly(WEEK_SETS).map(function (g) {
        var stack = '';
        var slots = Math.max(g.done, g.target);
        for (var i = 1; i <= slots; i++) stack += '<i class="' + (i <= g.done ? 'on' : 'off') + '"></i>';
        return '<div class="plate-col"><div class="plate-stack-in">' + stack + '</div>' +
          '<span class="plate-val">' + g.done + '/' + g.target + '</span>' +
          '<span class="plate-name">' + g.name + '</span></div>';
      }).join('');
    }

    var list = $('#exerciseList');
    list.innerHTML = '';
    D.exercises.forEach(function (ex, i) {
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
    $('#exCount').textContent = D.exercises.length ? (count + ' of ' + D.exercises.length + ' done') : 'Nothing logged yet — load sample data in Settings to try a session';

    var cta = $('#moveCta'), txt = $('#moveCtaText');
    var draftSets = state.sessionDraft && Array.isArray(state.sessionDraft.logged)
      ? state.sessionDraft.logged.reduce(function (n, a) { return n + (a ? a.length : 0); }, 0) : 0;
    if (draftSets > 0) { cta.classList.remove('done'); txt.textContent = 'Resume session · ' + draftSets + (draftSets === 1 ? ' set' : ' sets'); }
    else if (d.moveDone) { cta.classList.add('done'); txt.textContent = 'Session logged · 35 min'; }
    else { cta.classList.remove('done'); txt.textContent = 'Start session'; }

    var bench = D.exercises[0];
    if (bench) {
      var bestE1rm = 0;
      D.exercises.forEach(function (ex) {
        if (ex.bodyweight) return;
        var e = A.e1rm(ex.weightKg, ex.reps);
        if (e > bestE1rm) bestE1rm = e;
      });
      var next = A.nearestAchievableLoad(bench.weightKg + 2.5, { equipment: 'barbell' });
      $('#nextLoad').innerHTML = '<span>Next bench <b>' + next.loadKg + ' kg</b> (+' + (next.loadKg - bench.weightKg) + ')<br>plates ' + next.stack.join(' + ') + '/side</span><span>e1RM <b>' + round1(bestE1rm) + ' kg</b></span>';
    } else {
      $('#nextLoad').innerHTML = '<span>Nothing logged yet — load sample data in Settings to see your next load.</span>';
    }

    var volVals = LAST7.map(function (day, i) {
      return i === LAST7.length - 1 ? d.volumeToday : day.volumeKg;
    });
    renderBars($('#volBars'), volVals, {
      labels: LAST7.map(function (day) { return DOW[new Date(day.date + 'T12:00:00Z').getUTCDay()]; }),
      max: Math.max.apply(null, volVals) || 1
    });

    if (fMood) {
      $('#moveInsight').innerHTML = 'Train before 10:00 → mood <b>+' + fMood.effect.value + '</b> · ' + fMood.sampleSize + ' days';
    }
    renderMedalStrip();
    renderLibrary();
    renderBody();
  }

  function renderScreenTime() {
    var d = derive(), m = d.m;
    $('#screenBig').textContent = fmtMin(state.screenTodayMin);
    $('#screenMeta').textContent = 'Cap ' + m.capLabel + ' today';
    setWhy('screen', '<b>Why ' + fmtMin(state.screenTodayMin) + ':</b> ' + state.screenTodayMin + ' min logged today (Tue 29 Dec) · cap ' + m.capMin + ' min (' + m.capLabel + ') · sample screen log, 41 pickups');
    var sub = $('#screenSub');
    if (d.remaining >= 0) sub.innerHTML = '<b>' + d.remaining + 'm left</b> of your ' + m.capLabel + ' cap';
    else sub.innerHTML = '<b style="color:var(--warn)">' + Math.abs(d.remaining) + 'm over</b> your ' + m.capLabel + ' cap';
    var pct = Math.min(100, Math.round(state.screenTodayMin / m.capMin * 100));
    $('#capFill').style.width = pct + '%';
    $('#capbar').classList.toggle('over', d.remaining < 0);
    $('#capNow').textContent = d.remaining < 0 ? 'Now · over cap' : ('Now · ' + pct + '% of cap');
    $('#curfewSub').textContent = m.curfew + ' · grayscale after';
    $('#curfewSwitch').setAttribute('aria-checked', state.curfew ? 'true' : 'false');

    var rings = $('#appRings');
    if (rings && state.sample) {
      var appsTotal = SCREEN_APPS.reduce(function (s, a) { return s + a.min; }, 0);
      var RC = 66, R0 = 58, RGAP = 10;
      var ringsSvg = '', legend = '';
      SCREEN_APPS.forEach(function (a, i) {
        var r = R0 - i * RGAP;
        var c = 2 * Math.PI * r;
        var arc = c * (a.min / appsTotal);
        var op = [1, .82, .64, .46][i];
        ringsSvg += '<circle cx="' + RC + '" cy="' + RC + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="6"/>';
        ringsSvg += '<circle class="ar-arc" cx="' + RC + '" cy="' + RC + '" r="' + r + '" fill="none" stroke="rgb(108,203,255)" stroke-opacity="' + op + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + arc.toFixed(1) + ' ' + (c - arc).toFixed(1) + '" transform="rotate(-90 ' + RC + ' ' + RC + ')"/>';
        legend += '<div class="al-item"><span class="al-dot" style="opacity:' + op + '"></span><span class="al-name">' + a.name + '</span><span class="al-min">' + a.min + 'm</span></div>';
      });
      ringsSvg += '<text class="ar-total" x="' + RC + '" y="' + (RC + 4) + '" text-anchor="middle">' + fmtMin(appsTotal) + '</text>';
      rings.innerHTML = ringsSvg;
      $('#appLegend').innerHTML = legend;
    }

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
    var moreEl = $('#screenMore');
    if (moreEl && fScreenMore.length) {
      moreEl.innerHTML = fScreenMore.map(function (f) {
        return '<div class="insight-line insight-more"><span class="insight-dot" style="background:var(--screen);box-shadow:0 0 8px rgba(var(--screen-rgb),.6)"></span><span class="insight-text">' + window.DaywardScreenInsights.line(f) + '</span></div>';
      }).join('');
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

  function renderCoffee() {
    if (typeof DaywardCaffeine === 'undefined') return;
    var bed = state.sleepPlan.bedtimeMin;
    var cut = fmtClock(DaywardCaffeine.cutoffMin(bed));
    var pct = Math.round(DaywardCaffeine.fractionAtBed() * 100);
    var b = $('#briefCoffee'), n = $('#briefCoffeeNote'), s = $('#sleepCoffee');
    if (b) b.textContent = cut;
    if (n) n.textContent = currentLang() === 'cy' ? (pct + '% ar ôl am ' + fmtClock(bed)) : (pct + '% left at ' + fmtClock(bed));
    if (s) s.innerHTML = (currentLang() === 'cy' ? 'Coffi diwethaf <b>' : 'Last coffee <b>') + cut + (currentLang() === 'cy' ? '</b> · hanner oes ~5.5 h cyn ' : '</b> · half-life ~5.5 h before ') + fmtClock(bed) + (currentLang() === 'cy' ? ' diffodd golau' : ' lights-out');
  }

  function renderSleepTrend() {
    var cv = $('#sleepTrend');
    if (!cv || !CG) return;
    var days = HISTORY.slice(-14);
    CG.draw(cv, {
      type: 'line',
      data: {
        labels: days.map(function (x) { return String(x.date).slice(8, 10); }),
        datasets: [{
          label: 'Sleep hours',
          data: days.map(function (x) { return Math.round(x.sleepMin / 6) / 10; }),
          borderColor: 'rgba(154,151,255,.9)',
          backgroundColor: 'rgba(154,151,255,.14)',
          fill: true, tension: 0.35, pointRadius: 2, borderWidth: 2
        }]
      },
      options: { scales: { y: { beginAtZero: true, suggestedMax: 9, ticks: { callback: function (v) { return v + 'h'; } } } } }
    });
    if ($('#sleepTrendMeta')) $('#sleepTrendMeta').textContent = 'last ' + days.length + ' nights · hours';
  }

  function renderPulseChart(findings) {
    var cv = $('#pulseChart');
    if (!cv || !CG || !findings || !findings.length) return;
    CG.draw(cv, {
      type: 'bar',
      data: {
        labels: findings.map(function (f) { return f.aLabel + ' → ' + f.outcomeName; }),
        datasets: [{
          label: 'Effect size (d)',
          data: findings.map(function (f) { return f.effect.value; }),
          backgroundColor: findings.map(function (f) { return 'rgba(' + (f.outcomeRgb || '147,157,178') + ',.8)'; }),
          borderWidth: 0
        }]
      },
      options: { indexAxis: 'y', scales: { x: { beginAtZero: true } } }
    });
  }

  function renderSleep() {
    var d = derive(), m = d.m;
    renderSleepTrend();
    var avg7 = Math.round(LAST7.reduce(function (s, day) { return s + day.sleepMin; }, 0) / LAST7.length);
    $('#sleepBig').textContent = fmtMin(TODAY_DATA.sleepMin);
    $('#sleepSource').textContent = '7-day avg ' + fmtMin(avg7);
    $('#sleepSub').textContent = fmtClock(TODAY_DATA.bedtimeMin) + ' → ' + fmtClock(TODAY_DATA.wakeMin);
    $('#sleepWakeups').textContent = TODAY_DATA.wakeups + ' wake-ups';

    var nArc = $('#nightArc');
    if (nArc && state.sample) {
      var totalMin = SLEEP_STAGES.reduce(function (s, st) { return s + st.min; }, 0);
      var ACX = 160, ACY = 128, AR = 88;
      var arcSvg = '<path class="na-base" d="M ' + (ACX - AR) + ' ' + ACY + ' A ' + AR + ' ' + AR + ' 0 0 1 ' + (ACX + AR) + ' ' + ACY + '" fill="none" stroke="rgba(255,255,255,.055)" stroke-width="22" stroke-linecap="round"/>';
      var acc = 0;
      SLEEP_STAGES.forEach(function (st) {
        var a0 = Math.PI + (acc / totalMin) * Math.PI + 0.02;
        var a1 = Math.PI + ((acc + st.min) / totalMin) * Math.PI - 0.02;
        acc += st.min;
        var x0 = ACX + Math.cos(a0) * AR, y0 = ACY + Math.sin(a0) * AR;
        var x1 = ACX + Math.cos(a1) * AR, y1 = ACY + Math.sin(a1) * AR;
        arcSvg += '<path class="na-seg na-' + st.key + '" d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + AR + ' ' + AR + ' 0 0 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + '" fill="none" stroke-width="' + st.w + '" stroke-linecap="round"/>';
      });
      arcSvg += '<text class="na-total" x="' + ACX + '" y="' + (ACY - 10) + '" text-anchor="middle">' + fmtMin(TODAY_DATA.sleepMin) + '</text>';
      arcSvg += '<text class="na-t" x="' + (ACX - AR) + '" y="' + (ACY + 18) + '" text-anchor="middle">' + fmtClock(TODAY_DATA.bedtimeMin) + '</text>';
      arcSvg += '<text class="na-t" x="' + (ACX + AR) + '" y="' + (ACY + 18) + '" text-anchor="middle">' + fmtClock(TODAY_DATA.wakeMin) + '</text>';
      nArc.innerHTML = arcSvg;
    }

    var sc = sleepScore();
    $('#scoreBig').textContent = String(sc.score);
    var raw = sc.raw;
    setWhy('sleep', '<b>Why ' + fmtMin(TODAY_DATA.sleepMin) + ':</b> ' + fmtClock(TODAY_DATA.bedtimeMin) + ' → ' + fmtClock(TODAY_DATA.wakeMin) + ' = ' + TODAY_DATA.sleepMin + ' min · ' + TODAY_DATA.wakeups + ' wake-ups · 7-night avg ' + fmtMin(avg7) + ' (Wed 23 – Tue 29 Dec)');
    setWhy('score', '<b>Why ' + sc.score + ':</b> 0.55 × duration ' + Math.round(raw.duration) + ' (' + TODAY_DATA.sleepMin + ' min vs 480) + 0.25 × consistency ' + Math.round(raw.consistency) + ' (bedtime SD ' + Math.round(raw.sd) + ' min, 7 nights) + 0.20 × wake-ups ' + Math.round(raw.awake) + ' (' + TODAY_DATA.wakeups + ' × 9)');
    $('#scoreRows').innerHTML = sc.parts.map(function (p) {
      return '<div class="score-line"><span>' + p.label + '</span><span class="track"><span class="fill" style="width:' + p.value + '%;display:block"></span></span><b>' + p.value + '</b></div>';
    }).join('');
    renderSleepTip(sc);

    // moon plan
    var bed = Number(state.sleepPlan.bedtimeMin), wake = Number(state.sleepPlan.wakeMin);
    if (!isFinite(bed) || !isFinite(wake)) { bed = 22 * 60 + 30; wake = 6 * 60 + 30; }
    var hours = ((wake - bed) % 1440 + 1440) % 1440;
    if (hours === 0) hours = 1440;
    var frac = clamp((hours - 240) / 300, 0.08, 1);
    $('#moonDark').setAttribute('cx', String(70 + 84 * frac));
    $('#moonGlowC').setAttribute('opacity', String(0.35 + 0.65 * frac));
    $('#planHours').textContent = fmtMin(hours);
    $('#planSub').textContent = fmtClock(bed) + ' → ' + fmtClock(wake) + ' · drag the moon';
    $('#planBed').textContent = fmtClock(bed);
    $('#planWake').textContent = fmtClock(wake);
    renderCoffee();
    renderDial();

    var windNames = ['Screens off', D.supps[3] ? D.supps[3].name : 'Evening routine', 'Lights out'];
    $$('#windList .list-row').forEach(function (row, i) {
      row.classList.toggle('done', !!state.wind[i]);
      var t = $('[data-windtime="' + i + '"]', row);
      if (t) t.textContent = m.wind[i];
      var nm = row.querySelector('.lr-name');
      if (nm) nm.textContent = windNames[i];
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
    if (fSleepMood) {
      $('#sleepMoodInsight').innerHTML = fSleepMood.aLabel + ': mood <b>' + fSleepMood.effect.aMean + '</b> vs <b>' + fSleepMood.effect.bMean + '</b> · ' + fSleepMood.sampleSize + ' days';
    }

    // morning light
    var lightMin = TODAY_DATA.lightMin;
    $('#lightBig').textContent = lightMin + 'm';
    var lt = clamp(lightMin / D.LIGHT_SCALE_MAX, 0, 1);
    var la = Math.PI * lt;
    $('#lightSun').setAttribute('cx', (76 - 68 * Math.cos(la)).toFixed(1));
    $('#lightSun').setAttribute('cy', (80 - 68 * Math.sin(la)).toFixed(1));
    $('#lightArc').setAttribute('stroke-dasharray', (lt * 100).toFixed(1) + ' 100');
    var lightRow = $('#lightRemind');
    lightRow.classList.toggle('done', !!state.light);
    lightRow.setAttribute('aria-pressed', state.light ? 'true' : 'false');
    $('#lightRemindSub').textContent = state.light ? 'Done — outside before 10:00 today' : 'Sunlight before 10:00 sets your body clock';
    renderBars($('#lightBars'), LAST7.map(function (day) { return day.lightMin; }), {
      labels: LAST7.map(function (day) { return DOW[new Date(day.date + 'T12:00:00Z').getUTCDay()]; }),
      max: D.LIGHT_SCALE_MAX,
      capPct: D.LIGHT_BEFORE10_MIN / D.LIGHT_SCALE_MAX * 100,
      off: function (v) { return v < D.LIGHT_BEFORE10_MIN; }
    });
    if (fLight) {
      $('#lightEffect').textContent = Math.round(fLight.effect.bMean - fLight.effect.aMean) + 'm earlier';
      $('#lightMeans').textContent = fmtClock(fLight.effect.aMean) + ' vs ' + fmtClock(fLight.effect.bMean) + ' bedtime';
      $('#lightMeta2').textContent = fLight.sampleSize + ' days · tends to, not a rule';
    }
  }

  function renderSupps() {
    var d = derive(), m = d.m;
    var count = state.supps.filter(Boolean).length;
    $('#suppCount').textContent = D.supps.length ? (count + ' / ' + D.supps.length) : '0';
    var taken = [], missed = [];
    D.supps.forEach(function (s, i) { (state.supps[i] ? taken : missed).push(s.name + ' ' + s.dose); });
    setWhy('supps', '<b>Why ' + count + ' / ' + D.supps.length + ':</b> today Tue 29 Dec — taken: ' + (taken.join(', ') || 'none') + ' · missed: ' + (missed.join(', ') || 'none'));

    var caps = $('#caps');
    caps.innerHTML = '';
    D.supps.forEach(function (s, i) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 36 16');
      svg.setAttribute('class', 'cap-pill' + (state.supps[i] ? '' : ' off'));
      svg.innerHTML = '<g transform="rotate(-18 18 8)"><rect class="half-l" x="1.5" y="2" width="16.5" height="12" rx="6"/><rect class="half-r" x="18" y="2" width="16.5" height="12" rx="6"/><rect class="rim" x="1.5" y="2" width="33" height="12" rx="6"/></g>';
      caps.appendChild(svg);
    });

    var list = $('#suppList');
    list.innerHTML = '';
    D.supps.forEach(function (s, i) {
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
    if (D.supps[3]) {
      var magStreak = H.weeklyStreak(magDays, D.supps[3].target, TODAY, '2026-01-01', 1);
      $('#suppMeta').textContent = 'Habit · ' + D.supps[3].target + '/7 days · ' + magStreak.current + '-week run';
    } else {
      $('#suppMeta').textContent = 'Nothing logged yet';
    }

    var why = {
      creatine: D.exercises[0] ? (d.sessions + ' sessions this week · bench e1RM ' + round1(A.e1rm(D.exercises[0].weightKg, D.exercises[0].reps)) + ' kg') : 'Nothing logged yet',
      d3: 'Blood test 14 Nov: 34 nmol/L, below range',
      omega: (state.supps[2] ? 'Taken today' : 'Not taken yet') + ' · no clear sleep signal yet',
      mag: fMag ? (P.formatMinutes(fMag.effect.aMean) + ' vs ' + P.formatMinutes(fMag.effect.bMean) + ' sleep · ' + fMag.sampleSize + ' days') : 'Not enough days yet'
    };
    $('#suppEvidence').innerHTML = D.supps.map(function (s) {
      return '<div class="ev-row"><span class="ev-name">' + s.name + '</span><span class="ev-why">' + (why[s.id] || s.why) + '</span></div>';
    }).join('');

    $('#bloodList').innerHTML = D.blood.map(function (b) {
      return '<div class="blood-row"><span class="bl-marker">' + b.marker + '</span><span class="bl-val' + (b.status === 'low' ? ' low' : '') + '">' + b.value + ' ' + b.unit + (b.status === 'low' ? ' · low' : '') + '</span><span class="bl-range">' + b.range + '</span></div>';
    }).join('');

    var grid = $('#suppGrid');
    grid.innerHTML = '';
    var magDone = magDoneDays();
    LAST7.forEach(function (day, di) {
      var isToday = di === LAST7.length - 1;
      var ticks = isToday ? state.supps.map(Boolean) : day.supps.slice();
      if (!isToday && magDone.indexOf(day.date) !== -1) ticks[3] = true;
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
    renderStreakRepair();
  }

  var repairFlash = null;
  var repairFlashTimer = null;

  function magDoneDays() {
    var days = HISTORY.filter(function (day) { return day.supps[3]; }).map(function (day) { return day.date; });
    if (state.supps[3]) {
      if (days.indexOf(TODAY) === -1) days.push(TODAY);
    } else {
      days = days.filter(function (x) { return x !== TODAY; });
    }
    (state.streakRepairs || []).forEach(function (r) {
      if (r && r.habit === 'mag' && r.day && r.day <= TODAY && days.indexOf(r.day) === -1) days.push(r.day);
    });
    return days;
  }

  function magRepairSuggestion() {
    return H.repairSuggestion(magDoneDays(), TODAY, {
      repairs: state.streakRepairs || [],
      declines: state.streakDeclines || []
    });
  }

  function renderStreakRepair() {
    var el = $('#streakRepair');
    if (!el) return;
    var html = '', cls = '';
    if (repairFlash) {
      html = '<div class="srep-top"><span class="srep-kicker">Streak repaired</span><span class="srep-meta">Magnesium</span></div>' +
        '<div class="srep-run"><span class="srep-num">' + repairFlash.streak + '</span><span class="srep-run-lbl">day run restored</span></div>' +
        '<p class="srep-copy"><b>' + fmtDateShort(repairFlash.day) + '</b> is back in the run. One repair a month.</p>' +
        '<p class="srep-foot">Next repair frees up next month</p>';
      cls = ' srep-done';
    } else {
      var s = magRepairSuggestion();
      var head = '<div class="srep-top"><span class="srep-kicker">Streak repair</span><span class="srep-meta">Magnesium · ' + s.streakBefore + ' day run</span></div>';
      var run = '<div class="srep-run"><span class="srep-num">' + s.streakBefore + '</span><span class="srep-run-lbl">day run broke on ' + fmtDateShort(s.missedDay || TODAY) + '</span></div>';
      if (s.status === 'eligible') {
        var when = s.daysLeft === 0 ? 'Last chance — ends today' : (s.daysLeft === 1 ? 'Offer ends tomorrow' : 'Offer ends ' + fmtDateShort(s.expiresOn));
        html = head + run +
          '<p class="srep-copy">One missed day. Repair <b>' + fmtDateShort(s.missedDay) + '</b> and the run carries on as <b>' + s.streakAfter + ' days</b>.</p>' +
          '<div class="srep-actions">' +
            '<button type="button" class="srep-apply" data-repair="apply">Repair ' + fmtDateShort(s.missedDay) + '</button>' +
            '<button type="button" class="srep-later" data-repair="decline">Not now</button>' +
          '</div>' +
          '<p class="srep-foot">' + when + ' · 1 repair a month</p>';
      } else if (s.status === 'used') {
        html = head + run +
          '<p class="srep-copy">This month\'s repair is already used, so ' + fmtDateShort(s.missedDay) + ' stays missed. The run starts again today.</p>' +
          '<button type="button" class="srep-apply" disabled>Repair used this month</button>' +
          '<p class="srep-foot">1 repair a month · free again next month</p>';
      }
    }
    if (!html) { el.hidden = true; el.className = 'card srep-card'; el.innerHTML = ''; return; }
    el.hidden = false;
    el.className = 'card srep-card' + cls;
    el.innerHTML = html;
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
      '<div class="f-meta">' + f.effect.nA + ' vs ' + f.effect.nB + ' days · n ' + f.sampleSize + ' · d ' + f.effectSize + ' · tends to, not a rule</div>' +
    '</div>';
  }

  function renderMoodWeather() {
    var host = $('#moodWeather');
    if (!host || !MW) return;
    var r = MW.summarise(HISTORY, { minPerGroup: 8, createdAt: TODAY });
    if (!r.ready) {
      host.innerHTML = '<div class="card mw-card">' +
        '<div class="card-head"><span class="card-title">Mood vs weather</span><span class="card-meta">sample weather</span></div>' +
        '<p class="mw-empty">' + r.message + '</p>' +
      '</div>';
      return;
    }
    function row(g) {
      return '<div class="mw-row"><span class="mw-row-label">' + g.label + '</span>' +
        '<span class="mw-row-n">' + g.n + ' d</span>' +
        '<span class="mw-row-mood">' + (g.mean == null ? '–' : g.mean.toFixed(1)) + '</span></div>';
    }
    function bar(label, mean, hi) {
      return '<div class="fb-row"><span class="fb-label">' + label + '</span>' +
        '<span class="fb-track"><span class="fb-fill' + (hi ? ' hi' : '') + '" style="width:' + (mean / 10 * 100).toFixed(0) + '%;display:block"></span></span>' +
        '<span class="fb-val">' + mean.toFixed(1) + '</span></div>';
    }
    host.innerHTML = '<div class="card finding mw-card">' +
      '<div class="card-head"><span class="card-title">Mood vs weather</span><span class="card-meta">' + r.n + ' days · sample weather</span></div>' +
      '<div class="mw-anchor"><span class="mw-gap">' + r.gapText + '</span><span class="mw-say">' + r.say + '</span></div>' +
      '<div class="f-bars">' + bar('Wet', r.wet.mean, true) + bar('Dry', r.dry.mean, false) + '</div>' +
      '<div class="mw-tables">' +
        '<div class="mw-table"><span class="mw-table-label">Condition</span>' + r.byCond.map(row).join('') + '</div>' +
        '<div class="mw-table"><span class="mw-table-label">Day high</span>' + r.byBand.map(row).join('') + '</div>' +
      '</div>' +
      '<div class="f-meta">' + r.wet.n + ' wet vs ' + r.dry.n + ' dry days · n ' + r.n + ' · d ' + r.finding.effectSize + ' · tends to, not a rule</div>' +
    '</div>';

  }

  function renderBestDay() {
    var host = $('#weekBest');
    if (!host) return;
    var b = BD.week(LAST7, { history: HISTORY, screenCapMin: 180, suppsTotal: DEMO.supps.length });
    if (b.empty) {
      host.innerHTML = '<div class="card-head"><span class="card-title">Best day</span><span class="card-meta">This week</span></div>' +
        '<p class="bd-empty">' + b.why + '</p>';
      return;
    }
    var best = b.best;
    var html = '<div class="card-head"><span class="card-title">Best day</span><span class="card-meta">' + best.label + '</span></div>' +
      '<div class="bd-top"><span class="bd-num">' + best.score + '</span><span class="bd-den">/100</span>' +
      '<span class="bd-why">' + b.why + '</span></div>' +
      '<div class="bd-parts">';
    best.contributors.forEach(function (p, i) {
      html += '<div class="bd-part' + (i < 2 ? ' lead' : '') + '" role="group" aria-label="' + p.label + ' ' + p.points + ' of ' + p.max + '">' +
        '<span class="bd-pnum">' + p.points + '<span class="bd-pmax">/' + p.max + '</span></span>' +
        '<span class="bd-plab">' + p.label + '</span>' +
        '<span class="bd-pbar" aria-hidden="true"><i style="width:' + p.value + '%"></i></span>' +
        '</div>';
    });
    html += '</div>' +
      '<div class="bd-foot">' + best.ticks.count + ' of 4 habits' +
      (best.mood == null ? '' : ' · mood ' + best.mood.toFixed(1)) +
      ' · ' + fmtMin(best.sleepMin) + ' sleep</div>';
    host.innerHTML = html;
  }

  function renderWeekWins() {
    var el = $('#weekWins');
    if (!el) return;
    var WN = window.DaywardWins;
    var wins = (WN && WN.weekWins) ? WN.weekWins(Object.assign({}, state, { history: HISTORY }), TODAY) : [];
    var head = '<div class="wins-head"><h3 class="wins-title" id="winsTitle">This week\'s wins</h3>' +
      '<span class="wins-count">' + (wins.length ? wins.length + (wins.length === 1 ? ' win' : ' wins') : 'None yet') + '</span></div>';
    if (!wins.length) {
      el.innerHTML = '<section class="wins" aria-labelledby="winsTitle">' + head +
        '<p class="wins-empty">Nothing logged this week yet \u2014 tick a habit on Today and the first win lands here.</p>' +
        '<button type="button" class="wins-go" data-wins-go="today">Open Today<svg class="ic" aria-hidden="true"><use href="#i-right"/></svg></button></section>';
      return;
    }
    var html = '';
    wins.forEach(function (w) {
      var go = w.screen || 'today';
      html += '<li class="wins-li"><button type="button" class="wins-row" data-wins-go="' + esc(go) + '" aria-label="' + esc(w.label + ' \u2014 ' + w.detail) + '. Open ' + esc(go) + '">' +
        '<span class="wins-mark" aria-hidden="true"><svg class="ic"><use href="#' + esc(w.icon || 'i-spark') + '"/></svg></span>' +
        '<span class="wins-label">' + esc(w.label) + '</span>' +
        '<span class="wins-detail">' + esc(w.detail) + '</span>' +
        '<svg class="ic wins-chev" aria-hidden="true"><use href="#i-right"/></svg></button></li>';
    });
    el.innerHTML = '<section class="wins" aria-labelledby="winsTitle">' + head +
      '<ul class="wins-list">' + html + '</ul></section>';
  }

  function renderWeek() {
    var d = derive();
    var first = LAST7[0].date, last = LAST7[LAST7.length - 1].date;
    var f1 = first.split('-'), f2 = last.split('-');
    $('#weekRange').textContent = fmtDateShort(first).split(' ').slice(0, 2).join(' ') + ' – ' + fmtDateShort(last);
    var pwd = $('#printWeekDate'); if (pwd) pwd.textContent = $('#weekRange').textContent;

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
    topFindings.forEach(function (f) {
      var m = METRIC_BY_ID[f.outcomeId] || {};
      var fmt = m.format || function (n) { return String(n); };
      var scale = f.scaleMax || Math.max(f.effect.aMean, f.effect.bMean, 1);
      var sign = f.effect.value >= 0 ? '+' : '−';
      html += findingCard(f, {
        rgb: f.outcomeRgb || '147,157,178',
        title: f.aLabel + ' → ' + f.outcomeName + ' ' + sign + fmt(Math.abs(f.effect.value)),
        aLabel: f.aLabel, bLabel: f.bLabel,
        aVal: fmt(f.effect.aMean), bVal: fmt(f.effect.bMean),
        aPct: f.effect.aMean / scale * 100, bPct: f.effect.bMean / scale * 100
      });
    });
    html += '<div class="f-rank">Top ' + topFindings.length + ' of ' + METRIC_PAIRS + ' metric pairs · ranked by effect size × sample</div>';
    html += '<div class="f-caveat">Sample: ' + HISTORY.length + ' days, ' + HISTORY[0].date + ' → ' + HISTORY[HISTORY.length - 1].date + ' · a pair only appears once both sides have 10+ days · d is the gap in standard deviations, so read every pair as a hint to test, not a verdict</div>';
    html += '<button type="button" class="f-all-btn" id="allPairsBtn" aria-expanded="' + (allPairsOpen ? 'true' : 'false') + '" aria-controls="allPairs">' + (allPairsOpen ? 'Hide the ' : 'Show all ') + allFindings.length + ' pairs</button>';
    html += '<ol class="f-all" id="allPairs"' + (allPairsOpen ? '' : ' hidden') + '>';
    allFindings.forEach(function (f, i) {
      var fm = METRIC_BY_ID[f.outcomeId] || {};
      var fmt = fm.format || function (n) { return String(n); };
      var sg = f.effect.value >= 0 ? '+' : '−';
      html += '<li class="f-all-row"><span class="fa-rank">' + (i + 1) + '</span>' +
        '<span class="fa-main"><span class="fa-title">' + f.aLabel + ' → ' + f.outcomeName + ' <b>' + sg + fmt(Math.abs(f.effect.value)) + '</b></span>' +
        '<span class="fa-meta">' + fmt(f.effect.aMean) + ' vs ' + fmt(f.effect.bMean) + ' · d ' + f.effectSize + ' · ' + f.effect.nA + ' vs ' + f.effect.nB + ' days</span></span></li>';
    });
    html += '</ol>';
    $('#weekFindings').innerHTML = html;
    renderPulseChart(topFindings);
    renderMoodWeather();

    var w = wrappedStats();
    $('#wrapTeaser').textContent = w.logged + ' days logged · ' + w.checkins + ' check-ins';
    renderWeekWins();
    renderNotes();
    renderChallengeTeaser();
    renderBestDay();
  }

  /* ---------- day notes: the memory line ---------- */
  var noteQuery = '';
  var copyTimer = null;
  var MOOD_GLYPHS = {
    wired: { icon: 'i-bolt', label: 'Wired' },
    bright: { icon: 'i-sun', label: 'Bright' },
    steady: { icon: 'i-steady', label: 'Steady' },
    flat: { icon: 'i-flat', label: 'Flat' },
    foggy: { icon: 'i-fog', label: 'Foggy' }
  };
  var MOOD_BY_DATE = {};
  HISTORY.forEach(function (d) { MOOD_BY_DATE[d.date] = d.mood; });

  function moodOfNote(date) {
    var key = date === TODAY ? state.mood : N.moodKey(MOOD_BY_DATE[date]);
    return MOOD_GLYPHS[key] || null;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderNoteAffordance() {
    var note = state.notes[TODAY];
    var btn = $('#noteBtn'), lab = $('#noteBtnText');
    if (!btn) return;
    btn.classList.toggle('has-note', !!note);
    if (lab) lab.textContent = note || I18n.t('today.note', currentLang());
    btn.setAttribute('aria-label', note ? ((currentLang() === 'cy' ? 'Golygu nodyn heddiw: ' : "Edit today's note: ") + note) : I18n.t('today.noteAdd', currentLang()));
  }

  function renderNotes() {
    var listEl = $('#noteList');
    if (!listEl) return;
    var q = noteQuery.trim();
    var total = N.count(state.notes);
    var matches = N.search(state.notes, q);
    var tally = $('#noteTally');
    if (tally) tally.textContent = q ? (matches.length + ' of ' + total) : (total === 1 ? '1 note' : total + ' notes');
    copyLabel();
    renderOnThisDay();
    if (!matches.length) {
      listEl.innerHTML = '<li class="note-empty">' + (total && q
        ? emptyState('No note matches \u201c' + esc(q) + '\u201d.', 'Clear search', 'note-clear')
        : emptyState('No notes yet \u2014 one line about today is enough.', 'Write today\u2019s note', 'note-add')) + '</li>';
      return;
    }
    listEl.innerHTML = matches.map(noteRow).join('');
  }

  function noteRow(n) {
    var mood = moodOfNote(n.date);
    var glyph = mood
      ? '<span class="note-glyph" role="img" aria-label="' + mood.label + ' mood"><svg class="ic"><use href="#' + mood.icon + '"/></svg></span>'
      : '<span class="note-glyph none" aria-hidden="true"></span>';
    return '<li class="note-item"><span class="note-when">' + glyph + '<span class="note-date">' + esc(N.label(n.date)) + '</span></span><span class="note-body">' + (MD ? MD.renderInline(n.text) : esc(n.text)) + '</span></li>';
  }

  function renderOnThisDay() {
    var card = $('#onThisDay');
    if (!card) return;
    var hits = N.onThisDay(state.notes, TODAY);
    if (!hits.length) { card.hidden = true; return; }
    var hit = hits[0], mood = moodOfNote(hit.date);
    card.hidden = false;
    $('#memAgo').textContent = N.agoLabel(hit.monthsAgo);
    $('#memText').innerHTML = MD ? MD.renderInline(hit.text) : esc(hit.text);
    $('#memDate').textContent = N.label(hit.date);
    var glyph = $('#memGlyph');
    glyph.hidden = !mood;
    glyph.innerHTML = mood ? '<svg class="ic"><use href="#' + mood.icon + '"/></svg>' : '';
    $('#memMood').textContent = mood ? mood.label : '';
  }

  function copyLabel() {
    var btn = $('#noteCopy');
    if (!btn) return;
    var n = N.search(state.notes, noteQuery).length;
    btn.disabled = !n;
    btn.textContent = noteQuery.trim() ? ('Copy ' + n) : 'Copy all';
  }

  function flashCopy(text, ok) {
    var btn = $('#noteCopy');
    if (!btn) return;
    btn.textContent = text;
    btn.classList.toggle('copied', !!ok);
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () { btn.classList.remove('copied'); copyLabel(); }, 1800);
  }

  function copyAllNotes() {
    var hits = N.search(state.notes, noteQuery);
    if (!hits.length) return;
    var text = N.exportText(state.notes, noteQuery);
    var done = function (ok) { flashCopy(ok ? ('Copied ' + hits.length) : 'Copy failed', ok); };
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else fallback();
  }

  function updateNoteCount() {
    var input = $('#noteInput'), c = $('#noteCount');
    if (input && c) c.textContent = input.value.length + ' / ' + N.MAX_LEN;
  }

  var nsCat = '', nsIdx = 0;

  function renderNsPrompt() {
    var J = window.DaywardJournalPrompts;
    var chips = $('#nsChips'), promptEl = $('#nsPrompt');
    if (!J || !chips || !promptEl) return;
    if (!nsCat) nsCat = J.CATEGORIES[0];
    chips.innerHTML = J.CATEGORIES.map(function (c) {
      return '<button class="ns-chip' + (c === nsCat ? ' sel' : '') + '" data-nscat="' + esc(c) + '" aria-pressed="' + (c === nsCat) + '">' + esc(c) + '</button>';
    }).join('');
    var p = J.pick(nsCat, nsIdx);
    promptEl.textContent = p ? p.text : '';
  }

  function openNoteSheet() {
    var sheet = $('#noteSheet');
    if (!sheet) return;
    var note = state.notes[TODAY] || '';
    $('#noteInput').value = note;
    $('#noteDelete').hidden = !note;
    updateNoteCount();
    nsIdx += 1; renderNsPrompt();
    state.libRecent = [e.id].concat((Array.isArray(state.libRecent) ? state.libRecent : []).filter(function (x) { return x !== e.id; })).slice(0, 5);
    save();
    renderLibrary();
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    setTimeout(function () {
      var input = $('#noteInput');
      try { input.focus(); input.setSelectionRange(input.value.length, input.value.length); } catch (e) {}
    }, 90);
  }

  function closeNoteSheet() {
    var sheet = $('#noteSheet');
    if (!sheet) return;
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
  }

  function commitNote(text) {
    state.notes = N.setEntry(state.notes, TODAY, text);
    save();
    $('#noteInput').value = '';
    closeNoteSheet();
    renderToday();
    renderNotes();
  }

  function saveNote() { commitNote($('#noteInput').value); }
  function deleteNote() { commitNote(''); }

  /* ---------- year log: mood heat-strip, average line, check-in ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function moodLineSvg(strip, s) {
    var W = 322, H = 132, top = 8, bot = 116;
    var n = strip.length || 1;
    var x = function (i) { return ((i + 0.5) / n * W).toFixed(1); };
    var y = function (v) { return (bot - (v / 10) * (bot - top)).toFixed(1); };
    var parts = [];
    var lower = 0;
    M.BANDS.forEach(function (b) {
      var hi = Math.min(b.max, 10);
      var y1 = +y(hi), y2 = +y(lower);
      if (y2 - y1 > 0.5) parts.push('<rect x="0" y="' + y1 + '" width="' + W + '" height="' + (y2 - y1).toFixed(1) + '" fill="rgba(' + b.rgb + ',.06)"/>');
      lower = hi;
    });
    var ya = y(s.avg);
    parts.push('<line class="ml-avg" x1="0" y1="' + ya + '" x2="' + W + '" y2="' + ya + '"/>');
    parts.push('<text class="ml-avg-t" x="' + (W - 1) + '" y="' + (+ya - 4).toFixed(1) + '" text-anchor="end">avg ' + s.avg.toFixed(1) + '</text>');
    parts.push('<polyline class="ml-line" points="' + strip.map(function (d, i) { return x(i) + ',' + y(d.mood); }).join(' ') + '"/>');
    strip.forEach(function (d, i) {
      var b = M.bandFor(d.mood);
      parts.push('<circle cx="' + x(i) + '" cy="' + y(d.mood) + '" r="' + (d.today ? 3.1 : 1.9) + '" fill="rgb(' + b.rgb + ')"' + (d.today ? ' class="ml-today"' : '') + '/>');
    });
    // the mood glyphs, as tiny markers on the brightest and the flattest day
    var hiI = 0, loI = 0;
    strip.forEach(function (d, i) { if (d.mood > strip[hiI].mood) hiI = i; if (d.mood < strip[loI].mood) loI = i; });
    var hiB = M.bandFor(strip[hiI].mood), loB = M.bandFor(strip[loI].mood);
    parts.push('<use href="#' + hiB.icon + '" x="' + (+x(hiI) - 6.5).toFixed(1) + '" y="' + (+y(strip[hiI].mood) - 17).toFixed(1) + '" width="13" height="13" fill="none" stroke="rgb(' + hiB.rgb + ')" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>');
    parts.push('<use href="#' + loB.icon + '" x="' + (+x(loI) - 6.5).toFixed(1) + '" y="' + (+y(strip[loI].mood) + 5).toFixed(1) + '" width="13" height="13" fill="none" stroke="rgb(' + loB.rgb + ')" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>');
    parts.push('<text class="ml-axis" x="0" y="' + (top + 6) + '">10</text>');
    parts.push('<text class="ml-axis" x="0" y="' + (bot - 2) + '">0</text>');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  function renderCheckinCard() {
    var e = state.checkins[TODAY];
    var body = $('#moodCheckBody'), meta = $('#moodCheckMeta');
    if (e && e.done) {
      meta.textContent = 'Saved today';
      var pred = '';
      if (e.prediction) {
        pred = '<div class="ci-pred"><span class="ci-pred-k">Predicted · ' + e.probability + '%</span>' +
          '<span class="ci-pred-v">' + esc(e.prediction) + '</span>' +
          '<span class="ci-pred-d">Check back ' + (e.checkDate ? fmtDateShort(e.checkDate) : '') + '</span></div>';
      }
      body.innerHTML = '<div class="ci-answers">' +
        '<div class="ci-row"><span class="ci-k">What happened</span><span class="ci-v">' + esc(e.happened) + '</span></div>' +
        '<div class="ci-row"><span class="ci-k">Assuming</span><span class="ci-v">' + esc(e.assuming) + (e.alternative ? ' <em>or: ' + esc(e.alternative) + '</em>' : '') + '</span></div>' +
        '<div class="ci-row"><span class="ci-k">Next</span><span class="ci-v">' + esc(e.next) + '</span></div>' +
        '</div>' + pred +
        '<button class="text-btn ci-edit" id="moodCheckOpen">Edit check-in</button>';
    } else if (e && (e.happened || e.assuming || e.next)) {
      meta.textContent = 'Unfinished';
      body.innerHTML = '<p class="ci-blurb">You started a check-in today. It picks up at the question you left.</p>' +
        '<button class="ci-open" id="moodCheckOpen"><svg class="ic"><use href="#i-route"/></svg><span>Continue check-in</span></button>';
    } else {
      meta.textContent = '30 seconds';
      body.innerHTML = '<p class="ci-blurb">Three questions, one at a time: what happened, what you&rsquo;re assuming, what&rsquo;s next. An optional prediction at the end.</p>' +
        '<button class="ci-open" id="moodCheckOpen"><svg class="ic"><use href="#i-route"/></svg><span>Check in on today</span></button>';
    }
    var btn = $('#moodCheckOpen');
    if (btn) btn.addEventListener('click', openCi);
  }

  function renderYearlog() {
    var strip = M.strip(HISTORY, 30);
    var s = M.summary(HISTORY, 30);
    if (!strip.length) return;
    renderWeekSpark();
    var todayBand = M.bandFor(TODAY_DATA.mood);
    $('#ylRange').innerHTML = fmtDateShort(strip[0].date) + '<br>' + fmtDateShort(strip[strip.length - 1].date);
    $('#ylAvg').textContent = s.avg.toFixed(1);
    var delta = s.avg - s.yearAvg;
    $('#ylSub').innerHTML = 'Year <b>' + s.yearAvg.toFixed(1) + '</b> (' + (delta >= 0 ? '+' : '−') + Math.abs(delta).toFixed(1) + ') · today <b>' + TODAY_DATA.mood.toFixed(1) + '</b> ' + todayBand.label;

    var stripEl = $('#moodStrip');
    stripEl.innerHTML = '';
    strip.forEach(function (d) {
      var b = M.bandFor(d.mood);
      var cell = document.createElement('span');
      cell.className = 'ms-cell' + (d.today ? ' today' : '');
      cell.style.setProperty('--mrgb', b.rgb);
      stripEl.appendChild(cell);
    });
    stripEl.setAttribute('aria-label', 'Mood for the last 30 days: ' +
      s.counts.wired + ' Wired, ' + s.counts.bright + ' Bright, ' + s.counts.steady + ' Steady, ' +
      s.counts.flat + ' Flat, ' + s.counts.foggy + ' Foggy. Average ' + s.avg.toFixed(1) + '. Today ' + todayBand.label + '.');

    $('#moodLine').innerHTML = moodLineSvg(strip, s);

    $('#moodKey').innerHTML = M.BANDS.slice().reverse().map(function (b) {
      return '<span class="mk-item" style="--mrgb:' + b.rgb + '"><svg class="ic"><use href="#' + b.icon + '"/></svg>' +
        '<span class="mk-name">' + b.label + '</span><span class="mk-n">' + s.counts[b.key] + '</span></span>';
    }).join('');

    var mini = $('#yearStrip');
    mini.innerHTML = strip.map(function (d) {
      return '<i style="background:rgb(' + M.bandFor(d.mood).rgb + ')"></i>';
    }).join('');
    var cyFoot = currentLang() === 'cy';
    $('#yearFoot').textContent = (cyFoot ? I18n.t('mood.foot', 'cy') : 'Mood · 30-day average ') + s.avg.toFixed(1) + ' · ' + s.counts.wired + (cyFoot ? I18n.t('mood.wiredDays', 'cy') : ' Wired days');

    renderMood90();
    renderMovers();
    renderCheckinCard();
  }

  function moodLine90Svg(strip, avg, mv) {
    var tag = function (i, yPos, txt) {
      var tx = +(((i + 0.5) / (strip.length || 1)) * 322).toFixed(1), over = tx + 44 > 322;
      return '<text class="m90-tag" x="' + (over ? tx - 9 : tx + 9).toFixed(1) + '" y="' + yPos + '"' + (over ? ' text-anchor="end"' : '') + '>' + txt + '</text>';
    };
    var W = 322, H = 122, top = 8, bot = 110;
    var n = strip.length || 1;
    var x = function (i) { return ((i + 0.5) / n * W).toFixed(1); };
    var y = function (v) { return (bot - (v / 10) * (bot - top)).toFixed(1); };
    var parts = [];
    var lower = 0;
    M.BANDS.forEach(function (b) {
      var hi = Math.min(b.max, 10);
      var y1 = +y(hi), y2 = +y(lower);
      if (y2 - y1 > 0.5) parts.push('<rect x="0" y="' + y1 + '" width="' + W + '" height="' + (y2 - y1).toFixed(1) + '" fill="rgba(' + b.rgb + ',.06)"/>');
      lower = hi;
    });
    var ya = y(avg);
    parts.push('<line class="ml-avg" x1="0" y1="' + ya + '" x2="' + W + '" y2="' + ya + '"/>');
    var avgY = Math.max(top + 9, +ya - 6);
    parts.push('<text class="ml-avg-t" x="' + (W - 1) + '" y="' + avgY.toFixed(1) + '" text-anchor="end">avg ' + avg.toFixed(1) + '</text>');
    parts.push('<polyline class="ml-line m90-line" points="' + strip.map(function (d, i) { return x(i) + ',' + y(d.mood); }).join(' ') + '"/>');
    var last = strip[strip.length - 1];
    parts.push('<circle cx="' + x(strip.length - 1) + '" cy="' + y(last.mood) + '" r="3.1" fill="rgb(' + M.bandFor(last.mood).rgb + ')" class="ml-today"/>');
    if (mv && mv.up) {
      var bu = M.bandFor(mv.up.to);
      var upTop = +y(mv.up.to) - 17 < top;
      parts.push('<use href="#' + bu.icon + '" x="' + (+x(mv.up.index) - 6.5).toFixed(1) + '" y="' + (+y(mv.up.to) + (upTop ? 6 : -17)) + '" width="13" height="13" fill="none" stroke="rgb(' + bu.rgb + ')" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>');
      parts.push(tag(mv.up.index, (+y(mv.up.to) + (upTop ? 19 : -6)).toFixed(1), '+' + mv.up.delta.toFixed(1)));
    }
    if (mv && mv.down) {
      var bd = M.bandFor(mv.down.to);
      var dnBot = +y(mv.down.to) + 22 > bot;
      parts.push('<use href="#' + bd.icon + '" x="' + (+x(mv.down.index) - 6.5).toFixed(1) + '" y="' + (+y(mv.down.to) + (dnBot ? -17 : 5)) + '" width="13" height="13" fill="none" stroke="rgb(' + bd.rgb + ')" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>');
      parts.push(tag(mv.down.index, (+y(mv.down.to) + (dnBot ? -6 : 19)).toFixed(1), '\u2212' + Math.abs(mv.down.delta).toFixed(1)));
    }
    parts.push('<text class="ml-axis" x="0" y="' + (top + 6) + '">10</text>');
    parts.push('<text class="ml-axis" x="0" y="' + (bot - 2) + '">0</text>');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  function renderMood90() {
    var strip = M.strip(HISTORY, 90);
    var avg = M.average(HISTORY, 90);
    var mv = M.moves(HISTORY, 90);
    if (!strip.length) return;
    var first = fmtDateShort(strip[0].date).split(' ').slice(1).join(' ');
    var last = fmtDateShort(strip[strip.length - 1].date).split(' ').slice(1).join(' ');
    $('#m90Meta').textContent = first + ' – ' + last;
    $('#moodLine90').innerHTML = moodLine90Svg(strip, avg, mv);
    var notes = '';
    if (mv.up) {
      notes += '<div class="m90-note"><span class="m90-top"><svg class="ic" style="color:rgb(' + M.bandFor(mv.up.to).rgb + ')"><use href="#' + M.bandFor(mv.up.to).icon + '"/></svg>Biggest up</span>' +
        '<span class="m90-date">' + fmtDateShort(mv.up.date) + '</span>' +
        '<span class="m90-val">' + mv.up.from.toFixed(1) + ' → ' + mv.up.to.toFixed(1) + ' (+' + mv.up.delta.toFixed(1) + ')</span></div>';
    }
    if (mv.down) {
      notes += '<div class="m90-note"><span class="m90-top"><svg class="ic" style="color:rgb(' + M.bandFor(mv.down.to).rgb + ')"><use href="#' + M.bandFor(mv.down.to).icon + '"/></svg>Biggest down</span>' +
        '<span class="m90-date">' + fmtDateShort(mv.down.date) + '</span>' +
        '<span class="m90-val">' + mv.down.from.toFixed(1) + ' → ' + mv.down.to.toFixed(1) + ' (−' + Math.abs(mv.down.delta).toFixed(1) + ')</span></div>';
    }
    $('#m90Notes').innerHTML = notes;
  }

  function renderMovers() {
    var rows = M.checkinMoves(state.checkins, HISTORY, 90);
    $('#moversMeta').textContent = rows.length > 5 ? 'Top 5 of ' + rows.length + ' check-ins' : (rows.length ? rows.length + ' check-in' + (rows.length === 1 ? '' : 's') + ' · 90 days' : 'None yet · 90 days');
    if (!rows.length) {
      $('#moversList').innerHTML = '<p class="ci-blurb">Check in on a day and your words show up here beside the move in your mood.</p>';
      return;
    }
    $('#moversList').innerHTML = rows.slice(0, 5).map(function (m) {
      var b = M.bandFor(m.mood);
      var sign = m.delta >= 0 ? '+' : '−';
      return '<div class="mv-row">' +
        '<span class="mv-delta" style="color:rgb(' + b.rgb + ')">' + sign + Math.abs(m.delta).toFixed(1) + '</span>' +
        '<span class="mv-body"><span class="mv-head"><span class="mv-date">' + fmtDateShort(m.date) + '</span>' +
        '<span class="mv-band" style="--mrgb:' + b.rgb + '">' + b.label + ' · ' + m.mood.toFixed(1) + '</span></span>' +
        '<span class="mv-text">' + esc(m.happened) + '</span></span></div>';
    }).join('');
  }

  function openYearlog() {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'yearlog'); });
    $('#nav').classList.add('hidden');
    renderYearlog();
    var scr = $('.screen[data-screen="yearlog"]');
    if (scr) scr.scrollTop = 0;
  }

  /* Data lineage: one line per number — source, how it is computed, when it changed, the decision it informs */
  function openLineage() {
    $$('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'lineage'); });
    $('#nav').classList.add('hidden');
    $('#nav').inert = true;
    renderLineage();
    var scr = $('.screen[data-screen="lineage"]');
    if (scr) scr.scrollTop = 0;
    var close = $('#closeLineage');
    if (close) close.focus();
  }

  function renderLineage() {
    var rail = $('#linRail');
    if (!rail) return;
    var d = derive();
    var band = M.bandFor(TODAY_DATA.mood);
    var m = MOODS[state.mood] || MOODS.steady;
    var taken = state.supps.filter(Boolean).length;
    var bank = E.bank({
      sleepMin: TODAY_DATA.sleepMin, volumeKg: d.volumeToday, avgVolumeKg: AVG_VOLUME7,
      screenMin: state.screenTodayMin, screenCapMin: m.capMin,
      suppsTaken: taken, suppsTotal: DEMO.supps.length
    });
    var spent = FM.summary(state.spend, DEMO.spend.budget, TODAY.slice(0, 7), TODAY);
    var top = topFindings && topFindings.length ? topFindings[0] : null;
    var out = LN.build({
      today: TODAY,
      todayLabel: fmtDateShort(TODAY),
      clock: fmtClock(DEMO.nowMin),
      mood: { score: TODAY_DATA.mood, label: band.label, icon: band.icon },
      sleep: { bedMin: state.sleepPlan.bedtimeMin, wakeMin: state.sleepPlan.wakeMin },
      screen: { min: state.screenTodayMin, capMin: m.capMin, capLabel: m.capLabel, capFor: m.label },
      supps: DEMO.supps.map(function (x, i) { return { name: x.name, on: !!state.supps[i] }; }),
      exercises: DEMO.exercises.map(function (x, i) { return { sets: x.sets, reps: x.reps, weightKg: x.weightKg, perHand: x.perHand, on: !!state.exercises[i] }; }),
      cards: { due: S.dueCount(state.decks, TODAY), total: S.allCards(state.decks).length },
      spend: { total: spent.total, budget: spent.budget, entries: spent.count },
      mood30: HISTORY.slice(-30).map(function (x) { return x.mood; }),
      finding: top ? { effectSize: top.effectSize, title: top.title, pairs: allFindings.length } : null,
      historyDays: HISTORY.length,
      energy: { score: bank.score }
    });
    $('#linZero').textContent = out.anchor.value;
    $('#linZeroUnit').textContent = out.anchor.unit;
    $('#linZeroLabel').textContent = out.anchor.label;
    $('#linSub').textContent = out.anchor.sub;
    var live = out.rows.filter(function (r) { return r.updated.indexOf('Today') === 0; }).length;
    $('#linMeta').innerHTML = out.rows.length + ' metrics<br>' + live + ' live · ' + (out.rows.length - live) + ' sample';
    rail.innerHTML = out.rows.map(function (r) {
      return '<li class="lin-row" data-lin="' + r.id + '">' +
        '<span class="lin-node" aria-hidden="true"><svg class="ic"><use href="#' + r.icon + '"/></svg></span>' +
        '<div class="lin-body">' +
          '<div class="lin-top"><span class="lin-name">' + escapeHtml(r.name) + '</span>' +
          '<span class="lin-val">' + escapeHtml(r.value) + (r.unit ? ' <i>' + escapeHtml(r.unit) + '</i>' : '') + '</span></div>' +
          '<dl class="lin-meta">' +
            '<div class="lin-m"><dt>Source</dt><dd>' + escapeHtml(r.source) + '</dd></div>' +
            '<div class="lin-m"><dt>How</dt><dd>' + escapeHtml(r.how) + '</dd></div>' +
            '<div class="lin-m"><dt>Updated</dt><dd>' + escapeHtml(r.updated) + '</dd></div>' +
            '<div class="lin-m"><dt>Informs</dt><dd>' + escapeHtml(r.informs) + '</dd></div>' +
          '</dl>' +
        '</div>' +
      '</li>';
    }).join('');
  }

  /* check-in: emotion-tracker quick reflection shape — one question at a time, then an optional prediction */
  var CI_STEPS = M.CHECKIN;
  var CI = { step: 0, happened: '', assuming: '', alternative: '', next: '', prediction: '', probability: 60, showAlt: false };

  function ciEntry() {
    if (!state.checkins[TODAY]) {
      state.checkins[TODAY] = { happened: '', assuming: '', alternative: '', next: '', prediction: '', probability: 60, checkDate: null, done: false };
    }
    return state.checkins[TODAY];
  }

  function ciDraft() {
    var e = ciEntry();
    e.happened = CI.happened; e.assuming = CI.assuming; e.alternative = CI.alternative;
    e.next = CI.next; e.prediction = CI.prediction; e.probability = CI.probability;
    e.done = false;
    save();
  }

  function ciChip() {
    var b = M.bandFor(TODAY_DATA.mood);
    return '<span class="ci-chip" style="--mrgb:' + b.rgb + '"><svg class="ic"><use href="#' + b.icon + '"/></svg>' + b.label + '</span>';
  }

  function probWord(p) {
    return p < 35 ? 'Unlikely' : p < 65 ? 'Even odds' : p < 85 ? 'Likely' : 'Very likely';
  }

  function renderCi() {
    var prog = '';
    for (var i = 0; i < 4; i++) prog += '<i class="' + (i <= CI.step ? 'on' : '') + '"></i>';
    $('#ciProgress').innerHTML = prog;
    var html = '', cta = $('#ciCta'), skipPred = $('#ciSkipPred');
    if (CI.step < 3) {
      var q = CI_STEPS[CI.step];
      html += '<div class="ci-head"><span class="ci-kicker">' + q.kicker + ' · under a minute</span>' + ciChip() + '</div>';
      html += '<h2 class="ci-title" id="ciTitle">' + q.title + '</h2>';
      html += '<p class="ci-sub">' + q.hint + '</p>';
      html += '<textarea class="ci-input" id="ciInput" rows="4" placeholder="' + (q.ph || '') + '" aria-labelledby="ciTitle">' + esc(CI[q.key]) + '</textarea>';
      if (q.key === 'assuming') {
        html += '<button class="ci-alt-btn" id="ciAltBtn" type="button">' + (CI.showAlt ? 'Hide another explanation' : '+ Another explanation') + '</button>';
        if (CI.showAlt) html += '<textarea class="ci-input" id="ciAlt" rows="3" placeholder="Another way to read it — what else could explain it?" aria-label="Another explanation">' + esc(CI.alternative) + '</textarea>';
      }
      cta.textContent = 'Continue';
      cta.disabled = !String(CI[q.key]).trim();
      skipPred.hidden = true;
    } else {
      html += '<div class="ci-head"><span class="ci-kicker">Optional last step</span>' + ciChip() + '</div>';
      html += '<h2 class="ci-title" id="ciTitle">What do you think will happen?</h2>';
      html += '<p class="ci-sub">Optional — but a prediction you can be wrong about is where the learning comes from.</p>';
      html += '<textarea class="ci-input" id="ciPred" rows="3" placeholder="e.g. I will finish the session on Thursday." aria-labelledby="ciTitle">' + esc(CI.prediction) + '</textarea>';
      html += '<div class="ci-prob"><label class="ci-prob-l" for="ciProb">How likely?</label>' +
        '<input class="ci-prob-r" type="range" id="ciProb" min="0" max="100" step="10" value="' + CI.probability + '">' +
        '<span class="ci-prob-v" id="ciProbVal">' + CI.probability + '%<em class="ci-prob-w">' + probWord(CI.probability) + '</em></span></div>';
      html += '<p class="ci-note">You compare this with what happens on ' + fmtDateShort(M.checkDate(TODAY)) + '. The prediction locks when you finish.</p>';
      cta.textContent = String(CI.prediction).trim() ? 'Finish & lock prediction' : 'Finish';
      cta.disabled = false;
      skipPred.hidden = false;
    }
    var stage = $('#ciStage');
    stage.innerHTML = html;
    stage.scrollTop = 0;
    var input = $('#ciInput');
    if (input) input.addEventListener('input', function () {
      CI[CI_STEPS[CI.step].key] = input.value;
      ciDraft();
      cta.disabled = !input.value.trim();
    });
    var alt = $('#ciAlt');
    if (alt) alt.addEventListener('input', function () { CI.alternative = alt.value; ciDraft(); });
    var altBtn = $('#ciAltBtn');
    if (altBtn) altBtn.addEventListener('click', function () { uiTick(); CI.showAlt = !CI.showAlt; renderCi(); });
    var pred = $('#ciPred');
    if (pred) pred.addEventListener('input', function () {
      CI.prediction = pred.value;
      ciDraft();
      cta.textContent = pred.value.trim() ? 'Finish & lock prediction' : 'Finish';
    });
    var prob = $('#ciProb');
    if (prob) {
      prob.setAttribute('aria-valuetext', CI.probability + ' percent, ' + probWord(CI.probability));
      prob.addEventListener('input', function () {
        CI.probability = +prob.value;
        $('#ciProbVal').innerHTML = CI.probability + '%<em class="ci-prob-w">' + probWord(CI.probability) + '</em>';
        prob.setAttribute('aria-valuetext', CI.probability + ' percent, ' + probWord(CI.probability));
        ciDraft();
      });
    }
    var focusEl = $('#ciAlt') || $('#ciInput') || $('#ciPred');
    if (focusEl && document.activeElement !== focusEl) {
      try { focusEl.focus({ preventScroll: true }); } catch (e) { try { focusEl.focus(); } catch (e2) {} }
      if (focusEl.setSelectionRange && focusEl.value) { try { focusEl.setSelectionRange(focusEl.value.length, focusEl.value.length); } catch (e3) {} }
    }
  }

  function openCi() {
    var e = state.checkins[TODAY] || null;
    CI.step = e && e.done ? 0 : M.checkinStep(e);
    CI.happened = e ? e.happened : '';
    CI.assuming = e ? e.assuming : '';
    CI.alternative = e ? e.alternative : '';
    CI.next = e ? e.next : '';
    CI.prediction = e ? e.prediction : '';
    CI.probability = Math.round((e && typeof e.probability === 'number' ? e.probability : 60) / 10) * 10;
    CI.showAlt = false;
    CI.ret = document.activeElement;
    var el = $('#checkin');
    el.className = 'checkin open';
    el.setAttribute('aria-hidden', 'false');
    var appEl = $('.app');
    if (appEl) appEl.scrollTop = 0;
    renderCi();
  }

  function closeCi() {
    var el = $('#checkin');
    el.className = 'checkin';
    el.setAttribute('aria-hidden', 'true');
    renderAll();
    var back = (CI.ret && CI.ret !== document.body && document.body.contains(CI.ret) && !CI.ret.hidden) ? CI.ret : $('#moodCheckOpen');
    if (back && back.focus) { try { back.focus({ preventScroll: true }); } catch (e) { try { back.focus(); } catch (e2) {} } }
    CI.ret = null;
  }

  function ciFinish(skipPrediction) {
    var e = ciEntry();
    e.happened = CI.happened.trim(); e.assuming = CI.assuming.trim(); e.alternative = CI.alternative.trim();
    e.next = CI.next.trim();
    e.prediction = skipPrediction ? '' : CI.prediction.trim();
    e.probability = skipPrediction ? 60 : CI.probability;
    e.checkDate = e.prediction ? M.checkDate(TODAY) : null;
    uiDone();
    e.done = true;
    save();
    closeCi();
  }

  function reviewShare() {
    var ends = RV.listReviewEnds(HISTORY, TODAY, 8);
    var idx = clamp(state.reviewIndex || 0, 0, ends.length - 1);
    return RV.shareText(RV.buildReview(HISTORY, ends[idx]));
  }
  function judgesHtml(rv) {
    var JG = window.DaywardJudges;
    if (!JG) return '';
    var res = JG.verdicts(rv);
    return '<div class="rv-judges" id="rvJudges">' +
      '<span class="rv-judges-k">The judges</span>' +
      JG.svg(res) +
      '<p class="rv-judges-cap">' + JG.caption(res) + '</p>' +
      '</div>';
  }
  function renderReview() {
    var ends = RV.listReviewEnds(HISTORY, TODAY, 8);
    var wrap = $('#weekReview');
    if (!wrap || !ends.length) return;
    var idx = clamp(state.reviewIndex || 0, 0, ends.length - 1);
    state.reviewIndex = idx;
    var rv = RV.buildReview(HISTORY, ends[idx]);
    var auto = idx === 0 && RV.isSunday(TODAY);
    var open = auto || state.reviewOpen;
    if (!open) {
      wrap.innerHTML =
        '<button class="review-open" id="reviewOpen" aria-expanded="false">' +
          '<span class="ro-ic" aria-hidden="true"><svg class="ic"><use href="#i-week"/></svg></span>' +
          '<span class="ro-body"><span class="ro-kicker">Sunday review</span><span class="ro-title">What moved, what slipped, next week\'s target</span></span>' +
          '<svg class="ic ro-arrow" aria-hidden="true"><use href="#i-right"/></svg>' +
        '</button>';
      $('#reviewOpen').addEventListener('click', function () { state.reviewOpen = true; save(); renderReview(); });
      return;
    }
    if (!state.savedReviews) state.savedReviews = {};
    if (rv.hasCompare && rv.range && !state.savedReviews[rv.range.end]) {
      state.savedReviews[rv.range.end] = {
        savedAt: TODAY, range: rv.range.label, text: RV.shareText(rv),
        lead: rv.lead ? rv.lead.big + ' ' + rv.lead.caption : '',
        target: rv.target ? rv.target.headline : ''
      };
      save();
    }
    var savedCount = Object.keys(state.savedReviews).length;

    var h = '<section class="rv" id="rvCard" aria-label="Sunday review">';
    h += '<div class="rv-top"><span class="rv-kicker">Sunday review</span>' +
      '<span class="rv-nav">' +
        '<button class="rv-arrow" id="reviewPrev" aria-label="Older review"' + (idx < ends.length - 1 ? '' : ' disabled') + '><svg class="ic" aria-hidden="true"><use href="#i-left"/></svg></button>' +
        '<span class="rv-range">' + rv.range.label + '</span>' +
        '<button class="rv-arrow" id="reviewNext" aria-label="Newer review"' + (idx > 0 ? '' : ' disabled') + '><svg class="ic" aria-hidden="true"><use href="#i-right"/></svg></button>' +
      '</span>' +
      (auto ? '' : '<button class="text-btn rv-hide" id="reviewHide">Hide</button>') + '</div>';
    if (!rv.hasCompare) {
      h += judgesHtml(null);
      h += '<p class="rv-empty">Not enough days yet. The review needs this week and the one before it.</p></section>';
      wrap.innerHTML = h;
      return;
    }
    if (rv.lead) {
      var ser = rv.lead.series || { values: [], cap: null };
      var maxV = Math.max.apply(null, ser.values.concat([ser.cap || 0, 1]));
      var bars = ser.values.map(function (v) {
        var over = ser.cap != null && v > ser.cap;
        return '<i class="' + (over ? 'over' : '') + '" style="height:' + Math.max(3, Math.round(v / maxV * 100)) + '%"></i>';
      }).join('');
      var capLine = ser.cap != null ? '<span class="rv-capline" style="bottom:' + Math.round(ser.cap / maxV * 100) + '%"></span>' : '';
      h += '<div class="rv-leadbox" style="--c:var(--' + rv.lead.area + ');--cr:var(--' + rv.lead.area + '-rgb)">' +
        '<div class="rv-lead">' +
          '<span class="rv-big">' + rv.lead.big + '</span>' +
          '<span class="rv-cap"><b>' + rv.lead.caption + '</b> vs last week</span>' +
        whyBtn('week', 'Sunday review') +
      '</div>' +
        '<div class="rv-spark" aria-hidden="true">' + bars + capLine + '</div>' +
      '</div>';
    }
    h += judgesHtml(rv);
    h += '<div class="rv-stops">';
    rv.moved.forEach(function (it) {
      h += '<div class="rv-stop rv-moved" style="--c:var(--' + it.area + ');--cr:var(--' + it.area + '-rgb)">' +
        '<span class="rv-node" aria-hidden="true"></span>' +
        '<div class="rv-body"><span class="rv-label">Moved</span><p class="rv-head">' + it.headline + '</p><p class="rv-detail">' + it.detail + '</p></div>' +
      '</div>';
    });
    rv.slipped.forEach(function (it) {
      h += '<div class="rv-stop rv-slipped" style="--c:var(--' + it.area + ');--cr:var(--' + it.area + '-rgb)">' +
        '<span class="rv-node" aria-hidden="true"></span>' +
        '<div class="rv-body"><span class="rv-label">Slipped</span><p class="rv-head">' + it.headline + '</p><p class="rv-detail">' + it.detail + '</p></div>' +
      '</div>';
    });
    if (!rv.moved.length && !rv.slipped.length) {
      h += '<div class="rv-stop rv-steady" style="--c:var(--muted);--cr:147,157,178"><span class="rv-node" aria-hidden="true"></span><div class="rv-body"><span class="rv-label">Steady</span><p class="rv-head">A level week \u2014 nothing moved much.</p><p class="rv-detail">Same as last week across Move, Screen, Sleep, Supps and Mood.</p></div></div>';
    }
    h += '<div class="rv-stop rv-target" style="--c:var(--sun);--cr:var(--sun-rgb)">' +
      '<span class="rv-node" aria-hidden="true"></span>' +
      '<div class="rv-body"><span class="rv-label">Next week</span><p class="rv-head">' + rv.target.headline + '</p><p class="rv-detail">' + rv.target.detail + '</p>' +
      (rv.lastTarget ? '<p class="rv-last' + (rv.lastTarget.met ? ' met' : '') + '">Last week\'s target: ' + rv.lastTarget.headline + ' \u2014 ' + (rv.lastTarget.met ? 'hit' : 'missed') + ' (' + rv.lastTarget.actualText + ')</p>' : '') +
      '</div></div>';
    h += '</div>';
    h += '<div class="rv-foot">' +
      '<button class="rv-share" id="reviewShare"><svg class="ic" aria-hidden="true"><use href="#i-share"/></svg><span>Share this review</span></button>' +
      '<span class="rv-saved">Saved \u00b7 ' + savedCount + ' week' + (savedCount === 1 ? '' : 's') + '</span>' +
    '</div></section>';
    wrap.innerHTML = h;

    $('#reviewPrev').addEventListener('click', function () { state.reviewIndex = Math.min(ends.length - 1, idx + 1); save(); renderReview(); });
    $('#reviewNext').addEventListener('click', function () { state.reviewIndex = Math.max(0, idx - 1); save(); renderReview(); });
    var hide = $('#reviewHide');
    if (hide) hide.addEventListener('click', function () { state.reviewOpen = false; state.reviewIndex = 0; save(); renderReview(); });
    var shareBtn = $('#reviewShare');
    if (shareBtn) shareBtn.addEventListener('click', function () {
      var label = shareBtn.querySelector('span');
      var text = reviewShare();
      function done(msg) {
        label.textContent = msg;
        setTimeout(function () { if (label) label.textContent = 'Share this review'; }, 1800);
      }
      if (navigator.share) {
        navigator.share({ title: 'Dayward weekly review', text: text }).then(function () { done('Shared'); }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done('Copied'); }).catch(function () { done('Copy failed'); });
      } else {
        done('Copy unavailable');
      }
    });
  }

function escapeHtml(v) {
    return String(v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

var studyState = { revealed: false, extra: [], focus: null };
  var studyFlash = null;

  function focusReview(node) {
    if (!node) return;
    try { node.focus({ preventScroll: true }); } catch (e) { node.focus(); }
  }

  function renderStudyReview(due) {
    var el = $('#studyReview');
    var want = studyState.focus;
    studyState.focus = null;
    var reviewedToday = state.reviewLog.filter(function (e) { return e.at === TODAY; }).length;
    var extra = studyExtra();
    var total = reviewedToday + due.length + extra.length;
    if (!due.length && !extra.length) {
      var nd = S.nextDue(state.decks, TODAY);
      var tail = studyFlash ? (' · last: ' + studyFlash.grade + ', ' + S.gradeOutcome(studyFlash.grade, studyFlash.interval)) : '';
      el.innerHTML = '<div class="rv-done">' +
        '<span class="rv-done-k">Queue clear</span>' +
        '<b class="rv-done-n">' + reviewedToday + '</b>' +
        '<span class="rv-done-s">' + (reviewedToday ? ('cards graded today' + tail) : 'Nothing due today.') + '</span>' +
        '<span class="rv-done-n2">Next due ' + (nd ? fmtDateShort(nd) : 'soon') + '</span>' +
        '</div>';
      if (want) focusReview(el);
      return;
    }
    var card = due[0] || extra[0];
    var pv = S.preview(card, TODAY);
    var pct = total ? Math.round(reviewedToday / total * 100) : 0;
    var html = '<div class="rv-top"><span class="rv-deck">' + escapeHtml(card.deckName || card.deck || 'Deck') + '</span><span class="rv-count">' + (reviewedToday + 1) + ' / ' + total + '</span></div>' +
      '<div class="rv-progress"><i style="width:' + pct + '%"></i></div>' +
      '<div class="rv-q">' + escapeHtml(card.front) + '</div>';
    if (!studyState.revealed) {
      html += '<button class="rv-reveal" id="studyReveal" type="button">Show answer</button>';
    } else {
      html += '<div class="rv-a"><span class="rv-a-label">Answer</span><p>' + escapeHtml(card.back) + '</p></div>' +
        '<div class="rv-grades">' +
        '<button class="rv-grade again" data-grade="again" type="button" aria-keyshortcuts="1" aria-label="Again, ' + S.gradeOutcome('again', pv.again) + '"><b>Again</b><span>' + S.gradeShort('again', pv.again) + '</span></button>' +
        '<button class="rv-grade good" data-grade="good" type="button" aria-keyshortcuts="2" aria-label="Good, ' + S.gradeOutcome('good', pv.good) + '"><b>Good</b><span>' + S.gradeShort('good', pv.good) + '</span></button>' +
        '<button class="rv-grade easy" data-grade="easy" type="button" aria-keyshortcuts="3" aria-label="Easy, ' + S.gradeOutcome('easy', pv.easy) + '"><b>Easy</b><span>' + S.gradeShort('easy', pv.easy) + '</span></button>' +
        '</div>';
    }
    el.innerHTML = html;
    if (want === 'grades') focusReview(el.querySelector('.rv-grade.good'));
    else if (want === 'reveal') focusReview(el.querySelector('#studyReveal'));
  }

  function renderStudy() {
    renderLearn();
    renderWord();
var due = S.dueQueue(state.decks, TODAY);
    var all = S.allCards(state.decks);
    var studyLeftN = due.length + studyExtra().length;
    $('#studyBig').textContent = studyLeftN ? (studyLeftN + (studyLeftN === 1 ? ' card due' : ' cards due')) : 'All caught up';
    $('#studySource').textContent = state.decks.length + ' decks · ' + all.length + ' cards';
    var ret = S.retention(state.reviewLog);
    if (ret) {
      $('#studyRecall').textContent = String(ret.pct);
      $('#studyRecallLabel').textContent = 'Recall · ' + ret.reviews + ' reviews';
    } else {
      $('#studyRecall').textContent = '–';
      $('#studyRecallLabel').textContent = 'Recall';
    }
    renderStudyReview(due);
    renderWord();

    var mins = S.weekMinutes(D.study.minutes, state.reviewLog, TODAY);
    $('#studyMinMeta').textContent = 'Today ' + mins[mins.length - 1] + 'm · target ' + D.study.target + 'm';
    renderBars($('#studyBars'), mins, {
      labels: LAST7.map(function (day) { return DOW[new Date(day.date + 'T12:00:00Z').getUTCDay()]; }),
      max: 45,
      capPct: D.study.target / 45 * 100
    });

    var list = $('#deckList');
    list.innerHTML = '';
    state.decks.forEach(function (dk) {
      var dueN = S.deckDue(dk, TODAY);
      var ease = dk.cards.reduce(function (a, c) { return a + (Number(c.ease) || 2.5); }, 0) / Math.max(1, dk.cards.length);
      var row = document.createElement('div');
      row.className = 'deck-row' + (dueN ? '' : ' clear');
      row.setAttribute('data-deck', dk.id);
      row.setAttribute('tabindex', '-1');
      row.innerHTML = '<span class="dk-body"><span class="dk-name">' + escapeHtml(dk.name) + '</span>' +
        '<span class="dk-sub">' + dk.cards.length + ' cards · ease ' + (Math.round(ease * 100) / 100).toFixed(2) + '</span></span>' +
        '<span class="dk-due">' + (dueN ? dueN + ' due' : 'clear') + '</span>';
      list.appendChild(row);
    });
    $('#deckMeta').textContent = due.length + ' due · ' + all.length + ' cards';
    var nd2 = S.nextDue(state.decks, TODAY);
    $('#studyInsight').innerHTML = 'SM-2 · again −0.20 ease, easy +0.15' + (nd2 ? ' · next due ' + fmtDateShort(nd2) : '');
    renderSeries();
    renderWordWidget();
    renderTeacherEntry();
  }

  /* ---------- Teacher mode: quiz first, then the why ---------- */
  var TEACHER_N = 4;
  var teacherState = null;
  var teacherReturnFocus = null;

  function teacherBank() { return TC.extract(window.CANON || []); }

  function teacherSound(kind) {
    if (!soundOn()) return;
    if (mqReduce && mqReduce.matches) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime + 0.01;
    function tone(freq, at, dur, gain, type) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(gain, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(audio.master);
      o.start(at); o.stop(at + dur + 0.03);
    }
    if (kind === 'answer') {
      tone(1240, t, 0.055, 0.035, 'triangle');
    } else if (kind === 'finish') {
      [392, 523.25, 659.25].forEach(function (hz, n) {
        tone(hz, t + n * 0.11, 0.5, 0.06, 'sine');
      });
    }
  }

  function renderTeacherEntry() {
    var el = $('#teacherSub');
    if (!el) return;
    var t = state.teacher || {};
    el.textContent = t.runs
      ? (TEACHER_N + ' questions · best ' + t.best + ' of ' + TEACHER_N)
      : (TEACHER_N + ' questions from your courses');
  }

  function openTeacher() {
    var bank = teacherBank();
    if (!bank.length) return;
    var runs = state.teacher && state.teacher.runs ? state.teacher.runs : 0;
    teacherState = { items: TC.pick(bank, TODAY, TEACHER_N, runs), i: 0, picks: {}, done: false };
    teacherReturnFocus = document.activeElement;
    $$('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'teacher'); });
    $('#nav').classList.add('hidden');
    $('#nav').inert = true;
    renderTeacher();
    var scr = $('.screen[data-screen="teacher"]');
    if (scr) scr.scrollTop = 0;
    var back = $('#teacherBack');
    if (back) back.focus();
  }

  function closeTeacher() {
    teacherState = null;
    setTab('study');
    if (teacherReturnFocus && teacherReturnFocus.focus) teacherReturnFocus.focus();
    teacherReturnFocus = null;
  }

  function finishTeacher() {
    teacherState.done = true;
    var sc = TC.score(teacherState.items, teacherState.picks);
    var t = state.teacher || (state.teacher = { runs: 0, best: 0, answered: 0, correct: 0 });
    t.runs = (t.runs || 0) + 1;
    t.answered = (t.answered || 0) + sc.answered;
    t.correct = (t.correct || 0) + sc.correct;
    t.best = Math.max(t.best || 0, sc.correct);
    save();
    renderTeacherEntry();
    teacherSound('finish');
    renderTeacher();
    var scr = $('.screen[data-screen="teacher"]');
    if (scr) scr.scrollTop = 0;
  }

  function renderTeacher() {
    if (!teacherState) return;
    var body = $('#teacherBody');
    var items = teacherState.items;
    var total = items.length;
    var sc = TC.score(items, teacherState.picks);

    if (teacherState.done) {
      $('#teacherBig').textContent = sc.correct === total ? 'Four for four.' : 'Run complete.';
      $('#teacherSource').textContent = total + ' questions';
      $('#teacherAnchorLabel').textContent = 'Score';
      $('#teacherAnchor').textContent = String(sc.correct);
      $('#teacherAnchorUnit').textContent = '/ ' + total;
      var best = state.teacher && state.teacher.best ? state.teacher.best : sc.correct;
      var rows = items.map(function (it) {
        var ok = teacherState.picks[it.id] === it.answer;
        return '<li class="' + (ok ? 'ok' : 'miss') + '">' +
          '<span class="tq-li-mark" aria-hidden="true">' + (ok ? '✓' : '✕') + '</span>' +
          '<span class="tq-li-body"><span class="tq-li-title">' + escapeHtml(it.title || it.question) + '</span>' +
          '<span class="tq-li-strand">' + escapeHtml(it.strand) + ' · ' + (ok ? 'right' : 'answer: ' + escapeHtml(it.options[it.answer])) + '</span></span></li>';
      }).join('');
      body.innerHTML = '<div class="tq-finish">' +
        '<p class="tq-fin-line">You got <b>' + sc.correct + ' of ' + total + '</b> right. Best so far: ' + best + '.</p>' +
        '<ol class="tq-list">' + rows + '</ol>' +
        '<div class="tq-fin-actions">' +
        '<button class="tq-next" id="teacherAgain" type="button">Teach me ' + total + ' more</button>' +
        '<button class="tq-ghost" id="teacherDone" type="button">Back to Study</button>' +
        '</div></div>';
      return;
    }

    var item = items[teacherState.i];
    var pick = teacherState.picks[item.id];
    var answered = pick != null;
    var right = answered && pick === item.answer;
    $('#teacherBig').textContent = item.title || item.strand || 'Teacher mode';
    $('#teacherSource').textContent = 'Question ' + (teacherState.i + 1) + ' of ' + total;
    $('#teacherAnchorLabel').textContent = 'Question';
    $('#teacherAnchor').textContent = String(teacherState.i + 1);
    $('#teacherAnchorUnit').textContent = '/ ' + total;

    var keys = ['A', 'B', 'C'];
    var opts = item.options.map(function (o, i) {
      var cls = 'tq-opt';
      if (answered) {
        if (i === item.answer) cls += ' right';
        else if (i === pick) cls += ' wrong';
      }
      return '<button class="' + cls + '" type="button" data-opt="' + i + '"' + (answered ? ' disabled' : '') + '>' +
        '<span class="tq-key" aria-hidden="true">' + (answered && i === item.answer ? '✓' : keys[i]) + '</span>' +
        '<span class="tq-text">' + escapeHtml(o) + '</span></button>';
    }).join('');
    var html = '<div class="tq-card">' +
      '<div class="tq-top"><span class="tq-strand">' + escapeHtml(item.strand) + '</span><span class="tq-count">' + (teacherState.i + 1) + ' / ' + total + '</span></div>' +
      '<p class="tq-q" id="tqQ">' + escapeHtml(item.question) + '</p>' +
      '<div class="tq-opts" role="group" aria-labelledby="tqQ">' + opts + '</div></div>';
    if (answered) {
      html += '<div class="tq-why" role="status">' +
        '<span class="tq-verdict ' + (right ? 'right' : 'wrong') + '">' + (right ? '✓ Correct' : 'Not quite — the answer is ' + escapeHtml(item.options[item.answer])) + '</span>' +
        '<span class="tq-why-k">The why</span>' +
        '<div class="tq-why-title">' + escapeHtml(item.title || item.strand) + '</div>' +
        '<p class="tq-why-body">' + escapeHtml(item.body) + '</p>' +
        '<button class="tq-next" id="teacherNext" type="button">' +
        (teacherState.i === total - 1 ? 'See my score' : 'Next question') + ' <svg class="ic"><use href="#i-right"/></svg></button>' +
        '</div>';
    }
    body.innerHTML = html;
  }

function studyExtra() {
    var all = S.allCards(state.decks);
    return (studyState.extra || []).map(function (id) {
      for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
      return null;
    }).filter(Boolean);
  }

  function studyQueue() {
    var due = S.dueQueue(state.decks, TODAY);
    return due.length ? due : studyExtra();
  }

  /* Sound follows the outcome: a light tick per grade, a three-note rise when the queue clears. */
  function studyCue(done) {
    if (!soundOn()) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime;
    if (done) {
      playChime(ctx, t + 0.02, 523.25);
      playChime(ctx, t + 0.18, 659.25);
      playChime(ctx, t + 0.34, 783.99);
    } else {
      playTick(ctx, t + 0.01, 880);
    }
  }

  function gradeStudyCard(grade) {
    var queue = studyQueue();
    if (!queue.length) return;
    var card = queue[0];
    var res = S.gradeCard(state.decks, card.id, grade, TODAY);
    state.decks = res.decks;
    state.reviewLog = state.reviewLog.concat([S.logEntry(card, grade, TODAY, 12)]);
    studyState.extra = S.requeue(studyState.extra, card.id, grade);
    studyFlash = { grade: grade, interval: res.card.interval };
    studyState.revealed = false;
    restState.revealed = false;
    save();
    renderAll();
    studyCue(!studyQueue().length);
  }

  /* ---------- Study: series of the day (one curated 5-item set, rotates daily) ---------- */
  var seriesState = { active: false, revealed: false };

  function renderSeries() {
    var card = $('#seriesCard');
    if (!card) return;
    var srs = SRS.forDay(TODAY);
    var prog = SRS.progress(state.series, TODAY);
    var next = SRS.nextIndex(state.series, TODAY);
    var active = seriesState.active && next !== -1;
    $('#seriesTitle').textContent = srs.title;
    $('#seriesSub').textContent = srs.subject + ' · ' + srs.items.length + ' items';
    $('#seriesDone').textContent = String(prog.done);
    $('#seriesTotal').textContent = '/' + prog.total;
    $('#seriesLead').textContent = srs.lead;
    var entry = SRS.clean(state.series, TODAY);
    var rail = $('#seriesRail');
    rail.setAttribute('aria-label', prog.done + ' of ' + prog.total + ' done');
    var rh = '';
    for (var i = 0; i < prog.total; i++) {
      var isDone = entry.done.indexOf(i) !== -1;
      rh += '<i class="sr-node' + (isDone ? ' is-done' : '') + (active && i === next ? ' is-now' : '') + '">' +
        (isDone ? '<svg class="ic"><use href="#i-check"/></svg>' : '') + '</i>';
    }
    rail.innerHTML = rh;
    var body = $('#seriesBody');
    var cta = $('#seriesCta');
    if (active) {
      var item = srs.items[next];
      var html = '<div class="series-step"><span class="series-step-k">Item ' + (next + 1) + ' of ' + prog.total + '</span>' +
        '<p class="series-q">' + escapeHtml(item.q) + '</p>';
      if (!seriesState.revealed) {
        html += '<button class="series-reveal" id="seriesReveal" type="button">Show answer</button>';
      } else {
        html += '<div class="series-a"><span class="series-a-label">Answer</span><p>' + escapeHtml(item.a) + '</p></div>' +
          '<button class="series-next" id="seriesNext" type="button">' + (prog.done + 1 >= prog.total ? 'Finish series' : 'Got it · next item') + '</button>';
      }
      html += '</div>';
      body.innerHTML = html;
      cta.hidden = true;
    } else if (prog.complete) {
      body.innerHTML = '<div class="series-done"><b class="series-done-n">Series done</b><span class="series-done-s">Study is marked done for today.</span></div>';
      cta.hidden = false;
      cta.textContent = 'Replay series';
    } else {
      body.innerHTML = '<p class="series-nextline"><span>Up next</span>' + escapeHtml(srs.items[next].q) + '</p>';
      cta.hidden = false;
      cta.textContent = prog.done ? ('Continue · item ' + (next + 1)) : 'Start series';
    }
  }

  function seriesStart(focus) {
    if (SRS.nextIndex(state.series, TODAY) < 0) return;
    seriesState.active = true;
    seriesState.revealed = false;
    renderSeries();
    if (focus) { var rv = $('#seriesReveal'); if (rv) rv.focus(); }
  }

  function seriesCtaPress() {
    var prog = SRS.progress(state.series, TODAY);
    if (prog.complete) {
      state.series = SRS.replay(TODAY);
      save();
      seriesStart(true);
      return;
    }
    seriesStart(true);
  }

  function seriesNextPress() {
    if (!seriesState.active) return;
    var next = SRS.nextIndex(state.series, TODAY);
    if (next < 0) return;
    state.series = SRS.markDone(state.series, next, TODAY);
    var prog = SRS.progress(state.series, TODAY);
    seriesState.revealed = false;
    if (prog.complete) {
      seriesState.active = false;
      state.studyDone = true;
      save('series of the day');
      seriesCueComplete();
      renderAll();
      var cta = $('#seriesCta');
      if (cta) cta.focus();
    } else {
      save('series item ' + (next + 1));
      seriesCueStep();
      renderStudy();
      var rv = $('#seriesReveal');
      if (rv) rv.focus();
    }
  }

  /* ---------- word of the day: one curated word per date, reveal, mark learned ---------- */
  var wordRevealed = false;

  function wordCue(kind) {
    if (!soundOn() || (mqReduce && mqReduce.matches)) return;
    var cue = DW.cue(kind);
    if (!cue) return;
    var ctx = ensureAudio();
    if (!ctx || !audio) return;
    var t0 = ctx.currentTime + 0.02;
    cue.notes.forEach(function (n) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = n.type || 'sine';
      o.frequency.setValueAtTime(n.freq, t0 + n.at);
      g.gain.setValueAtTime(0.0001, t0 + n.at);
      g.gain.linearRampToValueAtTime(n.gain, t0 + n.at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + n.at + n.dur);
      o.connect(g); g.connect(audio.master);
      o.start(t0 + n.at); o.stop(t0 + n.at + n.dur + 0.05);
    });
  }

  function renderWordWidget() {
    var card = $('#wordCard');
    if (!card) return;
    var w = DW.wordFor(TODAY);
    var learned = DW.isLearned(state.wordMarks, TODAY);
    var week = DW.weekCount(state.wordMarks, TODAY);
    $('#wordMeta').textContent = 'No. ' + w.number + ' of ' + w.total + ' · ' + week + ' this week';
    $('#wordWord').textContent = w.word;
    $('#wordIpa').textContent = w.ipa;
    $('#wordPos').textContent = w.pos;
    card.setAttribute('data-learned', learned ? 'true' : 'false');
    var body = $('#wordBody');
    if (!learned && !wordRevealed) {
      body.innerHTML = '<p class="wd-hint">Say it once, then check the meaning.</p>' +
        '<button class="wd-reveal" id="wordReveal" type="button" aria-expanded="false" aria-controls="wordBody">Reveal meaning</button>';
      return;
    }
    body.innerHTML = '<div class="wd-answer">' +
      '<p class="wd-def">' + escapeHtml(w.meaning) + '</p>' +
      '<p class="wd-ex"><span class="wd-ex-k">In use</span>' + escapeHtml(w.example) + '</p>' +
      '<p class="wd-origin">' + escapeHtml(w.origin) + '</p>' +
      '</div>' +
      '<button class="wd-learn' + (learned ? ' on' : '') + '" id="wordLearn" type="button" aria-pressed="' + (learned ? 'true' : 'false') + '" aria-label="' + (learned ? 'Learned. Tap to undo.' : 'Mark today\'s word as learned') + '">' +
      '<svg class="ic" aria-hidden="true"><use href="#i-check"/></svg><span>' + (learned ? 'Learned' : 'Mark as learned') + '</span></button>';
  }

  function wordAction(ev) {
    var rv = ev.target.closest('#wordReveal');
    if (rv) {
      wordRevealed = true;
      wordCue('reveal');
      renderWordWidget();
      var learn = $('#wordLearn');
      if (learn) learn.focus({ preventScroll: true });
      return;
    }
    var btn = ev.target.closest('#wordLearn');
    if (!btn) return;
    var was = DW.isLearned(state.wordMarks, TODAY);
    state.wordMarks = DW.setLearned(state.wordMarks, TODAY, !was);
    wordRevealed = true;
    save();
    wordCue(was ? 'reveal' : 'learned');
    renderWordWidget();
    var again = $('#wordLearn');
    if (again) again.focus({ preventScroll: true });
  }

  if ($('#wordCard')) $('#wordCard').addEventListener('click', wordAction);

  /* ---------- year log calendar (date maths ported from solstice-calendar) ---------- */
  var CAL_MONTH = TODAY.slice(0, 7);
  var calLastFocus = null;

  function calTotals(ym) {
    var d = derive();
    var m = CAL.monthMatrix(ym + '-01', 1);
    var logged = 0, checkins = 0, perfect = 0, days = 0;
    var areas = [0, 0, 0, 0];
    m.days.forEach(function (iso) {
      if (iso.slice(0, 7) !== ym) return;
      var day = BY_DATE[iso];
      if (!day || iso > TODAY) return;
      var t = dayTicks(day, iso === TODAY, d);
      var n = t.reduce(function (a, b) { return a + b; }, 0);
      days++; checkins += n;
      for (var k = 0; k < 4; k++) areas[k] += t[k];
      if (n > 0) logged++;
      if (n === 4) perfect++;
    });
    return { logged: logged, checkins: checkins, perfect: perfect, days: days, areas: areas };
  }

  function renderCalStrip(ym) {
    var html = '';
    CAL.MONTHS_S.forEach(function (name, i) {
      var k = ym.slice(0, 4) + '-' + CAL.pad2(i + 1);
      html += '<button class="cal-m' + (k === ym ? ' on' : '') + '" data-m="' + k + '" aria-pressed="' + (k === ym) + '" aria-label="' + CAL.MONTHS[i] + ' ' + ym.slice(0, 4) + '">' + name.slice(0, 1) + '</button>';
    });
    $('#calMonths').innerHTML = html;
  }

  function renderYearLog() {
    var d = derive();
    var ym = CAL_MONTH;
    var m = CAL.monthMatrix(ym + '-01', 1);
    var tot = calTotals(ym);
    $('#calTitle').textContent = CAL.monthName(ym);
    $('#calMeta').innerHTML = tot.logged + ' of ' + tot.days + ' days<br>logged';
    renderCalStrip(ym);

    var dows = '';
    CAL.monthDowLabels(1).forEach(function (s) { dows += '<span>' + s.slice(0, 1) + '</span>'; });
    $('#calDows').innerHTML = dows;

    var html = '';
    m.days.forEach(function (iso) {
      var inMonth = iso.slice(0, 7) === ym;
      var day = BY_DATE[iso];
      var future = iso > TODAY;
      var isToday = iso === TODAY;
      var live = inMonth && day && !future;
      var ticks = live ? dayTicks(day, isToday, d) : [0, 0, 0, 0];
      var on = ticks.reduce(function (a, b) { return a + b; }, 0);
      var cls = 'cal-day' + (inMonth ? '' : ' out') + (future ? ' future' : '') + (isToday ? ' today' : '') + (on === 4 ? ' perfect' : '');
      var tk = '';
      ticks.forEach(function (v, k) {
        tk += '<i class="cal-tick' + (live ? (v ? ' on' : ' off') : ' void') + '"' + (live ? ' data-a="' + AREAS[k] + '"' : '') + '></i>';
      });
      var label = CAL.fmtDayLong(iso) + (live ? ', ' + on + ' of 4' : '');
      html += '<button class="' + cls + '" data-date="' + iso + '"' + (live ? '' : ' disabled') + ' aria-label="' + label + '">' +
        '<span class="cd-num">' + Number(iso.slice(8)) + '</span>' +
        '<span class="cd-ticks">' + tk + '</span>' +
      '</button>';
    });
    $('#calGrid').innerHTML = html;
    var firstLive = null;
    $$('#calGrid .cal-day').forEach(function (b) {
      b.setAttribute('tabindex', '-1');
      if (!b.disabled && !firstLive) firstLive = b;
    });
    var focusTarget = $('#calGrid .cal-day.today') || firstLive;
    if (focusTarget) focusTarget.setAttribute('tabindex', '0');
    $('#calPrev').disabled = ym <= '2026-01';
    $('#calNext').disabled = ym >= '2026-12';
    var areasHtml = '';
    tot.areas.forEach(function (n, k) {
      var pct = tot.days ? Math.round(n / tot.days * 100) : 0;
      areasHtml += '<div class="ct-row" data-a="' + AREAS[k] + '"><span class="ct-name">' + AREA_NAMES[AREAS[k]] + '</span>' +
        '<span class="ct-track"><i style="width:' + pct + '%"></i></span>' +
        '<span class="ct-val">' + n + '/' + tot.days + '</span></div>';
    });
    $('#calAreas').innerHTML = areasHtml;
    var pct = tot.days ? Math.round(tot.logged / tot.days * 100) : 0;
    var cons = '<div class="cc-head"><span class="sec-label">Consistency</span><span class="cc-meta">across 2026</span></div>' +
      '<div class="cc-anchor"><span class="cc-big">' + pct + '%</span><span class="cc-note">of ' + CAL.monthName(ym) + ' days logged</span>' + whyBtn('calendar', 'month consistency') + '</div>' +
      '<div class="cc-runs">';
    for (var ci = 0; ci < 4; ci++) {
      var dates = [];
      HISTORY.forEach(function (day, di) {
        if (dayTicks(day, di === HISTORY.length - 1, d)[ci]) dates.push(day.date);
      });
      cons += '<div class="cr-row" data-a="' + AREAS[ci] + '"><span class="cr-name">' + AREA_NAMES[AREAS[ci]] + '</span>' +
        '<span class="cr-run">now <b>' + H.currentStreak(dates, TODAY) + '</b></span>' +
        '<span class="cr-best">best <b>' + H.bestStreak(dates) + '</b></span></div>';
    }
    cons += '</div>';
    $('#calCons').innerHTML = cons;
    $('#calFoot').innerHTML = '<b>' + tot.checkins + '</b> check-ins this month' +
      (tot.perfect ? ' \u00b7 <b>' + tot.perfect + '</b> perfect' : '') +
      ' \u00b7 tap a day for the log \u00b7 sample';
  }

  function focusCalDay(iso) {
    var el = $('#calGrid .cal-day[data-date="' + iso + '"]');
    if (!el || el.disabled) return;
    $$('#calGrid .cal-day').forEach(function (b) { b.setAttribute('tabindex', '-1'); });
    el.setAttribute('tabindex', '0');
    el.focus();
  }

  function calStep(dir) {
    var next = CAL.addMonths(CAL_MONTH + '-01', dir).slice(0, 7);
    if (next < '2026-01' || next > '2026-12') return;
    CAL_MONTH = next;
    renderYearLog();
  }

  function openCalendar() {
    CAL_MONTH = TODAY.slice(0, 7);
    EV_VIEW = 'month';
    EV_MONTH = TODAY.slice(0, 7);
    EV_SELECTED = TODAY;
    EV_WEEK = TODAY;
    CAL_TAB = 'events';
    renderCalendar();
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'calendar'); });
    $('#nav').classList.add('hidden');
    var fp = $('#flowMic');
    if (fp) fp.classList.remove('on');
    var ln = $('#lightNudge');
    if (ln) { ln.classList.remove('show'); ln.setAttribute('aria-hidden', 'true'); ln.tabIndex = -1; }
    var scr = $('.screen[data-screen="calendar"]');
    if (scr) scr.scrollTop = 0;
  }

  /* ---------- calendar: events (month + week agenda; logic in src/lib/calviews.js) ---------- */
  var EV_VIEW = 'month';
  var EV_MONTH = TODAY.slice(0, 7);
  var EV_SELECTED = TODAY;
  var EV_WEEK = TODAY;
  var CAL_TAB = 'events';
  var EV_EDIT = null;
  var EV_CONFIRM = false;
  var EV_UNDO = null;

  function evState() { return Array.isArray(state.events) ? state.events : []; }

  function evTimeText(o) {
    if (o.allDay) return 'All day';
    return o.end && o.end > o.start ? o.start + '\u2013' + o.end : o.start;
  }

  function evItemHtml(o, cls) {
    return '<button type="button" class="' + cls + (o.allDay ? ' allday' : '') + '" data-ev-id="' + escHtml(o.id) + '" data-ev-date="' + o.date + '" aria-label="Edit ' + escHtml(o.title) + ', ' + evTimeText(o) + '">' +
      '<span class="ec-time">' + evTimeText(o) + '</span>' +
      '<span class="ec-name"><span class="ec-title">' + escHtml(o.title) + '</span>' +
        (o.recurring ? '<span class="ec-rep">' + escHtml(CVE.repeatLabel(o.rrule)) + '</span>' : '') +
      '</span>' +
    '</button>';
  }

  function evRepeatSelect(ev) {
    var kind = CVE.repeatKind(ev.rrule, ev.date);
    var html = [['none', 'Once'], ['daily', 'Every day'], ['weekly', 'Every week'], ['weekdays', 'Weekdays'], ['monthly', 'Every month']].map(function (o) {
      return '<option value="' + o[0] + '"' + (o[0] === kind ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
    if (kind === 'custom') html += '<option value="custom" selected>' + escHtml(CVE.repeatLabel(ev.rrule)) + '</option>';
    return html;
  }

  function evEditorHtml(ev) {
    var allDay = !ev.start;
    var actions = EV_CONFIRM
      ? '<div class="ec-confirm" role="alertdialog" aria-label="Delete this event?">' +
          '<p class="ec-confirm-q">Delete \u201c' + escHtml(ev.title) + '\u201d? You can undo straight after.</p>' +
          '<div class="ec-ed-actions"><button class="ec-danger" type="button" data-ev-act="confirm-del">Delete</button>' +
          '<button class="ec-ghost" type="button" data-ev-act="cancel-del">Keep it</button></div></div>'
      : '<div class="ec-ed-actions"><button class="ec-save" type="submit">Save</button>' +
          '<button class="ec-cancel" type="button" data-ev-act="cancel-edit">Cancel</button>' +
          '<button class="ec-del" type="button" data-ev-act="ask-del">Delete</button></div>';
    return '<form class="ec-editor" data-ev-edit="' + escHtml(ev.id) + '" autocomplete="off" aria-label="Edit ' + escHtml(ev.title) + '">' +
      '<p class="ec-ed-head">Edit event' + (ev.rrule ? ' \u00b7 ' + escHtml(CVE.repeatLabel(ev.rrule)) : '') + '</p>' +
      '<label class="ec-opt"><span class="ec-opt-l">Title</span>' +
        '<input class="ec-input" name="title" type="text" maxlength="80" required value="' + escHtml(ev.title) + '"></label>' +
      '<div class="ec-add-opts">' +
        '<label class="ec-opt"><span class="ec-opt-l">Date</span><input class="ec-date" name="date" type="date" required value="' + ev.date + '"></label>' +
        '<label class="ec-opt"><span class="ec-opt-l">Repeats</span><select class="ec-repeat" name="repeat">' + evRepeatSelect(ev) + '</select></label>' +
      '</div>' +
      '<div class="ec-ed-time">' +
        '<label class="ec-opt"><span class="ec-opt-l">Starts</span><input class="ec-date" name="start" type="time" value="' + (ev.start || '') + '"></label>' +
        '<label class="ec-opt"><span class="ec-opt-l">Ends</span><input class="ec-date" name="end" type="time" value="' + (ev.end || '') + '"></label>' +
      '</div>' +
      '<label class="ec-check"><input type="checkbox" name="allday"' + (allDay ? ' checked' : '') + '><span>All day</span></label>' +
      actions +
    '</form>';
  }

  function evUndoHtml() {
    if (!EV_UNDO) return '';
    return '<div class="ec-undo" role="status"><span>Deleted \u201c' + escHtml(EV_UNDO.title) + '\u201d.</span>' +
      '<button class="ec-undo-btn" type="button" data-ev-act="undo">Undo</button></div>';
  }

  function evSel(id) {
    return '[data-ev-id="' + String(id).replace(/["\\]/g, '\\$&') + '"]';
  }

  function focusEv(sel) {
    var el = sel && document.querySelector(sel);
    if (el && el.focus) el.focus();
  }

  function openEvEditor(id, occDate) {
    var ev = CVE.findEvent(evState(), id);
    if (!ev) return;
    EV_EDIT = id; EV_CONFIRM = false;
    if (CVE.isDate(occDate)) {
      EV_SELECTED = occDate; EV_MONTH = occDate.slice(0, 7); EV_WEEK = occDate;
    }
    renderEvents();
    focusEv('.ec-editor input[name="title"]');
  }

  function closeEvEditor(restoreFocus) {
    var id = EV_EDIT;
    EV_EDIT = null; EV_CONFIRM = false;
    renderEvents();
    if (restoreFocus) focusEv(evSel(id));
  }

  function evHintMsg(text, ok) {
    var hint = $('#evHint');
    if (!hint) return;
    hint.textContent = text;
    hint.classList.toggle('ok', !!ok);
  }

  function saveEventEdit(form) {
    var id = form.getAttribute('data-ev-edit');
    var cur = CVE.findEvent(evState(), id);
    if (!cur) return;
    var allDay = !!form.elements.allday.checked;
    var patch = {
      title: form.elements.title.value,
      date: form.elements.date.value,
      allDay: allDay,
      start: allDay ? null : form.elements.start.value,
      end: allDay ? null : form.elements.end.value
    };
    var rep = form.elements.repeat.value;
    if (rep !== 'custom') patch.repeat = rep;
    var next = CVE.updateEvent(evState(), id, patch);
    if (!next) {
      evHintMsg('Give it a title and a date first.', false);
      focusEv('.ec-editor input[name="title"]');
      return;
    }
    state.events = next;
    EV_EDIT = null; EV_CONFIRM = false; EV_UNDO = null;
    save('event edited');
    var ev = CVE.findEvent(next, id);
    if (ev) { EV_SELECTED = ev.date; EV_MONTH = ev.date.slice(0, 7); EV_WEEK = ev.date; }
    renderEvents();
    if (ev) {
      evHintMsg('Saved ' + ev.title + ' \u00b7 ' + CVE.dayLabel(ev.date, TODAY) + (ev.rrule ? ' \u00b7 ' + CVE.repeatLabel(ev.rrule) : '') + '.', true);
    }
    focusEv(evSel(id));
  }

  function confirmEvDelete() {
    var r = CVE.deleteEvent(evState(), EV_EDIT);
    if (!r) return;
    state.events = r.list;
    EV_EDIT = null; EV_CONFIRM = false;
    EV_UNDO = { snapshot: r.undo, title: r.undo.event.title };
    save('event deleted');
    renderEvents();
    evHintMsg('Deleted ' + r.undo.event.title + '.', false);
    focusEv('[data-ev-act="undo"]');
  }

  function undoEvDelete() {
    if (!EV_UNDO) return;
    var snap = EV_UNDO.snapshot;
    var next = CVE.restoreEvent(evState(), snap);
    EV_UNDO = null;
    if (!next) { renderEvents(); return; }
    state.events = next;
    save('event restored');
    EV_SELECTED = snap.event.date; EV_MONTH = snap.event.date.slice(0, 7); EV_WEEK = snap.event.date;
    renderEvents();
    evHintMsg('Restored ' + snap.event.title + ' \u00b7 ' + CVE.dayLabel(snap.event.date, TODAY) + (snap.event.rrule ? ' \u00b7 ' + CVE.repeatLabel(snap.event.rrule) : '') + '.', true);
    focusEv(evSel(snap.event.id));
  }


  function evEmptyHtml() {
    return '<div class="ec-empty"><p class="ec-empty-t">No events yet</p>' +
      '<p class="ec-empty-c">Add your first one above — try “Dentist tomorrow 9:30” or “Gym every Mon, Wed 18:00”.</p></div>';
  }

  function renderEvents() {
    if (!CVE || !$('#calEvents')) return;
    var events = evState();
    var isMonth = EV_VIEW === 'month';
    var sel = EV_SELECTED;
    var dots = CVE.monthDots(events, EV_MONTH);
    var monthCount = 0;
    Object.keys(dots).forEach(function (k) { monthCount += dots[k]; });
    var weekDays = CVE.weekAgenda(events, EV_WEEK, TODAY);
    var weekCount = weekDays.reduce(function (n, d) { return n + d.allDay.length + d.timed.length; }, 0);

    $('#evTitle').textContent = isMonth ? CVE.monthName(EV_MONTH) : (weekDays[0].date <= TODAY && TODAY <= weekDays[6].date ? 'This week' : CVE.weekRangeLabel(EV_WEEK));
    $('#evMeta').innerHTML = isMonth
      ? (monthCount ? monthCount + ' event' + (monthCount === 1 ? '' : 's') + '<br>this month' : 'No events<br>this month')
      : (weekCount ? weekCount + ' event' + (weekCount === 1 ? '' : 's') + '<br>this week' : 'No events<br>this week');
    $('#evRange').textContent = isMonth ? EV_MONTH.slice(0, 4) : CVE.weekRangeLabel(EV_WEEK);

    $('#evDows').hidden = !isMonth;
    $('#evGrid').hidden = !isMonth;
    $('#evDayCap').hidden = !isMonth;
    $('#evList').hidden = !isMonth;
    $('#evWeek').hidden = isMonth;

    if (isMonth) {
      var dows = '';
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (s) { dows += '<span>' + s.slice(0, 1) + '</span>'; });
      $('#evDows').innerHTML = dows;
      var m = CVE.monthMatrix(EV_MONTH + '-01', 1);
      var html = '';
      m.days.forEach(function (iso) {
        var n = dots[iso] || 0;
        var cls = 'ec-daycell' + (iso.slice(0, 7) === EV_MONTH ? '' : ' out') + (iso === TODAY ? ' today' : '') + (iso === sel ? ' sel' : '');
        var d = '';
        for (var k = 0; k < Math.min(3, n); k++) d += '<i></i>';
        html += '<button class="' + cls + '" type="button" data-date="' + iso + '" aria-pressed="' + (iso === sel) + '" aria-label="' +
          CVE.dayLabel(iso, TODAY) + (n ? ', ' + n + ' event' + (n === 1 ? '' : 's') : ', no events') + '">' +
          '<span class="ec-num">' + Number(iso.slice(8)) + '</span><span class="ec-dots">' + d + '</span></button>';
      });
      $('#evGrid').innerHTML = html;

      var day = CVE.dayAgenda(events, sel);
      var dayCount = day.allDay.length + day.timed.length;
      $('#evDayTitle').textContent = CVE.dayLabel(sel, TODAY);
      $('#evDayMeta').textContent = dayCount ? dayCount + ' event' + (dayCount === 1 ? '' : 's') : 'Free';
      var editEv = EV_EDIT ? CVE.findEvent(events, EV_EDIT) : null;
      if (EV_EDIT && !editEv) { EV_EDIT = null; EV_CONFIRM = false; }
      var listOpen = evUndoHtml() + (editEv ? evEditorHtml(editEv) : '');
      if (dayCount) {
        $('#evList').innerHTML = listOpen + day.allDay.map(function (o) { return evItemHtml(o, 'ec-item'); }).join('') +
          day.timed.map(function (o) { return evItemHtml(o, 'ec-item'); }).join('');
      } else if (!events.length) {
        $('#evList').innerHTML = listOpen + evEmptyHtml();
      } else {
        $('#evList').innerHTML = listOpen + '<p class="ec-none">Nothing on this day.</p>';
      }
    } else {
      var editEvW = EV_EDIT ? CVE.findEvent(events, EV_EDIT) : null;
      if (EV_EDIT && !editEvW) { EV_EDIT = null; EV_CONFIRM = false; }
      var weekOpen = evUndoHtml() + (editEvW ? evEditorHtml(editEvW) : '');
      if (!events.length) {
        $('#evWeek').innerHTML = weekOpen + evEmptyHtml();
      } else {
        $('#evWeek').innerHTML = weekOpen + weekDays.map(function (d) {
          var items = d.allDay.map(function (o) { return evItemHtml(o, 'ec-witem'); }).join('') +
            d.timed.map(function (o) { return evItemHtml(o, 'ec-witem'); }).join('');
          return '<div class="ec-wday' + (d.isToday ? ' today' : '') + '">' +
            '<div class="ec-wd"><span class="ec-wd-dow">' + d.dow + '</span><span class="ec-wd-num">' + d.dayNum + '</span></div>' +
            '<div class="ec-wd-items">' + (items || '<span class="ec-wfree" aria-hidden="true">\u2014</span>') + '</div></div>';
        }).join('');
      }
    }

    $$('#evViews .fseg-btn').forEach(function (b) {
      var on = b.getAttribute('data-ev-view') === EV_VIEW;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('#evPrev').setAttribute('aria-label', isMonth ? 'Previous month' : 'Previous week');
    $('#evNext').setAttribute('aria-label', isMonth ? 'Next month' : 'Next week');
    var dateInput = $('#evDate');
    if (dateInput && dateInput.value !== sel) dateInput.value = sel;
  }

  function renderCalTabs() {
    $$('#calTabs [data-cal-tab]').forEach(function (b) {
      var on = b.getAttribute('data-cal-tab') === CAL_TAB;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if ($('#calEvents')) $('#calEvents').hidden = CAL_TAB !== 'events';
    if ($('#calLog')) $('#calLog').hidden = CAL_TAB !== 'log';
  }

  function renderCalendar() {
    renderCalTabs();
    if (CAL_TAB === 'log') renderYearLog();
    else renderEvents();
  }

  function evStep(dir) {
    EV_EDIT = null; EV_CONFIRM = false;
    if (EV_VIEW === 'month') {
      EV_MONTH = CVE.addMonths(EV_MONTH + '-01', dir).slice(0, 7);
      EV_SELECTED = EV_MONTH === TODAY.slice(0, 7) ? TODAY : EV_MONTH + '-01';
    } else {
      EV_WEEK = CVE.addDays(EV_WEEK, dir * 7);
      EV_SELECTED = EV_WEEK;
    }
    renderEvents();
  }

  function evSelect(iso) {
    if (!CVE.isDate(iso)) return;
    EV_EDIT = null; EV_CONFIRM = false;
    EV_SELECTED = iso;
    EV_MONTH = iso.slice(0, 7);
    EV_WEEK = iso;
    renderEvents();
  }

  function submitQuickAdd(e) {
    if (e && e.preventDefault) e.preventDefault();
    var input = $('#evInput'), hint = $('#evHint');
    var dateVal = $('#evDate').value;
    var anchor = CVE.isDate(dateVal) ? dateVal : TODAY;
    var parsed = CVE.parseQuickAdd(input.value, anchor);
    if (!parsed) {
      hint.textContent = 'Give it a name first — e.g. “Dentist tomorrow 9:30”.';
      hint.classList.remove('ok');
      input.focus();
      return;
    }
    var rrule = parsed.rrule || CVE.repeatRule($('#evRepeat').value, parsed.date);
    var ev = CVE.makeEvent({ title: parsed.title, date: parsed.date, start: parsed.start, end: parsed.end, rrule: rrule });
    if (!ev) return;
    state.events = CVE.addEvent(evState(), ev);
    EV_UNDO = null;
    save('event');
    EV_MONTH = ev.date.slice(0, 7);
    EV_SELECTED = ev.date;
    EV_WEEK = ev.date;
    input.value = '';
    $('#evRepeat').value = 'none';
    renderEvents();
    hint.textContent = 'Added ' + ev.title + ' · ' + CVE.dayLabel(ev.date, TODAY) + (ev.rrule ? ' · ' + CVE.repeatLabel(ev.rrule) : '') + '.';
    hint.classList.add('ok');
  }

  function renderYearCard() {
    var d = derive();
    var months = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    var logged = 0, perfect = 0;
    HISTORY.forEach(function (day, i) {
      var t = dayTicks(day, i === HISTORY.length - 1, d);
      var n = t.reduce(function (a, b) { return a + b; }, 0);
      months[Number(day.date.slice(5, 7)) - 1] += n;
      if (n > 0) logged++;
      if (n === 4) perfect++;
    });
    var max = Math.max.apply(null, months) || 1;
    var bars = '';
    months.forEach(function (n, i) {
      bars += '<i class="yc-bar' + (i === 11 ? ' now' : '') + '" style="height:' + Math.max(10, Math.round(n / max * 100)) + '%"></i>';
    });
    $('#yearBars').innerHTML = bars;
    $('#yearSub').textContent = logged + ' days logged � ' + perfect + ' perfect';
  }

  function todayAreaDone(area) {
    if (area === 'move') return state.exercises.every(Boolean);
    if (area === 'screen') return state.screenLogged;
    if (area === 'sleep') return state.wind.every(Boolean);
    return state.supps.every(Boolean);
  }

  function toggleTodayArea(area) {
    var next;
    if (area === 'move') {
      next = !state.exercises.every(Boolean);
      state.exercises = state.exercises.map(function () { return next; });
    } else if (area === 'screen') {
      state.screenLogged = !state.screenLogged;
    } else if (area === 'sleep') {
      next = !state.wind.every(Boolean);
      state.wind = state.wind.map(function () { return next; });
    } else {
      next = !state.supps.every(Boolean);
      state.supps = state.supps.map(function () { return next; });
    }
    save();
    renderAll();
    renderDaySheet(TODAY);
    var btn = $('.sh-check[data-area="' + area + '"]');
    if (btn) btn.focus();
  }

  function renderDaySheet(iso) {
    var day = BY_DATE[iso];
    if (!day) return;
    var d = derive();
    var isToday = iso === TODAY;
    var ticks = dayTicks(day, isToday, d);
    var dt = CAL.fromYMD(iso);
    $('#sheetKicker').textContent = CAL.fmtDayLong(iso) + (isToday ? ' \u00b7 today' : ' \u00b7 day ' + (CAL.diffDays(HISTORY[0].date, iso) + 1) + ' of ' + HISTORY.length);
    $('#sheetTitle').textContent = dt.getDate() + ' ' + CAL.MONTHS[dt.getMonth()];

    var rows;
    if (isToday) {
      var bed = state.sleepPlan.bedtimeMin, wake = state.sleepPlan.wakeMin;
      var nightMin = ((wake - bed) % 1440 + 1440) % 1440;
      var missedSupps = D.supps.filter(function (s, i) { return !state.supps[i]; }).map(function (s) { return s.name; });
      var moveOn = state.exercises.every(Boolean);
      rows = [
        { a: 'move', ic: 'i-move', name: 'Move', on: moveOn,
          detail: moveOn ? (day.trainedBefore10 ? 'Trained by 10:00' : 'Session logged') : 'Not logged yet',
          val: day.volumeKg ? fmtKg(day.volumeKg) : '0 kg' },
        { a: 'screen', ic: 'i-screen', name: 'Screen', on: state.screenLogged,
          detail: state.screenLogged ? 'Logged for today' : 'Not logged yet',
          val: fmtMin(state.screenTodayMin) },
        { a: 'sleep', ic: 'i-sleep', name: 'Sleep', on: state.wind.every(Boolean),
          detail: fmtClock(bed) + ' to ' + fmtClock(wake),
          val: fmtMin(nightMin) },
        { a: 'supps', ic: 'i-supps', name: 'Supps', on: state.supps.every(Boolean),
          detail: state.supps.every(Boolean) ? 'Full stack' : ('Missed ' + missedSupps.join(', ')),
          val: state.supps.filter(Boolean).length + ' of 4' }
      ];
    } else {
      var missed = D.supps.filter(function (s, i) { return !day.supps[i]; }).map(function (s) { return s.name; });
      rows = [
        { a: 'move', ic: 'i-move', name: 'Move', on: day.moveDone,
          detail: day.moveDone ? (day.trainedBefore10 ? 'Trained by 10:00' : 'Session logged') : 'Rest day',
          val: day.volumeKg ? fmtKg(day.volumeKg) : '0 kg' },
        { a: 'screen', ic: 'i-screen', name: 'Screen', on: day.screenOk,
          detail: day.screenOk ? 'Under the 3h cap' : 'Over the 3h cap',
          val: fmtMin(day.screenMin) },
        { a: 'sleep', ic: 'i-sleep', name: 'Sleep', on: day.sleepOk,
          detail: fmtClock(day.bedtimeMin) + ' to ' + fmtClock(day.wakeMin) + ' \u00b7 ' + day.wakeups + (day.wakeups === 1 ? ' wakeup' : ' wakeups'),
          val: fmtMin(day.sleepMin) },
        { a: 'supps', ic: 'i-supps', name: 'Supps', on: day.suppsAll,
          detail: day.suppsAll ? 'Full stack' : ('Missed ' + missed.join(', ')),
          val: day.suppsCount + ' of 4' }
      ];
    }

    var body = '<div class="sh-weave">';
    ticks.forEach(function (v, k) {
      body += '<span class="sh-tick' + (v ? ' on' : ' off') + '" data-a="' + AREAS[k] + '"><i></i>' + AREA_NAMES[AREAS[k]] + '</span>';
    });
    body += '</div><div class="sh-rows">';
    rows.forEach(function (r) {
      body += '<div class="sh-row' + (r.on ? '' : ' off') + '" data-a="' + r.a + '">' +
        '<span class="sh-tile"><svg class="ic"><use href="#' + r.ic + '"/></svg></span>' +
        '<span class="sh-text"><span class="sh-name">' + r.name + '</span><span class="sh-detail">' + r.detail + '</span></span>' +
        '<span class="sh-val">' + r.val + '</span>' +
        (isToday ? '<button class="sh-check" data-area="' + r.a + '" aria-pressed="' + (r.on ? 'true' : 'false') + '" aria-label="' + (r.on ? 'Undo ' : 'Log ') + r.name + ' today"><svg class="ic"><use href="#i-check"/></svg></button>' : '') +
        '</div>';
    });
    body += '</div><div class="sh-foot"><span>Mood <b>' + day.mood.toFixed(1) + '</b> / 10</span><span>' + (isToday ? 'Tap a check to log today' : 'Sample data') + '</span></div>';
    $('#sheetBody').innerHTML = body;
  }

  function openDaySheet(iso) {
    if (!BY_DATE[iso]) return;
    calLastFocus = document.activeElement;
    renderDaySheet(iso);
    var sheet = $('#daySheet');
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    $('#sheetClose').focus();
  }

  function closeDaySheet() {
    var sheet = $('#daySheet');
    if (!sheet.classList.contains('open')) return;
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    if (calLastFocus && calLastFocus.focus) calLastFocus.focus();
    calLastFocus = null;
  }

  /* ---------- settings: export / import dayward.v1 ---------- */
  function setStatus(el, text, tone) {
    el.textContent = text;
    el.className = 'set-status' + (tone ? ' ' + tone : '');
  }

  function renderDeviceCard() {
    var grid = $('#devGrid');
    if (!grid || !window.DaywardDevices) return;
    var D = window.DaywardDevices;
    var h = D.fromHealth(state.health);
    var connected = null;
    var conns = state.connections || {};
    Object.keys(conns).forEach(function (id) {
      if (!connected && conns[id] && (conns[id].status === 'connected' || conns[id].status === 'imported')) connected = id;
    });
    var src = connected && SRC ? SRC.byId(connected) : null;
    var meta = $('#devMeta'), lead = $('#devLead');
    if (meta) {
      if (src) meta.textContent = src.name + ' · connected';
      else if (h) meta.textContent = h.source + ' · ' + h.days + ' day' + (h.days === 1 ? '' : 's');
      else meta.textContent = 'No device yet';
    }
    if (lead) {
      lead.textContent = h
        ? 'From your last import (' + h.from + ' to ' + h.to + '). Steps and sleep come from the file; heart rate, SpO2 and battery show when the file or a device carries them.'
        : 'A watch or band can hand Dayward five things: steps, heart rate, sleep, SpO2 and battery. Nothing is shown until a source actually delivers it.';
    }
    var cells = [
      { k: 'Steps', v: h && h.stepsAvg != null ? fmtKg(h.stepsAvg) : null, s: h && h.stepsAvg != null ? 'avg a day' : 'no reading yet' },
      { k: 'Heart rate', v: h && h.hrAvg != null ? h.hrAvg + ' bpm' : null, s: h && h.hrAvg != null ? 'avg' : 'needs a device' },
      { k: 'Sleep', v: h && h.sleepAvgMin != null ? fmtMin(h.sleepAvgMin) : null, s: h && h.sleepAvgMin != null ? 'avg a night' : 'no reading yet' },
      { k: 'SpO2', v: h && h.spo2Avg != null ? h.spo2Avg + '%' : null, s: h && h.spo2Avg != null ? 'avg' : 'needs a device' },
      { k: 'Battery', v: h && h.battery != null ? D.batteryText(h.battery) : null, s: h && h.battery != null ? 'last sync' : 'needs a device' }
    ];
    grid.innerHTML = cells.map(function (c) {
      var on = c.v != null;
      return '<div class="dev-cell' + (on ? ' on' : '') + '" role="listitem" data-k="' + c.k.toLowerCase().replace(/\s+/g, '-') + '">' +
        '<span class="dev-k">' + c.k + '</span>' +
        '<span class="dev-v">' + (on ? c.v : '—') + '</span>' +
        '<span class="dev-s">' + c.s + '</span>' +
      '</div>';
    }).join('');
  }

  function renderSettings() {
    var d = derive();
    var rows = [
      { a: 'move', label: I18n.t('nav.move', currentLang()), val: d.moveTitle + ' · ' + state.exercises.filter(Boolean).length + ' of ' + state.exercises.length + ' sets' },
      { a: 'screen', label: I18n.t('nav.screen', currentLang()), val: fmtMin(state.screenTodayMin) + ' logged · cap ' + d.m.capLabel },
      { a: 'sleep', label: I18n.t('nav.sleep', currentLang()), val: fmtClock(state.sleepPlan.bedtimeMin) + ' → ' + fmtClock(state.sleepPlan.wakeMin) },
      { a: 'supps', label: I18n.t('nav.supps', currentLang()), val: state.supps.filter(Boolean).length + ' of ' + state.supps.length + ' taken' }
    ];
    $('#backupRows').innerHTML = rows.map(function (r) {
      return '<div class="bk-line" data-a="' + r.a + '"><span class="bk-rail"><i class="bk-dot"></i></span>' +
        '<span class="bk-body"><span class="bk-label">' + r.label + '</span><span class="bk-val">' + r.val + '</span></span></div>';
    }).join('');
    $('#backupMeta').textContent = B.FORMAT + ' · schema ' + B.SCHEMA;
    $('#backupCount').textContent = Object.keys(state).length + ' ' + I18n.t('settings.backupCount', currentLang());
    var extras = B.extrasOf(state);
    $('#backupExtra').textContent = extras.length ? 'Also in the file: ' + extras.join(', ') : '';
    renderAiKey();
    renderLangToggle();
    renderSources();
    renderDeviceCard();
  }

  /* ---------- Connections: honest health/screen sources (see docs/SOURCES.md) ---------- */
  function sourceEnv() {
    var cap = window.Capacitor;
    var native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
    var plat = native && typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'web';
    return { native: native, platform: plat, plugins: (cap && cap.Plugins) ? cap.Plugins : {} };
  }
  function setSourcesStatus(msg) {
    var el = $('#sourcesStatus');
    if (el) el.textContent = msg || '';
  }
  function renderSources() {
    var box = $('#sourcesList');
    if (!box || !SRC) return;
    var env = sourceEnv();
    var map = state.connections || {};
    var now = new Date().toISOString();
    box.innerHTML = SRC.LIST.map(function (s) {
      var cap = SRC.capability(s, env);
      var c = map[s.id];
      var status = c && c.status ? c.status : cap.status;
      var live = status === 'connected' || status === 'imported';
      var btn = cap.action === 'connect'
        ? '<button type="button" class="src-btn" data-connect="' + s.id + '">Connect</button>'
        : '<button type="button" class="src-btn ghost" data-import="' + s.id + '">Import ' + escHtml(s.importLabel) + '</button>';
      var sync = live ? '<span class="src-sync">' + escHtml(SRC.stamp(c.lastSync, now)) + '</span>' : '';
      return '<div class="src-item" data-src="' + s.id + '" data-status="' + status + '">' +
        '<div class="src-top"><span class="src-name">' + escHtml(s.name) + '</span><span class="src-pill" data-st="' + status + '">' + escHtml(SRC.label(status)) + '</span></div>' +
        '<p class="src-reads">' + escHtml(s.reads) + '</p>' +
        '<p class="src-how">' + escHtml(live ? s.permission : cap.note) + '</p>' +
        '<div class="src-foot">' + btn + sync + '</div>' +
      '</div>';
    }).join('');
    var meta = $('#sourcesMeta');
    if (meta) meta.textContent = SRC.connectedCount(map) + ' connected';
    renderSourcePreview();
    var note = $('#sourcesNote');
    if (note) note.textContent = env.native
      ? 'Tap Connect to ask this phone for permission. Nothing is read until you allow it.'
      : 'Dayward only reads health and screen data with your permission. A browser can not \u2014 import an export instead.';
  }
  function markSource(id, status, method) {
    if (!state.connections || typeof state.connections !== 'object') state.connections = {};
    state.connections[id] = { status: status, lastSync: new Date().toISOString(), method: method };
    save('connections');
    renderSources();
  }
  function connectSource(id) {
    var s = SRC && SRC.byId(id);
    if (!s) return;
    var env = sourceEnv();
    var cap = SRC.capability(s, env);
    if (cap.action !== 'connect') { setSourcesStatus(SRC.label(cap.status) + ' \u2014 import a ' + s.importLabel + ' file instead.'); return; }
    var P = env.plugins && env.plugins[s.plugin];
    var req = P && (P.requestAuthorization || P.requestHealthPermissions);
    if (typeof req !== 'function') { setSourcesStatus(s.name + ' needs the ' + s.plugin + ' plugin with a permission call.'); return; }
    try {
      Promise.resolve(req.call(P, { permissions: [s.permission] })).then(function (res) {
        var out = res === true ? 'granted' : (res === false ? 'denied' : (res && res.status) || 'granted');
        var st = SRC.afterRequest(typeof out === 'string' ? out : 'denied');
        if (st === 'connected') markSource(id, 'connected', 'native');
        else { if (!state.connections) state.connections = {}; state.connections[id] = { status: st, lastSync: null }; save('connections'); renderSources(); }
        setSourcesStatus(st === 'connected' ? s.name + ' connected.' : s.name + ': permission not granted.');
      }).catch(function () {
        setSourcesStatus(s.name + ' refused the permission request.');
      });
    } catch (e) {
      setSourcesStatus(s.name + ' could not ask for permission on this build.');
    }
  }
  /* ---------- source import preview: parse first, apply only on tap ---------- */
  var pendingImport = null;
  function renderSourcePreview() {
    var empty = $('#sourcesEmpty');
    var hasDays = !!(state.sourceDays && Object.keys(state.sourceDays).length);
    if (empty) empty.hidden = hasDays;
    var box = $('#sourcePreview');
    if (!box) return;
    if (!pendingImport) { box.hidden = true; box.innerHTML = ''; return; }
    var s = SRC.byId(pendingImport.id);
    var sum = pendingImport.res.summary;
    var warn = pendingImport.res.warnings && pendingImport.res.warnings.length ? '<p class="src-pv-sub">' + escHtml(pendingImport.res.warnings.join(' ')) + '</p>' : '';
    box.hidden = false;
    box.innerHTML = '<p class="src-pv-line">' + escHtml(s.name + ' \u00b7 ' + SRCP.headline(sum)) + '</p>' +
      '<p class="src-pv-sub">' + escHtml((sum.from || '') + ' \u2192 ' + (sum.to || '')) + '</p>' + warn +
      '<div class="src-foot"><button type="button" class="src-btn" data-apply-import="1">Use this data</button>' +
      '<button type="button" class="src-btn ghost" data-drop-import="1">Not this file</button></div>';
  }
  function applyPendingImport() {
    if (!pendingImport) return;
    state.sourceDays = SRCP.merge(state.sourceDays || {}, pendingImport.res.days);
    save('connections');
    var id = pendingImport.id;
    var days = pendingImport.res.summary.days;
    markSource(id, 'imported', 'file');
    setSourcesStatus('Imported ' + days + (days === 1 ? ' day.' : ' days.'));
    pendingImport = null;
    renderSourcePreview();
  }
  document.addEventListener('click', function (ev) {
    var c = ev.target && ev.target.closest ? ev.target.closest('[data-connect]') : null;
    if (c) { connectSource(c.getAttribute('data-connect')); return; }
    if (ev.target && ev.target.closest && ev.target.closest('[data-apply-import]')) { applyPendingImport(); return; }
    if (ev.target && ev.target.closest && ev.target.closest('[data-drop-import]')) { pendingImport = null; renderSourcePreview(); setSourcesStatus('Nothing imported.'); return; }
    var i = ev.target && ev.target.closest ? ev.target.closest('[data-import]') : null;
    if (i) {
      var fileEl = $('#sourceFile');
      if (fileEl) { fileEl.setAttribute('data-for', i.getAttribute('data-import')); fileEl.click(); }
    }
  });
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target : null;
    if (!t || !t.closest) return;
    var go = t.closest('[data-digest-go], [data-wins-go]');
    if (go) {
      setTab(go.getAttribute('data-digest-go') || go.getAttribute('data-wins-go'));
      return;
    }
    var act = t.closest('[data-recap-action]');
    if (act) {
      if (act.getAttribute('data-recap-action') === 'lesson') openLearn();
      return;
    }
    var weak = t.closest('[data-weak-deck]');
    if (weak) openWeakDeck(weak.getAttribute('data-weak-deck'));
  });
  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (!el || el.id !== 'sourceFile' || !el.files || !el.files.length) return;
    var f = el.files[0];
    var want = el.getAttribute('data-for');
    var id = want || (SRC && SRC.detectImport(f.name));
    el.value = '';
    if (!id) { setSourcesStatus('Could not tell which source ' + f.name + ' is from \u2014 name the file after it (export.xml, Fitbit CSV, Takeout).'); return; }
    var s = SRC.byId(id);
    if (!SRCP || !window.FileReader) { markSource(id, 'imported', 'file'); setSourcesStatus('Read ' + s.name + ' from ' + f.name + '.'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var res = SRCP.parseFile(f.name, String(reader.result || ''), id);
      if (!res.ok) { setSourcesStatus('Could not read ' + f.name + ' (' + res.error + ') \u2014 export it again from ' + s.name + '.'); return; }
      pendingImport = { id: id, name: f.name, res: res };
      renderSourcePreview();
      setSourcesStatus('Read ' + f.name + ' \u2014 check the preview, then use it.');
    };
    reader.onerror = function () { setSourcesStatus('Could not open ' + f.name + '.'); };
    reader.readAsText(f);
  });

  var DIRTY = {today: true, breath: true, food: true, habits: true, move: true, screen: true, sleep: true, supps: true, week: true, study: true, courses: true, yearlog: true, calendar: true, settings: true, medals: true, challenge: true, money: true, weather: true, learn: true , savelater: true };
  /* ---------- Breath screen (DaywardBreath: box, 4-7-8, calm) ---------- */
  var BRV = { pattern: 'box', length: 60, running: false, start: 0, plan: null, timer: 0, bound: false };

  function brToday() { return new Date().toISOString().slice(0, 10); }

  function brRing(progress) {
    var host = document.querySelector('.screen[data-screen="breath"]');
    if (!host) return;
    var ring = host.querySelector('#brProg');
    if (!ring || !ring.r) return;
    var c = 2 * Math.PI * ring.r.baseVal.value;
    ring.style.strokeDasharray = c.toFixed(1);
    ring.style.strokeDashoffset = (c * (1 - Math.max(0, Math.min(1, progress)))).toFixed(1);
  }

  function brStep() {
    var B = window.DaywardBreath;
    if (!B || !BRV.plan) return;
    var host = document.querySelector('.screen[data-screen="breath"]');
    var t = (Date.now() - BRV.start) / 1000;
    var ph = B.phaseAt(BRV.plan, t);
    if (host) {
      var phaseEl = host.querySelector('#brPhase');
      if (phaseEl && ph.label) phaseEl.textContent = ph.label;
      var countEl = host.querySelector('#brCount');
      if (countEl) countEl.textContent = Math.max(1, Math.ceil(ph.remaining || 0));
    }
    brRing(ph.progress || 0);
    if (ph.done) brFinish();
  }

  function brFinish() {
    if (BRV.timer) { clearInterval(BRV.timer); BRV.timer = 0; }
    BRV.running = false;
    var mins = BRV.plan ? Math.max(1, Math.round(BRV.plan.seconds / 60)) : 1;
    state.breaths = (state.breaths || []).concat([{ date: brToday(), minutes: mins }]);
    if (typeof save === 'function') save('breath');
    BRV.plan = null;
    renderBreath();
  }

  function brToggle() {
    var B = window.DaywardBreath;
    if (!B) return;
    if (BRV.running) {
      if (BRV.timer) { clearInterval(BRV.timer); BRV.timer = 0; }
      BRV.running = false;
      BRV.plan = null;
      renderBreath();
      return;
    }
    BRV.plan = B.plan(BRV.pattern, BRV.length);
    BRV.start = Date.now();
    BRV.running = true;
    BRV.timer = setInterval(brStep, 100);
    renderBreath();
    brStep();
  }

  function bindBreath() {
    var host = document.querySelector('.screen[data-screen="breath"]');
    if (!host) return;
    host.addEventListener('click', function (ev) {
      if (ev.target.closest('#breathBack')) { setTab('today'); return; }
      var p = ev.target.closest('[data-br-pat]');
      if (p) { if (!BRV.running) { BRV.pattern = p.getAttribute('data-br-pat'); renderBreath(); } return; }
      var l = ev.target.closest('[data-br-len]');
      if (l) { if (!BRV.running) { BRV.length = +l.getAttribute('data-br-len'); renderBreath(); } return; }
      if (ev.target.closest('#brStart')) brToggle();
    });
  }

  function renderBreath() {
    var B = window.DaywardBreath;
    var host = document.querySelector('.screen[data-screen="breath"]');
    if (!B || !host) return;
    if (!BRV.bound) { BRV.bound = true; bindBreath(); }
    var patEl = host.querySelector('#brPatterns');
    if (patEl) patEl.innerHTML = B.PATTERNS.map(function (p) {
      return '<button type="button" class="br-pat' + (BRV.pattern === p.id ? ' on' : '') + '" data-br-pat="' + p.id + '" aria-pressed="' + (BRV.pattern === p.id ? 'true' : 'false') + '"><span class="br-pat-name">' + p.name + '</span><span class="br-pat-note">' + p.note + '</span></button>';
    }).join('');
    var lenEl = host.querySelector('#brLengths');
    if (lenEl) lenEl.innerHTML = B.LENGTHS.map(function (s) {
      return '<button type="button" class="br-len' + (BRV.length === s ? ' on' : '') + '" data-br-len="' + s + '" aria-pressed="' + (BRV.length === s ? 'true' : 'false') + '">' + Math.round(s / 60) + ' min</button>';
    }).join('');
    var sum = B.summarise(state.breaths || [], brToday());
    var sumEl = host.querySelector('#brSum');
    if (sumEl) sumEl.textContent = sum.totalMinutes > 0 ? (sum.totalMinutes + ' min meditated · ' + sum.streak + ' day streak') : 'No minutes yet · your first session starts the streak.';
    var startEl = host.querySelector('#brStart');
    if (startEl) startEl.textContent = BRV.running ? 'Stop' : ('Start ' + Math.round(BRV.length / 60) + ' min');
    if (!BRV.running) {
      var phaseEl = host.querySelector('#brPhase');
      if (phaseEl) phaseEl.textContent = B.pattern(BRV.pattern).name;
      var countEl = host.querySelector('#brCount');
      if (countEl) countEl.textContent = B.pattern(BRV.pattern).steps[0].sec;
      brRing(0);
    }
  }

  var DIRTY = { today: true, food: true, move: true, screen: true, sleep: true, supps: true, week: true, study: true, yearlog: true, calendar: true, settings: true, medals: true, lineage: true , savelater: true, health: true };
  var DIRTY = { today: true, food: true, move: true, screen: true, sleep: true, supps: true, week: true, study: true, yearlog: true, calendar: true, settings: true, medals: true, lineage: true, health: true };
  function studyScheduler() { return state.studyScheduler === 'fsrs' ? 'fsrs' : 'sm2'; }

  function fsrsCards() {
    var out = [];
    (state.decks || []).forEach(function (d) {
      (d.cards || []).forEach(function (c) { out.push(c.fsrs || FSR.fromSm2(c, new Date(TODAY + 'T09:00:00'))); });
    });
    return out;
  }

  function renderRetention() {
    if (!$('#retentionCard')) return;
    var today = new Date(TODAY + 'T09:00:00');
    var cards = fsrsCards();
    var pct = FSR.predictedRetention ? FSR.predictedRetention(cards, today) : null;
    var pctEl = $('#retentionPct');
    if (pctEl) pctEl.textContent = pct == null ? '—' : String(pct);
    var bars = $('#retentionBars');
    if (bars && FSR.forecast) {
      var rows = FSR.forecast(cards, today, 14);
      var max = 1;
      rows.forEach(function (r) { if (r.due > max) max = r.due; });
      bars.innerHTML = rows.map(function (r) {
        var h = Math.round(r.due / max * 100);
        return '<span class="ret-bar' + (r.day === 0 ? ' now' : '') + '"><i style="height:' + Math.max(h, 4) + '%"></i><em>' + r.due + '</em></span>';
      }).join('');
    }
    var meta = $('#retentionMeta');
    if (meta) meta.textContent = 'FSRS · next 14 days · ' + (pct == null ? 'no reviewed cards yet' : 'scheduled');
  }

  function renderStudySched() {
    if (!$('#studySched')) return;
    var cur = studyScheduler();
    $('#studySched .sched-btn').forEach(function (b) {
      var on = b.getAttribute('data-scheduler') === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var sm2 = $('#schedSm2Due'), fsrs = $('#schedFsrsDue');
    if (sm2) sm2.textContent = String(S.dueCount(state.decks, TODAY));
    if (fsrs) fsrs.textContent = String(FSR.dueCount(fsrsCards(), new Date(TODAY + 'T23:59:59')));
    renderRetention();
  }

  function setStudyScheduler(name) {
    if (name !== 'fsrs' && name !== 'sm2') return;
    state.studyScheduler = name;
    if (name === 'fsrs' && FSR && FSR.migrateDecks) {
      state.decks = FSR.migrateDecks(state.decks, new Date(TODAY + 'T09:00:00'));
    }
    save();
    renderStudySched();
  }

  function renderScreen(name) {
    if (name === 'today') { renderToday(); renderExcuse(); renderFood(); renderRoutines(); renderCoach(); renderEnergy(); renderMiles(); renderTasks(); }
    else if (name === 'food') renderFoodScreen();
    else if (name === 'habits') renderHabits();
    else if (name === 'savelater') renderSavelater();
    else if (name === 'move') { renderMove(); renderRecords(); renderHistory(); renderMiles(); renderStrain(); renderMoveImported(); renderRuns(); renderLongevity(); }
    else if (name === 'screen') renderScreenTime();
    else if (name === 'sleep') { renderSleep(); renderRecovery(); }
    else if (name === 'supps') renderSupps();
    else if (name === 'week') { renderWeek(); renderYearCard(); renderReview(); renderMedalsTeaser(); renderWhatIf(); }
    else if (name === 'study') { renderStudy(); renderStudySched(); }
    else if (name === 'courses') renderCourses();
    else if (name === 'learn') renderLearn();
    else if (name === 'money') { renderMoney(); renderMoneyLedger(); renderMoneyBudgetVA(); }
    else if (name === 'money') renderMoney();
    else if (name === 'breath') renderBreath();
    else if (name === 'health') renderHealthScreen();
    else if (name === 'food') renderFoodScreen();
    else if (name === 'yearlog') renderYearlog();
    else if (name === 'calendar') renderCalendar();
    else if (name === 'medals') renderMedals();
    else if (name === 'lineage') renderLineage();
    else if (name === 'settings') renderSettings();
    else if (name === 'challenge') renderChallenge();
    else if (name === 'habits') { renderHabits(); renderHabitIcons(); renderHabitTemplates(); }
    else if (name === 'weather') renderWeather();
    else if (name === 'reminders') renderReminders();
    DIRTY[name] = false;
  }
  function renderAll() {
    renderMood();
    Object.keys(DIRTY).forEach(function (k) { DIRTY[k] = true; });
    var activeScreen = $('.screen.active');
    if (activeScreen) renderScreen(activeScreen.getAttribute('data-screen'));
    renderRest();
    renderTonight();
  }
  function setBackgroundInert(on, includeWrapped) {
    ['.screens', '#nav'].forEach(function (sel) {
      var el = $(sel);
      if (el) el.inert = on || (sel === '#nav' && el.classList.contains('hidden'));
    });
    if (includeWrapped) {
      var wrap = $('#wrapped');
      if (wrap) wrap.inert = on;
    }

  }

  /* ---------- Rest & recall: the rest ring on Move serves the next due card ---------- */
  var REST_SECONDS = 90;
  var restState = { running: false, total: REST_SECONDS, endsAt: 0, revealed: false };
  var restTimer = null;
  var restFocus = null;

  function restLeft() {
    return restState.running ? Math.max(0, Math.ceil((restState.endsAt - Date.now()) / 1000)) : restState.total;
  }

  function renderRestCard() {
    var el = $('#restCard');
    if (!el) return;
    var queue = studyQueue();
    var card = queue[0] || null;
    el.setAttribute('data-state', restState.running ? (card ? (restState.revealed ? 'answered' : 'prompt') : 'empty') : 'idle');
    if (!restState.running) {
      el.innerHTML = '<span class="rc-kicker">Rest ring</span>' +
        '<p class="rc-q">One card while you recover.</p>' +
        '<p class="rc-a">' + queue.length + ' card' + (queue.length === 1 ? '' : 's') + ' waiting' + (card ? ' · ' + escapeHtml(card.deckName || card.deck || '') : '') + '</p>';
      return;
    }
    if (!card) {
      el.innerHTML = '<span class="rc-kicker">Rest ring</span>' +
        '<p class="rc-q">No cards left today.</p>' +
        '<p class="rc-a">Next due ' + fmtDateShort(S.nextDue(state.decks, TODAY) || TODAY) + '</p>';
      return;
    }
    var pv = S.preview(card, TODAY);
    var html = '<span class="rc-kicker">' + escapeHtml(card.deckName || card.deck || 'Deck') + '</span>' +
      '<p class="rc-q">' + escapeHtml(card.front) + '</p>';
    if (!restState.revealed) {
      html += '<button class="rc-reveal" id="restReveal" type="button">Show answer</button>';
    } else {
      html += '<span class="rc-a-label">Answer</span>' +
        '<p class="rc-a">' + escapeHtml(card.back) + '</p>' +
        '<div class="rc-grades">' +
        '<button class="rc-grade again" data-grade="again" type="button"><b>Again</b><span>' + pv.again + 'd</span></button>' +
        '<button class="rc-grade good" data-grade="good" type="button"><b>Good</b><span>' + pv.good + 'd</span></button>' +
        '<button class="rc-grade easy" data-grade="easy" type="button"><b>Easy</b><span>' + pv.easy + 'd</span></button>' +
        '</div>';
    }
    el.innerHTML = html;
    if (restFocus) {
      var rf = restFocus;
      restFocus = null;
      focusReview(el.querySelector(rf === 'grades' ? '.rc-grade.good' : '#restReveal'));
    }
  }

  function paintRestRing() {
    var arc = $('#restArc');
    if (!arc) return;
    var C = 2 * Math.PI * 52;
    var left = restLeft();
    var root = $('#moveRest');
    if (root) root.setAttribute('data-mode', restState.running ? 'running' : 'idle');
    var frac = restState.total ? Math.max(0, Math.min(1, left / restState.total)) : 0;
    arc.style.strokeDasharray = C.toFixed(1);
    arc.style.strokeDashoffset = (C * (1 - frac)).toFixed(1);
    $('#restTime').textContent = String(left);
    $('#restUnit').textContent = restState.running ? 'sec' : 'rest';
    $('#restMeta').textContent = restState.running ? ('Rest · ' + left + 's left') : ('Between sets · ' + restState.total + 's');
    $('#restCta').textContent = restState.running ? 'End rest' : ('Start rest · ' + restState.total + 's');
  }

  function renderRest() {
    if (!$('#moveRest')) return;
    paintRestRing();
    renderRestCard();
  }

  function tickRest() {
    if (restState.running && restLeft() <= 0) {
      restState.running = false;
      if (restTimer) { clearInterval(restTimer); restTimer = null; }
      renderRest();
      return;
    }
    paintRestRing();
  }

  function startRest() {
    restState.running = true;
    restState.revealed = false;
    restState.endsAt = Date.now() + restState.total * 1000;
    if (restTimer) clearInterval(restTimer);
    restTimer = setInterval(tickRest, 250);
    renderRest();
  }

  function endRest() {
    restState.running = false;
    if (restTimer) { clearInterval(restTimer); restTimer = null; }
    renderRest();
  }

  /* ---------- navigation ---------- */
  function setTab(name) {
    studyState.focus = null;
    if (name === 'study') { studyState.revealed = false; }
    if (DIRTY[name]) renderScreen(name);
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === name); });
    var excuseListEl = $("#excuseList");
  if (excuseListEl) {
    excuseListEl.addEventListener("click", function (ev) {
      if (ev.target.closest("#excuseMore")) { excuseListAll = !excuseListAll; renderExcuse(); }
    });
  }
  var tallyBtn = $("#excuseTally");
  if (tallyBtn) {
    tallyBtn.addEventListener("click", function () { excuseLogOpen = !excuseLogOpen; renderExcuse(); });
  }
  var excuseInput = $("#excuseInput");
  if (excuseInput) {
    excuseInput.addEventListener('input', function () {
      $('#excuseSend').disabled = !excuseInput.value.trim();
    });
    $('#excuseForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var text = excuseInput.value.trim().replace(/\s+/g, ' ');
      if (!text) return;
      var res = X.check(text, excuseCtx());
      state.excuses.push({ date: TODAY, text: text.slice(0, 120), real: !!(res && res.real) });
      save();
      excuseInput.value = '';
      $('#excuseSend').disabled = true;
      excuseListAll = false;
      renderExcuse();
    });
  }

  $$('.tab').forEach(function (t) {
      var on = t.getAttribute('data-tab') === name;
      t.classList.toggle('active', on);
      if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    $('#nav').classList.remove('hidden');
    $('#nav').inert = false;
    var scr = $('.screen[data-screen="' + name + '"]');
    if (scr) scr.scrollTop = 0;
    renderNudge();
  }

  var weekReturnFocus = null;
  function openWeek() {
    weekReturnFocus = document.activeElement;
    if (DIRTY.week) renderScreen('week');
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'week'); });
    $('#nav').classList.add('hidden');
    $('#nav').inert = true;
    var scr = $('.screen[data-screen="week"]');
    if (scr) scr.scrollTop = 0;
    var close = $('#closeWeek');
    if (close) close.focus();
  }
  function closeWeek() {
    setTab('today');
    if (weekReturnFocus && weekReturnFocus.focus) weekReturnFocus.focus();
    weekReturnFocus = null;
  }

  function openSettings() {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'settings'); });
    $('#nav').classList.add('hidden');
    renderSettings();
    var scr = $('.screen[data-screen="settings"]');
    if (scr) scr.scrollTop = 0;
    renderNudge();
  }

  function openSettings() {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'settings'); });
    $('#nav').classList.add('hidden');
    renderSettings();
    var scr = $('.screen[data-screen="settings"]');
    if (scr) scr.scrollTop = 0;
  }

  function openCourses() {
    coursesView = { strandId: null, courseId: null, pick: null };
    renderCourses();
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'courses'); });
    $('#nav').classList.add('hidden');
    $('#nav').inert = true;
    var scr = $('.screen[data-screen="courses"]');
    if (scr) scr.scrollTop = 0;
    renderNudge();
  }

  /* ---------- wrapped sound: a soft WebAudio bed, no asset files ---------- */
  var audio = null;
  var audioPad = null;
  var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function soundOn() { return state.sound !== false; }

  function ensureAudio() {
    if (audio) {
      if (audio.ctx.state === 'suspended' && audio.ctx.resume) { try { audio.ctx.resume(); } catch (e) {} }
      return audio.ctx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      var ctx = new AC();
      var master = ctx.createGain();
      master.gain.value = soundOn() ? 0.5 : 0;
      master.connect(ctx.destination);
      audio = { ctx: ctx, master: master };
      return ctx;
    } catch (e) { return null; }
  }

  function stopPad(fade) {
    if (!audioPad || !audio) return;
    var ctx = audio.ctx, t = ctx.currentTime, p = audioPad;
    audioPad = null;
    try {
      p.g.gain.cancelScheduledValues(t);
      p.g.gain.setValueAtTime(p.g.gain.value, t);
      p.g.gain.linearRampToValueAtTime(0, t + fade);
      p.oscs.forEach(function (o) { o.stop(t + fade + 0.05); });
    } catch (e) { /* already stopped */ }
  }

  function startPad(index) {
    var ctx = ensureAudio();
    if (!ctx) return;
    stopPad(0.9);
    var t = ctx.currentTime;
    var g = ctx.createGain();
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 720; f.Q.value = 0.3;
    var oscs = SND.padChord(index).map(function (hz, k) {
      var o = ctx.createOscillator();
      o.type = k === 3 ? 'sine' : 'triangle';
      o.frequency.value = hz * (k % 2 ? 1.002 : 0.998);
      o.connect(f);
      o.start(t);
      return o;
    });
    f.connect(g); g.connect(audio.master);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.08, t + 1.8);
    audioPad = { g: g, oscs: oscs };
  }

  function playTick(ctx, when, freq) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(0.045, when + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
    o.connect(g); g.connect(audio.master);
    o.start(when); o.stop(when + 0.08);
  }

  function softTick() {
    if (!soundOn() || (mqReduce && mqReduce.matches)) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    playTick(ctx, ctx.currentTime, SND.tickFreq(0));
  }

  function playChime(ctx, when, freq) {
    [[1, 0.085, 1.6], [2.01, 0.03, 1.1], [3.02, 0.015, 0.7]].forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq * p[0], when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(p[1], when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + p[2]);
      o.connect(g); g.connect(audio.master);
      o.start(when); o.stop(when + p[2] + 0.05);
    });
  }

  function playRepairCue() {
    if (!soundOn() || (mqReduce && mqReduce.matches)) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime;
    [SND.chimeFreq(4), SND.chimeFreq(1), SND.chimeFreq(0)].forEach(function (f, i) {
      playChime(ctx, t + i * 0.13, f);
    });
  }

  function playConfirm() {
    if (!soundOn()) return;
    if (mqReduce && mqReduce.matches) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime;
    playChime(ctx, t + 0.02, 523.25);
    playChime(ctx, t + 0.14, 659.25);
  }

  function wrappedSoundFor(slide, index) {
    if (!soundOn()) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime;
    startPad(index);
    if (slide.matrix || slide.dot) playChime(ctx, t + 0.05, SND.chimeFreq(index));
    var dots = $$('#wrappedStage .w-matrix circle');
    if (!dots.length) return;
    var delays = dots.map(function (c) { return parseFloat(c.getAttribute('data-d')) || 0; });
    SND.tickPlan(delays).forEach(function (tk) {
      playTick(ctx, t + 0.12 + tk.delay, tk.freq);
    });
  }

  function uiTick() {
    if (!soundOn()) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    try { playTick(ctx, ctx.currentTime, 1320); } catch (e) {}
  }

  function uiDone() {
    if (!soundOn()) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    try {
      var t = ctx.currentTime;
      playChime(ctx, t + 0.02, SND.chimeFreq(0));
      playChime(ctx, t + 0.15, SND.chimeFreq(4));
    } catch (e) {}
  }
  function seriesCueStep() {
    if (!soundOn() || (mqReduce && mqReduce.matches)) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    playTick(ctx, ctx.currentTime, 1568);
  }

  function seriesCueComplete() {
    if (!soundOn() || (mqReduce && mqReduce.matches)) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime;
    [392, 523.25, 659.25].forEach(function (hz, i) {
      var when = t + i * 0.1;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(hz, when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.085, when + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 1.1);
      o.connect(g); g.connect(audio.master);
      o.start(when); o.stop(when + 1.15);
    });
  }

  function applySound() {
    renderMute();
    if (!audio) { if (soundOn()) ensureAudio(); return; }
    try { audio.master.gain.value = soundOn() ? 0.5 : 0; } catch (e) {}
    if (!soundOn()) stopPad(0.4);
  }

  function toggleSound() {
    state.sound = !soundOn();
    save();
    applySound();
    if (soundOn() && $('#wrapped').classList.contains('open')) wrappedSoundFor(wrapSlides[wrapIndex], wrapIndex);
  }

  function renderMute() {
    var b = $('#wrappedMute');
    if (!b) return;
    b.setAttribute('aria-pressed', soundOn() ? 'true' : 'false');
    b.setAttribute('aria-label', soundOn() ? 'Mute wrapped sound' : 'Unmute wrapped sound');
  }

  /* ---------- Wrapped count-up: titles count to their number with a spring ---------- */
  function countUpHtml(text) {
    return String(text).replace(/\d[\d,]*/g, function (m) {
      var n = parseInt(m.replace(/,/g, ''), 10);
      if (n >= 1900 && n <= 2100) return m;
      return '<span class="w-num" data-count="' + n + '">0</span>';
    });
  }

  function countUpWrapped() {
    var nums = $$('#wrappedStage .w-num');
    if (!nums.length) return;
    var finished = function () { nums.forEach(function (s) { s.textContent = s.getAttribute('data-count'); }); };
    if (mqReduce && mqReduce.matches) { finished(); return; }
    var t0 = null, dur = 760;
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      nums.forEach(function (s) {
        var target = parseFloat(s.getAttribute('data-count'));
        s.textContent = String(Math.round(target * SND.springEase(p)));
      });
      if (p < 1) requestAnimationFrame(frame); else finished();
    }
    requestAnimationFrame(frame);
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
    html += whyBtn('wrapped', 'this Wrapped slide');
    if (slide.title) html += '<h2 class="w-title">' + countUpHtml(slide.title) + '</h2>';
    if (slide.sub) html += '<div class="w-sub">' + countUpHtml(slide.sub) + '</div>';
    if (slide.final) html += '<button class="w-done" id="wrappedDone">Back to today</button>';
    var wStage = $('#wrappedStage');
    wStage.innerHTML = html;
    wStage.classList.remove('swap');
    void wStage.offsetWidth;
    wStage.classList.add('swap');
    $('#wrappedTap').textContent = slide.final ? 'Done' : 'Tap to continue';
    countUpWrapped();
    wrappedSoundFor(slide, wrapIndex);
    var done = $('#wrappedDone');
    if (done) done.addEventListener('click', function (ev) { ev.stopPropagation(); closeWrapped(); });
  }

  var wrapReturnFocus = null;
  function openWrapped() {
    wrapReturnFocus = document.activeElement;
    buildWrapped();
    wrapIndex = 0;
    renderWrapped();
    setBackgroundInert(true, false);
    $('#wrapped').focus();
  }
  function closeWrapped() {
    var wrap = $('#wrapped');
    wrap.className = 'wrapped';
    wrap.setAttribute('aria-hidden', 'true');
    setBackgroundInert(false, false);
    if (wrapReturnFocus && wrapReturnFocus.focus) wrapReturnFocus.focus();
    wrapReturnFocus = null;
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
    save('mood ' + key);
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
    } else if (key === 'study') {
      state.studyDone = !derive().studyDone;
    }
    save('log ' + key);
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
    save('sleep plan ' + which);
    renderSleep();
  }

  /* ---------- events ---------- */
  $$('.mood-btn').forEach(function (b) {
    b.addEventListener('click', function () { selectMood(b.getAttribute('data-mood'), true); });
  });
  $('#readout').addEventListener('click', function () { setTab(MOODS[state.mood].route.tab); });
  $$('.st-main').forEach(function (b) {
    if (!b.getAttribute('data-goto')) return;
    b.addEventListener('click', function () { setTab(b.getAttribute('data-goto')); });
  });
  $$('.st-check').forEach(function (b) {
    if (!b.getAttribute('data-toggle')) return;
    b.addEventListener('click', function () { toggleStation(b.getAttribute('data-toggle')); });
  });

  var remOpenBtn = $('#openReminders');
  if (remOpenBtn) remOpenBtn.addEventListener('click', openReminders);
  var remCloseBtn = $('#closeReminders');
  if (remCloseBtn) remCloseBtn.addEventListener('click', closeReminders);
  var remSetupBtn = $('#remSetup');
  if (remSetupBtn) remSetupBtn.addEventListener('click', function () { openOb(); });
  var remNotifyBtn = $('#remNotify');
  if (remNotifyBtn && NT) remNotifyBtn.addEventListener('click', function () {
    if (typeof window.Notification === 'undefined') { renderReminderNotify(); return; }
    if (state.reminderNotify === true && reminderNotifyState() === 'granted') {
      state.reminderNotify = false;
      save();
      renderReminderNotify();
      scheduleReminderNotification();
      return;
    }
    var finish = function (res) {
      state.reminderNotify = res === 'granted';
      save();
      renderReminderNotify();
      scheduleReminderNotification();
    };
    var ask = NT.safe(function () { return window.Notification.requestPermission(); });
    if (!ask.ok) { renderReminderNotify(); return; }
    if (ask.value && typeof ask.value.then === 'function') {
      ask.value.then(finish, function () { renderReminderNotify(); });
    } else {
      finish(ask.value);
    }
  });
  var remSnoozeBtn = $('#remSnooze');
  if (remSnoozeBtn) remSnoozeBtn.addEventListener('click', function () {
    if (!RM) return;
    var sched = RM.buildSchedule(reminderInput());
    if (!sched.next) return;
    state.remSnooze = { id: sched.next.id, min: RM.snooze(sched.next.min, reminderNowMin(), 10), day: remDayKey() };
    save();
    renderReminders();
  });
  var remRepeatBtn = $('#remRepeat');
  if (remRepeatBtn) remRepeatBtn.addEventListener('click', function () {
    if (!RM) return;
    var sched = RM.buildSchedule(reminderInput());
    var r = sched.next || sched.reminders[0];
    if (!r) return;
    state.remRepeat = state.remRepeat || {};
    if (state.remRepeat[r.id]) delete state.remRepeat[r.id]; else state.remRepeat[r.id] = true;
    save();
    renderReminders();
  });
  var remListEl = $('#remList');
  if (remListEl) remListEl.addEventListener('click', function (ev) {
    var go = ev.target.closest('[data-rem-go]');
    if (!go) return;
    var tab = go.getAttribute('data-rem-go');
    if (tab === 'study' || tab === 'move' || tab === 'screen' || tab === 'sleep' || tab === 'supps') setTab(tab);
  });



  var excuseInput = $('#excuseInput');
  if (excuseInput) {
    excuseInput.addEventListener('input', function () {
      $('#excuseSend').disabled = !excuseInput.value.trim();
    });
    $('#excuseForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var text = excuseInput.value.trim().replace(/\s+/g, ' ');
      if (!text) return;
      var res = X.check(text, excuseCtx());
      state.excuses.push({ date: TODAY, text: text.slice(0, 120), real: !!(res && res.real) });
      save();
      excuseInput.value = '';
      $('#excuseSend').disabled = true;
      renderExcuse();
    });
  }

  $('#dayline').addEventListener('click', routineAction);
  $$('.tab').forEach(function (t) {
    t.addEventListener('click', function () { setTab(t.getAttribute('data-tab')); });
  });
  var HASH_TABS = { today: 1, move: 1, screen: 1, sleep: 1, supps: 1, study: 1, money: 1 };
  function hashTab() {
    var h = String(location.hash || '').replace(/^#/, '');
    return HASH_TABS[h] ? h : null;
  }
  window.addEventListener('hashchange', function () { var t = hashTab(); if (t) setTab(t); });
  $('#noteBtn').addEventListener('click', openNoteSheet);
  $('#noteScrim').addEventListener('click', closeNoteSheet);
  $('#noteClose').addEventListener('click', closeNoteSheet);
  $('#noteSave').addEventListener('click', saveNote);
  $('#noteDelete').addEventListener('click', deleteNote);
  $('#noteInput').addEventListener('input', updateNoteCount);
  $('#noteInput').addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') { ev.preventDefault(); saveNote(); }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && $('#noteSheet').classList.contains('open')) closeNoteSheet();
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-empty-act]') : null;
    if (!b) return;
    var act = b.getAttribute('data-empty-act');
    if (act === 'habit-add') { openHabitForm(); }
    else if (act === 'note-add') { openNoteSheet(); }
    else if (act === 'note-clear') {
      noteQuery = '';
      var ns = $('#noteSearch');
      if (ns) { ns.value = ''; ns.focus(); }
      if ($('#noteClear')) $('#noteClear').hidden = true;
      renderNotes();
    }
    else if (act === 'recipe-clear') {
      state.foodQuery = ''; state.foodSlot = 'all'; state.foodCanMake = false;
      var fq = $('#foodSearch'); if (fq) fq.value = '';
      save();
      if ($('#foodList')) renderFoodRecipes();
    }
    else if (act === 'medal-move') { closeMedalScreen(); setTab('move'); }
    else if (act === 'courses-back') { coursesView = { strandId: null, courseId: null, pick: null }; renderCourses(); }
    else if (act === 'courses-study') { setTab('study'); }
    else if (act === 'bill-sample') {
      var ta = $('#billText');
      var BILL = window.DaywardBill;
      if (ta && BILL) { ta.value = BILL.SAMPLE_BILL; runBillCheck(); }
    }
    else if (act === 'bill-again') {
      var ta2 = $('#billText');
      billResult = null;
      if (ta2) { ta2.value = ''; ta2.focus(); }
      renderBillResult();
    }
  });
  $('#noteSearch').addEventListener('input', function () {
    noteQuery = $('#noteSearch').value;
    $('#noteClear').hidden = !noteQuery;
    renderNotes();
  });
  $('#noteCopy').addEventListener('click', copyAllNotes);
  $('#noteClear').addEventListener('click', function () {
    noteQuery = '';
    $('#noteSearch').value = '';
    $('#noteClear').hidden = true;
    renderNotes();
    $('#noteSearch').focus();
  });
  $('#foodPlan').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-food-variant]');
    if (!b) return;
    state.foodVariant = +b.getAttribute('data-food-variant');
    save();
    renderFood();
    var fm = $('#foodMeals');
    fm.classList.remove('swap');
    void fm.offsetWidth;
    fm.classList.add('swap');
  });
  $('#foodOrder').addEventListener('click', function () {
    state.foodOrderOpen = !state.foodOrderOpen;
    save();
    renderFood();
  });
$('#studyReview').addEventListener('click', function (ev) {
    if (ev.target.closest('#studyReveal')) { studyState.revealed = true; studyState.focus = 'grades'; renderStudy(); return; }
    var g = ev.target.closest('.rv-grade');
    if (g) { studyState.focus = 'reveal'; gradeStudyCard(g.getAttribute('data-grade')); }
  });
  var coursesLinkEl = $('#coursesLink');
  if (coursesLinkEl) coursesLinkEl.addEventListener('click', openCourses);
  var coursesBackEl = $('#coursesBack');
  if (coursesBackEl) coursesBackEl.addEventListener('click', function () { setTab('study'); });
  var coursesBodyEl = $('#coursesBody');
  if (coursesBodyEl) coursesBodyEl.addEventListener('click', function (ev) {
    var cs = $('.screen[data-screen="courses"]');
    var strand = ev.target.closest('[data-strand]');
    if (strand) {
      coursesView = { strandId: strand.getAttribute('data-strand'), courseId: null, pick: null, lesson: 0 };
      renderCourses();
      if (cs) cs.scrollTop = 0;
      return;
    }
    var course = ev.target.closest('[data-course]');
    if (course) {
      coursesView = { strandId: coursesView.strandId, courseId: course.getAttribute('data-course'), pick: null, lesson: 0 };
      renderCourses();
      if (cs) cs.scrollTop = 0;
      return;
    }
    var opt = ev.target.closest('[data-opt]');
    if (opt) { coursesView.pick = +opt.getAttribute('data-opt'); renderCourses(); return; }
    if (ev.target.closest('#courseNext')) {
      coursesView.lesson = (coursesView.lesson || 0) + 1;
      coursesView.pick = null;
      renderCourses();
      if (cs) cs.scrollTop = 0;
      return;
    }
    if (ev.target.closest('#courseDone')) {
      if (!coursesView.courseId) return;
      state.courses = CRS.markRead(state.courses, coursesView.courseId, TODAY);
      save();
      renderCourses();
    }
  });
  var learnCardEl = $('#learnCard');
  if (learnCardEl) learnCardEl.addEventListener('click', openLearnScreen);
  var learnCardSEl = $('#learnCardS');
  if (learnCardSEl) learnCardSEl.addEventListener('click', openLearn);
  var closeLearnScreenEl = $('#closeLearnScreen');
  if (closeLearnScreenEl) closeLearnScreenEl.addEventListener('click', closeLearnScreen);
  var lsCloseEl = $('#lsClose');
  if (lsCloseEl) lsCloseEl.addEventListener('click', closeLearn);
  var lsScrimEl = $('#learnScrim');
  if (lsScrimEl) lsScrimEl.addEventListener('click', closeLearn);
  var lsDoneEl = $('#lsDone');
  if (lsDoneEl) lsDoneEl.addEventListener('click', markLearnDone);
  var lsLinkEl = $('#lsLink');
  if (lsLinkEl) lsLinkEl.addEventListener('click', function () {
    var l = todayLesson();
    closeLearn();
    if (l && l.link && l.link.tab) setTab(l.link.tab);
  });
  $('#seriesCard').addEventListener('click', function (ev) {
    if (ev.target.closest('#seriesCta')) { seriesCtaPress(); return; }
    if (ev.target.closest('#seriesReveal')) {
      seriesState.revealed = true;
      renderSeries();
      var nx = $('#seriesNext');
      if (nx) nx.focus();
      return;
    }
    if (ev.target.closest('#seriesNext')) seriesNextPress();
  });
  $('#openTeacher').addEventListener('click', openTeacher);
  $('#teacherBack').addEventListener('click', closeTeacher);
  $('#teacherBody').addEventListener('click', function (ev) {
    if (!teacherState) return;
    var opt = ev.target.closest('.tq-opt');
    if (opt) {
      var item = teacherState.items[teacherState.i];
      if (teacherState.picks[item.id] != null) return;
      teacherState.picks[item.id] = Number(opt.getAttribute('data-opt'));
      teacherSound('answer');
      renderTeacher();
      var next = $('#teacherNext');
      if (next) next.focus();
      return;
    }
    if (ev.target.closest('#teacherNext')) {
      if (teacherState.i >= teacherState.items.length - 1) finishTeacher();
      else {
        teacherState.i += 1;
        renderTeacher();
        var scr = $('.screen[data-screen="teacher"]');
        if (scr) scr.scrollTop = 0;
      }
      return;
    }
    if (ev.target.closest('#teacherAgain')) { openTeacher(); return; }
    if (ev.target.closest('#teacherDone')) closeTeacher();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var scr = $('.screen.active');
    if (scr && scr.getAttribute('data-screen') === 'teacher') closeTeacher();
  });
  $('#restCta').addEventListener('click', function () { if (restState.running) endRest(); else startRest(); });
  $('#restCard').addEventListener('click', function (ev) {
    if (ev.target.closest('#restReveal')) { restState.revealed = true; restFocus = 'grades'; renderRestCard(); return; }
    var g = ev.target.closest('.rc-grade');
    if (g) { restFocus = 'reveal'; gradeStudyCard(g.getAttribute('data-grade')); }
  });
  $('#studyWord').addEventListener('click', function (ev) {
    var b = ev.target.closest('.word-choice');
    if (!b) return;
    state.word = { date: TODAY, pick: b.getAttribute('data-word') };
    save();
    renderWord();
  });
document.addEventListener('keydown', function (ev) {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    var active = document.activeElement;
    var tag = active ? active.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (active && active.isContentEditable)) return;
    var scr = $('.screen.active');
    if (!scr) return;
    if ($('#wrapped').classList.contains('open') || $('#onboard').classList.contains('open')) return;
    var name = scr.getAttribute('data-screen');
    var gradeKey = ev.key === '1' ? 'again' : ev.key === '2' ? 'good' : ev.key === '3' ? 'easy' : null;
    if (gradeKey && name === 'study' && studyState.revealed) {
      if (!studyQueue().length) return;
      ev.preventDefault();
      studyState.focus = 'reveal';
      gradeStudyCard(gradeKey);
      return;
    }
    if (gradeKey && name === 'move' && restState.running && restState.revealed) {
      if (!studyQueue().length) return;
      ev.preventDefault();
      restFocus = 'reveal';
      gradeStudyCard(gradeKey);
      return;
    }
    if (ev.key !== ' ') return;
    if (tag === 'BUTTON') return;
    if (name === 'study') {
      var due = studyQueue();
      if (!due.length || studyState.revealed) return;
      ev.preventDefault();
      studyState.revealed = true;
      studyState.focus = 'grades';
      renderStudy();
    } else if (name === 'move' && restState.running && !restState.revealed) {
      if (!studyQueue().length) return;
      ev.preventDefault();
      restState.revealed = true;
      restFocus = 'grades';
      renderRestCard();
    }
  });

  $('#foodMeals').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-food-meal]');
    if (!b) return;
    openCook(+b.getAttribute('data-food-meal'));
  });
  $('#foodFridge').addEventListener('click', function () {
    state.foodFridge = !state.foodFridge;
    save();
    renderFood();
  });
  document.addEventListener('submit', function (ev) {
    var form = ev.target;
    if (!form || form.id !== 'foodGroceryForm') return;
    ev.preventDefault();
    var amount = F.parsePence($('#foodGroceryAmount').value);
    if (amount == null) { $('#foodGroceryAmount').focus(); return; }
    state.foodGrocery.spends = F.addGrocerySpend(state.foodGrocery.spends, {
      date: $('#foodGroceryDate').value || TODAY,
      amount: amount,
      note: $('#foodGroceryNote').value
    });
    save();
    renderFoodScreen();
  });
  document.addEventListener('click', function (ev) {
    var del = ev.target.closest ? ev.target.closest('[data-gdel]') : null;
    if (!del) return;
    state.foodGrocery.spends = F.removeGrocerySpend(state.foodGrocery.spends, del.getAttribute('data-gdel'));
    save();
    renderFoodScreen();
  });
  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (!el || el.id !== 'foodGroceryBudget') return;
    var p = F.parsePence(el.value);
    if (p == null) { el.value = String(state.foodGrocery.budget / 100); return; }
    state.foodGrocery.budget = p;
    save();
    renderFoodScreen();
  });


  document.addEventListener('submit', function (ev) {
    var form = ev.target;
    if (!form) return;
    var k = kitchenState();
    if (form.id === 'kitchenReceiptForm') {
      ev.preventDefault();
      var tp = F.parsePence($('#kitchenReceiptTotal').value);
      if (tp == null) { $('#kitchenReceiptTotal').focus(); return; }
      k.receipts = FL.addReceipt(k.receipts, { total: tp, store: $('#kitchenReceiptStore').value, date: $('#kitchenReceiptDate').value || TODAY });
      save(); renderKitchenLoop(); return;
    }
    if (form.id === 'kitchenWasteForm') {
      ev.preventDefault();
      var wn = $('#kitchenWasteName').value.trim();
      if (!wn) { $('#kitchenWasteName').focus(); return; }
      k.waste = FL.addWaste(k.waste, { name: wn, date: TODAY, cost: F.parsePence($('#kitchenWasteCost').value) || 0 });
      save(); renderKitchenLoop(); return;
    }
    if (form.id === 'kitchenPantryForm') {
      ev.preventDefault();
      var pn = $('#kitchenPantryName').value.trim();
      if (!pn) { $('#kitchenPantryName').focus(); return; }
      k.pantry = FL.addPantryItem(k.pantry, { name: pn, qty: 1, expires: $('#kitchenPantryExpires').value || '' });
      save(); renderKitchenLoop(); return;
    }
  });

  $('#foodQuick').addEventListener('click', function (ev) {
    var chip = ev.target.closest('[data-fchip]');
    if (chip) {
      var name = chip.getAttribute('data-fchip');
      var key = name.trim().toLowerCase();
      var at = -1;
      state.foodPantry.forEach(function (n, i) { if (String(n).trim().toLowerCase() === key) at = i; });
      if (at === -1) state.foodPantry.push(name); else state.foodPantry.splice(at, 1);
      save();
      renderFood();
      return;
    }
    if (ev.target.closest('#fqToggle')) { fqOpen = !fqOpen; renderFoodQuick(); return; }
    var add = ev.target.closest('[data-fquick]');
    if (add) quickAddToDay(add.getAttribute('data-fquick'));
  });
  $('#cookClose').addEventListener('click', closeCook);
  $('#cookBackdrop').addEventListener('click', closeCook);
  $('#foodScan').addEventListener('click', openBarcode);
  if ($('#openNutrition')) $('#openNutrition').addEventListener('click', openNutrition);
  if ($('#nutritionClose')) $('#nutritionClose').addEventListener('click', closeNutrition);
  if ($('#nutritionBackdrop')) $('#nutritionBackdrop').addEventListener('click', closeNutrition);
  if ($('#nutritionBody')) {
    $('#nutritionBody').addEventListener('submit', nutritionSubmit);
    $('#nutritionBody').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-supp]');
      if (!b) return;
      state.suppLog = NU.addSupplement(state.suppLog || [], { name: b.getAttribute('data-supp'), dose: b.getAttribute('data-dose'), time: '' }, TODAY);
      save();
      renderNutrition();
    });
  }
  $('#bcClose').addEventListener('click', closeBarcode);
  $('#bcBackdrop').addEventListener('click', closeBarcode);
  $('#bcForm').addEventListener('submit', barcodeSubmit);
  $('#bcLookup').addEventListener('click', runBarcodeLookup);
  $('#bcOnline').addEventListener('submit', addBarcodeToToday);
  $('#bcInput').addEventListener('input', barcodeInput);
  $('#bcRecent').addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-bc-recent]') : null;
    if (!b) return;
    $('#bcInput').value = b.getAttribute('data-bc-recent');
    barcodeSubmit();
  });
  $('#cookToggle').addEventListener('click', toggleCookTimer);
  $('#cookNext').addEventListener('click', nextCookStep);
  $('#cookMinus').addEventListener('click', function () { stepCookServings(-1); });
  $('#cookPlus').addEventListener('click', function () { stepCookServings(1); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeCook(); });
  $$('.fseg-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      FOOD_PANE = b.getAttribute('data-fpane');
      renderFoodScreen();
      var scr = $('.screen[data-screen="food"]');
      if (scr) scr.scrollTop = 0;
    });
  });
  $('#foodSlotChips').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-fslot]');
    if (!b) return;
    state.foodSlot = b.getAttribute('data-fslot');
    save();
    renderFoodRecipes();
  });
  $('#foodOnlyMake').addEventListener('click', function () {
    state.foodCanMake = !state.foodCanMake;
    save();
    renderFoodRecipes();
  });
  $('#foodSearch').addEventListener('input', function () {
    state.foodQuery = $('#foodSearch').value.trim();
    renderFoodList();
  });
  $('#foodList').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-frecipe]');
    if (!b) return;
    var id = b.getAttribute('data-frecipe');
    var r = F.RECIPES.filter(function (x) { return x.id === id; })[0];
    if (r) openCookMeal(F.recipeMeal(r));
  });
  $('#fpane-week').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-fweek]');
    if (b) {
      var parts = b.getAttribute('data-fweek').split(':');
      var day = foodWeekCache[+parts[0]];
      if (day) openCookMeal(day.meals[+parts[1]]);
      return;
    }
    if (ev.target.closest('#foodShuffleWeek')) {
      state.foodWeekShift = (state.foodWeekShift || 0) + 1;
      save();
      renderFoodWeek();
    }
  });
  $('#fpane-shop').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-fbuy]');
    if (b) {
      var name = b.getAttribute('data-fbuy');
      if (state.foodBought[name]) delete state.foodBought[name];
      else state.foodBought[name] = true;
      save();
      renderFoodShop();
      return;
    }
    var p = ev.target.closest('[data-fpantry]');
    if (p) {
      var item = p.getAttribute('data-fpantry');
      var i = state.foodPantry.indexOf(item);
      if (i === -1) state.foodPantry.push(item); else state.foodPantry.splice(i, 1);
      save();
      renderFoodShop();
    }
  });
  $('#habitsAdd').addEventListener('click', function () {
    if ($('#habitForm').hidden) openHabitForm(); else closeHabitForm();
  });
  $('#habitDaysMinus').addEventListener('click', function () { hfDays = Math.max(1, hfDays - 1); syncHabitForm(); });
  $('#habitDaysPlus').addEventListener('click', function () { hfDays = Math.min(7, hfDays + 1); syncHabitForm(); });
  $('#habitIcons').addEventListener('click', function (ev) {
    var b = ev.target.closest('.hf-ic');
    if (!b) return;
    hfIcon = b.getAttribute('data-icon');
    syncHabitForm();
  });
  $('#habitCancel').addEventListener('click', closeHabitForm);
  $('#habitForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var input = $('#habitName');
    var name = input.value.trim();
    if (!name) { input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
    state.habits = state.habits || [];
    var h = HB.newHabit({ name: name, days: hfDays, icon: hfIcon }, TODAY, state.habits.length);
    if (h) state.habits.push(h);
    save('habit');
    closeHabitForm();
    renderHabits();
  });
  $$('.wt-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var ml = +b.getAttribute('data-ml');
      if (!ml) return;
      state.water = state.water.slice();
      state.water[6] = W.add(state.water[6], ml);
      save('water');
      renderWater();
    });
  });
  var flowTaskList = $('#taskList');
  if (flowTaskList) flowTaskList.addEventListener('click', function (ev) {
    var b = ev.target.closest('.flow-tick');
    if (!b) return;
    var i = +b.getAttribute('data-task');
    if (!state.tasks || !state.tasks[i]) return;
    state.tasks[i].done = !state.tasks[i].done;
    save('task');
    renderFlow();
  });
  $('#openWeek').addEventListener('click', openWeek);
  $('#openWeek2').addEventListener('click', openWeek);
  $('#closeWeek').addEventListener('click', closeWeek);

  document.addEventListener("click", function (ev) {
    var add = ev.target && ev.target.closest && ev.target.closest("#bodyAdd");
    if (add) {
      var raw = ($("#bodyKg") && $("#bodyKg").value || "").replace(",", ".");
      var kg = parseFloat(raw);
      if (!isFinite(kg) || kg < 30 || kg > 300) { showNotice("Enter a weight between 30 and 300 kg.", "body", false); return; }
      state.bodyEntries = BODY.upsert(state.bodyEntries, { date: TODAY, kg: kg });
      save(); $("#bodyKg").value = ""; renderBody(); showNotice("Weigh-in logged \u00b7 " + kg.toFixed(1) + " kg", "body", false);
      return;
    }
    var imp = ev.target && ev.target.closest && ev.target.closest("#bodyImport");
    if (imp) {
      var rows = BODY.parseCsv($("#bodyCsv") && $("#bodyCsv").value || "");
      if (!rows.length) { showNotice("No rows found \u2014 use date,kg,fat,muscle,water per line.", "body", false); return; }
      rows.forEach(function (r) { state.bodyEntries = BODY.upsert(state.bodyEntries, r); });
      save(); $("#bodyCsv").value = ""; renderBody(); showNotice("Imported " + rows.length + (rows.length === 1 ? " weigh-in" : " weigh-ins"), "body", false);
    }
  });

  $('#moveCta').addEventListener('click', function () {
    var done = derive().moveDone;
    state.exercises = state.exercises.map(function () { return !done; });
    save('move session');
    renderAll();
  });
  $('#openYearlog').addEventListener('click', openYearlog);
  $('#closeYearlog').addEventListener('click', openWeek);
  $('#openLineage').addEventListener('click', openLineage);
  $('#closeLineage').addEventListener('click', openWeek);
  $('#ciCta').addEventListener('click', function () {
    if (CI.step < 3) { uiTick(); CI.step += 1; renderCi(); return; }
    ciFinish(false);
  });
  $('#ciSkipPred').addEventListener('click', function () { ciFinish(true); });
  $('#ciBack').addEventListener('click', function () {
    if (CI.step === 0) { closeCi(); return; }
    uiTick(); CI.step -= 1; renderCi();
  });
  $('#ciSkip').addEventListener('click', closeCi);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && $('#checkin').classList.contains('open')) closeCi();
  });

  $('#moveCta').addEventListener('click', function () { openRunner(); });
  $('#exerciseList').addEventListener('click', function (ev) {
    var row = ev.target.closest('.list-row');
    if (!row) return;
    var i = parseInt(row.getAttribute('data-ex'), 10);
    state.exercises[i] = !state.exercises[i];
    save('exercise ' + (i + 1));
    renderAll();
  });
  $('#screenMinus').addEventListener('click', function () {
    state.screenTodayMin = clamp(state.screenTodayMin - 15, 0, 720);
    save('screen -15'); renderAll();
  });
  $('#screenPlus').addEventListener('click', function () {
    state.screenTodayMin = clamp(state.screenTodayMin + 15, 0, 720);
    save('screen +15'); renderAll();
  });
  $('#curfewSwitch').addEventListener('click', function () {
    state.curfew = !state.curfew;
    save('curfew'); renderAll();
  });
  $('#windList').addEventListener('click', function (ev) {
    var row = ev.target.closest('.list-row');
    if (!row) return;
    var i = parseInt(row.getAttribute('data-wind'), 10);
    state.wind[i] = !state.wind[i];
    save('wind-down ' + (i + 1)); renderAll();
  });
  $('#lightRemind').addEventListener('click', function () {
    state.light = !state.light;
    save(); renderAll();
  });
  $('#lightNudge').addEventListener('click', function () {
    state.light = true;
    save(); renderAll();
  });
  $('#lightRemind').addEventListener('click', function () {
    state.light = !state.light;
    save(); renderAll();
  });
  $('#lightNudge').addEventListener('click', function () {
    state.light = true;
    save(); renderAll();
  });
  $('#suppList').addEventListener('click', function (ev) {
    var row = ev.target.closest('.list-row');
    if (!row) return;
    var i = parseInt(row.getAttribute('data-supp'), 10);
    state.supps[i] = !state.supps[i];
    save('supp ' + (i + 1)); renderAll();
  });
  $('#streakRepair').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-repair]');
    if (!b) return;
    var s = magRepairSuggestion();
    if (s.status !== 'eligible') return;
    if (b.getAttribute('data-repair') === 'apply') {
      var res = H.applyRepair(magDoneDays(), state.streakRepairs || [], s.missedDay, TODAY, 'mag');
      state.streakRepairs = res.repairs;
      repairFlash = { day: s.missedDay, streak: res.streak };
      save('streak repair');
      playRepairCue();
      renderAll();
      if (repairFlashTimer) clearTimeout(repairFlashTimer);
      repairFlashTimer = setTimeout(function () {
        repairFlash = null; repairFlashTimer = null;
        renderSupps();
      }, 6000);
    } else {
      state.streakDeclines = H.declineRepair(state.streakDeclines || [], s.missedDay);
      save('streak repair declined');
      renderAll();
    }
  });
  $('#bedMinus').addEventListener('click', function () { stepSleepPlan('bed', -15); });
  $('#bedPlus').addEventListener('click', function () { stepSleepPlan('bed', 15); });
  $('#wakeMinus').addEventListener('click', function () { stepSleepPlan('wake', -15); });
  $('#wakePlus').addEventListener('click', function () { stepSleepPlan('wake', 15); });

  $('#openWrapped').addEventListener('click', openWrapped);
  $('#wrappedMute').addEventListener('click', function (ev) { ev.stopPropagation(); toggleSound(); });
  $('#wrappedClose').addEventListener('click', function (ev) { ev.stopPropagation(); closeWrapped(); });
  var wrappedShareBtn = $('#wrappedShare');
  if (wrappedShareBtn) wrappedShareBtn.addEventListener('click', function (ev) { ev.stopPropagation(); downloadWrappedCard(); });
  var milesClaimBtn = $('#milesClaim');
  if (milesClaimBtn) milesClaimBtn.addEventListener('click', function () {
    if (!state.miles) return;
    var reward = MI.rewardProgress(state.miles.week, MI.REWARD.cost);
    if (state.miles.claimed || !reward.ready) return;
    state.miles.claimed = true;
    save('streak freeze claimed');
    renderMiles();
  });
  $('#wrappedStage').addEventListener('click', nextWrapped);
  function trapFocus(container, ev) {
    var focusables = $$('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', container).filter(function (el) { return !el.disabled && el.getClientRects().length > 0; });
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    var active = document.activeElement;
    if (ev.shiftKey && (active === first || !container.contains(active))) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && (active === last || !container.contains(active))) { ev.preventDefault(); first.focus(); }
  }
  document.addEventListener('keydown', function (ev) {
    if ($('#routineSheet').classList.contains('open')) {
      if (ev.key === 'Escape') closeRoutine();
      return;
    }
    if ($('#onboard').classList.contains('open')) {
      if (ev.key === 'Escape') finishOb();
      if (ev.key === 'Tab') trapFocus($('#onboard'), ev);
      return;
    }
    var open = $('#wrapped').classList.contains('open');
    if (!open) return;
    if (ev.key === 'Escape') closeWrapped();
    if (ev.key === 'Tab') { trapFocus($('#wrapped'), ev); return; }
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
    var end = function () { if (drag) { drag = null; save('sleep plan drag'); } };
    moon.addEventListener('pointerup', end);
    moon.addEventListener('pointercancel', end);
  })();

  /* ================= Medals wall: achievements ================= */
  function achievementCtx() {
    return { history: HISTORY, state: state, today: TODAY };
  }
  function achievementResults() {
    return AC.evaluate(achievementCtx());
  }
  function achDisc(r) {
    return '<span class="aw-disc" data-medal="' + (r.tier ? r.key : 'locked') + '" aria-hidden="true"><svg class="ic"><use href="#' + r.icon + '"/></svg></span>';
  }
  function renderMedals() {
    var wall = $('#achWall');
    if (!wall) return;
    var results = achievementResults();
    var sum = AC.summary(results);
    $('#achEarned').textContent = sum.earned;
    $('#achTotal').textContent = sum.total;
    $('#medalsSource').textContent = sum.total + ' milestones · ' + sum.pct + '% earned';
    $('#achTierline').innerHTML =
      '<span class="aw-t aw-t-gold"><i></i>' + sum.gold + ' gold</span>' +
      '<span class="aw-t aw-t-silver"><i></i>' + sum.silver + ' silver</span>' +
      '<span class="aw-t aw-t-bronze"><i></i>' + sum.bronze + ' bronze</span>';
    wall.innerHTML = AC.group(results).map(function (g) {
      var got = g.items.filter(function (r) { return r.tier > 0; }).length;
      var tiles = g.items.map(function (r) {
        return '<article class="aw-tile ' + (r.tier ? 'is-' + r.key : 'is-locked') + '" data-ach="' + r.id + '">' +
          achDisc(r) +
          '<span class="aw-copy">' +
            '<span class="aw-name">' + r.title + '</span>' +
            '<span class="aw-line">' + r.line + '</span>' +
            '<span class="aw-pips" aria-hidden="true"><i class="' + (r.tier >= 1 ? 'on' : '') + '"></i><i class="' + (r.tier >= 2 ? 'on' : '') + '"></i><i class="' + (r.tier >= 3 ? 'on' : '') + '"></i></span>' +
          '</span>' +
          '<span class="aw-bar" aria-hidden="true"><i style="width:' + Math.round(r.pct * 100) + '%"></i></span>' +
        '</article>';
      }).join('');
      return '<section class="aw-group" aria-label="' + g.label + ' achievements">' +
        '<div class="aw-head"><span class="aw-head-label">' + g.label + '</span><span class="aw-head-meta">' + got + ' / ' + g.items.length + '</span></div>' +
        '<div class="aw-grid">' + tiles + '</div></section>';
    }).join('');
  }
  function renderMedalsTeaser() {
    var el = $('#medalsTeaser');
    if (!el) return;
    var sum = AC.summary(achievementResults());
    el.textContent = sum.earned + ' of ' + sum.total + ' earned · ' + sum.gold + ' gold';
  }
  function openMedals() {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'medals'); });
    $('#nav').classList.add('hidden');
    $('#nav').inert = true;
    renderMedals();
    var scr = $('.screen[data-screen="medals"]');
    if (scr) scr.scrollTop = 0;
  }
  var openMedalsBtn = $('#openMedals');
  if (openMedalsBtn) openMedalsBtn.addEventListener('click', openMedals);
  var closeMedalsBtn = $('#closeMedals');
  if (closeMedalsBtn) closeMedalsBtn.addEventListener('click', openWeek);

$('#openCalendar').addEventListener('click', openCalendar);
$('#closeCalendar').addEventListener('click', openWeek);
$('#calTabs').addEventListener('click', function (ev) {
  var b = ev.target.closest('[data-cal-tab]');
  if (!b) return;
  CAL_TAB = b.getAttribute('data-cal-tab') === 'log' ? 'log' : 'events';
  renderCalendar();
});
$('#evViews').addEventListener('click', function (ev) {
  var b = ev.target.closest('[data-ev-view]');
  if (!b) return;
  var v = b.getAttribute('data-ev-view') === 'week' ? 'week' : 'month';
  if (v === EV_VIEW) return;
  EV_VIEW = v;
  if (v === 'week') EV_WEEK = EV_SELECTED;
  else EV_MONTH = EV_SELECTED.slice(0, 7);
  renderEvents();
});
$('#evPrev').addEventListener('click', function () { evStep(-1); });
$('#evNext').addEventListener('click', function () { evStep(1); });
$('#evGrid').addEventListener('click', function (ev) {
  var b = ev.target.closest('.ec-daycell');
  if (!b) return;
  evSelect(b.getAttribute('data-date'));
});
$('#evForm').addEventListener('submit', submitQuickAdd);
$('#calEvents').addEventListener('click', function (ev) {
  var t = ev.target;
  if (!t || !t.closest) return;
  var act = t.closest('[data-ev-act]');
  if (act) {
    var a = act.getAttribute('data-ev-act');
    if (a === 'undo') undoEvDelete();
    else if (a === 'cancel-edit') closeEvEditor(true);
    else if (a === 'ask-del') { EV_CONFIRM = true; renderEvents(); focusEv('.ec-danger'); }
    else if (a === 'cancel-del') { EV_CONFIRM = false; renderEvents(); focusEv('.ec-del'); }
    else if (a === 'confirm-del') confirmEvDelete();
    return;
  }
  var item = t.closest('[data-ev-id]');
  if (item) openEvEditor(item.getAttribute('data-ev-id'), item.getAttribute('data-ev-date'));
});
$('#calEvents').addEventListener('submit', function (ev) {
  var f = ev.target && ev.target.closest ? ev.target.closest('.ec-editor') : null;
  if (!f) return;
  ev.preventDefault();
  saveEventEdit(f);
});
$('#calEvents').addEventListener('keydown', function (ev) {
  if (ev.key !== 'Escape' || !EV_EDIT) return;
  ev.preventDefault();
  if (EV_CONFIRM) { EV_CONFIRM = false; renderEvents(); focusEv('.ec-del'); return; }
  closeEvEditor(true);
});
$('#calPrev').addEventListener('click', function () { calStep(-1); });
$('#calNext').addEventListener('click', function () { calStep(1); });
$('#calMonths').addEventListener('click', function (ev) {
  var b = ev.target.closest('.cal-m');
  if (!b) return;
  CAL_MONTH = b.getAttribute('data-m');
  renderYearLog();
});
$('#calGrid').addEventListener('click', function (ev) {
  var b = ev.target.closest('.cal-day');
  if (!b || b.disabled) return;
  openDaySheet(b.getAttribute('data-date'));
});
$('#sheetBody').addEventListener('click', function (ev) {
  var b = ev.target.closest('.sh-check');
  if (!b) return;
  toggleTodayArea(b.getAttribute('data-area'));
});
$('#sheetClose').addEventListener('click', closeDaySheet);
$('#sheetScrim').addEventListener('click', closeDaySheet);
document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeDaySheet(); });
  $('#calGrid').addEventListener('keydown', function (ev) {
    var b = ev.target.closest('.cal-day');
    if (!b) return;
    var iso = b.getAttribute('data-date');
    var next = null;
    if (ev.key === 'ArrowLeft') next = CAL.addDays(iso, -1);
    else if (ev.key === 'ArrowRight') next = CAL.addDays(iso, 1);
    else if (ev.key === 'ArrowUp') next = CAL.addDays(iso, -7);
    else if (ev.key === 'ArrowDown') next = CAL.addDays(iso, 7);
    else if (ev.key === 'Home') next = CAL.startOfMonth(iso);
    else if (ev.key === 'End') next = iso.slice(0, 7) + '-' + CAL.pad2(CAL.daysInMonth(iso.slice(0, 7)));
    else if (ev.key === 'PageUp') { ev.preventDefault(); calStep(-1); focusCalDay(CAL_MONTH + '-01'); return; }
    else if (ev.key === 'PageDown') { ev.preventDefault(); calStep(1); focusCalDay(CAL_MONTH + '-01'); return; }
    if (!next) return;
    ev.preventDefault();
    var mk = next.slice(0, 7);
    if (mk < '2026-01' || mk > '2026-12') return;
    if (mk !== CAL_MONTH) { CAL_MONTH = mk; renderYearLog(); }
    focusCalDay(next);
  });

  /* routine builder events */
  $$('.rb-tab').forEach(function (b) {
    b.addEventListener('click', function () { rbKind = b.getAttribute('data-rb-tab'); renderBuilder(); });
  });
  $('#rbTpl').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-rb-tpl]');
    if (!b) return;
    var id = b.getAttribute('data-rb-tpl');
    var next = R.applyTemplate(state.routines, D.templates, id);
    if (!next) return;
    state.routines = next;
    commitBuilder();
    state.routineTemplate = id;
    save();
    renderBuilder();
  });
  $('#rbClose').addEventListener('click', closeRoutine);
  $('#rbDone').addEventListener('click', closeRoutine);
  $('#openRoutines').addEventListener('click', function () { setTab('today'); openRoutine('morning'); });
  $('#rbAdd').addEventListener('click', function () {
    var next = R.addStep(state.routines[rbKind], {});
    if (!next) return;
    state.routines[rbKind] = next;
    commitBuilder();
    var inputs = $('.rb-label');
    if (inputs.length) { inputs[inputs.length - 1].focus(); inputs[inputs.length - 1].select(); }
  });
  $('#rbStage').addEventListener('click', function (ev) {
    var t, list = state.routines[rbKind];
    if ((t = ev.target.closest('[data-rb-remove]'))) {
      var next = R.removeStep(list, t.getAttribute('data-rb-remove'));
      if (next) { state.routines[rbKind] = next; commitBuilder(); }
      return;
    }
    if ((t = ev.target.closest('[data-rb-setarea]'))) {
      var p1 = t.getAttribute('data-rb-setarea').split(':');
      state.routines[rbKind] = R.updateStep(list, p1[0], { area: p1[1] });
      commitBuilder();
      return;
    }
    if ((t = ev.target.closest('[data-rb-min]'))) {
      var p2 = t.getAttribute('data-rb-min').split(':');
      state.routines[rbKind] = R.stepMinutes(list, p2[0], parseInt(p2[1], 10));
      commitBuilder();
      return;
    }
    if ((t = ev.target.closest('[data-rb-move]'))) {
      var p3 = t.getAttribute('data-rb-move').split(':');
      state.routines[rbKind] = R.moveStep(list, p3[0], parseInt(p3[1], 10));
      commitBuilder();
    }
  });
  $('#rbStage').addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t || !t.getAttribute || !t.getAttribute('data-rb-label')) return;
    var id = t.getAttribute('data-rb-label');
    state.routines[rbKind] = R.updateStep(state.routines[rbKind], id, { label: t.value });
    save();
    renderRoutines();
  });

  $('#openOnboard').addEventListener('click', function () { setTab('today'); openOb(); });

  $('#themeAuto').addEventListener('click', function () { setAuto(false); });
  $('#themeAutoTime').addEventListener('click', function () { setAuto(true); });
  setInterval(function () { if (!state.theme && state.autoTime) applyTheme(); }, 60000);
  $('#themes').addEventListener('click', function (ev) {
    var b = ev.target.closest('.theme-pick');
    if (b) setTheme(b.getAttribute('data-theme'));
  });
  $('#themes').addEventListener('keydown', function (ev) {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    var list = $$('.theme-pick');
    var i = list.indexOf(document.activeElement);
    if (i < 0) return;
    ev.preventDefault();
    var next = list[(i + (ev.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length];
    next.focus();
    setTheme(next.getAttribute('data-theme'));
  });
  if (mqLight) {
    var onScheme = function () { if (!state.theme) applyTheme(); };
    if (mqLight.addEventListener) mqLight.addEventListener('change', onScheme);
    else if (mqLight.addListener) mqLight.addListener(onScheme);
  }

  $('#resetDemo').addEventListener('click', function () {
    store.remove(STORE_KEY);
    state = defaults(true);
    bindData();
    studyState.extra = [];
    endRest();
    save('reset demo');
    applyTheme();
    applyLang();
    setTab('today');
  });

  $('#loadSample').addEventListener('click', function () {
    state = sampleSeed(freshDefaults());
    bindData();
    studyState.extra = [];
    endRest();
    save('load sample');
    renderAll();
    applyTheme();
    applyLang();
    setTab('today');
  });

  $('#resetEmpty').addEventListener('click', function () {
    store.remove(STORE_KEY);
    state = freshDefaults();
    bindData();
    studyState.extra = [];
    endRest();
    save('reset empty');
    renderAll();
    applyTheme();
    applyLang();
    setTab('today');
  });

  /* ================= Move session runner ================= */
  var SE = window.DaywardSession;
  var RING_C = 2 * Math.PI * 64;
  var RING_DOTS = 30;
  var runner = null;

  function runnerTotalSets() {
    return D.exercises.reduce(function (n, ex) { return n + ex.sets; }, 0);
  }
  function runnerLoggedSets() {
    return runner ? runner.logged.reduce(function (n, a) { return n + a.length; }, 0) : 0;
  }
  function runnerCurrent() {
    for (var i = 0; i < D.exercises.length; i++) {
      if (runner.logged[i].length < D.exercises[i].sets) return { i: i, ex: D.exercises[i], set: runner.logged[i].length };
    }
    return null;
  }
  function loggedFromRecord(rec) {
    return D.exercises.map(function (ex) {
      var hit = null;
      (rec.exercises || []).forEach(function (r) { if (r && r.id === ex.id) hit = r; });
      return hit && Array.isArray(hit.sets) ? hit.sets.map(function (s) { return { kg: s.kg, reps: s.reps }; }) : [];
    });
  }
  function runnerResting() { return !!(runner && runner.restEndsAt); }

  function newRunnerState(startedAt) {
    return {
      startedAt: startedAt || Date.now(), finishedAt: 0,
      logged: D.exercises.map(function () { return []; }),
      studiedMs: 0, cards: [], cardNo: 0, card: null, restStart: 0,
      restEndsAt: 0, restTimer: 0, raf: 0, pulse: false, summary: null
    };
  }

  function openRunner() {
    if (!runner) {
      var draft = state.sessionDraft;
      var last = state.sessions && state.sessions[state.sessions.length - 1];
      var draftSets = draft && Array.isArray(draft.logged)
        ? draft.logged.reduce(function (n, a) { return n + (a ? a.length : 0); }, 0) : 0;
      if (draft && draftSets > 0 && draft.logged.length === D.exercises.length) {
        runner = newRunnerState(draft.startedAt);
        runner.logged = draft.logged.map(function (a) { return (a || []).slice(); });
        runner.studiedMs = draft.studiedMs || 0;
        runner.cards = Array.isArray(draft.cards) ? draft.cards.slice() : [];
        runner.cardNo = draft.cardNo || 0;
      } else if (derive().moveDone && last) {
        var logged = loggedFromRecord(last);
        runner = newRunnerState(last.startedAt);
        runner.finishedAt = last.finishedAt;
        runner.logged = logged;
        runner.summary = { rec: last, totals: SE.summarize(D.exercises, logged) };
      } else {
        runner = newRunnerState();
      }
    }
    var el = $('#runner');
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    renderRunner();
  }

  function saveRunnerDraft() {
    if (!runner || runner.summary) return;
    if (runnerLoggedSets() === 0) return;
    state.sessionDraft = {
      startedAt: runner.startedAt,
      logged: runner.logged,
      studiedMs: runner.studiedMs,
      cards: runner.cards,
      cardNo: runner.cardNo
    };
    save();
  }

  function stopRunnerRest() {
    if (!runner) return;
    if (runner.restEndsAt) {
      var spent = Math.max(0, Math.min(SE.REST_SECONDS * 1000, Date.now() - runner.restStart));
      runner.studiedMs += spent;
      saveRunnerDraft();
    }
    if (runner.restTimer) clearTimeout(runner.restTimer);
    if (runner.raf) cancelAnimationFrame(runner.raf);
    runner.restTimer = 0; runner.raf = 0; runner.restEndsAt = 0;
  }

  function closeRunner() {
    stopRunnerRest();
    var el = $('#runner');
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    runner = null;
    renderAll();
  }

  function startRunnerRest() {
    stopRunnerRest();
    var deck = D.studyDeck || [];
    if (deck.length) {
      var card = deck[runner.cardNo % deck.length];
      runner.cardNo += 1;
      runner.card = { id: card.id, subject: card.subject, q: card.q, a: card.a, revealed: false, got: false };
      runner.cards.push(runner.card);
    }
    runner.restStart = Date.now();
    runner.restEndsAt = runner.restStart + SE.REST_SECONDS * 1000;
    renderRunner();
    runner.restTimer = setTimeout(function () { endRunnerRest(true); }, SE.REST_SECONDS * 1000);
    runner.raf = requestAnimationFrame(tickRunnerRest);
  }

  function toggleRunnerCard() {
    if (!runner || !runner.card || !runner.restEndsAt) return;
    runner.card.revealed = !runner.card.revealed;
    renderRunner();
  }

  function gotRunnerCard() {
    if (!runner || !runner.card) return;
    runner.card.got = true;
    saveRunnerDraft();
    renderRunner();
  }

  function fmtSec(sec) {
    var s = Math.max(0, Math.round(sec));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function fmtSecLong(sec) {
    var s = Math.max(0, Math.round(sec));
    return s >= 60 ? Math.floor(s / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's' : s + 's';
  }
  function paintRunnerRing(frac, seconds) {
    var arc = $('#srArc');
    if (arc) arc.setAttribute('stroke-dashoffset', (RING_C * (1 - frac)).toFixed(2));
    var num = $('#srNum');
    if (num) num.textContent = String(Math.max(0, seconds));
    var ct = $('#srCardT');
    if (ct) ct.textContent = fmtSec(seconds);
    var marks = $('#srMarks');
    if (marks) {
      var on = Math.round(frac * RING_DOTS);
      for (var k = 0; k < marks.children.length; k++) marks.children[k].classList.toggle('on', k < on);
    }
  }

  function tickRunnerRest() {
    if (!runner || !runner.restEndsAt) return;
    var remain = (runner.restEndsAt - Date.now()) / 1000;
    if (remain <= 0) { endRunnerRest(true); return; }
    paintRunnerRing(Math.max(0, remain / SE.REST_SECONDS), Math.ceil(remain));
    runner.raf = requestAnimationFrame(tickRunnerRest);
  }

  function endRunnerRest(auto) {
    if (!runner) return;
    stopRunnerRest();
    runner.pulse = !!auto;
    renderRunner();
    if (auto) setTimeout(function () { if (runner) runner.pulse = false; }, 900);
  }

  function onRunnerLog() {
    if (!runner || runner.summary) return;
    var cur = runnerCurrent();
    if (!cur) { finishRunner(); return; }
    runner.logged[cur.i].push({ kg: cur.ex.weightKg, reps: cur.ex.reps });
    stopRunnerRest();
    if (runnerCurrent()) startRunnerRest();
    else { runner.pulse = true; renderRunner(); }
    saveRunnerDraft();
  }

  function finishRunner() {
    if (!runner || runner.summary) return;
    stopRunnerRest();
    var finishedAt = Date.now();
    var totals = SE.summarize(D.exercises, runner.logged);
    var rec = SE.record({
      id: 's' + finishedAt.toString(36), date: TODAY,
      startedAt: runner.startedAt, finishedAt: finishedAt,
      exercises: D.exercises, logged: runner.logged,
      studiedSec: Math.round(runner.studiedMs / 1000), cards: runner.cards
    });
    var earned = [];
    if (rec.sets > 0) {
      earned = ML.sessionMedals(state.sessions || [], rec, { title: derive().moveTitle, e1rmName: totals.bestE1rmName });
      state.sessions = (state.sessions || []).concat([rec]).slice(-60);
      if (earned.length) state.medals = (state.medals || []).concat(earned).slice(-40);
      D.exercises.forEach(function (ex, i) {
        if (runner.logged[i].length >= ex.sets) state.exercises[i] = true;
      });
      state.sessionDraft = null;
      save();
      renderAll();
    } else { state.sessionDraft = null; save(); }
    runner.summary = { rec: rec, totals: totals, earned: earned };
    renderRunner();
  }

  function renderRunnerSummary(el) {
    var sum = runner.summary, rec = sum.rec, tot = sum.totals;
    var mins = Math.max(1, Math.round((rec.seconds || 0) / 60));
    var sets = rec.sets != null ? rec.sets : tot.sets;
    var recRows = (rec.exercises || []).filter(function (r) { return r && (r.sets || []).length; });
    var others = (state.sessions || []).filter(function (s) { return s && s.id !== rec.id; });
    var firstSession = others.length === 0;
    var priorBest = SE.bestByExercise(others);
    var prByEx = [], prCount = 0;
    recRows.forEach(function (r) {
      var best = null, n = 0;
      (r.sets || []).forEach(function (s) {
        if (!s || !s.pr) return;
        n += 1;
        var e = A.e1rm(s.kg, s.reps);
        if (!best || e > best.e1rm) best = { kg: s.kg, reps: s.reps, e1rm: e };
      });
      if (n && best) { best.name = r.name; best.id = r.id; prByEx.push(best); prCount += n; }
    });
    if (!prCount && rec.prSets) prCount = rec.prSets;
    var html = '';
    html += '<header class="srep-top">' +
      '<button class="sr-close" id="srClose" aria-label="Close summary"><svg class="ic"><use href="#i-close"/></svg></button>' +
      '<span class="srep-top-title">Session complete</span>' +
      '<span class="srep-top-meta">' + fmtDateShort(rec.date || TODAY) + '</span>' +
      '</header>';
    html += '<section class="sr-sum">' +
      '<span class="sr-eyebrow"><i class="sr-dot"></i>' + mins + ' min · ' + sets + (sets === 1 ? ' set' : ' sets') + '</span>' +
      '<div class="sr-sum-vol"><span class="sr-big">' + fmtKg(rec.volumeKg) + '</span><span class="sr-unit">kg</span>' + whyBtn('session', 'This session') + '</div>' +
      '<p class="sr-meta">Lifted this session · ' + (rec.exercises || []).length + ((rec.exercises || []).length === 1 ? ' exercise' : ' exercises') + '</p>' +
      '</section>';
    var dotsHtml = '';
    for (var di = 0; di < sets; di++) dotsHtml += '<i style="animation-delay:' + (di * 45) + 'ms"></i>';
    html += '<div class="sr-sum-dots" aria-hidden="true">' + dotsHtml + '</div>';
    var nextRows = tot.rows.filter(function (r) { return r.sets > 0; });
    html += '<div class="sr-next"><div class="sr-next-head"><span>Next session</span><span>' + (nextRows.length ? 'Target weight' : '') + '</span></div>';
    if (!nextRows.length) {
      html += '<p class="sr-next-empty">Nothing was logged, so there is no next load to suggest yet.</p>';
    }
    nextRows.forEach(function (row, ri) {
      var ex = D.exercises[ri] || {};
      var goal, delta, sub;
      if (row.next) {
        var d = round1(row.next.loadKg - row.next.fromKg);
        goal = '<b>' + round1(row.next.loadKg) + '<i>kg</i></b>';
        delta = '<span class="sr-next-delta">+' + d + ' kg</span>';
        sub = 'from ' + round1(row.top.kg) + ' kg × ' + row.top.reps;
        if (row.next.stack && row.next.stack.length) sub += ' · plates ' + row.next.stack.join(' + ') + ' / side';
        else if (ex.equipment === 'dumbbell') sub += ' · each hand';
      } else {
        goal = '<b>Bodyweight<i>× ' + (row.top.reps + 1) + '</i></b>';
        delta = '<span class="sr-next-delta">+1 rep</span>';
        sub = 'from ' + row.top.reps + ' reps, no weight added';
      }
      html += '<div class="sr-next-row">' +
        '<div class="sr-next-l"><span class="sr-next-name">' + row.name + '</span><span class="sr-next-sub">' + sub + '</span></div>' +
        '<div class="sr-next-r">' + goal + delta + '</div>' +
        '</div>';
    });
    html += '</div>';
    var studySec = rec.studiedSec || 0;
    var cards = rec.cards || [];
    var got = cards.filter(function (c) { return c && c.got; }).length;
    html += '<div class="sr-study">' +
      '<span class="sr-study-k">Rest-seconds studied</span>' +
      '<span class="sr-study-v">' + fmtSecLong(studySec) + '</span>' +
      '<span class="sr-study-n">' + (cards.length === 0 ? 'No recall cards this session' : cards.length + (cards.length === 1 ? ' recall card' : ' recall cards') + ' · ' + got + ' got it') + '</span>' +
      '</div>';
    if (sum.earned && sum.earned.length) {
      var em = sum.earned[0];
      html += '<button class="sr-medal" id="srMedalOpen" aria-label="Open the medal in Medals">' +
        '<span class="sr-medal-disc">' + medalSvg(em, 'sum', 88) + '</span>' +
        '<span class="sr-medal-txt">' +
          '<span class="sr-medal-k">New medal</span>' +
          '<span class="sr-medal-num">' + ML.rimTop(em) + '</span>' +
          '<span class="sr-medal-date">' + ML.dateText(em.date) + (sum.earned.length > 1 ? ' · +' + (sum.earned.length - 1) + ' more' : '') + '</span>' +
        '</span>' +
        '<svg class="ic sr-medal-go"><use href="#i-right"/></svg>' +
        '</button>';
    }
    html += '<button class="sr-log sr-log-finish" id="srDone"><span class="sr-log-main">Done</span><span class="sr-log-sub">Back to Move</span></button>';
    el.innerHTML = html;
  }

  function renderRunner() {
    var el = $('#runnerInner');
    if (!runner || !el) return;
    if (runner.summary) { renderRunnerSummary(el); return; }
    var cur = runnerCurrent();
    var doneSets = runnerLoggedSets();
    var totSets = runnerTotalSets();
    var resting = runnerResting();
    var remain = resting ? Math.max(0, (runner.restEndsAt - Date.now()) / 1000) : SE.REST_SECONDS;
    var frac = Math.max(0, Math.min(1, remain / SE.REST_SECONDS));
    var html = '';

    html += '<header class="srep-top">' +
      '<button class="sr-close" id="srClose" aria-label="Close session"><svg class="ic"><use href="#i-close"/></svg></button>' +
      '<span class="srep-top-title">' + derive().moveTitle + '</span>' +
      '<span class="srep-top-meta">' + (cur ? 'Exercise ' + (cur.i + 1) + ' / ' + D.exercises.length : 'All sets logged') + '</span>' +
      '</header>';

    if (cur) {
      html += '<section class="sr-head">' +
        '<span class="sr-eyebrow"><i class="sr-dot"></i>Set ' + (cur.set + 1) + ' of ' + cur.ex.sets + '</span>' +
        '<h2 class="sr-name">' + cur.ex.name + '</h2>' +
        '<p class="srep-meta">' + cur.ex.weightKg + ' kg' + (cur.ex.perHand ? ' / hand' : '') + ' × ' + cur.ex.reps + ' reps · ' + cur.ex.sets + ' sets</p>' +
        '</section>';
    } else {
      html += '<section class="sr-head">' +
        '<span class="sr-eyebrow"><i class="sr-dot"></i>Session complete</span>' +
        '<h2 class="sr-name">All sets logged.</h2>' +
        '<p class="srep-meta">' + doneSets + ' of ' + totSets + ' sets · finish to see the summary</p>' +
        '</section>';
    }

    var rowI = cur ? cur.i : D.exercises.length - 1;
    var rowEx = D.exercises[rowI];
    var doneCount = runner.logged[rowI].length;
    html += '<div class="sr-sets" role="list" aria-label="' + rowEx.name + ' sets">';
    for (var s = 0; s < rowEx.sets; s++) {
      var isDone = s < doneCount;
      var isNow = !!cur && s === doneCount;
      var cls = isDone ? 'done' : (isNow ? 'now' : 'todo');
      var tag = '';
      if (isDone) tag = round1(A.e1rm(runner.logged[rowI][s].kg, runner.logged[rowI][s].reps)) + ' e1RM';
      else if (isNow) tag = 'up next';
      html += '<div class="sr-set ' + cls + '" role="listitem">' +
        '<span class="sr-n">' + (s + 1) + '</span>' +
        '<span class="sr-state"><svg class="ic"><use href="#i-check"/></svg></span>' +
        '<span class="sr-main"><b>' + rowEx.weightKg + '</b> kg × ' + rowEx.reps + (rowEx.perHand ? '<i> / hand</i>' : '') + '</span>' +
        '<span class="sr-tag">' + tag + '</span>' +
        '</div>';
    }
    html += '</div>';

    var dots = '';
    for (var k = 0; k < RING_DOTS; k++) {
      var ang = (-90 + k * (360 / RING_DOTS)) * Math.PI / 180;
      dots += '<circle class="sr-mark' + (k < Math.round(frac * RING_DOTS) ? ' on' : '') + '" cx="' + (80 + 47 * Math.cos(ang)).toFixed(1) + '" cy="' + (80 + 47 * Math.sin(ang)).toFixed(1) + '" r="1.8"/>';
    }
    var inCard = resting && runner.card;
    var centre = inCard
      ? '<button class="srep-card' + (runner.card.revealed ? ' revealed' : '') + '" id="srCard" aria-label="Recall card · tap to reveal the answer">' +
          '<span class="srep-card-sub">' + runner.card.subject + ' · recall</span>' +
          '<span class="srep-card-q' + (runner.card.revealed ? ' is-answer' : '') + '">' + (runner.card.revealed ? runner.card.a : runner.card.q) + '</span>' +
          '<span class="srep-card-t"><span id="srCardT">' + fmtSec(Math.ceil(remain)) + '</span> · ' + (runner.card.revealed ? 'answer' : 'tap to reveal') + '</span>' +
        '</button>'
      : '<div class="sr-mid"><span class="srep-num" id="srNum">' + (resting ? Math.ceil(remain) : SE.REST_SECONDS) + '</span><span class="sr-lbl">' + (resting ? 'rest' : 'rest · 90s') + '</span></div>';
    html += '<div class="sr-rest' + (resting ? ' resting' : '') + (runner.pulse ? ' pulse' : '') + '">' +
      '<div class="sr-ringwrap">' +
        '<svg class="sr-ring" viewBox="0 0 160 160" aria-hidden="true">' +
          '<circle class="sr-track" cx="80" cy="80" r="64"/>' +
          '<circle class="sr-arc" id="srArc" cx="80" cy="80" r="64" stroke-dasharray="' + RING_C.toFixed(2) + '" stroke-dashoffset="' + (RING_C * (1 - frac)).toFixed(2) + '"/>' +
          '<g id="srMarks">' + dots + '</g>' +
        '</svg>' +
        centre +
      '</div>' +
      (resting
        ? '<div class="sr-rest-actions">' +
            (inCard && runner.card.revealed ? '<button class="sr-got' + (runner.card.got ? ' on' : '') + '" id="srGot">' + (runner.card.got ? 'Got it ✓' : 'Got it') + '</button>' : '') +
            '<button class="sr-skip" id="srSkip">Skip rest</button>' +
          '</div>'
        : '<span class="sr-rest-note">' + (cur ? '90 s rest · one recall card each' : 'all sets done') + '</span>') +
      '</div>';

    if (cur) {
      html += '<button class="sr-log" id="srLog"><span class="sr-log-main">Log set</span><span class="sr-log-sub">' + cur.ex.weightKg + ' kg × ' + cur.ex.reps + '</span></button>';
    } else {
      html += '<button class="sr-log sr-log-finish" id="srLog"><span class="sr-log-main">Finish session</span><span class="sr-log-sub">' + doneSets + ' sets</span></button>';
    }
    if (cur && doneSets > 0) html += '<button class="sr-early" id="srEarly">Finish early</button>';
    el.innerHTML = html;
  }

  $('#runner').addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('button') : null;
    if (!t) return;
    if (t.id === 'srClose') { closeRunner(); return; }
    if (t.id === 'srMedalOpen') { var em = runner && runner.summary && runner.summary.earned && runner.summary.earned[0]; openMedalScreen(em ? em.id : null); return; }
    if (t.id === 'srLog') { onRunnerLog(); return; }
    if (t.id === 'srCard') { toggleRunnerCard(); return; }
    if (t.id === 'srGot') { gotRunnerCard(); return; }
    if (t.id === 'srSkip') { endRunnerRest(false); return; }
    if (t.id === 'srEarly') { finishRunner(); return; }
    if (t.id === 'srDone') { closeRunner(); }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if ($('#medalScreen').classList.contains('open')) { closeMedalScreen(); return; }
    if (runner) closeRunner();
  });

  /* ================= Medal object + medal screen ================= */
  var ML = window.DaywardMedal;
  var MEDAL_METAL = {
    volume: { a: '#FFE9B0', b: '#E7B863', c: '#8C6527', rim: '#FFD98A', edge: '#6B4A1B', ink: '#4B3410', soft: '#FFF4D2' },
    e1rm: { a: '#F4F8FD', b: '#BBC6D4', c: '#5D6A7C', rim: '#E9EFF7', edge: '#3F4A58', ink: '#27303C', soft: '#FFFFFF' },
    distance: { a: '#F8D2AD', b: '#D2925C', c: '#7A4B26', rim: '#F0C39B', edge: '#58351B', ink: '#3D2411', soft: '#FFE8D2' },
    streak: { a: '#F6C9B4', b: '#CE8A68', c: '#7C4A33', rim: '#F0B9A0', edge: '#5B3524', ink: '#42271B', soft: '#FFE7DC' },
    perfect: { a: '#E4F3D4', b: '#9CC47A', c: '#4E7038', rim: '#D2ECBC', edge: '#345026', ink: '#27391B', soft: '#F2FBE8' }
  };
  var medalSel = 0;
  var medalRunKm = 5;

  function medalSvg(m, idx, size) {
    var k = MEDAL_METAL[m.kind] || MEDAL_METAL.volume;
    var id = 'md' + String(idx).replace(/[^a-z0-9]/gi, '');
    var px = size || 240;
    var pts = (m.route || []).map(function (q) {
      return { x: 100 + (q.x - 0.5) * 104, y: 100 + (q.y - 0.5) * 104 };
    });
    var d = ML.smoothPath(pts);
    var dots = '';
    pts.forEach(function (p, i) {
      var r = i === 0 ? 2.8 : (i === pts.length - 1 ? 3.2 : 1.9);
      dots += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r + '" fill="' + k.ink + '"/>' +
        '<circle cx="' + (p.x - 0.7).toFixed(1) + '" cy="' + (p.y - 0.9).toFixed(1) + '" r="' + (r * 0.38).toFixed(1) + '" fill="' + k.soft + '" opacity=".5"/>';
    });
    var rim = ML.rimTop(m);
    var date = ML.dateText(m.date);
    var label = m.title + ' · ' + ML.fmtValue(m) + ' · ' + ML.kindLabel(m.kind);
    return '<svg class="medal-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="' + px + '" height="' + px + '" role="img" aria-label="' + label + '">' +
      '<defs>' +
        '<radialGradient id="' + id + '-face" cx="34%" cy="26%" r="86%">' +
          '<stop offset="0" stop-color="' + k.a + '"/><stop offset=".52" stop-color="' + k.b + '"/><stop offset="1" stop-color="' + k.c + '"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + id + '-rim" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + k.rim + '"/><stop offset=".48" stop-color="' + k.b + '"/><stop offset="1" stop-color="' + k.edge + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + id + '-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>' +
        '<radialGradient id="' + id + '-gloss" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="' + id + '-clip"><circle cx="100" cy="100" r="56"/></clipPath>' +
        '<path id="' + id + '-arc" d="M 100 100 m -88 0 a 88 88 0 1 1 176 0"/>' +
      '</defs>' +
      '<circle cx="100" cy="104" r="95" fill="#000" opacity=".35"/>' +
      '<circle cx="100" cy="100" r="95" fill="url(#' + id + '-rim)"/>' +
      '<circle cx="100" cy="100" r="92.2" fill="none" stroke="#000" stroke-opacity=".26" stroke-width="2.8" stroke-dasharray="1.4 3.6"/>' +
      '<circle cx="100" cy="100" r="81" fill="url(#' + id + '-face)"/>' +
      '<circle cx="100" cy="100" r="80.5" fill="none" stroke="url(#' + id + '-edge)" stroke-width="2.4"/>' +
      '<circle cx="100" cy="100" r="57.5" fill="none" stroke="' + k.edge + '" stroke-opacity=".4" stroke-width="1.1"/>' +
      '<circle cx="100" cy="100" r="56.8" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>' +
      '<text font-family="DM Mono, ui-monospace, Menlo, Consolas, monospace" font-size="12" letter-spacing="1.4" font-weight="500" fill="' + k.ink + '">' +
        '<textPath href="#' + id + '-arc" startOffset="50%" text-anchor="middle">' + rim + '</textPath>' +
      '</text>' +
      '<g clip-path="url(#' + id + '-clip)">' +
        '<path d="' + d + '" fill="none" stroke="' + k.soft + '" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" transform="translate(0 .9)"/>' +
        '<path d="' + d + '" fill="none" stroke="' + k.ink + '" stroke-opacity=".84" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        dots +
      '</g>' +
      '<ellipse cx="64" cy="52" rx="38" ry="18" transform="rotate(-32 64 52)" fill="url(#' + id + '-gloss)" opacity=".5"/>' +
      '<path d="M 26 82 A 74 74 0 0 1 90 26" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4.5" stroke-linecap="round"/>' +
      '<text x="100" y="168" text-anchor="middle" font-family="DM Mono, ui-monospace, Menlo, Consolas, monospace" font-size="9.2" letter-spacing="1.5" font-weight="500" fill="' + k.ink + '">' + date + '</text>' +
      '</svg>';
  }

  function ghostMedalSvg() {
    return '<svg class="medal-svg medal-ghost" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="190" height="190" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="94" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1.5" stroke-dasharray="5 6"/>' +
      '<circle cx="100" cy="100" r="81" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1"/>' +
      '<path d="M 64 128 C 72 121 80 133 90 118 C 100 104 106 112 116 96 C 126 80 134 86 138 72" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 6"/>' +
      '</svg>';
  }

  function openMedalScreen(id) {
    var list = state.medals || [];
    medalSel = 0;
    if (id) list.forEach(function (m, i) { if (m.id === id) medalSel = i; });
    renderMedalScreen();
    var el = $('#medalScreen');
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
  }

  function closeMedalScreen() {
    var el = $('#medalScreen');
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
  }

  function medalRunHtml() {
    var best = 0;
    (state.runs || []).forEach(function (r) { if (r.km > best) best = r.km; });
    return '<div class="ms-run">' +
      '<div class="ms-run-head"><span>Outdoor run</span><span>' + (best ? 'Best ' + best + ' km' : 'No runs yet') + '</span></div>' +
      '<div class="ms-run-row">' +
        '<button class="ms-step" id="msRunMinus" aria-label="Half a km less">−</button>' +
        '<span class="ms-km">' + medalRunKm.toFixed(1) + '<i>km</i></span>' +
        '<button class="ms-step" id="msRunPlus" aria-label="Half a km more">+</button>' +
        '<button class="ms-logrun" id="msRunLog">Log run</button>' +
      '</div>' +
      '</div>';
  }

  function renderMedalScreen() {
    var el = $('#medalInner');
    if (!el) return;
    var list = state.medals || [];
    if (medalSel >= list.length) medalSel = list.length - 1;
    if (medalSel < 0) medalSel = 0;
    var sel = list[medalSel];
    var html = '<header class="ms-top">' +
      '<button class="ms-close" id="msClose" aria-label="Close medals"><svg class="ic"><use href="#i-close"/></svg></button>' +
      '<span class="ms-title">Medals</span>' +
      '<span class="ms-count">' + list.length + ' earned</span>' +
      '</header>';

    if (sel) {
      html += '<div class="ms-hero">' + medalSvg(sel, 'hero', 236) + '</div>';
      html += '<div class="ms-cap">' +
        '<span class="ms-kind">' + ML.kindLabel(sel.kind) + '</span>' +
        '<h2 class="ms-name">' + sel.title + '</h2>' +
        '<p class="ms-val">' + ML.fmtValue(sel) + (sel.prev > 0 ? ' · up from ' + ML.fmtValue({ kind: sel.kind, value: sel.prev, unit: sel.unit }) : ' · first mark') + '</p>' +
        '<p class="ms-date">' + ML.dateText(sel.date) + '</p>' +
        '</div>';
      html += '<div class="ms-row">';
      list.forEach(function (m, i) {
        html += '<button class="ms-disc' + (i === medalSel ? ' sel' : '') + '" data-medal="' + i + '" aria-label="' + m.title + ' · ' + ML.fmtValue(m) + '">' + medalSvg(m, 'r' + i, 56) + '</button>';
      });
      html += '</div>';
      html += medalRunHtml();
      html += '<button class="ms-save" id="msSave"><span class="ms-save-main">Save medal</span><span class="ms-save-sub">PNG</span></button>';
    } else {
      html += '<div class="ms-empty">' + ghostMedalSvg() +
        '<h2 class="ms-name">No medals yet.</h2>' +
        '<p class="ms-val">Beat a best lift or log a run to win your first.</p>' +
        '<button class="empty-act" type="button" data-empty-act="medal-move">Go to Move</button>' +
        '</div>';
      html += medalRunHtml();
    }
    el.innerHTML = html;
  }

  function logMedalRun() {
    var km = Math.round(medalRunKm * 10) / 10;
    var run = { id: 'r' + Date.now().toString(36), date: TODAY, km: km };
    var prev = state.runs || [];
    var medal = ML.runMedal(prev, run);
    state.runs = prev.concat([run]).slice(-40);
    if (medal) {
      state.medals = (state.medals || []).concat([medal]).slice(-40);
      medalSel = state.medals.length - 1;
    }
    save();
    renderAll();
    renderMedalScreen();
  }

  function saveMedalPng() {
    var list = state.medals || [];
    var m = list[medalSel];
    if (!m) return;
    var svg = medalSvg(m, 'save', 720);
    var blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = 720; c.height = 720;
      var ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 720, 720);
      URL.revokeObjectURL(url);
      c.toBlob(function (png) {
        if (!png) return;
        var a = document.createElement('a');
        a.href = URL.createObjectURL(png);
        a.download = 'dayward-medal-' + m.kind + '-' + m.date + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      }, 'image/png');
    };
    img.src = url;
  }

  function seedMilestoneMedals() {
    if (!ML || !ML.streakMedal) return;
    var have = {};
    (state.medals || []).forEach(function (m) { if (m && m.id) have[m.id] = true; });
    var earned = [];
    [7, 14, 30].forEach(function (n) {
      var s = ML.streakMedal(HISTORY, TODAY, n);
      if (s && !have[s.id]) earned.push(s);
    });
    var pw = ML.perfectWeekMedal ? ML.perfectWeekMedal(HISTORY) : null;
    if (pw && !have[pw.id]) earned.push(pw);
    if (earned.length) { state.medals = (state.medals || []).concat(earned).slice(-40); save(); }
  }

  function renderMedalStrip() {
    var strip = $('#medalStrip');
    if (!strip) return;
    seedMilestoneMedals();
    var medals = state.medals || [];
    if (!medals.length) { strip.hidden = true; strip.innerHTML = ''; return; }
    strip.hidden = false;
    var mini = '';
    medals.slice(-4).reverse().forEach(function (m, i) { mini += medalSvg(m, 'st' + i, 30); });
    var latest = medals[medals.length - 1];
    strip.innerHTML = '<span class="ms-strip-discs">' + mini + '</span>' +
      '<span class="ms-strip-txt"><b>' + medals.length + (medals.length === 1 ? ' medal' : ' medals') + '</b><span>' + latest.title + ' · ' + ML.fmtValue(latest) + '</span></span>' +
      '<svg class="ic ms-strip-go"><use href="#i-right"/></svg>';
  }

  $('#medalStrip').addEventListener('click', function () { openMedalScreen(); });
  $('#medalScreen').addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('button') : null;
    if (!t) return;
    if (t.id === 'msClose') { closeMedalScreen(); return; }
    if (t.id === 'msSave') { saveMedalPng(); return; }
    if (t.id === 'msRunPlus') { medalRunKm = Math.min(42, Math.round((medalRunKm + 0.5) * 10) / 10); renderMedalScreen(); return; }
    if (t.id === 'msRunMinus') { medalRunKm = Math.max(0.5, Math.round((medalRunKm - 0.5) * 10) / 10); renderMedalScreen(); return; }
    if (t.id === 'msRunLog') { logMedalRun(); return; }
    var d = t.getAttribute('data-medal');
    if (d != null) { medalSel = parseInt(d, 10) || 0; renderMedalScreen(); }
  });

  /* ---------- settings sheet: export, restore, clear ---------- */
  $('#openSettings').addEventListener('click', openSettings);
  $('#openSettingsTop').addEventListener('click', openSettings);
  $('#closeSettings').addEventListener('click', function () { setTab('today'); });

  $('#exportBtn').addEventListener('click', function () {
    var now = new Date();
    var json = B.stringify(state, now);
    var name = B.fileName(now);
    try {
      var url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) { /* no download route: the JSON box still holds the backup */ }
    $('#backupJson').value = json;
    setStatus($('#exportStatus'), 'Exported ' + name + ' · ' + Math.max(0.1, new Blob([json]).size / 1024).toFixed(1) + ' KB', 'ok');
  });

  function restoreBackup(text) {
    try {
      var res = B.read(text, defaults(), TODAY);
      state = res.state;
      bindData();
      save();
      applyLang();
      $('#backupJson').value = '';
      setStatus($('#exportStatus'), 'Not exported yet', '');
      setStatus($('#importStatus'), (res.migrated ? 'Restored · migrated schema ' + res.from + ' → ' + res.schema : 'Restored · schema ' + res.schema) + ' · ' + res.state.dayKey, 'ok');
    } catch (err) {
      setStatus($('#importStatus'), err && err.message ? err.message : 'Could not restore that backup.', 'err');
    }
  }

  $('#importBtn').addEventListener('click', function () { restoreBackup($('#backupJson').value); });
  $('#pickFile').addEventListener('click', function () { $('#backupFile').click(); });
  $('#backupFile').addEventListener('change', function (ev) {
    var input = ev.target;
    var file = input.files && input.files[0];
    if (!file) return;
    var pend = DaywardPending.begin('import', {
      onShow: function (c) {
        var st = $('#importStatus');
        if (st) { st.innerHTML = DaywardPending.bars(2) + '<span>' + c.busy + '</span>'; st.classList.add('is-busy'); }
        var box = $('#backupJson');
        if (box) box.setAttribute('aria-busy', 'true');
      },
      onHide: function () {
        var st = $('#importStatus');
        if (st) st.classList.remove('is-busy');
        var box = $('#backupJson');
        if (box) box.setAttribute('aria-busy', 'false');
      }
    });
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || '');
      $('#backupJson').value = text;
      restoreBackup(text);
      pend.finish();
      input.value = '';
    };
    reader.onerror = function () {
      setStatus($('#importStatus'), 'Could not read that file.', 'err');
      pend.finish();
      input.value = '';
    };
    reader.readAsText(file);
  });

  var clearTimer = 0;
  function disarmClear() {
    clearTimeout(clearTimer);
    clearTimer = 0;
    var b = $('#clearBtn');
    b.classList.remove('armed');
    b.textContent = I18n.t('settings.clearDevice', currentLang());
  }
  $('#clearBtn').addEventListener('click', function () {
    var b = $('#clearBtn');
    if (!clearTimer) {
      b.classList.add('armed');
      b.textContent = I18n.t('settings.clearArm', currentLang());
      clearTimer = setTimeout(disarmClear, 4000);
      return;
    }
    disarmClear();
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    state = defaults();
    bindData();
    state.onboarded = true;
    save();
    applyTheme();
    renderAll();
    setStatus($('#importStatus'), '', '');
    setStatus($('#exportStatus'), 'Cleared · sample defaults on this device', '');
  });

  /* ================= Move session runner ================= */
  var SE = window.DaywardSession;
  var RING_C = 2 * Math.PI * 64;
  var RING_DOTS = 30;
  var runner = null;

  function runnerTotalSets() {
    return D.exercises.reduce(function (n, ex) { return n + ex.sets; }, 0);
  }
  function runnerLoggedSets() {
    return runner ? runner.logged.reduce(function (n, a) { return n + a.length; }, 0) : 0;
  }
  function runnerCurrent() {
    for (var i = 0; i < D.exercises.length; i++) {
      if (runner.logged[i].length < D.exercises[i].sets) return { i: i, ex: D.exercises[i], set: runner.logged[i].length };
    }
    return null;
  }
  function loggedFromRecord(rec) {
    return D.exercises.map(function (ex) {
      var hit = null;
      (rec.exercises || []).forEach(function (r) { if (r && r.id === ex.id) hit = r; });
      return hit && Array.isArray(hit.sets) ? hit.sets.map(function (s) { return { kg: s.kg, reps: s.reps }; }) : [];
    });
  }
  function runnerResting() { return !!(runner && runner.restEndsAt); }

  function newRunnerState(startedAt) {
    return {
      startedAt: startedAt || Date.now(), finishedAt: 0,
      logged: D.exercises.map(function () { return []; }),
      studiedMs: 0, cards: [], cardNo: 0, card: null, restStart: 0,
      restEndsAt: 0, restTimer: 0, raf: 0, pulse: false, summary: null
    };
  }

  function openRunner() {
    if (!runner) {
      var draft = state.sessionDraft;
      var last = state.sessions && state.sessions[state.sessions.length - 1];
      var draftSets = draft && Array.isArray(draft.logged)
        ? draft.logged.reduce(function (n, a) { return n + (a ? a.length : 0); }, 0) : 0;
      if (draft && draftSets > 0 && draft.logged.length === D.exercises.length) {
        runner = newRunnerState(draft.startedAt);
        runner.logged = draft.logged.map(function (a) { return (a || []).slice(); });
        runner.studiedMs = draft.studiedMs || 0;
        runner.cards = Array.isArray(draft.cards) ? draft.cards.slice() : [];
        runner.cardNo = draft.cardNo || 0;
      } else if (derive().moveDone && last) {
        var logged = loggedFromRecord(last);
        runner = newRunnerState(last.startedAt);
        runner.finishedAt = last.finishedAt;
        runner.logged = logged;
        runner.summary = { rec: last, totals: SE.summarize(D.exercises, logged) };
      } else {
        runner = newRunnerState();
      }
    }
    var el = $('#runner');
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    renderRunner();
  }

  function saveRunnerDraft() {
    if (!runner || runner.summary) return;
    if (runnerLoggedSets() === 0) return;
    state.sessionDraft = {
      startedAt: runner.startedAt,
      logged: runner.logged,
      studiedMs: runner.studiedMs,
      cards: runner.cards,
      cardNo: runner.cardNo
    };
    save();
  }

  function stopRunnerRest() {
    if (!runner) return;
    if (runner.restEndsAt) {
      var spent = Math.max(0, Math.min(SE.REST_SECONDS * 1000, Date.now() - runner.restStart));
      runner.studiedMs += spent;
      saveRunnerDraft();
    }
    if (runner.restTimer) clearTimeout(runner.restTimer);
    if (runner.raf) cancelAnimationFrame(runner.raf);
    runner.restTimer = 0; runner.raf = 0; runner.restEndsAt = 0;
  }

  function closeRunner() {
    stopRunnerRest();
    var el = $('#runner');
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    runner = null;
    renderAll();
  }

  function startRunnerRest() {
    stopRunnerRest();
    var deck = D.studyDeck || [];
    if (deck.length) {
      var card = deck[runner.cardNo % deck.length];
      runner.cardNo += 1;
      runner.card = { id: card.id, subject: card.subject, q: card.q, a: card.a, revealed: false, got: false };
      runner.cards.push(runner.card);
    }
    runner.restStart = Date.now();
    runner.restEndsAt = runner.restStart + SE.REST_SECONDS * 1000;
    renderRunner();
    runner.restTimer = setTimeout(function () { endRunnerRest(true); }, SE.REST_SECONDS * 1000);
    runner.raf = requestAnimationFrame(tickRunnerRest);
  }

  function toggleRunnerCard() {
    if (!runner || !runner.card || !runner.restEndsAt) return;
    runner.card.revealed = !runner.card.revealed;
    renderRunner();
  }

  function gotRunnerCard() {
    if (!runner || !runner.card) return;
    runner.card.got = true;
    saveRunnerDraft();
    renderRunner();
  }

  function fmtSec(sec) {
    var s = Math.max(0, Math.round(sec));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function fmtSecLong(sec) {
    var s = Math.max(0, Math.round(sec));
    return s >= 60 ? Math.floor(s / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's' : s + 's';
  }
  function paintRunnerRing(frac, seconds) {
    var arc = $('#srArc');
    if (arc) arc.setAttribute('stroke-dashoffset', (RING_C * (1 - frac)).toFixed(2));
    var num = $('#srNum');
    if (num) num.textContent = String(Math.max(0, seconds));
    var ct = $('#srCardT');
    if (ct) ct.textContent = fmtSec(seconds);
    var marks = $('#srMarks');
    if (marks) {
      var on = Math.round(frac * RING_DOTS);
      for (var k = 0; k < marks.children.length; k++) marks.children[k].classList.toggle('on', k < on);
    }
  }

  function tickRunnerRest() {
    if (!runner || !runner.restEndsAt) return;
    var remain = (runner.restEndsAt - Date.now()) / 1000;
    if (remain <= 0) { endRunnerRest(true); return; }
    paintRunnerRing(Math.max(0, remain / SE.REST_SECONDS), Math.ceil(remain));
    runner.raf = requestAnimationFrame(tickRunnerRest);
  }

  function endRunnerRest(auto) {
    if (!runner) return;
    stopRunnerRest();
    runner.pulse = !!auto;
    renderRunner();
    if (auto) setTimeout(function () { if (runner) runner.pulse = false; }, 900);
  }

  function onRunnerLog() {
    if (!runner || runner.summary) return;
    var cur = runnerCurrent();
    if (!cur) { finishRunner(); return; }
    var prior = runner.priorBest || (runner.priorBest = SE.bestByExercise(state.sessions || []));
    var isPr = SE.isPr(cur.ex.weightKg, cur.ex.reps, prior[cur.ex.id], runner.logged[cur.i]);
    runner.logged[cur.i].push({ kg: cur.ex.weightKg, reps: cur.ex.reps, pr: isPr });
    if (isPr) prior[cur.ex.id] = A.e1rm(cur.ex.weightKg, cur.ex.reps);
    stopRunnerRest();
    if (runnerCurrent()) startRunnerRest();
    else { runner.pulse = true; renderRunner(); }
    saveRunnerDraft();
  }

  function finishRunner() {
    if (!runner || runner.summary) return;
    stopRunnerRest();
    var finishedAt = Date.now();
    var totals = SE.summarize(D.exercises, runner.logged);
    var rec = SE.record({
      id: 's' + finishedAt.toString(36), date: TODAY,
      startedAt: runner.startedAt, finishedAt: finishedAt,
      exercises: D.exercises, logged: runner.logged,
      studiedSec: Math.round(runner.studiedMs / 1000), cards: runner.cards
    });
    var earned = [];
    if (rec.sets > 0) {
      earned = ML.sessionMedals(state.sessions || [], rec, { title: derive().moveTitle, e1rmName: totals.bestE1rmName });
      state.sessions = (state.sessions || []).concat([rec]).slice(-60);
      if (earned.length) state.medals = (state.medals || []).concat(earned).slice(-40);
      D.exercises.forEach(function (ex, i) {
        if (runner.logged[i].length >= ex.sets) state.exercises[i] = true;
      });
      state.sessionDraft = null;
      save();
      renderAll();
    } else { state.sessionDraft = null; save(); }
    runner.summary = { rec: rec, totals: totals, earned: earned };
    renderRunner();
  }

  function renderRunnerSummary(el) {
    var sum = runner.summary, rec = sum.rec, tot = sum.totals;
    var mins = Math.max(1, Math.round((rec.seconds || 0) / 60));
    var sets = rec.sets != null ? rec.sets : tot.sets;
    var recRows = (rec.exercises || []).filter(function (r) { return r && (r.sets || []).length; });
    var others = (state.sessions || []).filter(function (s) { return s && s.id !== rec.id; });
    var firstSession = others.length === 0;
    var priorBest = SE.bestByExercise(others);
    var prByEx = [], prCount = 0;
    recRows.forEach(function (r) {
      var best = null, n = 0;
      (r.sets || []).forEach(function (s) {
        if (!s || !s.pr) return;
        n += 1;
        var e = A.e1rm(s.kg, s.reps);
        if (!best || e > best.e1rm) best = { kg: s.kg, reps: s.reps, e1rm: e };
      });
      if (n && best) { best.name = r.name; best.id = r.id; prByEx.push(best); prCount += n; }
    });
    if (!prCount && rec.prSets) prCount = rec.prSets;
    var html = '';
    html += '<header class="srep-top">' +
      '<button class="sr-close" id="srClose" aria-label="Close summary"><svg class="ic"><use href="#i-close"/></svg></button>' +
      '<span class="srep-top-title">Session complete</span>' +
      '<span class="srep-top-meta">' + fmtDateShort(rec.date || TODAY) + '</span>' +
      '</header>';
    html += '<section class="sr-sum">' +
      '<span class="sr-eyebrow"><i class="sr-dot"></i>' + mins + ' min · ' + sets + (sets === 1 ? ' set' : ' sets') + (rec.prSets ? ' · ' + rec.prSets + ' PR' : '') + '</span>' +
      '<div class="sr-sum-vol"><span class="sr-big">' + fmtKg(rec.volumeKg) + '</span><span class="sr-unit">kg</span>' + whyBtn('session', 'This session') + '</div>' +
      '<p class="sr-meta">Lifted this session · ' + (rec.exercises || []).length + ((rec.exercises || []).length === 1 ? ' exercise' : ' exercises') + '</p>' +
      '</section>';
    var dotsHtml = '';
    for (var di = 0; di < sets; di++) dotsHtml += '<i style="animation-delay:' + (di * 45) + 'ms"></i>';
    html += '<div class="sr-sum-dots" aria-hidden="true">' + dotsHtml + '</div>';
    var nextRows = tot.rows.filter(function (r) { return r.sets > 0; });
    html += '<div class="sr-next"><div class="sr-next-head"><span>Next session</span><span>' + (nextRows.length ? 'Target weight' : '') + '</span></div>';
    if (!nextRows.length) {
      html += '<p class="sr-next-empty">Nothing was logged, so there is no next load to suggest yet.</p>';
    }
    nextRows.forEach(function (row, ri) {
      var ex = D.exercises[ri] || {};
      var goal, delta, sub;
      if (row.next) {
        var d = round1(row.next.loadKg - row.next.fromKg);
        goal = '<b>' + round1(row.next.loadKg) + '<i>kg</i></b>';
        delta = '<span class="sr-next-delta">+' + d + ' kg</span>';
        sub = 'from ' + round1(row.top.kg) + ' kg × ' + row.top.reps;
        if (row.next.stack && row.next.stack.length) sub += ' · plates ' + row.next.stack.join(' + ') + ' / side';
        else if (ex.equipment === 'dumbbell') sub += ' · each hand';
      } else {
        goal = '<b>Bodyweight<i>× ' + (row.top.reps + 1) + '</i></b>';
        delta = '<span class="sr-next-delta">+1 rep</span>';
        sub = 'from ' + row.top.reps + ' reps, no weight added';
      }
      html += '<div class="sr-next-row">' +
        '<div class="sr-next-l"><span class="sr-next-name">' + row.name + '</span><span class="sr-next-sub">' + sub + '</span></div>' +
        '<div class="sr-next-r">' + goal + delta + '</div>' +
        '</div>';
    });
    html += '</div>';
    var studySec = rec.studiedSec || 0;
    var cards = rec.cards || [];
    var got = cards.filter(function (c) { return c && c.got; }).length;
    html += '<div class="sr-study">' +
      '<span class="sr-study-k">Rest-seconds studied</span>' +
      '<span class="sr-study-v">' + fmtSecLong(studySec) + '</span>' +
      '<span class="sr-study-n">' + (cards.length === 0 ? 'No recall cards this session' : cards.length + (cards.length === 1 ? ' recall card' : ' recall cards') + ' · ' + got + ' got it') + '</span>' +
      '</div>';
    if (sum.earned && sum.earned.length) {
      var em = sum.earned[0];
      html += '<button class="sr-medal" id="srMedalOpen" aria-label="Open the medal in Medals">' +
        '<span class="sr-medal-disc">' + medalSvg(em, 'sum', 88) + '</span>' +
        '<span class="sr-medal-txt">' +
          '<span class="sr-medal-k">New medal</span>' +
          '<span class="sr-medal-num">' + ML.rimTop(em) + '</span>' +
          '<span class="sr-medal-date">' + ML.dateText(em.date) + (sum.earned.length > 1 ? ' · +' + (sum.earned.length - 1) + ' more' : '') + '</span>' +
        '</span>' +
        '<svg class="ic sr-medal-go"><use href="#i-right"/></svg>' +
        '</button>';
    }
    html += '<button class="sr-log sr-log-finish" id="srDone"><span class="sr-log-main">Done</span><span class="sr-log-sub">Back to Move</span></button>';
    el.innerHTML = html;
  }

  function renderRunner() {
    var el = $('#runnerInner');
    if (!runner || !el) return;
    if (runner.summary) { renderRunnerSummary(el); return; }
    var cur = runnerCurrent();
    var doneSets = runnerLoggedSets();
    var totSets = runnerTotalSets();
    var resting = runnerResting();
    var remain = resting ? Math.max(0, (runner.restEndsAt - Date.now()) / 1000) : SE.REST_SECONDS;
    var frac = Math.max(0, Math.min(1, remain / SE.REST_SECONDS));
    var html = '';

    html += '<header class="srep-top">' +
      '<button class="sr-close" id="srClose" aria-label="Close session"><svg class="ic"><use href="#i-close"/></svg></button>' +
      '<span class="srep-top-title">' + derive().moveTitle + '</span>' +
      '<span class="srep-top-meta">' + (cur ? 'Exercise ' + (cur.i + 1) + ' / ' + D.exercises.length : 'All sets logged') + '</span>' +
      '</header>';

    if (cur) {
      html += '<section class="sr-head">' +
        '<span class="sr-eyebrow"><i class="sr-dot"></i>Set ' + (cur.set + 1) + ' of ' + cur.ex.sets + '</span>' +
        '<h2 class="sr-name">' + cur.ex.name + '</h2>' +
        '<p class="srep-meta">' + cur.ex.weightKg + ' kg' + (cur.ex.perHand ? ' / hand' : '') + ' × ' + cur.ex.reps + ' reps · ' + cur.ex.sets + ' sets</p>' +
        '</section>';
    } else {
      html += '<section class="sr-head">' +
        '<span class="sr-eyebrow"><i class="sr-dot"></i>Session complete</span>' +
        '<h2 class="sr-name">All sets logged.</h2>' +
        '<p class="srep-meta">' + doneSets + ' of ' + totSets + ' sets · finish to see the summary</p>' +
        '</section>';
    }

    var rowI = cur ? cur.i : D.exercises.length - 1;
    var rowEx = D.exercises[rowI];
    var doneCount = runner.logged[rowI].length;
    html += '<div class="sr-sets" role="list" aria-label="' + rowEx.name + ' sets">';
    var priorBest = runner.priorBest || (runner.priorBest = SE.bestByExercise(state.sessions || []));
    for (var s = 0; s < rowEx.sets; s++) {
      var isDone = s < doneCount;
      var isNow = !!cur && s === doneCount;
      var entry = isDone ? runner.logged[rowI][s] : null;
      var prNow = isNow && SE.isPr(rowEx.weightKg, rowEx.reps, priorBest[rowEx.id], runner.logged[rowI]);
      var cls = (isDone ? 'done' : (isNow ? 'now' : 'todo')) + ((entry && entry.pr) || prNow ? ' pr' : '');
      var tag = '';
      if (isDone) tag = (entry.pr ? '<i class="sr-pr">PR</i>' : '') + round1(A.e1rm(entry.kg, entry.reps)) + ' e1RM';
      else if (isNow) tag = (prNow ? '<i class="sr-pr">PR</i>' : '') + 'up next';
      html += '<div class="sr-set ' + cls + '" role="listitem">' +
        '<span class="sr-n">' + (s + 1) + '</span>' +
        '<span class="sr-state"><svg class="ic"><use href="#i-check"/></svg></span>' +
        '<span class="sr-main"><b>' + rowEx.weightKg + '</b> kg × ' + rowEx.reps + (rowEx.perHand ? '<i> / hand</i>' : '') + '</span>' +
        '<span class="sr-tag">' + tag + '</span>' +
        '</div>';
    }
    html += '</div>';

    var dots = '';
    for (var k = 0; k < RING_DOTS; k++) {
      var ang = (-90 + k * (360 / RING_DOTS)) * Math.PI / 180;
      dots += '<circle class="sr-mark' + (k < Math.round(frac * RING_DOTS) ? ' on' : '') + '" cx="' + (80 + 47 * Math.cos(ang)).toFixed(1) + '" cy="' + (80 + 47 * Math.sin(ang)).toFixed(1) + '" r="1.8"/>';
    }
    var inCard = resting && runner.card;
    var centre = inCard
      ? '<button class="srep-card' + (runner.card.revealed ? ' revealed' : '') + '" id="srCard" aria-label="Recall card · tap to reveal the answer">' +
          '<span class="srep-card-sub">' + runner.card.subject + ' · recall</span>' +
          '<span class="srep-card-q' + (runner.card.revealed ? ' is-answer' : '') + '">' + (runner.card.revealed ? runner.card.a : runner.card.q) + '</span>' +
          '<span class="srep-card-t"><span id="srCardT">' + fmtSec(Math.ceil(remain)) + '</span> · ' + (runner.card.revealed ? 'answer' : 'tap to reveal') + '</span>' +
        '</button>'
      : '<div class="sr-mid"><span class="srep-num" id="srNum">' + (resting ? Math.ceil(remain) : SE.REST_SECONDS) + '</span><span class="sr-lbl">' + (resting ? 'rest' : 'rest · 90s') + '</span></div>';
    html += '<div class="sr-rest' + (resting ? ' resting' : '') + (runner.pulse ? ' pulse' : '') + '">' +
      '<div class="sr-ringwrap">' +
        '<svg class="sr-ring" viewBox="0 0 160 160" aria-hidden="true">' +
          '<circle class="sr-track" cx="80" cy="80" r="64"/>' +
          '<circle class="sr-arc" id="srArc" cx="80" cy="80" r="64" stroke-dasharray="' + RING_C.toFixed(2) + '" stroke-dashoffset="' + (RING_C * (1 - frac)).toFixed(2) + '"/>' +
          '<g id="srMarks">' + dots + '</g>' +
        '</svg>' +
        centre +
      '</div>' +
      (resting
        ? '<div class="sr-rest-actions">' +
            (inCard && runner.card.revealed ? '<button class="sr-got' + (runner.card.got ? ' on' : '') + '" id="srGot">' + (runner.card.got ? 'Got it ✓' : 'Got it') + '</button>' : '') +
            '<button class="sr-skip" id="srSkip">Skip rest</button>' +
          '</div>'
        : '<span class="sr-rest-note">' + (cur ? '90 s rest · one recall card each' : 'all sets done') + '</span>') +
      '</div>';

    if (cur) {
      html += '<button class="sr-log" id="srLog"><span class="sr-log-main">Log set</span><span class="sr-log-sub">' + cur.ex.weightKg + ' kg × ' + cur.ex.reps + '</span></button>';
    } else {
      html += '<button class="sr-log sr-log-finish" id="srLog"><span class="sr-log-main">Finish session</span><span class="sr-log-sub">' + doneSets + ' sets</span></button>';
    }
    if (cur && doneSets > 0) html += '<button class="sr-early" id="srEarly">Finish early</button>';
    el.innerHTML = html;
  }

  $('#runner').addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('button') : null;
    if (!t) return;
    if (t.id === 'srClose') { closeRunner(); return; }
    if (t.id === 'srMedalOpen') { var em = runner && runner.summary && runner.summary.earned && runner.summary.earned[0]; openMedalScreen(em ? em.id : null); return; }
    if (t.id === 'srLog') { onRunnerLog(); return; }
    if (t.id === 'srCard') { toggleRunnerCard(); return; }
    if (t.id === 'srGot') { gotRunnerCard(); return; }
    if (t.id === 'srSkip') { endRunnerRest(false); return; }
    if (t.id === 'srEarly') { finishRunner(); return; }
    if (t.id === 'srDone') { closeRunner(); }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if ($('#medalScreen').classList.contains('open')) { closeMedalScreen(); return; }
    if (runner) closeRunner();
  });

  /* ================= Medal object + medal screen ================= */
  var ML = window.DaywardMedal;
  var MEDAL_METAL = {
    volume: { a: '#FFE9B0', b: '#E7B863', c: '#8C6527', rim: '#FFD98A', edge: '#6B4A1B', ink: '#4B3410', soft: '#FFF4D2' },
    e1rm: { a: '#F4F8FD', b: '#BBC6D4', c: '#5D6A7C', rim: '#E9EFF7', edge: '#3F4A58', ink: '#27303C', soft: '#FFFFFF' },
    distance: { a: '#F8D2AD', b: '#D2925C', c: '#7A4B26', rim: '#F0C39B', edge: '#58351B', ink: '#3D2411', soft: '#FFE8D2' },
    streak: { a: '#F6C9B4', b: '#CE8A68', c: '#7C4A33', rim: '#F0B9A0', edge: '#5B3524', ink: '#42271B', soft: '#FFE7DC' },
    perfect: { a: '#E4F3D4', b: '#9CC47A', c: '#4E7038', rim: '#D2ECBC', edge: '#345026', ink: '#27391B', soft: '#F2FBE8' }
  };
  var medalSel = 0;
  var medalRunKm = 5;

  function medalSvg(m, idx, size) {
    var k = MEDAL_METAL[m.kind] || MEDAL_METAL.volume;
    var id = 'md' + String(idx).replace(/[^a-z0-9]/gi, '');
    var px = size || 240;
    var pts = (m.route || []).map(function (q) {
      return { x: 100 + (q.x - 0.5) * 104, y: 100 + (q.y - 0.5) * 104 };
    });
    var d = ML.smoothPath(pts);
    var dots = '';
    pts.forEach(function (p, i) {
      var r = i === 0 ? 2.8 : (i === pts.length - 1 ? 3.2 : 1.9);
      dots += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r + '" fill="' + k.ink + '"/>' +
        '<circle cx="' + (p.x - 0.7).toFixed(1) + '" cy="' + (p.y - 0.9).toFixed(1) + '" r="' + (r * 0.38).toFixed(1) + '" fill="' + k.soft + '" opacity=".5"/>';
    });
    var rim = ML.rimTop(m);
    var date = ML.dateText(m.date);
    var label = m.title + ' · ' + ML.fmtValue(m) + ' · ' + ML.kindLabel(m.kind);
    return '<svg class="medal-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="' + px + '" height="' + px + '" role="img" aria-label="' + label + '">' +
      '<defs>' +
        '<radialGradient id="' + id + '-face" cx="34%" cy="26%" r="86%">' +
          '<stop offset="0" stop-color="' + k.a + '"/><stop offset=".52" stop-color="' + k.b + '"/><stop offset="1" stop-color="' + k.c + '"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + id + '-rim" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + k.rim + '"/><stop offset=".48" stop-color="' + k.b + '"/><stop offset="1" stop-color="' + k.edge + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + id + '-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>' +
        '<radialGradient id="' + id + '-gloss" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="' + id + '-clip"><circle cx="100" cy="100" r="56"/></clipPath>' +
        '<path id="' + id + '-arc" d="M 100 100 m -88 0 a 88 88 0 1 1 176 0"/>' +
      '</defs>' +
      '<circle cx="100" cy="104" r="95" fill="#000" opacity=".35"/>' +
      '<circle cx="100" cy="100" r="95" fill="url(#' + id + '-rim)"/>' +
      '<circle cx="100" cy="100" r="92.2" fill="none" stroke="#000" stroke-opacity=".26" stroke-width="2.8" stroke-dasharray="1.4 3.6"/>' +
      '<circle cx="100" cy="100" r="81" fill="url(#' + id + '-face)"/>' +
      '<circle cx="100" cy="100" r="80.5" fill="none" stroke="url(#' + id + '-edge)" stroke-width="2.4"/>' +
      '<circle cx="100" cy="100" r="57.5" fill="none" stroke="' + k.edge + '" stroke-opacity=".4" stroke-width="1.1"/>' +
      '<circle cx="100" cy="100" r="56.8" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>' +
      '<text font-family="DM Mono, ui-monospace, Menlo, Consolas, monospace" font-size="12" letter-spacing="1.4" font-weight="500" fill="' + k.ink + '">' +
        '<textPath href="#' + id + '-arc" startOffset="50%" text-anchor="middle">' + rim + '</textPath>' +
      '</text>' +
      '<g clip-path="url(#' + id + '-clip)">' +
        '<path d="' + d + '" fill="none" stroke="' + k.soft + '" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" transform="translate(0 .9)"/>' +
        '<path d="' + d + '" fill="none" stroke="' + k.ink + '" stroke-opacity=".84" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        dots +
      '</g>' +
      '<ellipse cx="64" cy="52" rx="38" ry="18" transform="rotate(-32 64 52)" fill="url(#' + id + '-gloss)" opacity=".5"/>' +
      '<path d="M 26 82 A 74 74 0 0 1 90 26" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4.5" stroke-linecap="round"/>' +
      '<text x="100" y="168" text-anchor="middle" font-family="DM Mono, ui-monospace, Menlo, Consolas, monospace" font-size="9.2" letter-spacing="1.5" font-weight="500" fill="' + k.ink + '">' + date + '</text>' +
      '</svg>';
  }

  function ghostMedalSvg() {
    return '<svg class="medal-svg medal-ghost" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="190" height="190" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="94" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1.5" stroke-dasharray="5 6"/>' +
      '<circle cx="100" cy="100" r="81" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1"/>' +
      '<path d="M 64 128 C 72 121 80 133 90 118 C 100 104 106 112 116 96 C 126 80 134 86 138 72" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 6"/>' +
      '</svg>';
  }

  function openMedalScreen(id) {
    var list = state.medals || [];
    medalSel = 0;
    if (id) list.forEach(function (m, i) { if (m.id === id) medalSel = i; });
    renderMedalScreen();
    var el = $('#medalScreen');
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
  }

  function closeMedalScreen() {
    var el = $('#medalScreen');
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
  }

  function medalRunHtml() {
    var best = 0;
    (state.runs || []).forEach(function (r) { if (r.km > best) best = r.km; });
    return '<div class="ms-run">' +
      '<div class="ms-run-head"><span>Outdoor run</span><span>' + (best ? 'Best ' + best + ' km' : 'No runs yet') + '</span></div>' +
      '<div class="ms-run-row">' +
        '<button class="ms-step" id="msRunMinus" aria-label="Half a km less">−</button>' +
        '<span class="ms-km">' + medalRunKm.toFixed(1) + '<i>km</i></span>' +
        '<button class="ms-step" id="msRunPlus" aria-label="Half a km more">+</button>' +
        '<button class="ms-logrun" id="msRunLog">Log run</button>' +
      '</div>' +
      '</div>';
  }

  function renderMedalScreen() {
    var el = $('#medalInner');
    if (!el) return;
    var list = state.medals || [];
    if (medalSel >= list.length) medalSel = list.length - 1;
    if (medalSel < 0) medalSel = 0;
    var sel = list[medalSel];
    var html = '<header class="ms-top">' +
      '<button class="ms-close" id="msClose" aria-label="Close medals"><svg class="ic"><use href="#i-close"/></svg></button>' +
      '<span class="ms-title">Medals</span>' +
      '<span class="ms-count">' + list.length + ' earned</span>' +
      '</header>';

    if (sel) {
      html += '<div class="ms-hero">' + medalSvg(sel, 'hero', 236) + '</div>';
      html += '<div class="ms-cap">' +
        '<span class="ms-kind">' + ML.kindLabel(sel.kind) + '</span>' +
        '<h2 class="ms-name">' + sel.title + '</h2>' +
        '<p class="ms-val">' + ML.fmtValue(sel) + (sel.prev > 0 ? ' · up from ' + ML.fmtValue({ kind: sel.kind, value: sel.prev, unit: sel.unit }) : ' · first mark') + '</p>' +
        '<p class="ms-date">' + ML.dateText(sel.date) + '</p>' +
        '</div>';
      html += '<div class="ms-row">';
      list.forEach(function (m, i) {
        html += '<button class="ms-disc' + (i === medalSel ? ' sel' : '') + '" data-medal="' + i + '" aria-label="' + m.title + ' · ' + ML.fmtValue(m) + '">' + medalSvg(m, 'r' + i, 56) + '</button>';
      });
      html += '</div>';
      html += medalRunHtml();
      html += '<button class="ms-save" id="msSave"><span class="ms-save-main">Save medal</span><span class="ms-save-sub">PNG</span></button>';
    } else {
      html += '<div class="ms-empty">' + ghostMedalSvg() +
        '<h2 class="ms-name">No medals yet.</h2>' +
        '<p class="ms-val">Beat a best lift or log a run to win your first.</p>' +
        '<button class="empty-act" type="button" data-empty-act="medal-move">Go to Move</button>' +
        '</div>';
      html += medalRunHtml();
    }
    el.innerHTML = html;
  }

  function logMedalRun() {
    var km = Math.round(medalRunKm * 10) / 10;
    var run = { id: 'r' + Date.now().toString(36), date: TODAY, km: km };
    var prev = state.runs || [];
    var medal = ML.runMedal(prev, run);
    state.runs = prev.concat([run]).slice(-40);
    if (medal) {
      state.medals = (state.medals || []).concat([medal]).slice(-40);
      medalSel = state.medals.length - 1;
    }
    save();
    renderAll();
    renderMedalScreen();
  }

  function saveMedalPng() {
    var list = state.medals || [];
    var m = list[medalSel];
    if (!m) return;
    var svg = medalSvg(m, 'save', 720);
    var blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = 720; c.height = 720;
      var ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 720, 720);
      URL.revokeObjectURL(url);
      c.toBlob(function (png) {
        if (!png) return;
        var a = document.createElement('a');
        a.href = URL.createObjectURL(png);
        a.download = 'dayward-medal-' + m.kind + '-' + m.date + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      }, 'image/png');
    };
    img.src = url;
  }

  function seedMilestoneMedals() {
    if (!ML || !ML.streakMedal) return;
    var have = {};
    (state.medals || []).forEach(function (m) { if (m && m.id) have[m.id] = true; });
    var earned = [];
    [7, 14, 30].forEach(function (n) {
      var s = ML.streakMedal(HISTORY, TODAY, n);
      if (s && !have[s.id]) earned.push(s);
    });
    var pw = ML.perfectWeekMedal ? ML.perfectWeekMedal(HISTORY) : null;
    if (pw && !have[pw.id]) earned.push(pw);
    if (earned.length) { state.medals = (state.medals || []).concat(earned).slice(-40); save(); }
  }

  function renderMedalStrip() {
    var strip = $('#medalStrip');
    if (!strip) return;
    seedMilestoneMedals();
    var medals = state.medals || [];
    if (!medals.length) { strip.hidden = true; strip.innerHTML = ''; return; }
    strip.hidden = false;
    var mini = '';
    medals.slice(-4).reverse().forEach(function (m, i) { mini += medalSvg(m, 'st' + i, 30); });
    var latest = medals[medals.length - 1];
    strip.innerHTML = '<span class="ms-strip-discs">' + mini + '</span>' +
      '<span class="ms-strip-txt"><b>' + medals.length + (medals.length === 1 ? ' medal' : ' medals') + '</b><span>' + latest.title + ' · ' + ML.fmtValue(latest) + '</span></span>' +
      '<svg class="ic ms-strip-go"><use href="#i-right"/></svg>';
  }

  $('#medalStrip').addEventListener('click', function () { openMedalScreen(); });
  $('#medalScreen').addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('button') : null;
    if (!t) return;
    if (t.id === 'msClose') { closeMedalScreen(); return; }
    if (t.id === 'msSave') { saveMedalPng(); return; }
    if (t.id === 'msRunPlus') { medalRunKm = Math.min(42, Math.round((medalRunKm + 0.5) * 10) / 10); renderMedalScreen(); return; }
    if (t.id === 'msRunMinus') { medalRunKm = Math.max(0.5, Math.round((medalRunKm - 0.5) * 10) / 10); renderMedalScreen(); return; }
    if (t.id === 'msRunLog') { logMedalRun(); return; }
    var d = t.getAttribute('data-medal');
    if (d != null) { medalSel = parseInt(d, 10) || 0; renderMedalScreen(); }
  });

  /* ---------- settings sheet: export, restore, clear ---------- */
  $('#openSettings').addEventListener('click', openSettings);
  $('#openSettingsTop').addEventListener('click', openSettings);
  $('#closeSettings').addEventListener('click', function () { setTab('today'); });

  function downloadJson(json, name) {
    try {
      var url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) { /* no download route: the JSON box still holds the backup */ }
  }

  $('#exportBtn').addEventListener('click', function () {
    var now = new Date();
    var json = B.stringify(state, now);
    var name = B.fileName(now);
    downloadJson(json, name);
    $('#backupJson').value = json;
    setStatus($('#exportStatus'), 'Exported ' + name + ' · ' + Math.max(0.1, new Blob([json]).size / 1024).toFixed(1) + ' KB', 'ok');
  });

  $('#exportSettingsBtn').addEventListener('click', function () {
    var settings = B.settingsOf(state);
    var keys = Object.keys(settings);
    if (!keys.length) {
      setStatus($('#exportStatus'), 'No settings saved on this device yet', '');
      return;
    }
    var now = new Date();
    var json = B.stringifySettings(state, now);
    var name = B.settingsFileName(now);
    downloadJson(json, name);
    $('#backupJson').value = json;
    setStatus($('#exportStatus'), 'Exported ' + name + ' · ' + keys.length + (keys.length === 1 ? ' setting' : ' settings'), 'ok');
  });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtDiff(key, v) {
    if (v === undefined) return 'not set';
    if (key === 'screenTodayMin' && typeof v === 'number') return fmtMin(v);
    if (key === 'sleepPlan' && v && typeof v === 'object') return fmtClock(v.bedtimeMin) + ' → ' + fmtClock(v.wakeMin);
    if (Array.isArray(v) && v.length && v.every(function (x) { return typeof x === 'boolean'; })) return v.filter(Boolean).length + ' of ' + v.length;
    if (typeof v === 'boolean') return v ? 'on' : 'off';
    if (Array.isArray(v)) return v.length + (v.length === 1 ? ' entry' : ' entries');
    if (v && typeof v === 'object') {
      var j = JSON.stringify(v);
      return j.length > 22 ? j.slice(0, 21) + '…' : j;
    }
    var s = String(v);
    return s.length > 22 ? s.slice(0, 21) + '…' : s;
  }

  function renderDiff(changed) {
    var box = $('#restoreDiff');
    if (!changed.length) {
      box.innerHTML = '<div class="bk-diff-head none">No changes · this backup matches the device</div>';
      return;
    }
    var rows = changed.slice(0, 6).map(function (c) {
      return '<div class="bk-diff-row"><span class="bk-diff-k">' + esc(c.key) + '</span>' +
        '<span class="bk-diff-o">' + esc(fmtDiff(c.key, c.before)) + '</span>' +
        '<span class="bk-diff-a">→</span>' +
        '<span class="bk-diff-n">' + esc(fmtDiff(c.key, c.after)) + '</span></div>';
    }).join('');
    var more = changed.length > 6 ? '<div class="bk-diff-more">+' + (changed.length - 6) + ' more changed</div>' : '';
    box.innerHTML = '<div class="bk-diff-head">' + changed.length + (changed.length === 1 ? ' field' : ' fields') + ' changed</div>' + rows + more;
    if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
  }

  function restoreBackup(text) {
    try {
      var before = JSON.parse(JSON.stringify(state));
      var res = B.read(text, defaults(), TODAY);
      if (res.kind === 'settings') state = B.normalize(B.mergeSettings(state, res.settings), defaults(), TODAY);
      else state = res.state;
      bindData();
      save();
      applyLang();
      $('#backupJson').value = '';
      setStatus($('#exportStatus'), 'Not exported yet', '');
      renderDiff(B.diff(before, state));
      var how = res.kind === 'settings' ? 'settings' : (res.migrated ? 'migrated schema ' + res.from + ' → ' + res.schema : 'schema ' + res.schema);
      setStatus($('#importStatus'), 'Restored · ' + how + ' · ' + state.dayKey, 'ok');
    } catch (err) {
      setStatus($('#importStatus'), err && err.message ? err.message : 'Could not restore that backup.', 'err');
    }
  }

  $('#importBtn').addEventListener('click', function () { restoreBackup($('#backupJson').value); });
  $('#pickFile').addEventListener('click', function () { $('#backupFile').click(); });
  $('#backupFile').addEventListener('change', function (ev) {
    var input = ev.target;
    var file = input.files && input.files[0];
    if (!file) return;
    var pend = DaywardPending.begin('import', {
      onShow: function (c) {
        var st = $('#importStatus');
        if (st) { st.innerHTML = DaywardPending.bars(2) + '<span>' + c.busy + '</span>'; st.classList.add('is-busy'); }
        var box = $('#backupJson');
        if (box) box.setAttribute('aria-busy', 'true');
      },
      onHide: function () {
        var st = $('#importStatus');
        if (st) st.classList.remove('is-busy');
        var box = $('#backupJson');
        if (box) box.setAttribute('aria-busy', 'false');
      }
    });
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || '');
      $('#backupJson').value = text;
      restoreBackup(text);
      pend.finish();
      input.value = '';
    };
    reader.onerror = function () {
      setStatus($('#importStatus'), 'Could not read that file.', 'err');
      pend.finish();
      input.value = '';
    };
    reader.readAsText(file);
  });

  var clearTimer = 0;
  function disarmClear() {
    clearTimeout(clearTimer);
    clearTimer = 0;
    var b = $('#clearBtn');
    b.classList.remove('armed');
    b.textContent = I18n.t('settings.clearDevice', currentLang());
  }
  $('#clearBtn').addEventListener('click', function () {
    var b = $('#clearBtn');
    if (!clearTimer) {
      b.classList.add('armed');
      b.textContent = I18n.t('settings.clearArm', currentLang());
      clearTimer = setTimeout(disarmClear, 4000);
      return;
    }
    disarmClear();
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    state = defaults();
    bindData();
    state.onboarded = true;
    save();
    applyLang();
    $('#restoreDiff').innerHTML = '';
    setStatus($('#importStatus'), '', '');
    setStatus($('#exportStatus'), 'Cleared · sample defaults on this device', '');
  });

  /* ================= Move session runner ================= */
  var SE = window.DaywardSession;
  var RING_C = 2 * Math.PI * 64;
  var RING_DOTS = 30;
  var runner = null;

  function runnerTotalSets() {
    return D.exercises.reduce(function (n, ex) { return n + ex.sets; }, 0);
  }
  function runnerLoggedSets() {
    return runner ? runner.logged.reduce(function (n, a) { return n + a.length; }, 0) : 0;
  }
  function runnerCurrent() {
    for (var i = 0; i < D.exercises.length; i++) {
      if (runner.logged[i].length < D.exercises[i].sets) return { i: i, ex: D.exercises[i], set: runner.logged[i].length };
    }
    return null;
  }
  function loggedFromRecord(rec) {
    return D.exercises.map(function (ex) {
      var hit = null;
      (rec.exercises || []).forEach(function (r) { if (r && r.id === ex.id) hit = r; });
      return hit && Array.isArray(hit.sets) ? hit.sets.map(function (s) { return { kg: s.kg, reps: s.reps }; }) : [];
    });
  }
  function runnerResting() { return !!(runner && runner.restEndsAt); }

  function newRunnerState(startedAt) {
    return {
      startedAt: startedAt || Date.now(), finishedAt: 0,
      logged: D.exercises.map(function () { return []; }),
      studiedMs: 0, cards: [], cardNo: 0, card: null, restStart: 0,
      restEndsAt: 0, restTimer: 0, raf: 0, pulse: false, summary: null
    };
  }

  function openRunner() {
    if (!runner) {
      var draft = state.sessionDraft;
      var last = state.sessions && state.sessions[state.sessions.length - 1];
      var draftSets = draft && Array.isArray(draft.logged)
        ? draft.logged.reduce(function (n, a) { return n + (a ? a.length : 0); }, 0) : 0;
      if (draft && draftSets > 0 && draft.logged.length === D.exercises.length) {
        runner = newRunnerState(draft.startedAt);
        runner.logged = draft.logged.map(function (a) { return (a || []).slice(); });
        runner.studiedMs = draft.studiedMs || 0;
        runner.cards = Array.isArray(draft.cards) ? draft.cards.slice() : [];
        runner.cardNo = draft.cardNo || 0;
      } else if (derive().moveDone && last) {
        var logged = loggedFromRecord(last);
        runner = newRunnerState(last.startedAt);
        runner.finishedAt = last.finishedAt;
        runner.logged = logged;
        runner.summary = { rec: last, totals: SE.summarize(D.exercises, logged) };
      } else {
        runner = newRunnerState();
      }
    }
    var el = $('#runner');
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    renderRunner();
  }

  function saveRunnerDraft() {
    if (!runner || runner.summary) return;
    if (runnerLoggedSets() === 0) return;
    state.sessionDraft = {
      startedAt: runner.startedAt,
      logged: runner.logged,
      studiedMs: runner.studiedMs,
      cards: runner.cards,
      cardNo: runner.cardNo
    };
    save();
  }

  function stopRunnerRest() {
    if (!runner) return;
    if (runner.restEndsAt) {
      var spent = Math.max(0, Math.min(SE.REST_SECONDS * 1000, Date.now() - runner.restStart));
      runner.studiedMs += spent;
      saveRunnerDraft();
    }
    if (runner.restTimer) clearTimeout(runner.restTimer);
    if (runner.raf) cancelAnimationFrame(runner.raf);
    runner.restTimer = 0; runner.raf = 0; runner.restEndsAt = 0;
  }

  function closeRunner() {
    stopRunnerRest();
    var el = $('#runner');
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    runner = null;
    renderAll();
  }

  function startRunnerRest() {
    stopRunnerRest();
    var deck = D.studyDeck || [];
    if (deck.length) {
      var card = deck[runner.cardNo % deck.length];
      runner.cardNo += 1;
      runner.card = { id: card.id, subject: card.subject, q: card.q, a: card.a, revealed: false, got: false };
      runner.cards.push(runner.card);
    }
    runner.restStart = Date.now();
    runner.restEndsAt = runner.restStart + SE.REST_SECONDS * 1000;
    renderRunner();
    runner.restTimer = setTimeout(function () { endRunnerRest(true); }, SE.REST_SECONDS * 1000);
    runner.raf = requestAnimationFrame(tickRunnerRest);
  }

  function toggleRunnerCard() {
    if (!runner || !runner.card || !runner.restEndsAt) return;
    runner.card.revealed = !runner.card.revealed;
    renderRunner();
  }

  function gotRunnerCard() {
    if (!runner || !runner.card) return;
    runner.card.got = true;
    saveRunnerDraft();
    renderRunner();
  }

  function fmtSec(sec) {
    var s = Math.max(0, Math.round(sec));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function fmtSecLong(sec) {
    var s = Math.max(0, Math.round(sec));
    return s >= 60 ? Math.floor(s / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's' : s + 's';
  }
  function paintRunnerRing(frac, seconds) {
    var arc = $('#srArc');
    if (arc) arc.setAttribute('stroke-dashoffset', (RING_C * (1 - frac)).toFixed(2));
    var num = $('#srNum');
    if (num) num.textContent = String(Math.max(0, seconds));
    var ct = $('#srCardT');
    if (ct) ct.textContent = fmtSec(seconds);
    var marks = $('#srMarks');
    if (marks) {
      var on = Math.round(frac * RING_DOTS);
      for (var k = 0; k < marks.children.length; k++) marks.children[k].classList.toggle('on', k < on);
    }
  }

  function tickRunnerRest() {
    if (!runner || !runner.restEndsAt) return;
    var remain = (runner.restEndsAt - Date.now()) / 1000;
    if (remain <= 0) { endRunnerRest(true); return; }
    paintRunnerRing(Math.max(0, remain / SE.REST_SECONDS), Math.ceil(remain));
    runner.raf = requestAnimationFrame(tickRunnerRest);
  }

  function endRunnerRest(auto) {
    if (!runner) return;
    stopRunnerRest();
    runner.pulse = !!auto;
    renderRunner();
    if (auto) setTimeout(function () { if (runner) runner.pulse = false; }, 900);
  }

  function onRunnerLog() {
    if (!runner || runner.summary) return;
    var cur = runnerCurrent();
    if (!cur) { finishRunner(); return; }
    var prior = runner.priorBest || (runner.priorBest = SE.bestByExercise(state.sessions || []));
    var isPr = SE.isPr(cur.ex.weightKg, cur.ex.reps, prior[cur.ex.id], runner.logged[cur.i]);
    runner.logged[cur.i].push({ kg: cur.ex.weightKg, reps: cur.ex.reps, pr: isPr });
    if (isPr) prior[cur.ex.id] = A.e1rm(cur.ex.weightKg, cur.ex.reps);
    stopRunnerRest();
    if (runnerCurrent()) startRunnerRest();
    else { runner.pulse = true; renderRunner(); }
    saveRunnerDraft();
  }

  function finishRunner() {
    if (!runner || runner.summary) return;
    stopRunnerRest();
    var finishedAt = Date.now();
    var totals = SE.summarize(D.exercises, runner.logged);
    var rec = SE.record({
      id: 's' + finishedAt.toString(36), date: TODAY,
      startedAt: runner.startedAt, finishedAt: finishedAt,
      exercises: D.exercises, logged: runner.logged,
      studiedSec: Math.round(runner.studiedMs / 1000), cards: runner.cards
    });
    var earned = [];
    if (rec.sets > 0) {
      earned = ML.sessionMedals(state.sessions || [], rec, { title: derive().moveTitle, e1rmName: totals.bestE1rmName });
      state.sessions = (state.sessions || []).concat([rec]).slice(-60);
      if (earned.length) state.medals = (state.medals || []).concat(earned).slice(-40);
      D.exercises.forEach(function (ex, i) {
        if (runner.logged[i].length >= ex.sets) state.exercises[i] = true;
      });
      state.sessionDraft = null;
      save();
      renderAll();
    } else { state.sessionDraft = null; save(); }
    runner.summary = { rec: rec, totals: totals, earned: earned };
    renderRunner();
  }

  function renderRunnerSummary(el) {
    var sum = runner.summary, rec = sum.rec, tot = sum.totals;
    var mins = Math.max(1, Math.round((rec.seconds || 0) / 60));
    var sets = rec.sets != null ? rec.sets : tot.sets;
    var recRows = (rec.exercises || []).filter(function (r) { return r && (r.sets || []).length; });
    var others = (state.sessions || []).filter(function (s) { return s && s.id !== rec.id; });
    var firstSession = others.length === 0;
    var priorBest = SE.bestByExercise(others);
    var prByEx = [], prCount = 0;
    recRows.forEach(function (r) {
      var best = null, n = 0;
      (r.sets || []).forEach(function (s) {
        if (!s || !s.pr) return;
        n += 1;
        var e = A.e1rm(s.kg, s.reps);
        if (!best || e > best.e1rm) best = { kg: s.kg, reps: s.reps, e1rm: e };
      });
      if (n && best) { best.name = r.name; best.id = r.id; prByEx.push(best); prCount += n; }
    });
    if (!prCount && rec.prSets) prCount = rec.prSets;
    var html = '';
    html += '<header class="srep-top">' +
      '<button class="sr-close" id="srClose" aria-label="Close summary"><svg class="ic"><use href="#i-close"/></svg></button>' +
      '<span class="srep-top-title">Session complete</span>' +
      '<span class="srep-top-meta">' + fmtDateShort(rec.date || TODAY) + '</span>' +
      '</header>';
    html += '<section class="sr-sum">' +
      '<span class="sr-eyebrow"><i class="sr-dot"></i>' + mins + ' min · ' + sets + (sets === 1 ? ' set' : ' sets') + (rec.prSets ? ' · ' + rec.prSets + ' PR' : '') + '</span>' +
      '<div class="sr-sum-vol"><span class="sr-big">' + fmtKg(rec.volumeKg) + '</span><span class="sr-unit">kg</span>' + whyBtn('session', 'This session') + '</div>' +
      '<p class="sr-meta">Lifted this session · ' + (rec.exercises || []).length + ((rec.exercises || []).length === 1 ? ' exercise' : ' exercises') + '</p>' +
      '</section>';
    var dotsHtml = '';
    for (var di = 0; di < sets; di++) dotsHtml += '<i style="animation-delay:' + (di * 45) + 'ms"></i>';
    html += '<div class="sr-sum-dots" aria-hidden="true">' + dotsHtml + '</div>';
    var nextRows = tot.rows.filter(function (r) { return r.sets > 0; });
    html += '<div class="sr-next"><div class="sr-next-head"><span>Next session</span><span>' + (nextRows.length ? 'Target weight' : '') + '</span></div>';
    if (!nextRows.length) {
      html += '<p class="sr-next-empty">Nothing was logged, so there is no next load to suggest yet.</p>';
    }
    nextRows.forEach(function (row, ri) {
      var ex = D.exercises[ri] || {};
      var goal, delta, sub;
      if (row.next) {
        var d = round1(row.next.loadKg - row.next.fromKg);
        goal = '<b>' + round1(row.next.loadKg) + '<i>kg</i></b>';
        delta = '<span class="sr-next-delta">+' + d + ' kg</span>';
        sub = 'from ' + round1(row.top.kg) + ' kg × ' + row.top.reps;
        if (row.next.stack && row.next.stack.length) sub += ' · plates ' + row.next.stack.join(' + ') + ' / side';
        else if (ex.equipment === 'dumbbell') sub += ' · each hand';
      } else {
        goal = '<b>Bodyweight<i>× ' + (row.top.reps + 1) + '</i></b>';
        delta = '<span class="sr-next-delta">+1 rep</span>';
        sub = 'from ' + row.top.reps + ' reps, no weight added';
      }
      html += '<div class="sr-next-row">' +
        '<div class="sr-next-l"><span class="sr-next-name">' + row.name + '</span><span class="sr-next-sub">' + sub + '</span></div>' +
        '<div class="sr-next-r">' + goal + delta + '</div>' +
        '</div>';
    });
    html += '</div>';
    var studySec = rec.studiedSec || 0;
    var cards = rec.cards || [];
    var got = cards.filter(function (c) { return c && c.got; }).length;
    html += '<div class="sr-study">' +
      '<span class="sr-study-k">Rest-seconds studied</span>' +
      '<span class="sr-study-v">' + fmtSecLong(studySec) + '</span>' +
      '<span class="sr-study-n">' + (cards.length === 0 ? 'No recall cards this session' : cards.length + (cards.length === 1 ? ' recall card' : ' recall cards') + ' · ' + got + ' got it') + '</span>' +
      '</div>';
    if (sum.earned && sum.earned.length) {
      var em = sum.earned[0];
      html += '<button class="sr-medal" id="srMedalOpen" aria-label="Open the medal in Medals">' +
        '<span class="sr-medal-disc">' + medalSvg(em, 'sum', 88) + '</span>' +
        '<span class="sr-medal-txt">' +
          '<span class="sr-medal-k">New medal</span>' +
          '<span class="sr-medal-num">' + ML.rimTop(em) + '</span>' +
          '<span class="sr-medal-date">' + ML.dateText(em.date) + (sum.earned.length > 1 ? ' · +' + (sum.earned.length - 1) + ' more' : '') + '</span>' +
        '</span>' +
        '<svg class="ic sr-medal-go"><use href="#i-right"/></svg>' +
        '</button>';
    }
    html += '<button class="sr-log sr-log-finish" id="srDone"><span class="sr-log-main">Done</span><span class="sr-log-sub">Back to Move</span></button>';
    el.innerHTML = html;
  }

  function renderRunner() {
    var el = $('#runnerInner');
    if (!runner || !el) return;
    if (runner.summary) { renderRunnerSummary(el); return; }
    var cur = runnerCurrent();
    var doneSets = runnerLoggedSets();
    var totSets = runnerTotalSets();
    var resting = runnerResting();
    var remain = resting ? Math.max(0, (runner.restEndsAt - Date.now()) / 1000) : SE.REST_SECONDS;
    var frac = Math.max(0, Math.min(1, remain / SE.REST_SECONDS));
    var html = '';

    html += '<header class="srep-top">' +
      '<button class="sr-close" id="srClose" aria-label="Close session"><svg class="ic"><use href="#i-close"/></svg></button>' +
      '<span class="srep-top-title">' + derive().moveTitle + '</span>' +
      '<span class="srep-top-meta">' + (cur ? 'Exercise ' + (cur.i + 1) + ' / ' + D.exercises.length : 'All sets logged') + '</span>' +
      '</header>';

    if (cur) {
      html += '<section class="sr-head">' +
        '<span class="sr-eyebrow"><i class="sr-dot"></i>Set ' + (cur.set + 1) + ' of ' + cur.ex.sets + '</span>' +
        '<h2 class="sr-name">' + cur.ex.name + '</h2>' +
        '<p class="srep-meta">' + cur.ex.weightKg + ' kg' + (cur.ex.perHand ? ' / hand' : '') + ' × ' + cur.ex.reps + ' reps · ' + cur.ex.sets + ' sets</p>' +
        '</section>';
      if (cur.set === 0 && CO) {
        var wu = CO.warmupSets({ targetLoad: cur.ex.bodyweight ? 0 : cur.ex.weightKg, targetReps: cur.ex.reps });
        var wuTxt = wu.map(function (w) { return w.weightKg ? (w.weightKg + ' kg × ' + w.reps) : ('× ' + w.reps); }).join(' · ');
        html += '<p class="sr-warm">Warm-up · ' + wuTxt + '</p>';
      }
    } else {
      html += '<section class="sr-head">' +
        '<span class="sr-eyebrow"><i class="sr-dot"></i>Session complete</span>' +
        '<h2 class="sr-name">All sets logged.</h2>' +
        '<p class="srep-meta">' + doneSets + ' of ' + totSets + ' sets · finish to see the summary</p>' +
        '</section>';
    }

    var rowI = cur ? cur.i : D.exercises.length - 1;
    var rowEx = D.exercises[rowI];
    var doneCount = runner.logged[rowI].length;
    html += '<div class="sr-sets" role="list" aria-label="' + rowEx.name + ' sets">';
    var priorBest = runner.priorBest || (runner.priorBest = SE.bestByExercise(state.sessions || []));
    for (var s = 0; s < rowEx.sets; s++) {
      var isDone = s < doneCount;
      var isNow = !!cur && s === doneCount;
      var entry = isDone ? runner.logged[rowI][s] : null;
      var prNow = isNow && SE.isPr(rowEx.weightKg, rowEx.reps, priorBest[rowEx.id], runner.logged[rowI]);
      var cls = (isDone ? 'done' : (isNow ? 'now' : 'todo')) + ((entry && entry.pr) || prNow ? ' pr' : '');
      var tag = '';
      if (isDone) tag = (entry.pr ? '<i class="sr-pr">PR</i>' : '') + round1(A.e1rm(entry.kg, entry.reps)) + ' e1RM';
      else if (isNow) tag = (prNow ? '<i class="sr-pr">PR</i>' : '') + 'up next';
      html += '<div class="sr-set ' + cls + '" role="listitem">' +
        '<span class="sr-n">' + (s + 1) + '</span>' +
        '<span class="sr-state"><svg class="ic"><use href="#i-check"/></svg></span>' +
        '<span class="sr-main"><b>' + rowEx.weightKg + '</b> kg × ' + rowEx.reps + (rowEx.perHand ? '<i> / hand</i>' : '') + '</span>' +
        '<span class="sr-tag">' + tag + '</span>' +
        '</div>';
    }
    html += '</div>';

    var dots = '';
    for (var k = 0; k < RING_DOTS; k++) {
      var ang = (-90 + k * (360 / RING_DOTS)) * Math.PI / 180;
      dots += '<circle class="sr-mark' + (k < Math.round(frac * RING_DOTS) ? ' on' : '') + '" cx="' + (80 + 47 * Math.cos(ang)).toFixed(1) + '" cy="' + (80 + 47 * Math.sin(ang)).toFixed(1) + '" r="1.8"/>';
    }
    var inCard = resting && runner.card;
    var centre = inCard
      ? '<button class="srep-card' + (runner.card.revealed ? ' revealed' : '') + '" id="srCard" aria-label="Recall card · tap to reveal the answer">' +
          '<span class="srep-card-sub">' + runner.card.subject + ' · recall</span>' +
          '<span class="srep-card-q' + (runner.card.revealed ? ' is-answer' : '') + '">' + (runner.card.revealed ? runner.card.a : runner.card.q) + '</span>' +
          '<span class="srep-card-t"><span id="srCardT">' + fmtSec(Math.ceil(remain)) + '</span> · ' + (runner.card.revealed ? 'answer' : 'tap to reveal') + '</span>' +
        '</button>'
      : '<div class="sr-mid"><span class="srep-num" id="srNum">' + (resting ? Math.ceil(remain) : SE.REST_SECONDS) + '</span><span class="sr-lbl">' + (resting ? 'rest' : 'rest · 90s') + '</span></div>';
    html += '<div class="sr-rest' + (resting ? ' resting' : '') + (runner.pulse ? ' pulse' : '') + '">' +
      '<div class="sr-ringwrap">' +
        '<svg class="sr-ring" viewBox="0 0 160 160" aria-hidden="true">' +
          '<circle class="sr-track" cx="80" cy="80" r="64"/>' +
          '<circle class="sr-arc" id="srArc" cx="80" cy="80" r="64" stroke-dasharray="' + RING_C.toFixed(2) + '" stroke-dashoffset="' + (RING_C * (1 - frac)).toFixed(2) + '"/>' +
          '<g id="srMarks">' + dots + '</g>' +
        '</svg>' +
        centre +
      '</div>' +
      (resting
        ? '<div class="sr-rest-actions">' +
            (inCard && runner.card.revealed ? '<button class="sr-got' + (runner.card.got ? ' on' : '') + '" id="srGot">' + (runner.card.got ? 'Got it ✓' : 'Got it') + '</button>' : '') +
            '<button class="sr-skip" id="srSkip">Skip rest</button>' +
          '</div>'
        : '<span class="sr-rest-note">' + (cur ? '90 s rest · one recall card each' : 'all sets done') + '</span>') +
      '</div>';

    if (cur) {
      html += '<button class="sr-log" id="srLog"><span class="sr-log-main">Log set</span><span class="sr-log-sub">' + cur.ex.weightKg + ' kg × ' + cur.ex.reps + '</span></button>';
    } else {
      html += '<button class="sr-log sr-log-finish" id="srLog"><span class="sr-log-main">Finish session</span><span class="sr-log-sub">' + doneSets + ' sets</span></button>';
    }
    if (cur && doneSets > 0) html += '<button class="sr-early" id="srEarly">Finish early</button>';
    el.innerHTML = html;
  }

  $('#runner').addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('button') : null;
    if (!t) return;
    if (t.id === 'srClose') { closeRunner(); return; }
    if (t.id === 'srMedalOpen') { var em = runner && runner.summary && runner.summary.earned && runner.summary.earned[0]; openMedalScreen(em ? em.id : null); return; }
    if (t.id === 'srLog') { onRunnerLog(); return; }
    if (t.id === 'srCard') { toggleRunnerCard(); return; }
    if (t.id === 'srGot') { gotRunnerCard(); return; }
    if (t.id === 'srSkip') { endRunnerRest(false); return; }
    if (t.id === 'srEarly') { finishRunner(); return; }
    if (t.id === 'srDone') { closeRunner(); }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if ($('#medalScreen').classList.contains('open')) { closeMedalScreen(); return; }
    if (runner) closeRunner();
  });

  /* ================= Medal object + medal screen ================= */
  var ML = window.DaywardMedal;
  var MEDAL_METAL = {
    volume: { a: '#FFE9B0', b: '#E7B863', c: '#8C6527', rim: '#FFD98A', edge: '#6B4A1B', ink: '#4B3410', soft: '#FFF4D2' },
    e1rm: { a: '#F4F8FD', b: '#BBC6D4', c: '#5D6A7C', rim: '#E9EFF7', edge: '#3F4A58', ink: '#27303C', soft: '#FFFFFF' },
    distance: { a: '#F8D2AD', b: '#D2925C', c: '#7A4B26', rim: '#F0C39B', edge: '#58351B', ink: '#3D2411', soft: '#FFE8D2' },
    streak: { a: '#F6C9B4', b: '#CE8A68', c: '#7C4A33', rim: '#F0B9A0', edge: '#5B3524', ink: '#42271B', soft: '#FFE7DC' },
    perfect: { a: '#E4F3D4', b: '#9CC47A', c: '#4E7038', rim: '#D2ECBC', edge: '#345026', ink: '#27391B', soft: '#F2FBE8' }
  };
  var medalSel = 0;
  var medalRunKm = 5;

  function medalSvg(m, idx, size) {
    var k = MEDAL_METAL[m.kind] || MEDAL_METAL.volume;
    var id = 'md' + String(idx).replace(/[^a-z0-9]/gi, '');
    var px = size || 240;
    var pts = (m.route || []).map(function (q) {
      return { x: 100 + (q.x - 0.5) * 104, y: 100 + (q.y - 0.5) * 104 };
    });
    var d = ML.smoothPath(pts);
    var dots = '';
    pts.forEach(function (p, i) {
      var r = i === 0 ? 2.8 : (i === pts.length - 1 ? 3.2 : 1.9);
      dots += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r + '" fill="' + k.ink + '"/>' +
        '<circle cx="' + (p.x - 0.7).toFixed(1) + '" cy="' + (p.y - 0.9).toFixed(1) + '" r="' + (r * 0.38).toFixed(1) + '" fill="' + k.soft + '" opacity=".5"/>';
    });
    var rim = ML.rimTop(m);
    var date = ML.dateText(m.date);
    var label = m.title + ' · ' + ML.fmtValue(m) + ' · ' + ML.kindLabel(m.kind);
    return '<svg class="medal-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="' + px + '" height="' + px + '" role="img" aria-label="' + label + '">' +
      '<defs>' +
        '<radialGradient id="' + id + '-face" cx="34%" cy="26%" r="86%">' +
          '<stop offset="0" stop-color="' + k.a + '"/><stop offset=".52" stop-color="' + k.b + '"/><stop offset="1" stop-color="' + k.c + '"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + id + '-rim" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + k.rim + '"/><stop offset=".48" stop-color="' + k.b + '"/><stop offset="1" stop-color="' + k.edge + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + id + '-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>' +
        '<radialGradient id="' + id + '-gloss" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="' + id + '-clip"><circle cx="100" cy="100" r="56"/></clipPath>' +
        '<path id="' + id + '-arc" d="M 100 100 m -88 0 a 88 88 0 1 1 176 0"/>' +
      '</defs>' +
      '<circle cx="100" cy="104" r="95" fill="#000" opacity=".35"/>' +
      '<circle cx="100" cy="100" r="95" fill="url(#' + id + '-rim)"/>' +
      '<circle cx="100" cy="100" r="92.2" fill="none" stroke="#000" stroke-opacity=".26" stroke-width="2.8" stroke-dasharray="1.4 3.6"/>' +
      '<circle cx="100" cy="100" r="81" fill="url(#' + id + '-face)"/>' +
      '<circle cx="100" cy="100" r="80.5" fill="none" stroke="url(#' + id + '-edge)" stroke-width="2.4"/>' +
      '<circle cx="100" cy="100" r="57.5" fill="none" stroke="' + k.edge + '" stroke-opacity=".4" stroke-width="1.1"/>' +
      '<circle cx="100" cy="100" r="56.8" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>' +
      '<text font-family="DM Mono, ui-monospace, Menlo, Consolas, monospace" font-size="12" letter-spacing="1.4" font-weight="500" fill="' + k.ink + '">' +
        '<textPath href="#' + id + '-arc" startOffset="50%" text-anchor="middle">' + rim + '</textPath>' +
      '</text>' +
      '<g clip-path="url(#' + id + '-clip)">' +
        '<path d="' + d + '" fill="none" stroke="' + k.soft + '" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" transform="translate(0 .9)"/>' +
        '<path d="' + d + '" fill="none" stroke="' + k.ink + '" stroke-opacity=".84" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        dots +
      '</g>' +
      '<ellipse cx="64" cy="52" rx="38" ry="18" transform="rotate(-32 64 52)" fill="url(#' + id + '-gloss)" opacity=".5"/>' +
      '<path d="M 26 82 A 74 74 0 0 1 90 26" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4.5" stroke-linecap="round"/>' +
      '<text x="100" y="168" text-anchor="middle" font-family="DM Mono, ui-monospace, Menlo, Consolas, monospace" font-size="9.2" letter-spacing="1.5" font-weight="500" fill="' + k.ink + '">' + date + '</text>' +
      '</svg>';
  }

  function ghostMedalSvg() {
    return '<svg class="medal-svg medal-ghost" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="190" height="190" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="94" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1.5" stroke-dasharray="5 6"/>' +
      '<circle cx="100" cy="100" r="81" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1"/>' +
      '<path d="M 64 128 C 72 121 80 133 90 118 C 100 104 106 112 116 96 C 126 80 134 86 138 72" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 6"/>' +
      '</svg>';
  }

  function openMedalScreen(id) {
    var list = state.medals || [];
    medalSel = 0;
    if (id) list.forEach(function (m, i) { if (m.id === id) medalSel = i; });
    renderMedalScreen();
    var el = $('#medalScreen');
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
  }

  function closeMedalScreen() {
    var el = $('#medalScreen');
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
  }

  function medalRunHtml() {
    var best = 0;
    (state.runs || []).forEach(function (r) { if (r.km > best) best = r.km; });
    return '<div class="ms-run">' +
      '<div class="ms-run-head"><span>Outdoor run</span><span>' + (best ? 'Best ' + best + ' km' : 'No runs yet') + '</span></div>' +
      '<div class="ms-run-row">' +
        '<button class="ms-step" id="msRunMinus" aria-label="Half a km less">−</button>' +
        '<span class="ms-km">' + medalRunKm.toFixed(1) + '<i>km</i></span>' +
        '<button class="ms-step" id="msRunPlus" aria-label="Half a km more">+</button>' +
        '<button class="ms-logrun" id="msRunLog">Log run</button>' +
      '</div>' +
      '</div>';
  }

  function renderMedalScreen() {
    var el = $('#medalInner');
    if (!el) return;
    var list = state.medals || [];
    if (medalSel >= list.length) medalSel = list.length - 1;
    if (medalSel < 0) medalSel = 0;
    var sel = list[medalSel];
    var html = '<header class="ms-top">' +
      '<button class="ms-close" id="msClose" aria-label="Close medals"><svg class="ic"><use href="#i-close"/></svg></button>' +
      '<span class="ms-title">Medals</span>' +
      '<span class="ms-count">' + list.length + ' earned</span>' +
      '</header>';

    if (sel) {
      html += '<div class="ms-hero">' + medalSvg(sel, 'hero', 236) + '</div>';
      html += '<div class="ms-cap">' +
        '<span class="ms-kind">' + ML.kindLabel(sel.kind) + '</span>' +
        '<h2 class="ms-name">' + sel.title + '</h2>' +
        '<p class="ms-val">' + ML.fmtValue(sel) + (sel.prev > 0 ? ' · up from ' + ML.fmtValue({ kind: sel.kind, value: sel.prev, unit: sel.unit }) : ' · first mark') + '</p>' +
        '<p class="ms-date">' + ML.dateText(sel.date) + '</p>' +
        '</div>';
      html += '<div class="ms-row">';
      list.forEach(function (m, i) {
        html += '<button class="ms-disc' + (i === medalSel ? ' sel' : '') + '" data-medal="' + i + '" aria-label="' + m.title + ' · ' + ML.fmtValue(m) + '">' + medalSvg(m, 'r' + i, 56) + '</button>';
      });
      html += '</div>';
      html += medalRunHtml();
      html += '<button class="ms-save" id="msSave"><span class="ms-save-main">Save medal</span><span class="ms-save-sub">PNG</span></button>';
    } else {
      html += '<div class="ms-empty">' + ghostMedalSvg() +
        '<h2 class="ms-name">No medals yet.</h2>' +
        '<p class="ms-val">Beat a best lift or log a run to win your first.</p>' +
        '<button class="empty-act" type="button" data-empty-act="medal-move">Go to Move</button>' +
        '</div>';
      html += medalRunHtml();
    }
    el.innerHTML = html;
  }

  function logMedalRun() {
    var km = Math.round(medalRunKm * 10) / 10;
    var run = { id: 'r' + Date.now().toString(36), date: TODAY, km: km };
    var prev = state.runs || [];
    var medal = ML.runMedal(prev, run);
    state.runs = prev.concat([run]).slice(-40);
    if (medal) {
      state.medals = (state.medals || []).concat([medal]).slice(-40);
      medalSel = state.medals.length - 1;
    }
    save('log ' + key);
    renderAll();
    renderMedalScreen();
  }

  function saveMedalPng() {
    var list = state.medals || [];
    var m = list[medalSel];
    if (!m) return;
    var svg = medalSvg(m, 'save', 720);
    var blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = 720; c.height = 720;
      var ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 720, 720);
      URL.revokeObjectURL(url);
      c.toBlob(function (png) {
        if (!png) return;
        var a = document.createElement('a');
        a.href = URL.createObjectURL(png);
        a.download = 'dayward-medal-' + m.kind + '-' + m.date + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      }, 'image/png');
    };
    img.src = url;
  }

  function seedMilestoneMedals() {
    if (!ML || !ML.streakMedal) return;
    var have = {};
    (state.medals || []).forEach(function (m) { if (m && m.id) have[m.id] = true; });
    var earned = [];
    [7, 14, 30].forEach(function (n) {
      var s = ML.streakMedal(HISTORY, TODAY, n);
      if (s && !have[s.id]) earned.push(s);
    });
    var pw = ML.perfectWeekMedal ? ML.perfectWeekMedal(HISTORY) : null;
    if (pw && !have[pw.id]) earned.push(pw);
    if (earned.length) { state.medals = (state.medals || []).concat(earned).slice(-40); save(); }
  }

  function renderMedalStrip() {
    var strip = $('#medalStrip');
    if (!strip) return;
    seedMilestoneMedals();
    var medals = state.medals || [];
    if (!medals.length) { strip.hidden = true; strip.innerHTML = ''; return; }
    strip.hidden = false;
    var mini = '';
    medals.slice(-4).reverse().forEach(function (m, i) { mini += medalSvg(m, 'st' + i, 30); });
    var latest = medals[medals.length - 1];
    strip.innerHTML = '<span class="ms-strip-discs">' + mini + '</span>' +
      '<span class="ms-strip-txt"><b>' + medals.length + (medals.length === 1 ? ' medal' : ' medals') + '</b><span>' + latest.title + ' · ' + ML.fmtValue(latest) + '</span></span>' +
      '<svg class="ic ms-strip-go"><use href="#i-right"/></svg>';
  }

  $('#medalStrip').addEventListener('click', function () { openMedalScreen(); });
  $('#medalScreen').addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('button') : null;
    if (!t) return;
    if (t.id === 'msClose') { closeMedalScreen(); return; }
    if (t.id === 'msSave') { saveMedalPng(); return; }
    if (t.id === 'msRunPlus') { medalRunKm = Math.min(42, Math.round((medalRunKm + 0.5) * 10) / 10); renderMedalScreen(); return; }
    if (t.id === 'msRunMinus') { medalRunKm = Math.max(0.5, Math.round((medalRunKm - 0.5) * 10) / 10); renderMedalScreen(); return; }
    if (t.id === 'msRunLog') { logMedalRun(); return; }
    var d = t.getAttribute('data-medal');
    if (d != null) { medalSel = parseInt(d, 10) || 0; renderMedalScreen(); }
  });

  /* ================= Move: records wall, history, exercise library (ported from Arise) ================= */
  var libMuscle = 'All';
  var libEquip = 'All';
  var libAll = false;
  var libQuery = '';
  var exData = null;
  var exLoading = false;
  var exError = false;

  function renderRecords() {
    var el = $('#recordsWall');
    if (!el || !REC) return;
    var meta = $('#recordsMeta');
    var wall = REC.recordsWall(state.sessions || [], { todayISO: TODAY });
    if (!wall.length) {
      el.innerHTML = '<div class="rw-empty">No lifts yet. Finish a session and your bests land here.</div>';
      if (meta) meta.textContent = 'No lifts';
      return;
    }
    if (meta) meta.textContent = wall.length + (wall.length === 1 ? ' lift' : ' lifts');
    el.innerHTML = wall.slice(0, 6).map(function (r) {
      var bands = REC.REP_BANDS.map(function (b) {
        var x = r.bands[b];
        return '<span class="rw-band' + (x ? ' on' : '') + '"><i>' + (b === 1 ? '1' : b + '+') + '</i>' + (x ? x.kg : '—') + '</span>';
      }).join('');
      return '<div class="rw-row"><div class="rw-top"><span class="rw-name">' + r.name + '</span><span class="rw-e1">' + (r.bestE1rm ? r.bestE1rm.e1rm : '—') + ' kg e1RM</span></div><div class="rw-bands">' + bands + '</div></div>';
    }).join('');
  }

  function renderLongevity() {
    var card = $('#longevityCard'), L = window.DaywardLongevity;
    if (!card || !L) return;
    var log = state.longevity && typeof state.longevity === 'object' ? state.longevity : (state.longevity = { sessions: [], active: null });
    var sessions = L.cleanSessions(log.sessions);
    var totals = L.weekTotals(sessions, L.weekStart(TODAY));
    var plan = L.planFor(TODAY);
    var active = log.active && log.active.kind ? log.active : null;
    var meta = $('#lgMeta');
    if (meta) meta.textContent = totals.sessions ? (totals.sessions + (totals.sessions === 1 ? ' session' : ' sessions') + ' this week') : 'Not started';

    var sleepMin = TODAY_DATA && Number(TODAY_DATA.sleepMin) ? Number(TODAY_DATA.sleepMin) : 0;
    var wake = Number(state.sleepPlan && state.sleepPlan.wakeMin), bed = Number(state.sleepPlan && state.sleepPlan.bedtimeMin);
    var targetSleep = isFinite(wake) && isFinite(bed) ? ((wake - bed + 1440) % 1440 || 450) : 450;
    var from = L.addDays(TODAY, -1);
    var recent = sessions.filter(function (s) { return s.date >= from && s.date <= TODAY; }).length +
      (state.sessions || []).filter(function (s) { return s && s.date >= from && s.date <= TODAY; }).length;
    var ready = L.readiness({ sleepMin: sleepMin, targetMin: targetSleep, trainedLast2: recent });
    var readyEl = $('#lgReady'), bandEl = $('#lgReadyBand'), basisEl = $('#lgReadyBasis');
    if (ready) {
      if (readyEl) readyEl.textContent = String(ready.score);
      if (bandEl) bandEl.textContent = ready.band;
      if (basisEl) basisEl.textContent = ready.basis;
    } else {
      if (readyEl) readyEl.textContent = '\u2014';
      if (bandEl) bandEl.textContent = '';
      if (basisEl) basisEl.textContent = 'No sleep on record for last night - log it on Today and Dayward scores readiness from it.';
    }

    var titleEl = $('#lgTodayTitle'), minEl = $('#lgTodayMin'), stepsEl = $('#lgSteps'), startBtn = $('#lgStart');
    if (plan) {
      if (titleEl) titleEl.textContent = (active ? 'In session - ' : '') + plan.title;
      if (minEl) minEl.textContent = active ? L.fmtTimer(L.elapsed(active, Date.now())) : plan.minutes + ' min';
      if (stepsEl) stepsEl.innerHTML = plan.steps.map(function (st) { return '<li>' + escHtml(st) + '</li>'; }).join('');
    }
    if (startBtn) {
      startBtn.classList.toggle('on', !!active);
      startBtn.textContent = active ? ('Stop - ' + L.fmtTimer(L.elapsed(active, Date.now()))) : 'Start session';
    }

    var weekEl = $('#lgWeek');
    if (weekEl) {
      var ws = L.weekStart(TODAY);
      var done = {};
      sessions.forEach(function (s) { done[s.date] = (done[s.date] || 0) + 1; });
      weekEl.innerHTML = L.PLAN.map(function (p) {
        var iso = L.addDays(ws, p.dow);
        var lbl = ['M', 'T', 'W', 'T', 'F', 'S', 'S'][p.dow];
        var cls = 'lg-day ' + p.kind + (done[iso] ? ' done' : '') + (iso === TODAY ? ' today' : '');
        return '<div class="' + cls + '" title="' + escHtml(p.title + ' - ' + p.minutes + ' min') + '"><span class="lg-day-lbl">' + lbl + '</span><span class="lg-day-dot"><i></i></span></div>';
      }).join('');
    }

    var tracksEl = $('#lgTracks');
    if (tracksEl) {
      tracksEl.innerHTML = L.trackProgress(totals).map(function (t) {
        return '<div class="lg-track' + (t.met ? ' met' : '') + '">' +
          '<div class="lg-track-top"><span class="lg-track-label">' + escHtml(t.label) + '</span>' +
          '<span class="lg-track-val">' + t.value + ' / ' + t.target + ' ' + escHtml(t.unit) + ' this week</span></div>' +
          '<div class="lg-track-bar"><i style="width:' + t.pct + '%"></i></div>' +
        '</div>';
      }).join('');
    }

    var weeksEl = $('#lgWeeks');
    if (weeksEl) {
      var ser = L.series(sessions, TODAY, 4);
      var total = ser.reduce(function (n, w) { return n + w.sessions; }, 0);
      if (!total) {
        weeksEl.innerHTML = '<p class="lg-empty">No sessions on record yet - start today and the last four weeks fill in here.</p>';
      } else {
        var max = Math.max.apply(null, ser.map(function (w) { return w.sessions; }).concat([1]));
        weeksEl.innerHTML = ser.map(function (w, i) {
          var h = w.sessions ? Math.max(8, Math.round((w.sessions / max) * 100)) : 0;
          return '<div class="lg-wk' + (i === ser.length - 1 ? ' lg-wk-now' : '') + '">' +
            '<div class="lg-wk-bar"><i style="height:' + h + '%"></i></div>' +
            '<span class="lg-wk-lbl">' + w.start.slice(5).replace('-', '/') + '</span>' +
          '</div>';
        }).join('');
      }
    }
  }

  (function initLongevity() {
    var btn = $('#lgStart');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var L = window.DaywardLongevity;
      if (!L) return;
      var log = state.longevity && typeof state.longevity === 'object' ? state.longevity : (state.longevity = { sessions: [], active: null });
      var status = $('#lgStatus');
      if (log.active && log.active.kind) {
        var kind = log.active.kind;
        var mins = L.minutesFrom(L.elapsed(log.active, Date.now()));
        log.sessions = L.logSession(log.sessions, { date: TODAY, kind: kind, minutes: mins });
        log.active = null;
        save('longevity session');
        renderLongevity();
        if (status) status.textContent = 'Logged ' + mins + ' min of ' + L.kindLabel(kind) + ' today.';
        return;
      }
      var plan = L.planFor(TODAY);
      if (!plan) return;
      log.active = { kind: plan.kind, date: TODAY, startedAt: Date.now() };
      save('longevity start');
      renderLongevity();
      if (status) status.textContent = plan.title + ' started - stop it when you are done.';
    });
    setInterval(function () {
      var log = state.longevity;
      if (!log || !log.active || !log.active.kind) return;
      var L = window.DaywardLongevity;
      if (!L) return;
      var el = $('#lgTodayMin'), b = $('#lgStart');
      var txt = L.fmtTimer(L.elapsed(log.active, Date.now()));
      if (el) el.textContent = txt;
      if (b) b.textContent = 'Stop - ' + txt;
    }, 1000);
  })();

  /* ---------- Health: physical age, weekly goals and today's numbers ----------
     Every number is computed: the age estimate from the last 7 days of history
     plus an imported steps average, the bars from the longevity sessions and the
     sleep nights in history, the today row from today's logs. */
  function healthAgeInputs() {
    var HA = window.DaywardHealthAge;
    var L = window.DaywardLongevity;
    if (!HA) return null;
    var week = HISTORY.slice(-7);
    var avg = HA.averages(week);
    var h = state.health && Array.isArray(state.health.rows) && state.health.rows.length ? state.health : sourceHealth();
    var stepsToday = null, stepsAvg = null;
    if (h && Array.isArray(h.rows) && h.rows.length) {
      var rowT = null;
      h.rows.forEach(function (r) { if (r && r.date === TODAY) rowT = r; });
      if (rowT && Number.isFinite(rowT.steps) && rowT.steps > 0) stepsToday = rowT.steps;
      if (h.summary && Number.isFinite(h.summary.stepsAvg)) stepsAvg = h.summary.stepsAvg;
    }
    var realAge = null;
    if (Number.isFinite(state.birthYear)) {
      realAge = new Date(TODAY + 'T00:00:00Z').getUTCFullYear() - state.birthYear;
      if (!(realAge >= 5 && realAge <= 110)) realAge = null;
    }
    var sessions = L && state.longevity ? L.cleanSessions(state.longevity.sessions) : [];
    var totals = L ? L.weekTotals(sessions, L.weekStart(TODAY)) : { zone2: 0, strength: 0, mobility: 0 };
    var activeMin = 0;
    sessions.forEach(function (s) { if (s.date === TODAY) activeMin += s.minutes; });
    (state.runs || []).forEach(function (r) { if (r && r.date === TODAY) activeMin += Math.round((Number(r.sec) || 0) / 60); });
    return {
      HA: HA, week: week, avg: avg, realAge: realAge, stepsToday: stepsToday, stepsAvg: stepsAvg,
      sleepTarget: 450, sleepNights: HA.sleepNights(week, 450),
      zone2Min: totals.zone2, strengthSessions: totals.strength,
      activeMin: activeMin, sleepMin: Number(TODAY_DATA.sleepMin) || 0
    };
  }

  function renderHealthScreen() {
    var inp = healthAgeInputs();
    if (!inp) return;
    var HA = inp.HA;
    var est = HA.estimate({
      realAge: inp.realAge,
      sleepAvgMin: inp.avg.sleepAvgMin,
      sleepTargetMin: inp.sleepTarget,
      daysLogged: inp.avg.logged,
      trainDays: inp.avg.trainDays,
      screenAvgMin: inp.avg.screenAvgMin,
      screenCapMin: 180,
      stepsAvg: inp.stepsAvg
    });
    var valEl = $('#ageValue'), realEl = $('#ageReal'), deltaEl = $('#ageDelta'), yearEl = $('#ageYear');
    if (yearEl && document.activeElement !== yearEl) yearEl.value = Number.isFinite(state.birthYear) ? String(state.birthYear) : '';
    if (realEl) realEl.textContent = inp.realAge != null ? String(inp.realAge) : '\u2014';
    if (valEl) valEl.textContent = est.physicalAge != null ? est.physicalAge.toFixed(1) : '\u2014';
    if (deltaEl) {
      if (est.physicalAge == null) deltaEl.textContent = 'Add your birth year to compare with your real age';
      else {
        var gap = Math.abs(est.delta).toFixed(1);
        deltaEl.textContent = est.delta === 0 ? ('Level with your age, ' + inp.realAge)
          : (gap + ' years ' + (est.delta < 0 ? 'younger' : 'older') + ' than your age ' + inp.realAge);
      }
    }

    var weeks = HA.series(HISTORY, { today: TODAY, realAge: inp.realAge, weeks: 12, stepsAvg: inp.stepsAvg });
    var sparkEl = $('#ageSpark'), trendEl = $('#ageTrend');
    if (sparkEl) {
      if (weeks.length < 2) sparkEl.innerHTML = '';
      else {
        var vals = weeks.map(function (w) { return w.physicalAge != null ? w.physicalAge : w.delta; });
        var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
        var span = (hi - lo) || 1;
        var W = 300, H = 40, pad = 6;
        var pts = vals.map(function (v, i) {
          var x = pad + (W - 2 * pad) * (i / (vals.length - 1));
          var y = H - pad - ((v - lo) / span) * (H - 2 * pad);
          return x.toFixed(1) + ' ' + y.toFixed(1);
        });
        var lastPair = pts[pts.length - 1].split(' ');
        sparkEl.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">' +
          '<polyline class="age-spark-line" points="' + pts.join(' ') + '" fill="none"/>' +
          '<circle class="age-spark-dot" cx="' + lastPair[0] + '" cy="' + lastPair[1] + '" r="3"/>' +
        '</svg>';
      }
    }
    if (trendEl) {
      if (weeks.length < 2) trendEl.textContent = '';
      else {
        var a0 = weeks[0].physicalAge != null ? weeks[0].physicalAge : weeks[0].delta;
        var a1 = weeks[weeks.length - 1].physicalAge != null ? weeks[weeks.length - 1].physicalAge : weeks[weeks.length - 1].delta;
        var dlt = Math.round((a1 - a0) * 10) / 10;
        trendEl.textContent = dlt === 0 ? ('Level over the last ' + weeks.length + ' weeks')
          : (Math.abs(dlt).toFixed(1) + ' years ' + (dlt < 0 ? 'younger' : 'older') + ' in ' + weeks.length + ' weeks');
      }
    }

    var brkEl = $('#ageBreakdown');
    if (brkEl) {
      brkEl.innerHTML = est.ok
        ? est.parts.map(function (p) {
            return '<li class="age-row"><span class="age-row-l">' + escHtml(p.label) + '</span>' +
              '<span class="age-row-d">' + escHtml(p.detail) + '</span>' +
              '<b class="age-row-v">' + HA.signed(p.years) + '</b></li>';
          }).join('') +
          '<li class="age-row age-row-note"><span class="age-row-d">Years are Dayward&rsquo;s own weights over the last 7 days, not a clinical measure.</span></li>'
        : '<li class="age-row"><span class="age-row-d">No sleep, training or screen days logged yet &mdash; the estimate fills in as they arrive.</span></li>';
    }

    var goalsEl = $('#healthGoals');
    if (goalsEl) {
      goalsEl.innerHTML = HA.goals({ zone2Min: inp.zone2Min, strengthSessions: inp.strengthSessions, sleepNights: inp.sleepNights }).map(function (g) {
        return '<div class="hgoal' + (g.met ? ' met' : '') + '">' +
          '<div class="hgoal-top"><span class="hgoal-l">' + escHtml(g.label) + '</span><span class="hgoal-v">' + escHtml(g.line) + '</span></div>' +
          '<div class="hgoal-bar"><i style="width:' + g.pct + '%"></i></div>' +
        '</div>';
      }).join('');
    }

    var todayEl = $('#healthToday');
    if (todayEl) {
      var row = HA.today({ stepsToday: inp.stepsToday, stepsAvg: inp.stepsAvg, activeMin: inp.activeMin, sleepMin: inp.sleepMin });
      var stepsTxt = row.steps.value != null ? fmtKg(row.steps.value) : '\u2014';
      var stepsKey = row.steps.value == null ? 'Steps · no import yet' : (row.steps.isAvg ? 'Steps · 7-day average' : 'Steps');
      todayEl.innerHTML =
        '<div class="ht-cell"><b class="ht-n">' + stepsTxt + '</b><span class="ht-k">' + stepsKey + '</span></div>' +
        '<div class="ht-cell"><b class="ht-n">' + row.active.minutes + '</b><span class="ht-k">Active min today</span></div>' +
        '<div class="ht-cell"><b class="ht-n">' + (row.sleep.minutes > 0 ? fmtMin(row.sleep.minutes) : '—') + '</b><span class="ht-k">Sleep last night</span></div>';
    }

    var srcEl = $('#healthSource');
    if (srcEl) srcEl.innerHTML = 'your<br>logs';
  }

  (function initHealth() {
    var yearEl = $('#ageYear');
    if (yearEl) yearEl.addEventListener('change', function () {
      var v = Math.round(Number(yearEl.value));
      state.birthYear = (Number.isFinite(v) && v >= 1900 && v <= 2012) ? v : null;
      save('birth year');
      renderHealthScreen();
    });
    var moreEl = $('#ageMore');
    if (moreEl) moreEl.addEventListener('click', function () {
      var brk = $('#ageBreakdown');
      if (!brk) return;
      var open = brk.hidden;
      brk.hidden = !open;
      moreEl.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var backEl = $('#healthBack');
    if (backEl) backEl.addEventListener('click', function () { setTab('today'); });
    var entryEl = $('#healthEntry');
    if (entryEl) entryEl.addEventListener('click', function () { setTab('health'); });
  })();

  function renderRuns() {
    var box = $('#runsList'), meta = $('#runsMeta');
    if (!box || !window.DaywardRuns) return;
    var R = window.DaywardRuns;
    var list = (state.runs || []).filter(function (r) { return r && Number.isFinite(r.km) && r.km > 0; });
    var sum = R.summary(list);
    if (meta) meta.textContent = sum.count ? (sum.count + (sum.count === 1 ? ' run' : ' runs') + ' · ' + sum.bestKm.toFixed(1) + ' km best') : 'No runs yet';
    if (!list.length) {
      box.innerHTML = '<p class="run-empty">No runs yet. Add a distance and a time and Dayward works out the pace — your first run also counts toward the medal wall.</p>';
      return;
    }
    box.innerHTML = list.slice(-5).reverse().map(function (r) {
      var pace = r.paceSec != null ? R.paceText(r.paceSec) : (r.sec ? R.paceText(R.paceSec(r.km, r.sec)) : '—');
      return '<div class="run-row">' +
        '<span class="run-km">' + r.km.toFixed(1) + '<i>km</i></span>' +
        '<span class="run-pace">' + pace + (r.sec ? ' · ' + R.fmtClock(r.sec) : '') + '</span>' +
        '<span class="run-date">' + (r.date ? r.date.slice(5).replace('-', '/') : '') + '</span>' +
      '</div>';
    }).join('');
    var routeEl = $('#runRoute');
    if (routeEl) {
      var withRoute = null;
      for (var ri = list.length - 1; ri >= 0; ri--) {
        var cand = list[ri];
        if (cand.points && cand.points.length > 1) { withRoute = cand.points; break; }
        if (cand.route) { var dec = R.decodePolyline(cand.route); if (dec.length > 1) { withRoute = dec; break; } }
      }
      var dPath = withRoute ? R.routePath(withRoute, 100, 56, 4) : '';
      if (dPath) {
        var rLine = $('#runRoutePath'), rUnder = $('#runRouteUnder');
        if (rLine) rLine.setAttribute('d', dPath);
        if (rUnder) rUnder.setAttribute('d', dPath);
        routeEl.removeAttribute('hidden');
      } else {
        routeEl.setAttribute('hidden', '');
      }
    }
    var splitsEl = $('#runSplits');
    if (splitsEl) {
      var withSplits = null;
      for (var i = list.length - 1; i >= 0; i--) { if (list[i].splits && list[i].splits.length) { withSplits = list[i]; break; } }
      if (withSplits) {
        var bars = R.splitBars ? R.splitBars(withSplits.splits) : [];
        splitsEl.innerHTML = '<div class="run-split-head">Splits · ' + (withSplits.date ? withSplits.date.slice(5).replace('-', '/') : 'latest run') + '</div>' +
          withSplits.splits.map(function (sp, si) {
            var w = bars[si] || 0;
            return '<div class="run-split">' +
              '<span class="run-split-k">' + sp.km + ' km</span>' +
              '<span class="run-split-bar"><i style="width:' + w + '%"></i></span>' +
              '<span class="run-split-t">' + R.fmtClock(sp.sec) + '</span>' +
              '<span class="run-split-p">' + R.paceText(sp.sec) + '</span>' +
            '</div>';
          }).join('');
      } else {
        splitsEl.innerHTML = '<p class="run-empty">Splits need a route: import a GPX from your watch and Dayward splits it by kilometre.</p>';
      }
    }
  }

  (function initRuns() {
    var form = $('#runForm');
    if (!form) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var R = window.DaywardRuns;
      var status = $('#runStatus');
      if (!R) return;
      var run = R.makeRun({ km: $('#runKm').value, time: $('#runTime').value, date: TODAY });
      if (!run) {
        if (status) status.textContent = 'Enter a distance in km and a time like 24:10.';
        return;
      }
      var prev = state.runs || [];
      state.runs = prev.concat([run]).slice(-40);
      save('run logged');
      $('#runKm').value = '';
      $('#runTime').value = '';
      renderRuns();
      if (status) status.textContent = run.km.toFixed(1) + ' km · ' + R.paceText(run.paceSec);
    });
    var exp = $('#runGpxExport');
    if (exp) exp.addEventListener('click', function () {
      var R2 = window.DaywardRuns;
      var st = $('#runStatus');
      var list = state.runs || [];
      var withRoute = null;
      for (var i = list.length - 1; i >= 0; i--) { if (list[i].points && list[i].points.length > 1) { withRoute = list[i]; break; } }
      if (!withRoute) {
        if (st) st.textContent = 'Only a run with a route can export GPX. Import a GPX first.';
        return;
      }
      var xml = R2.toGpx('Dayward run ' + (withRoute.date || ''), withRoute.points, withRoute.date);
      try {
        var url = URL.createObjectURL(new Blob([xml], { type: 'application/gpx+xml' }));
        var a = document.createElement('a');
        a.href = url; a.download = 'dayward-run-' + (withRoute.date || 'route') + '.gpx';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      } catch (e) {}
      if (st) st.textContent = 'Exported GPX · ' + withRoute.km.toFixed(1) + ' km · ' + withRoute.points.length + ' points';
    });
    var imp = $('#runGpxImport'), file = $('#runGpxFile');
    if (imp && file) {
      imp.addEventListener('click', function () { file.click(); });
      file.addEventListener('change', function (ev) {
        var f = ev.target.files && ev.target.files[0];
        ev.target.value = '';
        if (!f) return;
        var st = $('#runStatus');
        var reader = new FileReader();
        reader.onload = function () {
          var R3 = window.DaywardRuns;
          var res = R3.parseGpx(String(reader.result || ''));
          if (!res.ok) { if (st) st.textContent = res.error; return; }
          if (!res.timed) { if (st) st.textContent = 'That GPX has no timestamps, so Dayward cannot work out the time or splits.'; return; }
          var run = R3.makeRun({ points: res.points, date: TODAY });
          if (!run) { if (st) st.textContent = 'That GPX did not produce a usable run.'; return; }
          state.runs = (state.runs || []).concat([run]).slice(-40);
          save('run imported');
          renderRuns();
          if (st) st.textContent = 'Imported GPX · ' + run.km.toFixed(1) + ' km · ' + R3.paceText(run.paceSec);
        };
        reader.readAsText(f);
      });
    }
  })();

  function renderHistory() {
    var el = $('#moveHistory');
    if (!el) return;
    var meta = $('#historyMeta');
    var all = (state.sessions || []).slice().reverse();
    if (!all.length) {
      el.innerHTML = '<div class="rw-empty">No sessions saved yet.</div>';
      if (meta) meta.textContent = '0 sessions';
      return;
    }
    if (meta) meta.textContent = all.length + (all.length === 1 ? ' session' : ' sessions');
    el.innerHTML = all.slice(0, 4).map(function (s) {
      var m = Math.max(1, Math.round((s.seconds || 0) / 60));
      return '<div class="list-row"><span class="lr-body"><span class="lr-name">' + fmtDateShort(s.date) + ' · ' + fmtKg(s.volumeKg) + ' kg</span><span class="lr-sub">' +
        s.sets + ' sets · ' + m + ' min · e1RM ' + round1(s.bestE1rm) + ' kg' + (s.prSets ? ' · ' + s.prSets + ' PR' : '') + '</span></span></div>';
    }).join('');
  }

  function renderLibrary() {
    var chips = $('#libChips'), list = $('#libList');
    if (!chips || !list || !EXD) return;
    var eqChips = $('#libEqChips');
    var clearBtn = $('#libClear');
    if (clearBtn) clearBtn.hidden = !libQuery;
    if (!exData) {
      chips.innerHTML = '';
      if (eqChips) eqChips.innerHTML = '';
      if (exError) {
        list.innerHTML = '<div class="rw-empty">Could not load the exercise list. <button type="button" class="lib-more" data-lib-retry="1">Try again</button></div>';
      } else {
        list.innerHTML = '<div class="rw-empty">Loading exercises…</div>';
        if (!exLoading) {
          exLoading = true;
          fetch('./src/data/exercise-dataset.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (d) {
            exData = Array.isArray(d) ? d : [];
            exLoading = false; exError = false;
            renderLibrary();
          }).catch(function () { exLoading = false; exError = true; renderLibrary(); });
        }
      }
      return;
    }
    var muscles = ['All'].concat(EXD.muscles(exData));
    chips.innerHTML = muscles.map(function (m) {
      return '<button class="lib-chip' + (m === libMuscle ? ' on' : '') + '" data-muscle="' + escHtml(m) + '" aria-pressed="' + (m === libMuscle ? 'true' : 'false') + '">' + escHtml(m) + '</button>';
    }).join('');
    if (eqChips) {
      var eqs = ['All'].concat(EXD.equipment(exData));
      eqChips.innerHTML = eqs.map(function (q) {
        return '<button class="lib-chip' + (q === libEquip ? ' on' : '') + '" data-eq="' + escHtml(q) + '" aria-pressed="' + (q === libEquip ? 'true' : 'false') + '">' + escHtml(q) + '</button>';
      }).join('');
    }
    var items = EXD.filter(exData, { muscle: libMuscle, equipment: libEquip, query: libQuery });
    if (!items.length) {
      list.innerHTML = '<div class="rw-empty">No lifts match these filters. <button type="button" class="lib-more" data-lib-reset="1">Clear filters</button></div>';
    } else {
      var shown = libAll ? items : items.slice(0, 8);
      list.innerHTML = shown.map(function (e) {
        var eq = (e.equipment || []).join(' · ');
        return '<button type="button" class="lib-row" data-ex="' + escHtml(e.id) + '"><div class="lib-top"><span class="lib-name">' + escHtml(e.name) + '</span><span class="lib-lvl">' + escHtml(e.level) + '</span></div>' +
          '<div class="lib-sub">' + escHtml((e.primary || []).join(' · ')) + (eq ? ' · ' + escHtml(eq) : '') + '</div></button>';
      }).join('') + (items.length > 8 ? (libAll ? '<button type="button" class="lib-more" data-lib-less="1">Show fewer lifts</button>' : '<button type="button" class="lib-more" data-lib-more="1">Show all ' + items.length + ' lifts</button>') : '');
    }
    var recentEl = $('#libRecent');
    if (recentEl) {
      var recIds = (Array.isArray(state.libRecent) ? state.libRecent : []).filter(function (id) { return !!EXD.byId(exData, id); }).slice(0, 5);
      recentEl.hidden = !recIds.length;
      recentEl.innerHTML = recIds.map(function (id) {
        var re = EXD.byId(exData, id);
        return '<button type="button" class="lib-recent-chip" data-ex="' + escHtml(re.id) + '">' + escHtml(re.name) + '</button>';
      }).join('');
    }
    var weekEl = $('#libWeek');
    if (weekEl) {
      var ACO = CO;
      var wrows = ACO && ACO.weeklyMuscleVolume ? ACO.weeklyMuscleVolume(state.sessions || [], { todayISO: TODAY, weeks: 1 }) : [];
      var cur = wrows.length ? wrows[wrows.length - 1] : null;
      var byM = cur && cur.byMuscle ? cur.byMuscle : {};
      weekEl.textContent = wrows.length
        ? 'Hard sets this week · ' + WEEK_SETS.map(function (g) {
          var key = WEEK_SETS_MUSCLE[g.name] || g.name;
          return key + ' ' + (byM[key] || 0) + ' of ' + g.target;
        }).join(' · ')
        : 'No hard sets logged this week yet';
    }
    var meta = $('#libMeta');
    if (meta) meta.textContent = items.length === exData.length ? (exData.length + ' lifts') : (items.length + ' of ' + exData.length + ' lifts');
  }

  function openExercise(id) {
    var e = EXD && exData ? EXD.byId(exData, id) : null;
    var sheet = $('#exSheet');
    if (!e || !sheet) return;
    $('#exTitle').textContent = e.name;
    $('#exMeta').textContent = [(e.primary || []).join(' · '), (e.equipment || []).join(' · '), e.level].filter(Boolean).join(' · ');
    $('#exSteps').innerHTML = (e.steps || []).map(function (s) { return '<li>' + escHtml(s) + '</li>'; }).join('');
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    var close = $('#exClose');
    if (close) close.focus();
  }

  function closeExercise() {
    var sheet = $('#exSheet');
    if (!sheet) return;
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
  }

  var libListEl = $('#libList');
  if (libListEl) libListEl.addEventListener('click', function (ev) {
    var more = ev.target.closest ? ev.target.closest('.lib-more') : null;
    if (more) {
      if (more.hasAttribute('data-lib-reset')) { libMuscle = 'All'; libEquip = 'All'; libQuery = ''; libAll = false; var si = $('#libSearch'); if (si) si.value = ''; }
      else if (more.hasAttribute('data-lib-retry')) { exError = false; exLoading = false; }
      else if (more.hasAttribute('data-lib-more')) libAll = true;
      else if (more.hasAttribute('data-lib-less')) libAll = false;
      renderLibrary();
      softTick();
      return;
    }
    var row = ev.target.closest ? ev.target.closest('.lib-row') : null;
    if (row && row.getAttribute('data-ex')) { openExercise(row.getAttribute('data-ex')); softTick(); }
  });

  var libSearchEl = $('#libSearch');
  if (libSearchEl) libSearchEl.addEventListener('input', function () {
    libQuery = libSearchEl.value || '';
    libAll = false;
    renderLibrary();
  });
  var libClearEl = $('#libClear');
  if (libClearEl) libClearEl.addEventListener('click', function () {
    libQuery = '';
    libAll = false;
    if (libSearchEl) { libSearchEl.value = ''; libSearchEl.focus(); }
    renderLibrary();
    softTick();
  });
  var libRecentEl = $('#libRecent');
  if (libRecentEl) libRecentEl.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('.lib-recent-chip') : null;
    if (b && b.getAttribute('data-ex')) { openExercise(b.getAttribute('data-ex')); softTick(); }
  });

  var exCloseEl = $('#exClose');
  if (exCloseEl) exCloseEl.addEventListener('click', closeExercise);
  var exScrimEl = $('#exScrim');
  if (exScrimEl) exScrimEl.addEventListener('click', closeExercise);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { var s = $('#exSheet'); if (s && s.classList.contains('open')) closeExercise(); }
  });

  var libChipsEl = $('#libChips');
  if (libChipsEl) libChipsEl.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('.lib-chip') : null;
    if (!b) return;
    libMuscle = b.getAttribute('data-muscle') || 'All';
    libAll = false;
    renderLibrary();
    var on = $('#libChips') && $('#libChips').querySelector('.lib-chip.on');
    if (on) on.focus();
    softTick();
  });
  var libEqEl = $('#libEqChips');
  if (libEqEl) libEqEl.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('.lib-chip') : null;
    if (!b) return;
    libEquip = b.getAttribute('data-eq') || 'All';
    libAll = false;
    renderLibrary();
    var onEq = $('#libEqChips') && $('#libEqChips').querySelector('.lib-chip.on');
    if (onEq) onEq.focus();
    softTick();
  });

  /* ---------- settings sheet: export, restore, clear ---------- */
  $('#openSettings').addEventListener('click', openSettings);
  $('#openSettingsTop').addEventListener('click', openSettings);
  $('#closeSettings').addEventListener('click', function () { setTab('today'); });

  function downloadJson(json, name) {
    try {
      var url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) { /* no download route: the JSON box still holds the backup */ }
  }

  $('#exportBtn').addEventListener('click', function () {
    var now = new Date();
    var json = B.stringify(state, now);
    var name = B.fileName(now);
    downloadJson(json, name);
    $('#backupJson').value = json;
    setStatus($('#exportStatus'), 'Exported ' + name + ' · ' + Math.max(0.1, new Blob([json]).size / 1024).toFixed(1) + ' KB', 'ok');
  });

  $('#exportSettingsBtn').addEventListener('click', function () {
    var settings = B.settingsOf(state);
    var keys = Object.keys(settings);
    if (!keys.length) {
      setStatus($('#exportStatus'), 'No settings saved on this device yet', '');
      return;
    }
    var now = new Date();
    var json = B.stringifySettings(state, now);
    var name = B.settingsFileName(now);
    downloadJson(json, name);
    $('#backupJson').value = json;
    setStatus($('#exportStatus'), 'Exported ' + name + ' · ' + keys.length + (keys.length === 1 ? ' setting' : ' settings'), 'ok');
  });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtDiff(key, v) {
    if (v === undefined) return 'not set';
    if (key === 'screenTodayMin' && typeof v === 'number') return fmtMin(v);
    if (key === 'sleepPlan' && v && typeof v === 'object') return fmtClock(v.bedtimeMin) + ' → ' + fmtClock(v.wakeMin);
    if (Array.isArray(v) && v.length && v.every(function (x) { return typeof x === 'boolean'; })) return v.filter(Boolean).length + ' of ' + v.length;
    if (typeof v === 'boolean') return v ? 'on' : 'off';
    if (Array.isArray(v)) return v.length + (v.length === 1 ? ' entry' : ' entries');
    if (v && typeof v === 'object') {
      var j = JSON.stringify(v);
      return j.length > 22 ? j.slice(0, 21) + '…' : j;
    }
    var s = String(v);
    return s.length > 22 ? s.slice(0, 21) + '…' : s;
  }

  function renderDiff(changed) {
    var box = $('#restoreDiff');
    if (!changed.length) {
      box.innerHTML = '<div class="bk-diff-head none">No changes · this backup matches the device</div>';
      return;
    }
    var rows = changed.slice(0, 6).map(function (c) {
      return '<div class="bk-diff-row"><span class="bk-diff-k">' + esc(c.key) + '</span>' +
        '<span class="bk-diff-o">' + esc(fmtDiff(c.key, c.before)) + '</span>' +
        '<span class="bk-diff-a">→</span>' +
        '<span class="bk-diff-n">' + esc(fmtDiff(c.key, c.after)) + '</span></div>';
    }).join('');
    var more = changed.length > 6 ? '<div class="bk-diff-more">+' + (changed.length - 6) + ' more changed</div>' : '';
    box.innerHTML = '<div class="bk-diff-head">' + changed.length + (changed.length === 1 ? ' field' : ' fields') + ' changed</div>' + rows + more;
    if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
  }

  function restoreBackup(text) {
    try {
      var before = JSON.parse(JSON.stringify(state));
      var res = B.read(text, defaults(), TODAY);
      if (res.kind === 'settings') state = B.normalize(B.mergeSettings(state, res.settings), defaults(), TODAY);
      else state = res.state;
      bindData();
      save();
      applyLang();
      $('#backupJson').value = '';
      setStatus($('#exportStatus'), 'Not exported yet', '');
      renderDiff(B.diff(before, state));
      var how = res.kind === 'settings' ? 'settings' : (res.migrated ? 'migrated schema ' + res.from + ' → ' + res.schema : 'schema ' + res.schema);
      setStatus($('#importStatus'), 'Restored · ' + how + ' · ' + state.dayKey, 'ok');
    } catch (err) {
      setStatus($('#importStatus'), err && err.message ? err.message : 'Could not restore that backup.', 'err');
    }
  }

  $('#importBtn').addEventListener('click', function () { restoreBackup($('#backupJson').value); });
  $('#pickFile').addEventListener('click', function () { $('#backupFile').click(); });
  $('#backupFile').addEventListener('change', function (ev) {
    var input = ev.target;
    var file = input.files && input.files[0];
    if (!file) return;
    var pend = DaywardPending.begin('import', {
      onShow: function (c) {
        var st = $('#importStatus');
        if (st) { st.innerHTML = DaywardPending.bars(2) + '<span>' + c.busy + '</span>'; st.classList.add('is-busy'); }
        var box = $('#backupJson');
        if (box) box.setAttribute('aria-busy', 'true');
      },
      onHide: function () {
        var st = $('#importStatus');
        if (st) st.classList.remove('is-busy');
        var box = $('#backupJson');
        if (box) box.setAttribute('aria-busy', 'false');
      }
    });
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || '');
      $('#backupJson').value = text;
      restoreBackup(text);
      pend.finish();
      input.value = '';
    };
    reader.onerror = function () {
      setStatus($('#importStatus'), 'Could not read that file.', 'err');
      pend.finish();
      input.value = '';
    };
    reader.readAsText(file);
  });

  var clearTimer = 0;
  function disarmClear() {
    clearTimeout(clearTimer);
    clearTimer = 0;
    var b = $('#clearBtn');
    b.classList.remove('armed');
    b.textContent = I18n.t('settings.clearDevice', currentLang());
  }
  $('#clearBtn').addEventListener('click', function () {
    var b = $('#clearBtn');
    if (!clearTimer) {
      b.classList.add('armed');
      b.textContent = I18n.t('settings.clearArm', currentLang());
      clearTimer = setTimeout(disarmClear, 4000);
      return;
    }
    disarmClear();
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    state = defaults();
    bindData();
    state.onboarded = true;
    save();
    applyTheme();
    applyLang();
    $('#restoreDiff').innerHTML = '';
    setStatus($('#importStatus'), '', '');
    setStatus($('#exportStatus'), 'Cleared · sample defaults on this device', '');
  });

  /* ================= onboarding (appkittie-onboarding: one question per screen) ================= */
  var OB = {
    step: 0,
    focus: state.focus.slice(),
    movePick: state.movePick || 'Push day',
    mood: state.mood || 'steady',
    sleep: { bedtimeMin: state.sleepPlan.bedtimeMin, wakeMin: state.sleepPlan.wakeMin },
    steps: ['welcome', 'value', 'wish', 'focus', 'sleep', 'move', 'mood', 'ready'],
    habits: [],
    wish: '',
    ai: null,
    aiStatus: 'idle',
    aiSel: {},
    aiApplied: false,
    aiReason: ''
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

  function obWeave() {
    var d = derive();
    var days = LAST7.map(function (day, i) {
      var dow = new Date(day.date + 'T12:00:00Z').getUTCDay();
      return { ticks: dayTicks(day, i === LAST7.length - 1, d), label: DOW[dow], today: i === LAST7.length - 1 };
    });
    var names = { move: 'Move', screen: 'Screen', sleep: 'Sleep', supps: 'Supps' };
    var html = '<div class="ob-weave" role="img" aria-label="Last seven days for Move, Screen, Sleep and Supps. Today is the right-hand column.">';
    AREAS.forEach(function (a, k) {
      html += '<div class="ow-row"><span class="ow-name">' + names[a] + '</span>';
      days.forEach(function (day) {
        html += '<span class="ow-cell' + (day.ticks[k] ? ' on' : '') + (day.today ? ' today' : '') + '" data-a="' + a + '"></span>';
      });
      html += '</div>';
    });
    html += '<div class="ow-row ow-days"><span></span>';
    days.forEach(function (day) { html += '<span class="ow-day' + (day.today ? ' today' : '') + '">' + day.label + '</span>'; });
    html += '</div></div>';
    return html;
  }

  function obEsc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
  }

  function obL(en, key) { return (key && currentLang() === 'cy') ? I18n.t(key, 'cy') : en; }
  var OB_FOCUS_KEY = { move: 'ob.area.move', screen: 'ob.area.screen', sleep: 'ob.area.sleep', supps: 'ob.area.supps' };
  var OB_FOCUS_SUB_KEY = { move: 'ob.areaSub.move', screen: 'ob.areaSub.screen', sleep: 'ob.areaSub.sleep', supps: 'ob.areaSub.supps' };
  var OB_MOVE_KEY = { 'Push day': 'ob.pick.push', 'Pull day': 'ob.pick.pull', 'Leg day': 'ob.pick.leg', 'Full body': 'ob.pick.full', 'Walk only': 'ob.pick.walk', '20-min walk': 'ob.pick.walk20', '10-min walk outside': 'ob.pick.walk10', '15-min mobility': 'ob.pick.mob15' };
  var OB_MOVE_SUB_KEY = { 'Chest, shoulders, triceps · 35 min': 'ob.pickSub.push', 'Back, biceps · 35 min': 'ob.pickSub.pull', 'Quads, hamstrings, glutes · 40 min': 'ob.pickSub.leg', 'Three compounds + accessories · 45 min': 'ob.pickSub.full', 'Zone 2, 30 min · counts': 'ob.pickSub.walk' };

  function aiChip(key, label, on) {
    return '<button type="button" class="ai-chip' + (on ? ' sel' : '') + '" data-ob-ai="' + key + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + obEsc(label) + '</button>';
  }

  function runAiSuggest() {
    var ta = $('#obWish');
    if (ta) OB.wish = ta.value;
    if (OB.aiStatus === 'loading') return;
    OB.aiStatus = 'loading'; OB.aiApplied = false;
    renderOb();
    AIP.requestPlan(OB.wish).then(function (res) {
      OB.ai = res.plan;
      OB.aiStatus = res.source === 'ai' ? 'done' : 'error';
      OB.aiReason = res.reason || '';
      OB.aiSel = {};
      res.plan.focus.forEach(function (k) { OB.aiSel['f:' + k] = true; });
      if (res.plan.movePick) OB.aiSel.m = true;
      if (typeof res.plan.bedtimeMin === 'number') OB.aiSel.s = true;
      if (res.plan.screenCapH) OB.aiSel.c = true;
      res.plan.habits.forEach(function (h, i) { OB.aiSel['h:' + i] = true; });
      if (OB.steps[OB.step] === 'wish') renderOb();
    });
  }

  function applyAi() {
    var p = OB.ai; if (!p) return;
    var sel = OB.aiSel || {};
    var focusKeys = p.focus.filter(function (k) { return !!sel['f:' + k]; });
    if (focusKeys.length) OB.focus = AIP.applyFocus(focusKeys, FOCUS_ITEMS.map(function (f) { return f.key; }));
    if (sel.m && p.movePick) OB.movePick = p.movePick;
    if (sel.s && typeof p.bedtimeMin === 'number') OB.sleep = { bedtimeMin: p.bedtimeMin, wakeMin: p.wakeMin };
    if (sel.c && p.screenCapH) OB.mood = p.screenCapH === 2 ? 'flat' : 'steady';
    p.habits.forEach(function (h, i) {
      if (sel['h:' + i] && OB.habits.indexOf(h) < 0) OB.habits.push(h);
    });
    OB.aiApplied = true;
  }

  var OB_KEY_BY_TEXT = {
  "Your day, in one place.": "ob.welcome.title",
  "Your week at a glance.": "ob.value.title",
  "What do you want to fix?": "ob.wish.title",
  "What should we track?": "ob.focus.title",
  "When do you sleep?": "ob.sleep.title",
  "What do you train?": "ob.move.title",
  "What do you feel like?": "ob.mood.title",
  "Nothing leaves your phone.": "ob.welcome.sub",
  "Every check-in adds a tick.": "ob.value.sub",
  "Say it your way. Edit every chip.": "ob.wish.sub",
  "Pick one or more.": "ob.focus.sub",
  "Rough is fine. Edit it anytime.": "ob.sleep.sub",
  "Sets your first station.": "ob.move.sub",
  "Edit any station in Today.": "ob.ready.sub",
  "What you get": "ob.kicker.value",
  "Plan with AI": "ob.kicker.ai",
  "Areas": "ob.kicker.areas",
  "Sleep": "ob.kicker.sleep",
  "Move": "ob.kicker.move",
  "Right now": "ob.kicker.now",
  "Your route": "ob.kicker.route",
  "Set up my route": "ob.cta.start",
  "Continue": "ob.cta.continue",
  "Build my route": "ob.cta.build",
  "Open my day": "ob.cta.open",
  "Skip": "ob.skip",
  "Your goal": "ob.ai.goal",
  "Suggest with AI": "ob.ai.go",
  "Thinking...": "ob.ai.thinking",
  "Use the selected suggestions": "ob.ai.apply",
  "Added to your setup. You can still change it in the next steps.": "ob.ai.added",
  "The AI could not make a plan - here is a plain keyword guess you can edit.": "ob.ai.failed",
  "The free AI is busy right now - here is a quick keyword guess you can edit.": "ob.ai.busy"
};
  function translateOb() {
    if (currentLang() !== 'cy') return;
    var stage = $('#obStage');
    if (stage) {
      Array.prototype.slice.call(stage.querySelectorAll('.ob-kicker, .ob-title, .ob-sub, .ai-lab, .ai-go, .ai-apply, .ai-note, .ai-msg')).forEach(function (el) {
        var k = OB_KEY_BY_TEXT[el.textContent.trim()];
        if (k) el.textContent = I18n.t(k, 'cy');
      });
    }
    ['#obCta', '#obSkip'].forEach(function (sel) {
      var el = $(sel); if (!el) return;
      var k = OB_KEY_BY_TEXT[el.textContent.trim()];
      if (k) el.textContent = I18n.t(k, 'cy');
    });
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
      html += '<h2 class="ob-title">Your day, in one place.</h2>';
      html += '<p class="ob-sub">Nothing leaves your phone.</p>';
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
      cta.textContent = 'Set up my route'; cta.disabled = false;
    } else if (id === 'value') {
      html += '<div class="ob-kicker">What you get</div>';
      html += '<h2 class="ob-title">Your week at a glance.</h2>';
      html += '<p class="ob-sub">Every check-in adds a tick.</p>';
      html += '<div class="ob-body">' + obWeave() + '</div>';
      cta.textContent = 'Continue'; cta.disabled = false;
    } else if (id === 'wish') {
      html += '<div class="ob-kicker">Plan with AI</div>';
      html += '<h2 class="ob-title">What do you want to fix?</h2>';
      html += '<p class="ob-sub">Say it your way. Edit every chip.</p>';
      html += '<div class="ob-body"><div class="ai-wish">';
      html += '<label class="ai-lab" for="obWish">Your goal</label>';
      html += '<textarea class="ai-input" id="obWish" rows="2" maxlength="' + AIP.MAX_CHARS + '" placeholder="sleep earlier, train 3x a week, stop scrolling at night">' + obEsc(OB.wish) + '</textarea>';
      html += '<button class="ai-go" id="obWishGo" data-ob-wish-go="1" type="button"' + (OB.aiStatus === 'loading' ? ' disabled aria-busy="true"' : '') + '>' + (OB.aiStatus === 'loading' ? 'Thinking...' : 'Suggest with AI') + '</button>';
      html += '<p class="ai-note">' + obEsc(obL(AIP.AI_NOTE + ' Nothing is saved until you confirm.', 'ob.ai.note')) + '</p>';
      if (OB.aiStatus === 'error' && !OB.aiApplied) html += '<p class="ai-msg" role="status">' + (OB.aiReason === 'busy' ? 'The free AI is busy right now - here is a quick keyword guess you can edit.' : 'The AI could not make a plan - here is a plain keyword guess you can edit.') + '</p>';
      if (OB.ai) {
        html += '<div class="ai-plan" role="group" aria-label="Suggested setup">';
        html += '<div class="ai-chips">';
        OB.ai.focus.forEach(function (k) {
          var fi = FOCUS_ITEMS.filter(function (f) { return f.key === k; })[0];
          if (fi) html += aiChip('f:' + k, obL(fi.name, OB_FOCUS_KEY[k]), !!OB.aiSel['f:' + k]);
        });
        if (OB.ai.movePick) html += aiChip('m', obL('Move: ', 'ob.ai.label.move') + obL(OB.ai.movePick, OB_MOVE_KEY[OB.ai.movePick]), !!OB.aiSel.m);
        if (typeof OB.ai.bedtimeMin === 'number') html += aiChip('s', obL('Sleep ', 'ob.ai.label.sleep') + fmtClock(OB.ai.bedtimeMin) + obL(' to ', 'ob.ai.label.join') + fmtClock(OB.ai.wakeMin), !!OB.aiSel.s);
        if (OB.ai.screenCapH) html += aiChip('c', obL('Screen cap ', 'ob.ai.label.screen') + OB.ai.screenCapH + 'h', !!OB.aiSel.c);
        OB.ai.habits.forEach(function (h, i) { html += aiChip('h:' + i, h, !!OB.aiSel['h:' + i]); });
        html += '</div>';
        html += '<button class="ai-apply" id="obAiApply" data-ob-ai-apply="1" type="button">Use the selected suggestions</button>';
        if (OB.aiApplied) html += '<p class="ai-msg" role="status">Added to your setup. You can still change it in the next steps.</p>';
        html += '</div>';
      }
      html += '</div></div>';
      cta.textContent = 'Continue'; cta.disabled = false;
    } else if (id === 'focus') {
      html += '<div class="ob-kicker">Areas</div>';
      html += '<h2 class="ob-title">What should we track?</h2>';
      html += '<p class="ob-sub">Pick one or more.</p>';
      html += '<div class="ob-body"><div class="ob-choices">';
      FOCUS_ITEMS.forEach(function (f, i) {
        html += '<button class="ob-choice' + (OB.focus[i] ? ' sel' : '') + '" data-ob-focus="' + i + '" style="--crgb:' + f.rgb + '" aria-pressed="' + (OB.focus[i] ? 'true' : 'false') + '">' +
          '<span class="oc-tile"><svg class="ic"><use href="#' + f.icon + '"/></svg></span>' +
          '<span class="oc-body"><span class="oc-title">' + obL(f.name, OB_FOCUS_KEY[f.key]) + '</span><span class="oc-sub">' + obL(f.sub, OB_FOCUS_SUB_KEY[f.key]) + '</span></span>' +
          '<span class="oc-tick"><svg class="ic"><use href="#i-check"/></svg></span></button>';
      });
      html += '</div></div>';
      cta.textContent = 'Continue'; cta.disabled = !OB.focus.some(Boolean);
    } else if (id === 'sleep') {
      html += '<div class="ob-kicker">Sleep</div>';
      html += '<h2 class="ob-title">When do you sleep?</h2>';
      html += '<p class="ob-sub">Rough is fine. Edit it anytime.</p>';
      html += '<div class="ob-body"><div class="ob-sleep">' + obSleepSvg() +
        '<div class="ob-sleep-hours"><b id="obSleepHours">' + fmtH(obSleepHours()) + '</b><span>' + fmtClock(OB.sleep.bedtimeMin) + ' → ' + fmtClock(OB.sleep.wakeMin) + '</span></div>' +
        '<div class="plan-rows" style="width:100%;margin-top:10px">' +
        '<div class="plan-row"><span class="plan-label">' + obL('Bedtime', 'ob.sleep.bed') + '</span><div class="stepper"><button class="step-btn" data-ob-sleep="bed:-15" aria-label="Bedtime earlier">−</button><span class="plan-time" id="obBed">' + fmtClock(OB.sleep.bedtimeMin) + '</span><button class="step-btn" data-ob-sleep="bed:15" aria-label="Bedtime later">+</button></div></div>' +
        '<div class="plan-row"><span class="plan-label">' + obL('Wake', 'ob.sleep.wake') + '</span><div class="stepper"><button class="step-btn" data-ob-sleep="wake:-15" aria-label="Wake earlier">−</button><span class="plan-time" id="obWake">' + fmtClock(OB.sleep.wakeMin) + '</span><button class="step-btn" data-ob-sleep="wake:15" aria-label="Wake later">+</button></div></div>' +
        '</div></div></div>';
      cta.textContent = 'Continue'; cta.disabled = false;
    } else if (id === 'move') {
      html += '<div class="ob-kicker">Move</div>';
      html += '<h2 class="ob-title">What do you train?</h2>';
      html += '<p class="ob-sub">Sets your first station.</p>';
      html += '<div class="ob-body"><div class="ob-choices">';
      MOVE_PICKS.forEach(function (p) {
        html += '<button class="ob-choice' + (OB.movePick === p.name ? ' sel' : '') + '" data-ob-move="' + p.name + '" style="--crgb:255,149,96" aria-pressed="' + (OB.movePick === p.name ? 'true' : 'false') + '">' +
          '<span class="oc-tile"><svg class="ic"><use href="#i-move"/></svg></span>' +
          '<span class="oc-body"><span class="oc-title">' + obL(p.name, OB_MOVE_KEY[p.name]) + '</span><span class="oc-sub">' + obL(p.sub, OB_MOVE_SUB_KEY[p.sub]) + '</span></span>' +
          '<span class="oc-tick"><svg class="ic"><use href="#i-check"/></svg></span></button>';
      });
      html += '</div></div>';
      cta.textContent = 'Continue'; cta.disabled = !OB.movePick;
    } else if (id === 'mood') {
      html += '<div class="ob-kicker">Right now</div>';
      html += '<h2 class="ob-title">What do you feel like?</h2>';
      html += '<div class="ob-body"><div class="ob-mood" role="group" aria-label="How do you feel?">';
      [['wired', 'i-bolt', 'Wired'], ['bright', 'i-sun', 'Bright'], ['steady', 'i-steady', 'Steady'], ['flat', 'i-flat', 'Flat'], ['foggy', 'i-fog', 'Foggy']].forEach(function (m) {
        html += '<button class="mood-btn' + (OB.mood === m[0] ? ' sel' : '') + '" data-ob-mood="' + m[0] + '" aria-pressed="' + (OB.mood === m[0] ? 'true' : 'false') + '"><span class="disc"><svg class="ic"><use href="#' + m[1] + '"/></svg></span><span class="m-label">' + obL(m[2], 'mood.' + m[0]) + '</span></button>';
      });
      html += '</div><div class="readout" style="margin-top:16px;cursor:default"><span class="rt-ic"><svg class="ic"><use href="#i-route"/></svg></span><span class="rt-body"><span class="rt-label">' + obL(MOODS[OB.mood].label, 'mood.' + OB.mood) + '</span><span class="rt-text">' + obL(MOODS[OB.mood].readout, 'mood.' + OB.mood + '.readout') + '</span></span></div></div>';
      cta.textContent = 'Build my route'; cta.disabled = false;
    } else {
      var m = MOODS[OB.mood];
      var title = OB.movePick || m.moveTitle;
      var stations = [];
      var readyName = obL(title, OB_MOVE_KEY[title]);
      if (OB.focus[0]) stations.push({ area: 'move', rgb: '255,149,96', icon: 'i-move', time: '07:10', name: readyName, sub: obL('35 min · sets your week', 'ob.st.moveSub') });
      if (OB.focus[3]) stations.push({ area: 'supps', rgb: '185,232,122', icon: 'i-supps', time: '08:00', name: 'Creatine + D3', sub: obL('2 of 4 stack', 'ob.st.creatineSub') });
      if (OB.focus[1]) stations.push({ area: 'screen', rgb: '108,203,255', icon: 'i-screen', time: '15:10', name: obL('Cap ', 'ob.st.capPrefix') + m.capLabel + obL(' a day', 'ob.st.capSuffix'), sub: obL('Curfew ', 'ob.st.curfewPrefix') + m.curfew });
      if (OB.focus[3]) stations.push({ area: 'supps', rgb: '185,232,122', icon: 'i-supps', time: m.magnesium, name: obL('Magnesium 300mg', 'ob.st.magnesium'), sub: obL('before bed', 'ob.st.beforeBed') });
      if (OB.focus[2]) stations.push({ area: 'sleep', rgb: '154,151,255', icon: 'i-sleep', time: m.lights, name: obL('Lights out', 'ob.st.lights'), sub: fmtClock(OB.sleep.bedtimeMin) + ' → ' + fmtClock(OB.sleep.wakeMin) + ' · ' + fmtH(obSleepHours()) });
      html += '<div class="ob-kicker">Your route</div>';
      html += '<h2 class="ob-title">' + obL(m.label, 'mood.' + OB.mood) + ', ' + readyName.charAt(0).toLowerCase() + readyName.slice(1) + '.</h2>';
      html += '<p class="ob-sub">Edit any station in Today.</p>';
      html += '<div class="ob-body"><div class="ob-ready">';
      stations.forEach(function (s) {
        html += '<div class="ob-line" style="--crgb:' + s.rgb + '"><span class="ol-time">' + s.time + '</span><span class="ol-rail"><span class="ol-node"></span></span>' +
          '<span class="ol-card"><span class="ol-tile"><svg class="ic"><use href="#' + s.icon + '"/></svg></span><span><span class="ol-name">' + s.name + '</span><span class="ol-sub">' + s.sub + '</span></span></span></div>';
      });
      html += '</div></div>';
      cta.textContent = 'Open my day'; cta.disabled = false;
    }
    $('#obStage').innerHTML = html;
    translateOb();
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
    state.sleepPlan = { bedtimeMin: OB.sleep.bedtimeMin, wakeMin: OB.wakeMin };
    if (OB.habits && OB.habits.length && HB && HB.newHabit) {
      OB.habits.forEach(function (name) {
        var have = (state.habits || []).some(function (h) { return h.name === name; });
        if (have) return;
        var nh = HB.newHabit({ name: name, days: 3, icon: HB.ICONS[0].icon }, TODAY, (state.habits || []).length);
        if (nh) state.habits = (state.habits || []).concat([nh]);
      });
    }
    save('onboarding');
    var ob = $('#onboard');
    ob.className = 'onboard closing';
    ob.setAttribute('aria-hidden', 'true');
    setBackgroundInert(false, true);
    renderAll();
    setTab('today');
    var readout = $('#readout');
    if (readout) readout.focus();
  }

  function openOb() {
    OB.step = 0;
    OB.focus = state.focus.slice();
    OB.movePick = state.movePick || 'Push day';
    OB.mood = state.mood || 'steady';
    OB.sleep = { bedtimeMin: state.sleepPlan.bedtimeMin, wakeMin: state.sleepPlan.wakeMin };
    OB.habits = []; OB.wish = ''; OB.ai = null; OB.aiStatus = 'idle'; OB.aiSel = {}; OB.aiApplied = false; OB.aiReason = '';
    var ob = $('#onboard');
    ob.className = 'onboard open';
    ob.setAttribute('aria-hidden', 'false');
    setBackgroundInert(true, true);
    renderOb();
    ob.focus();
  }

  $('#obCta').addEventListener('click', function () {
    if (OB.step >= OB.steps.length - 1) { finishOb(); return; }
    obStep(1);
  });
  $('#obBack').addEventListener('click', function () { obStep(-1); });
  $('#obSkip').addEventListener('click', function () { if (OB.step > 0) finishOb(); });
  function focusObChoice(attr, value) {
    var el = $('#obStage [' + attr + '="' + value + '"]');
    if (el) el.focus();
  }
  $('#obStage').addEventListener('click', function (ev) {
    if (ev.target.closest('[data-ob-wish-go]')) { runAiSuggest(); return; }
    var aic = ev.target.closest('[data-ob-ai]');
    if (aic) {
      var akey = aic.getAttribute('data-ob-ai');
      OB.aiSel[akey] = !OB.aiSel[akey];
      OB.aiApplied = false;
      renderOb();
      var again = $('#obStage [data-ob-ai="' + akey + '"]');
      if (again) again.focus();
      return;
    }
    if (ev.target.closest('[data-ob-ai-apply]')) { applyAi(); renderOb(); return; }
    var f = ev.target.closest('[data-ob-focus]');
    if (f) { var i = +f.getAttribute('data-ob-focus'); OB.focus[i] = !OB.focus[i]; renderOb(); focusObChoice('data-ob-focus', String(i)); return; }
    var mv = ev.target.closest('[data-ob-move]');
    if (mv) { OB.movePick = mv.getAttribute('data-ob-move'); renderOb(); focusObChoice('data-ob-move', OB.movePick); return; }
    var md = ev.target.closest('[data-ob-mood]');
    if (md) { OB.mood = md.getAttribute('data-ob-mood'); renderOb(); focusObChoice('data-ob-mood', OB.mood); return; }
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
      focusObChoice('data-ob-sleep', sl.getAttribute('data-ob-sleep'));
    }
  });

  $('#obStage').addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'obWish') OB.wish = ev.target.value;
  });


  /* ---------- settings: AI context ---------- */
  function fmtKB(bytes) { return (bytes / 1024).toFixed(1) + ' KB'; }
  function buildAiContext() {
    if (!window.DaywardContext || !window.DaywardContext.buildContext) return null;
    return window.DaywardContext.buildContext(state, DEMO, TODAY);
  }
  function setCtxStatus(text) { var el = $('#ctxStatus'); if (el) el.textContent = text; }
  function openSettings() {
    document.querySelectorAll('.screen').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-screen') === 'settings'); });
    var nav = $('#nav'); if (nav) { nav.classList.add('hidden'); nav.inert = true; }
    renderSettings();
    var scr = $('.screen[data-screen="settings"]'); if (scr) scr.scrollTop = 0;
    var s = $('#settings');
    if (!s) return;
    var ctx = buildAiContext();
    if (!ctx) return;
    var metaEl = $('#ctxMeta'); if (metaEl) metaEl.textContent = fmtKB(ctx.bytes) + ' · ' + ctx.sections + ' sections';
    var prevEl = $('#ctxPreview'); if (prevEl) prevEl.textContent = ctx.text;
    setCtxStatus('');
    s.className = 'settings open';
    s.setAttribute('aria-hidden', 'false');
    var screens = $('.screens'); if (screens) screens.inert = true;
    var sc = $('.set-scroll', s);
    if (sc) sc.scrollTop = 0;
    var closeEl = $('#settingsClose'); if (closeEl) closeEl.focus();
  }
  function closeSettings() {
    var s = $('#settings');
    if (!s) return;
    s.className = 'settings';
    s.setAttribute('aria-hidden', 'true');
    var screens = $('.screens'); if (screens) screens.inert = false;
    var back = $('#closeSettings'); if (back) back.focus();
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) {}
  }
  $('#openSettings').addEventListener('click', openSettings);
  var scEl = $('#settingsClose'); if (scEl) scEl.addEventListener('click', closeSettings);
  var ctxBackupEl = $('#ctxBackup'); if (ctxBackupEl) ctxBackupEl.addEventListener('click', closeSettings);
  var settingsEl = $('#settings'); if (settingsEl) settingsEl.addEventListener('click', function (ev) { if (ev.target === settingsEl) closeSettings(); });
  document.addEventListener('keydown', function (ev) { var stEl = $('#settings'); if (ev.key === 'Escape' && stEl && stEl.classList.contains('open')) closeSettings(); });
  var ctxCopyEl = $('#ctxCopy'); if (ctxCopyEl) ctxCopyEl.addEventListener('click', function () {
    var ctx = buildAiContext();
    if (!ctx) return;
    var done = function () { setCtxStatus('Copied · ' + fmtKB(ctx.bytes) + ' · ' + ctx.sections + ' sections'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ctx.text).then(done).catch(function () { fallbackCopy(ctx.text); done(); });
    } else { fallbackCopy(ctx.text); done(); }
  });
  var ctxDlEl = $('#ctxDownload'); if (ctxDlEl) ctxDlEl.addEventListener('click', function () {
    var ctx = buildAiContext();
    if (!ctx) return;
    var blob = new Blob([JSON.stringify(ctx.data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'dayward-context.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setCtxStatus('Saved dayward-context.json · ' + fmtKB(ctx.bytes));
  });


  /* ---------- health import ---------- */
  function fmtHealthSummary(s) {
    return '<b>' + s.days + ' day' + (s.days === 1 ? '' : 's') + '</b>' +
      (s.sleepAvgMin != null ? ' · sleep avg ' + fmtMin(s.sleepAvgMin) : '') +
      (s.stepsAvg != null ? ' · ' + fmtKg(s.stepsAvg) + ' steps avg' : '') +
      (s.screenAvgMin != null ? ' · ' + fmtMin(s.screenAvgMin) + ' screen avg' : '');
  }
  /* ---------- Move: workouts that came in from a Connected source ---------- */
  function renderMoveImported() {
    var box = $('#moveImported');
    if (!box) return;
    var days = state.sourceDays || {};
    var list = (SRCP && SRCP.workoutDays) ? SRCP.workoutDays(days) : [];
    if (!list.length) { box.hidden = true; return; }
    box.hidden = false;
    var num = $('#moveImportedNum'), sub = $('#moveImportedSub'), meta = $('#moveImportedMeta'), strip = $('#moveImportedDays');
    if (num) num.textContent = String(list.length);
    if (meta) meta.textContent = list[list.length - 1].slice(5).replace('-', '/') + ' last';
    if (sub) sub.textContent = list.length === 1 ? 'One session imported from your health export.' : 'Sessions imported from your health export.';
    if (strip) strip.innerHTML = list.slice(-7).map(function (d) {
      return '<span class="src-mday"><span class="src-mday-d">' + d.slice(5).replace('-', '/') + '</span><span class="src-mday-n">' + (days[d].workouts || 1) + '</span></span>';
    }).join('');
    var listEl = $('#moveImportedList');
    if (listEl && SRCP && SRCP.sessionsOf) {
      var sess = SRCP.sessionsOf(days);
      listEl.innerHTML = sess.slice(-5).reverse().map(function (s) {
        return '<div class="src-mrow"><span class="src-mrow-date">' + escHtml(s.date.slice(5).replace('-', '/')) + '</span><span class="src-mrow-txt">' + escHtml(SRCP.sessionLine(s)) + '</span></div>';
      }).join('');
    }
  }
  function sourceHealth() {
    if (!SRCP || !SRCP.hasData || !SRCP.hasData(state.sourceDays)) return null;
    return { source: 'Connections import', rows: SRCP.healthRows(state.sourceDays), summary: SRCP.healthSummary(state.sourceDays) };
  }

  function renderHealth() {
    renderTodayHealth();
    var sum = $('#healthSummary'), days = $('#healthDays');
    if (!sum || !days) return;
    var h = state.health;
    if (!h || !Array.isArray(h.rows) || !h.rows.length) h = sourceHealth();
    if (!h || !Array.isArray(h.rows) || !h.rows.length) { sum.hidden = true; days.innerHTML = ''; return; }
    sum.hidden = false;
    sum.innerHTML = fmtHealthSummary(h.summary);
    var html = '<div class="hday hd"><span>Day</span><span>Sleep</span><span>Steps</span><span>Screen</span></div>';
    h.rows.slice(-7).reverse().forEach(function (r) {
      html += '<div class="hday"><span>' + r.date.slice(5).replace('-', '/') + '</span><span>' + fmtMin(r.sleepMin) + '</span><span>' + fmtKg(r.steps) + '</span><span>' + fmtMin(r.screenMin) + '</span></div>';
    });
    days.innerHTML = html;
  }
  function renderTodayHealth() {
    var box = $('#todayHealth'), bars = $('#todayHealthBars'), meta = $('#todayHealthMeta');
    if (!box || !bars) return;
    var h = state.health;
    if (!h || !Array.isArray(h.rows) || !h.rows.length) h = sourceHealth();
    if (!h || !Array.isArray(h.rows) || !h.rows.length) { box.hidden = true; bars.innerHTML = ''; if (meta) meta.textContent = ''; return; }
    var cy = currentLang() === 'cy';
    var rows = h.rows.slice(-7);
    var maxSleep = 0, maxSteps = 0;
    rows.forEach(function (r) {
      if (r.sleepMin > maxSleep) maxSleep = r.sleepMin;
      if (r.steps > maxSteps) maxSteps = r.steps;
    });
    var html = '';
    rows.forEach(function (r) {
      var dow = new Date(r.date + 'T12:00:00Z').getUTCDay();
      var sh = maxSleep && r.sleepMin > 0 ? Math.round(Math.max(6, r.sleepMin / maxSleep * 100)) : 0;
      var ph = maxSteps && r.steps > 0 ? Math.round(Math.max(6, r.steps / maxSteps * 100)) : 0;
      var label = r.date + (cy ? ' · ' : ' · ') + fmtMin(r.sleepMin) + (cy ? ' cwsg · ' : ' sleep · ') + fmtKg(r.steps) + (cy ? ' cam' : ' steps');
      html += '<div class="hs-col" title="' + label + '"><span class="hs-pair">'
        + '<i class="hs-bar sleep" style="height:' + sh + '%"></i>'
        + '<i class="hs-bar steps" style="height:' + ph + '%"></i>'
        + '</span><span class="hs-day">' + DOW[dow] + '</span></div>';
    });
    bars.innerHTML = html;
    var summary = h.summary || {};
    var bits = [];
    if (summary.sleepAvgMin != null) bits.push((cy ? 'cyf. cwsg ' : 'sleep avg ') + fmtMin(summary.sleepAvgMin));
    if (summary.stepsAvg != null) bits.push(fmtKg(summary.stepsAvg) + (cy ? ' cam cyf.' : ' steps avg'));
    if (meta) meta.textContent = bits.join(' · ');
    box.hidden = false;
  }
  function handleHealthFile(file) {
    var errEl = $('#healthError'), okEl = $('#healthStatus');
    if (!file) return;
    if (errEl) errEl.textContent = '';
    if (okEl) okEl.textContent = '';
    var reader = new FileReader();
    reader.onload = function () {
      var rawHealth = String(reader.result || '');
      var rawHi = window.DaywardHealthImport;
      var rawIsXml = rawHealth.indexOf('<Record') !== -1;
      var rawIsJson = /^\s*[\[{]/.test(rawHealth);
      var res = rawHi ? (rawIsXml ? rawHi.parseAppleHealthXml(rawHealth, TODAY) : (rawIsJson ? rawHi.parseGoogleFitJson(rawHealth, TODAY) : rawHi.parseHealthCsv(rawHealth, TODAY))) : { ok: false, error: 'Health import is not available.' };
      if (!res.ok) { if (errEl) errEl.textContent = res.error; return; }
      state.health = {
        source: file.name || 'health.csv',
        importedAt: TODAY,
        days: res.summary.days,
        from: res.summary.from,
        to: res.summary.to,
        summary: res.summary,
        rows: res.days
      };
      save('health import');
      renderHealth();
      renderDeviceCard();
      if (okEl) okEl.textContent = 'Imported ' + res.summary.days + ' days from ' + (file.name || 'CSV') + (res.warnings.length ? ' · ' + res.warnings[0] : '');
    };
    reader.onerror = function () { if (errEl) errEl.textContent = 'Could not read that file. Try exporting it again as CSV.'; };
    reader.readAsText(file);
  }
  var healthFileEl = $('#healthFile'); if (healthFileEl) healthFileEl.addEventListener('change', function (ev) {
    handleHealthFile(ev.target.files && ev.target.files[0]);
    ev.target.value = '';
  });
  ['dragover', 'dragenter'].forEach(function (t) {
    var healthDropEl = $('#healthDrop'); if (healthDropEl) healthDropEl.addEventListener(t, function (ev) { ev.preventDefault(); $('#healthDrop').classList.add('over'); });
  });
  ['dragleave', 'dragend', 'drop'].forEach(function (t) {
    var healthDropEl = $('#healthDrop'); if (healthDropEl) healthDropEl.addEventListener(t, function (ev) { ev.preventDefault(); $('#healthDrop').classList.remove('over'); });
  });
  var healthDropEl = $('#healthDrop'); if (healthDropEl) healthDropEl.addEventListener('drop', function (ev) {
    var dt = ev.dataTransfer;
    handleHealthFile(dt && dt.files && dt.files[0]);
  });
  renderHealth();

  // expose for the "set up again" button in Week

  /* ---------- healthmaxxing widget + coach plan ---------- */
  function calBusyMin(date) {
    var evs = Array.isArray(state.events) ? state.events : [];
    var total = 0;
    evs.forEach(function (e) {
      if (!e || e.date !== date || typeof e.start !== 'string' || typeof e.end !== 'string') return;
      var s = e.start.split(':'), t = e.end.split(':');
      var sm = (+s[0]) * 60 + (+s[1]), em = (+t[0]) * 60 + (+t[1]);
      if (isFinite(sm) && isFinite(em) && em > sm) total += em - sm;
    });
    return total;
  }
  function coachInputs() {
    var log = state.recLog || {};
    var today = log[TODAY] || {};
    var h = state.health && state.health.summary ? state.health.summary : null;
    var dates = Object.keys(log).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k) && log[k]; });
    var hrvVals = dates.map(function (d) { return log[d].hrvMs; }).filter(function (v) { return Number.isFinite(v); });
    var rhrVals = dates.map(function (d) { return log[d].restingHr; }).filter(function (v) { return Number.isFinite(v); });
    var avg = function (arr) { return arr.length ? arr.reduce(function (s, v) { return s + v; }, 0) / arr.length : null; };
    return {
      hrvMs: today.hrvMs || null, hrvBaseMs: avg(hrvVals),
      restingHr: today.restingHr || null, restingHrBase: avg(rhrVals),
      sleepMin: h && h.sleepAvgMin != null ? h.sleepAvgMin : null, sleepNeedMin: 480,
      sleepDays: h && h.days ? h.days : 0, hrvDays: hrvVals.length, stepsDays: h && h.days ? h.days : 0,
      weightKg: null,
      busyMin: calBusyMin(TODAY),
      proteinLoggedG: (function () {
        try {
          var fp = F.planFor(TODAY, state.foodVariant, state.foodFridge, F.quickPicks(state.foodQuick, TODAY));
          return fp && fp.totals && Number.isFinite(fp.totals.protein) ? fp.totals.protein : null;
        } catch (e) { return null; }
      })(),
      today: TODAY
    };
  }
  function renderHealthWidget() {
    var CP = window.DaywardCoachPlan;
    var why = $('#hwWhy');
    if (!CP || !why) return;
    var inp = coachInputs();
    var r = CP.todayPlan(inp, TODAY);
    var rec = r.recovery;
    $('#hwScore').textContent = rec ? String(rec.score) : '\u2014';
    $('#hwBand').textContent = rec ? rec.band : '';
    why.textContent = r.why;
    var h = state.health && state.health.summary ? state.health.summary : null;
    var bits = [];
    if (h && h.sleepAvgMin != null) bits.push(fmtMin(h.sleepAvgMin) + ' sleep');
    if (h && h.stepsAvg != null) bits.push(fmtKg(h.stepsAvg) + ' steps');
    if (inp.hrvMs) bits.push(inp.hrvMs + ' ms HRV');
    if (inp.restingHr) bits.push(inp.restingHr + ' bpm resting');
    $('#hwVitals').innerHTML = bits.map(function (b) { return '<span class="hw-vital">' + b + '</span>'; }).join('');
  }
  function renderPlan() {
    var CP = window.DaywardCoachPlan;
    var weekEl = $('#planWeek');
    if (!CP || !weekEl) return;
    var w = CP.weeklyPlan(coachInputs());
    var empty = $('#planEmpty');
    if (!w.ok) {
      weekEl.innerHTML = '';
      if (empty) empty.hidden = false;
      $('#planFocus').textContent = 'Not enough data yet';
      $('#planMins').textContent = '';
      $('#planDetail').textContent = '';
      $('#planWhy').textContent = w.reason;
      $('#planProtein').textContent = '';
      return;
    }
    if (empty) empty.hidden = true;
    weekEl.innerHTML = w.days.map(function (d) {
      return '<div class="plan-row"><span class="plan-day">' + d.day + '</span><b class="plan-focus">' + d.focus + '</b><span class="plan-det">' + d.detail + '</span></div>';
    }).join('');
    var t = w.today;
    $('#planFocus').textContent = t.workout.focus;
    $('#planMins').textContent = t.workout.minutes + ' min';
    $('#planDetail').textContent = t.workout.detail;
    $('#planWhy').textContent = t.why;
    $('#planProtein').textContent = t.protein.text;
  }
  var planBackEl = $('#planBack');
  if (planBackEl) planBackEl.addEventListener('click', function () { setTab('today'); });
  function renderWeekReview() {
    var CP = window.DaywardCoachPlan;
    var stats = $('#revStats');
    if (!CP || !stats) return;
    var log = state.recLog || {};
    var dates = Object.keys(log).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k) && log[k]; }).sort();
    var hrvWeek = dates.slice(-7).map(function (d) { return log[d].hrvMs; }).filter(function (v) { return Number.isFinite(v); });
    var sStart = TODAY ? new Date(TODAY + 'T00:00:00Z').getTime() - 6 * 86400000 : 0;
    var wk = (Array.isArray(state.sessions) ? state.sessions : []).filter(function (s) {
      if (!s || !s.date) return false;
      return new Date(s.date + 'T00:00:00Z').getTime() >= sStart;
    });
    var inp = coachInputs();
    inp.sessionsThisWeek = wk.length;
    inp.hrvWeek = hrvWeek;
    inp.proteinWeek = [];
    var r = CP.weeklyReview(inp);
    var empty = $('#revEmpty');
    if (!r.ok) {
      stats.innerHTML = '';
      $('#revTrend').textContent = '';
      $('#revNext').innerHTML = '';
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    stats.innerHTML = '<span class="rev-stat"><b>' + r.sessions + '</b> sessions</span>' +
      '<span class="rev-stat"><b>' + (r.proteinAvg != null ? r.proteinAvg + ' g' : '\u2014') + '</b> protein avg</span>';
    $('#revTrend').textContent = r.trend ? r.trend.text + ' \u00b7 ' + CP.LABEL : 'HRV trend: log 4 days of HRV to see it \u00b7 ' + CP.LABEL;
    $('#revNext').innerHTML = r.nextWeek.map(function (d) {
      return '<div class="plan-row"><span class="plan-day">' + d.day + '</span><b class="plan-focus">' + d.focus + '</b><span class="plan-det">' + d.detail + '</span></div>';
    }).join('');
  }
  renderHealthWidget();
  renderWeekReview();
  renderPlan();
  window.__daywardOpenOnboarding = openOb;

  applyTheme();
  applyLang();
  renderAll();
  var initialHashTab = String(location.hash || '').replace(/^#/, '');
  if (initialHashTab && $('.screen[data-screen="' + initialHashTab + '"]')) setTab(initialHashTab);
  var eveningBtn = $('#eveningPrompt');
  if (eveningBtn) eveningBtn.addEventListener('click', openCi);
  var sleepTipToggle = $('#sleepTipToggle');
  if (sleepTipToggle) sleepTipToggle.addEventListener('click', function () {
    var list = $('#sleepTipList');
    var open = sleepTipToggle.getAttribute('aria-expanded') === 'true';
    sleepTipToggle.setAttribute('aria-expanded', String(!open));
    if (list) list.hidden = open;
    sleepTipToggle.textContent = open ? 'All 10 tips' : 'Hide tips';
  });
  var nsChips = $('#nsChips');
  if (nsChips) nsChips.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-nscat]') : null;
    if (!b) return;
    nsCat = b.getAttribute('data-nscat');
    nsIdx = 0;
    renderNsPrompt();
  });
  var nsShuffle = $('#nsShuffle');
  if (nsShuffle) nsShuffle.addEventListener('click', function () { nsIdx += 1; renderNsPrompt(); });
  if (!state.onboarded) openOb();
  var bootHashTab = hashTab();
  if (bootHashTab && state.onboarded) setTab(bootHashTab);
  var spendCat = 'groceries';
  var spendAck = null;

  function renderEvening() {
    var el = $('#eveningPrompt');
    if (!el) return;
    var done = !!(state.checkins[TODAY] && state.checkins[TODAY].done);
    el.hidden = done;
    var b = M.bandFor(TODAY_DATA.mood);
    el.style.setProperty('--mrgb', b.rgb);
    var ic = $('#eveningIc');
    if (ic) ic.innerHTML = '<svg class="ic"><use href="#' + b.icon + '"/></svg>';
  }

  function weekSparkSvg(vals) {
    var W = 88, H = 30, lo = Math.min.apply(null, vals) - 0.5, hi = Math.max.apply(null, vals) + 0.5;
    var x = function (i) { return (4 + i * (W - 8) / (vals.length - 1)).toFixed(1); };
    var y = function (v) { return (H - 5 - (v - lo) / (hi - lo) * (H - 12)).toFixed(1); };
    var parts = ['<polyline class="ywk-line" points="' + vals.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ') + '"/>'];
    vals.forEach(function (v, i) {
      var b = M.bandFor(v);
      parts.push('<circle cx="' + x(i) + '" cy="' + y(v) + '" r="' + (i === vals.length - 1 ? 2.7 : 1.8) + '" fill="rgb(' + b.rgb + ')"' + (i === vals.length - 1 ? ' class="ywk-today"' : '') + '/>');
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  function renderWeekSpark() {
    var wk = HISTORY.slice(-7).map(function (d) { return d.mood; });
    var avg = M.average(HISTORY, 7);
    $('#ywkVal').textContent = avg.toFixed(1);
    $('#weekSpark').innerHTML = weekSparkSvg(wk);
    $('#ywk').setAttribute('aria-label', 'Mood this week: average ' + avg.toFixed(1) + ', from ' + Math.min.apply(null, wk).toFixed(1) + ' to ' + Math.max.apply(null, wk).toFixed(1));
  }

  function cleanSpend(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (e) {
      return e && Number.isFinite(e.amount) && Math.round(e.amount) > 0 && typeof e.category === 'string';
    }).map(function (e) {
      return {
        date: typeof e.date === 'string' ? e.date : TODAY,
        merchant: typeof e.merchant === 'string' && e.merchant.trim() ? e.merchant.trim().slice(0, 24) : 'Other',
        category: FM.catByKey(e.category).key,
        amount: Math.round(e.amount)
      };
    });
  }

  function renderCatChips() {
    var el = $('#spendCats');
    if (!el) return;
    el.innerHTML = FM.CATEGORIES.map(function (c) {
      return '<button class="cat-chip' + (c.key === spendCat ? ' sel' : '') + '" data-cat="' + c.key + '" aria-pressed="' + (c.key === spendCat) + '">' + c.label + '</button>';
    }).join('');
  }

  function pdRowHtml(c) {
    var cls = 'open', tag, sub = esc(c.merchant) + ' \u00b7 ' + PD.dayLabel(c.date);
    if (c.claimable) {
      cls = 'claim';
      tag = 'Claim ' + PD.fmtGBP(c.drop) + ' \u00b7 ' + (c.left === 0 ? 'last day' : c.left + 'd left');
      sub += ' \u00b7 ' + c.pct + '% below what you paid';
    } else if (c.expired) {
      cls = 'expired';
      tag = 'Window closed';
      var ago = c.elapsed - c.days;
      sub += ' \u00b7 closed ' + ago + (ago === 1 ? ' day' : ' days') + ' ago';
    } else if (c.kind === 'rise') {
      tag = 'Now ' + PD.fmtGBP(-c.delta) + ' more';
      sub += ' \u00b7 ' + (c.left === 0 ? 'last day' : c.left + 'd left');
    } else {
      tag = 'No drop yet';
      sub += ' \u00b7 ' + (c.left === 0 ? 'last day' : c.left + 'd left');
    }
    return '<div class="pd-row is-' + cls + '" data-id="' + esc(c.id) + '">' +
      '<div class="pd-top"><span class="pd-name">' + esc(c.item) + '</span><span class="pd-tag">' + tag + '</span></div>' +
      '<span class="pd-meta">' + sub + '</span>' +
      '<div class="pd-line"><span class="pd-paid">Paid ' + PD.fmtGBP(c.paid) + '</span>' +
      '<label class="pd-now-wrap"><span>Now \u00a3</span><input class="pd-now" data-id="' + esc(c.id) + '" inputmode="decimal" autocomplete="off" value="' + (c.now / 100).toFixed(2) + '" aria-label="Current price of ' + esc(c.item) + '"></label>' +
      (c.claimable ? '<button class="pd-copy" type="button" data-id="' + esc(c.id) + '">Copy claim</button>' : '') +
      '</div></div>';
  }

  function renderPriceDrop() {
    if (!$('#pdList')) return;
    var sum = PD.summary(state.pricedrops, TODAY);
    $('#pdMeta').textContent = sum.claims
      ? sum.claims + ' to claim \u00b7 ' + PD.fmtGBP(sum.back)
      : sum.tracked + ' tracked';
    $('#pdBig').textContent = PD.fmtGBP(sum.back);
    $('#pdLbl').textContent = sum.claims
      ? 'back from ' + (sum.claims === 1 ? '1 drop' : sum.claims + ' drops') + ' inside the ' + PD.WINDOW_DAYS + '-day window'
      : (sum.tracked ? 'no claimable drops \u00b7 ' + sum.open + ' still inside the ' + PD.WINDOW_DAYS + '-day window' : 'track a purchase to see what a price drop is worth');
    var rows = sum.rows.slice().sort(function (a, b) {
      return (b.claimable ? 1 : 0) - (a.claimable ? 1 : 0) || (a.expired ? 1 : 0) - (b.expired ? 1 : 0) || a.left - b.left;
    });
    $('#pdList').innerHTML = rows.length
      ? rows.map(pdRowHtml).join('')
      : '<div class="pd-empty">Add what you paid and the price it sells for now. We work out the drop, whether it is inside the ' + PD.WINDOW_DAYS + '-day window, and the message to send.</div>';
  }

  function monthName(key) {
    var p = String(key || '').split('-');
    var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return names[Math.max(0, Math.min(11, (+p[1] || 1) - 1))] || '';
  }

  function renderBudget() {
    var host = $("#moneyBudget");
    if (!host || !BGT || !FM) return;
    var month = TODAY.slice(0, 7);
    var env = BGT.envelopes(state.spend, BGT.DEFAULT_LIMITS, month);
    var v = BGT.velocity(state.spend, month, TODAY);
    var rec = BGT.recurring(state.spend);
    var rows = env.map(function (e) {
      var pct = Math.max(0, Math.min(100, e.pct));
      var line = "<div class=\"bg-row\"><span class=\"bg-name\">" + e.label + "</span>" +
        "<span class=\"bg-track\"><i class=\"" + (e.over ? "over" : "") + "\" style=\"width:" + pct + "%\"></i></span>" +
        "<span class=\"bg-num\">" + FM.fmtGBP(e.spent) + " <em>of " + FM.fmtGBP(e.limit) + "</em></span></div>";
      if (e.rollover > 0) line += "<div class=\"bg-roll\">" + FM.fmtGBP(e.rollover) + " rolled over \u00b7 " + (e.over ? FM.fmtGBP(-e.available) + " over" : FM.fmtGBP(e.available) + " left") + "</div>";
      return line;
    }).join("");
    var recHtml = rec.length ? rec.slice(0, 3).map(function (r) {
      return "<li class=\"bg-rec\"><span>" + esc(r.merchant) + "</span><span>" + FM.fmtGBP(r.amount) + " \u00b7 day " + r.day + "</span></li>";
    }).join("") : "<li class=\"bg-rec bg-rec-empty\">No recurring bills spotted yet \u2014 two months of the same merchant at a steady amount shows here.</li>";
    host.innerHTML = "<div class=\"card-head\"><span class=\"card-title\">Envelopes</span><span class=\"card-meta\">" + FM.fmtGBP(v.perDay) + " a day \u00b7 projecting " + FM.fmtGBP(v.projected) + "</span></div>" +
      "<div class=\"bg-rows\">" + rows + "</div>" +
      "<div class=\"bg-rec-head\">Recurring bills</div><ul class=\"bg-recs\">" + recHtml + "</ul>";
  }

  function envPlanFor(month) {
    if (state.envPlan && state.envPlan[month]) return state.envPlan[month];
    return BG.DEFAULT_PLAN[month] || {};
  }

  function renderEnvelopes(month) {
    var list = $('#envList');
    if (!list || !BG) return;
    var opts = { carryover: BG.DEFAULT_CARRYOVER };
    var plan = {};
    Object.keys(BG.DEFAULT_PLAN).forEach(function (m) { plan[m] = BG.DEFAULT_PLAN[m]; });
    plan[month] = envPlanFor(month);
    var env = BG.envelope(state.spend, plan, month, opts);
    var rep = BG.report(state.spend, plan, month, opts);
    var keyOf = {};
    FM.CATEGORIES.forEach(function (c) { keyOf[c.key] = c; });
    list.innerHTML = env.rows.map(function (r) {
      var c = keyOf[r.key] || { label: r.key };
      var bal = r.balance >= 0
        ? '<span class="env-bal">' + FM.fmtGBP(r.balance) + ' left</span>'
        : '<span class="env-bal over">' + FM.fmtGBP(-r.balance) + ' over</span>';
      return '<div class="env-row' + (r.over ? ' over' : '') + '">' +
        '<div class="env-top"><span class="env-lbl">' + esc(c.label) + '</span>' +
        '<label class="env-in-wrap"><span>£</span><input class="env-in" data-key="' + r.key + '" inputmode="decimal" autocomplete="off" value="' + Math.round(r.budgeted / 100) + '" aria-label="Monthly budget for ' + esc(c.label) + '"></label></div>' +
        '<div class="env-bar"><i style="width:' + r.barPct + '%"></i></div>' +
        '<div class="env-foot"><span class="env-spent">' + FM.fmtGBP(r.spent) + ' of ' + FM.fmtGBP(r.budgeted) + '</span>' + bal + '</div></div>';
    }).join('');
    Array.prototype.forEach.call(list.querySelectorAll('.env-in'), function (inp) {
      inp.addEventListener('change', function () {
        var p = FM.parseAmount(this.value);
        if (p == null) { this.classList.add('bad'); return; }
        var m = TODAY.slice(0, 7);
        if (!state.envPlan) state.envPlan = {};
        state.envPlan[m] = BG.setPlan({ k: envPlanFor(m) }, 'k', this.getAttribute('data-key'), p).k;
        save();
        renderEnvelopes(m);
      });
    });
    if ($('#envMeta')) $('#envMeta').textContent = FM.fmtGBP(env.totalBudgeted) + ' across ' + env.rows.length + ' envelopes';
    var repEl = $('#envReport');
    if (repEl) {
      repEl.textContent = !rep.count
        ? 'Nothing logged this month yet — add spend and the envelopes fill in.'
        : rep.count + (rep.count === 1 ? ' entry' : ' entries') + ' · ' + rep.withinBudget + ' of ' + rep.budgetedCategories + ' envelopes inside budget' +
          (rep.top ? ' · biggest: ' + (keyOf[rep.top.key] ? keyOf[rep.top.key].label : rep.top.key) + ' ' + FM.fmtGBP(rep.top.amount) : '') + '.';
    }
  }

  function renderMoneyChart(month) {
    var cv = $('#moneyChart');
    if (!cv || !CG) return;
    var data = CG.series(state.spend, month, 6, FM.CATEGORIES);
    CG.mount(cv, data);
    if ($('#moneyChartMeta')) $('#moneyChartMeta').textContent = 'last ' + data.months.length + ' months · stacked';
  }

  function renderMoneyCompare(month) {
    if (!FM.compareMonths) return;
    var box = $('#momList');
    if (!box) return;
    var mom = FM.compareMonths(state.spend, month);
    var meta = $('#momMeta');
    if (meta) meta.textContent = 'vs ' + monthName(mom.prevMonth);
    var tot = $('#momTotal');
    if (!mom.prevTotal) {
      if (tot) tot.innerHTML = '<b>First month tracked</b><span>comparison starts next month</span>';
      box.innerHTML = '';
      return;
    }
    var d = mom.delta;
    var sign = d > 0 ? '+' : d < 0 ? '\u2212' : '';
    if (tot) tot.innerHTML = '<b class="mom-num">' + sign + FM.fmtGBP(Math.abs(d)) + '</b><span>' + (d > 0 ? 'more' : d < 0 ? 'less' : 'same') + ' than ' + monthName(mom.prevMonth) + (mom.pct != null ? ' · ' + (mom.pct > 0 ? '+' : '') + mom.pct + '%' : '') + '</span>';
    var maxAmt = Math.max.apply(null, mom.rows.map(function (r) { return Math.max(r.amount, r.prev); })) || 1;
    box.innerHTML = mom.rows.map(function (r) {
      if (!r.amount && !r.prev) return '';
      var ds = r.delta > 0 ? '+' : r.delta < 0 ? '\u2212' : '';
      var cls = r.delta > 0 ? 'up' : r.delta < 0 ? 'down' : 'flat';
      return '<div class="mom-row">' +
        '<span class="mom-lbl"><i class="mom-dot" style="background:rgb(' + r.rgb + ')"></i>' + r.label + '</span>' +
        '<span class="mom-amt">' + FM.fmtGBP(r.amount) + '</span>' +
        '<span class="mom-delta ' + cls + '">' + (r.delta === 0 ? 'flat' : ds + FM.fmtGBP(Math.abs(r.delta))) + '</span>' +
        '<span class="mom-bars"><i class="mom-this" style="width:' + Math.round(r.amount / maxAmt * 100) + '%"></i><i class="mom-prev" style="width:' + Math.round(r.prev / maxAmt * 100) + '%"></i></span>' +
        '</div>';
    }).join('');
  }

  function renderSpendAck() {
    var el = $('#spendAck');
    if (!el) return;
    if (!spendAck) { el.innerHTML = ''; return; }
    el.innerHTML = '<span>' + spendAck.msg + '</span>' +
      (spendAck.undoIndex != null ? '<button class="ack-undo" id="spendUndo" type="button">Undo</button>' : '');
  }

  var BVA_MONTH = null;
  function renderMoneyBudgetVA() {
    var host = $('#bvaBars');
    if (!host) return;
    var LG = window.DaywardLedger;
    var months = [], d = new Date(TODAY + 'T00:00:00Z');
    d.setUTCDate(1);
    for (var i = 0; i < 6; i++) { months.unshift(d.toISOString().slice(0, 7)); d.setUTCMonth(d.getUTCMonth() - 1); }
    if (!BVA_MONTH || months.indexOf(BVA_MONTH) < 0) BVA_MONTH = TODAY.slice(0, 7);
    var wrap = $('#bvaMonths');
    if (wrap) {
      wrap.innerHTML = months.map(function (m) {
        return '<button class="bva-month' + (m === BVA_MONTH ? ' sel' : '') + '" type="button" data-bva-month="' + m + '" aria-pressed="' + (m === BVA_MONTH) + '">' + m.slice(5) + '/' + m.slice(2, 4) + '</button>';
      }).join('');
      if (!wrap._bvaBound) {
        wrap._bvaBound = true;
        wrap.addEventListener('click', function (ev) {
          var b = ev.target.closest('[data-bva-month]');
          if (!b) return;
          BVA_MONTH = b.getAttribute('data-bva-month');
          renderMoneyBudgetVA();
        });
      }
    }
    var entries = (state.spend || []).filter(function (e) { return e && e.amount > 0 && e.date; });
    var limits = (BGT && BGT.DEFAULT_LIMITS) || {};
    var empty = $('#bvaEmpty'), meta = $('#bvaMeta');
    if (!LG || !entries.length) {
      host.innerHTML = '';
      if (empty) empty.hidden = false;
      if (meta) meta.textContent = 'no data';
      return;
    }
    var L = LG.create();
    LG.addAccount(L, { id: 'wallet', name: 'Wallet', type: 'asset', opening: 0 });
    LG.addAccount(L, { id: 'shop', name: 'Shop', type: 'expense' });
    entries.forEach(function (e, i) {
      var c = e.cat || e.category || 'Other';
      LG.addTransaction(L, { id: 'b' + i, date: String(e.date).slice(0, 10), amount: Number(e.amount) || 0, from: 'wallet', to: 'shop', category: c, budget: c });
    });
    Object.keys(limits).forEach(function (c) { LG.setBudget(L, { category: c, month: BVA_MONTH, limit: Number(limits[c]) || 0 }); });
    entries.forEach(function (e) {
      var c = e.cat || e.category || 'Other';
      if (String(e.date).slice(0, 7) === BVA_MONTH && !(c in limits)) LG.setBudget(L, { category: c, month: BVA_MONTH, limit: 0 });
    });
    var rows = LG.budgetStatus(L, BVA_MONTH).filter(function (r) { return r.limit > 0 || r.spent > 0; })
      .sort(function (a, b) { return b.spent - a.spent; });
    if (!rows.length) {
      host.innerHTML = '';
      if (empty) empty.hidden = false;
      if (meta) meta.textContent = 'none this month';
      return;
    }
    if (empty) empty.hidden = true;
    if (meta) meta.textContent = rows.length + (rows.length === 1 ? ' category' : ' categories');
    host.innerHTML = rows.map(function (r) {
      var pct = r.limit > 0 ? Math.round(100 * r.spent / r.limit) : 100;
      var w = Math.max(2, Math.min(100, pct));
      return '<div class="bva-row"><div class="bva-top"><span class="bva-name">' + r.category + '</span><span class="bva-val' + (r.over ? ' over' : '') + '">' + FM.fmtGBP(r.spent) + ' of ' + FM.fmtGBP(r.limit) + '</span></div>' +
        '<div class="bva-track"><span class="bva-fill' + (r.over ? ' over' : '') + '" style="width:' + w + '%"></span></div></div>';
    }).join('');
  }

  function renderMoneyLedger() {
    var seriesHost = $('#nwSeries');
    if (!seriesHost) return;
    var LG = window.DaywardLedger;
    var entries = (state.spend || []).filter(function (e) { return e && e.amount > 0 && e.date; });
    var emptyNw = $('#nwEmpty'), metaNw = $('#nwMeta');
    if (!LG || !entries.length) {
      seriesHost.innerHTML = '';
      if (emptyNw) emptyNw.hidden = false;
      if (metaNw) metaNw.textContent = 'no data';
    } else {
      var L = LG.create();
      LG.addAccount(L, { id: 'wallet', name: 'Wallet', type: 'asset', opening: 0 });
      LG.addAccount(L, { id: 'spent', name: 'Spent', type: 'expense' });
      entries.forEach(function (e, i) {
        LG.addTransaction(L, { id: 's' + i, date: String(e.date).slice(0, 10), amount: Number(e.amount) || 0, from: 'wallet', to: 'spent', category: e.cat || e.category || null, budget: e.cat || e.category || null });
      });
      var end = TODAY, startD = new Date(end + 'T00:00:00Z');
      startD.setUTCDate(startD.getUTCDate() - 29);
      var series = LG.netWorthSeries(L, startD.toISOString().slice(0, 10), end);
      var vals = series.map(function (p) { return p.netWorth; });
      var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
      if (max === min) max = min + 1;
      seriesHost.innerHTML = series.map(function (p) {
        var h = Math.max(2, Math.round(100 * (p.netWorth - min) / (max - min)));
        return '<span class="nw-bar" style="height:' + h + '%" title="' + p.date + ' · ' + FM.fmtGBP(p.netWorth) + '"></span>';
      }).join('');
      if (emptyNw) emptyNw.hidden = true;
      if (metaNw) metaNw.textContent = FM.fmtGBP(vals[vals.length - 1]) + ' · 30 days';
    }
    var list = $('#billsUpcoming');
    if (!list) return;
    var up = [];
    if (LG && entries.length) {
      var byCat = {};
      entries.forEach(function (e) { var k = e.cat || e.category || 'Other'; (byCat[k] = byCat[k] || []).push(e); });
      var Lb = LG.create();
      Object.keys(byCat).forEach(function (k) {
        var rows = byCat[k], months = {};
        rows.forEach(function (r) { months[String(r.date).slice(0, 7)] = 1; });
        if (Object.keys(months).length < 2) return;
        var last = rows.map(function (r) { return String(r.date).slice(0, 10); }).sort().pop();
        var avg = rows.slice(-3).reduce(function (s, r) { return s + Number(r.amount || 0); }, 0) / Math.min(3, rows.length);
        LG.addBill(Lb, { name: k, amount: Math.round(avg * 100) / 100, schedule: 'monthly', next: last });
      });
      up = LG.upcomingBills(Lb, TODAY, 30);
    }
    var emptyB = $('#billsUpcomingEmpty'), metaB = $('#billsUpcomingMeta');
    list.innerHTML = up.map(function (b) {
      return '<li class="bill-up"><span class="bill-up-name">' + b.name + '</span><span class="bill-up-date">' + b.date + '</span><span class="bill-up-amt">' + FM.fmtGBP(b.amount) + '</span></li>';
    }).join('');
    if (emptyB) emptyB.hidden = up.length > 0;
    if (metaB) metaB.textContent = up.length ? up.length + ' due in 30 days' : 'none due';
  }

  function renderMoney() {
    if (!$('#moneyBig')) return;
    var month = TODAY.slice(0, 7);
    var monthName = FM.monthName(TODAY);
    var s = FM.summary(state.spend, DEMO.spend.budget, month, TODAY);
    var s = FM.summary(state.spend, D.spend.budget, month, TODAY);
    $('#moneyBig').textContent = FM.fmtGBP(s.total);
    $('#moneyCount').textContent = s.count + (s.count === 1 ? ' entry' : ' entries');
    if ($('#moneyMonth')) $('#moneyMonth').textContent = monthName;
    $('#moneyMeta').textContent = monthName + ' · budget ' + FM.fmtGBP(s.budget);
    $('#budgetMeta').textContent = FM.fmtGBP(s.budget) + ' a month';
    $('#moneySub').innerHTML = s.left >= 0
      ? '<b>' + FM.fmtGBP(s.left) + ' left</b> of the ' + FM.fmtGBP(s.budget) + ' budget' +
        (s.daysLeft > 0 ? ' · ' + FM.fmtGBP(s.perDay) + ' a day for ' + (s.daysLeft + 1) + ' days' : '')
      : '<b>' + FM.fmtGBP(-s.left) + ' over</b> the ' + FM.fmtGBP(s.budget) + ' budget' +
        (s.daysLeft > 0 ? ' · ' + s.daysLeft + (s.daysLeft === 1 ? ' day' : ' days') + ' to go' : '');

    var usedCats = s.categories.filter(function (c) { return c.amount > 0; });
    if ($('#moneyCatsMeta')) $('#moneyCatsMeta').textContent = usedCats.length ? usedCats.length + (usedCats.length === 1 ? ' category' : ' categories') : 'No entries';

    var stackShade = [1, .68, .5, .36, .24];
    var stack = $('#moneyStack');
    stack.innerHTML = s.categories.map(function (c, i) {
      return c.pct > 0 ? '<i style="width:' + c.pct + '%;opacity:' + stackShade[Math.min(i, stackShade.length - 1)] + '"></i>' : '';
    }).join('');
    stack.setAttribute('aria-label', 'Spending by category: ' + s.categories.map(function (c) { return c.label + ' ' + FM.fmtGBP(c.amount); }).join(', '));
    var topAmt = s.categories.reduce(function (m, c) { return c.amount > m ? c.amount : m; }, 0) || 1;
    $('#moneyKey').innerHTML = s.categories.map(function (c) {
      return '<div class="mk-row"><span class="mk-lbl">' + c.label + '</span>' +
        '<span class="mk-track"><span class="mk-fill" style="width:' + Math.round(c.amount / topAmt * 100) + '%"></span></span>' +
        '<span class="mk-amt">' + FM.fmtGBP(c.amount) + '</span></div>';
    }).join('');

    $('#budgetFill').style.width = s.barPct + '%';
    $('#budgetFill').classList.toggle('over', s.over);
    $('#budgetLeft').textContent = FM.fmtGBP(Math.abs(s.left));
    $('#budgetLeftLbl').textContent = s.over ? 'over budget' : 'left to spend';
    $('#budgetUsed').textContent = s.pct + (s.over ? '% of budget' : '% used');

    var maxM = s.merchants.length ? s.merchants[0].amount : 1;
    $('#moneyMerchants').innerHTML = s.merchants.length ? s.merchants.map(function (m, i) {
      return '<div class="m-row"><span class="m-rank">' + (i + 1) + '</span>' +
        '<span class="m-body"><span class="m-name">' + esc(m.merchant) + '</span><span class="m-sub">' + m.count + (m.count === 1 ? ' purchase' : ' purchases') + '</span>' +
        '<span class="m-track"><span class="m-fill" style="width:' + Math.round(m.amount / maxM * 100) + '%"></span></span></span>' +
        '<span class="m-amt">' + FM.fmtGBP(m.amount) + '</span></div>';
    }).join('') : '<p class="m-empty">No purchases to rank yet. They appear here once you add spend.</p>';

    renderPriceDrop();
    if ($('#addDateMeta')) $('#addDateMeta').textContent = 'Today · ' + FM.dayLabel(TODAY);
    renderSpendAck();
    renderCatChips();
    renderMoneyCompare(month);
    renderBudget();
    renderEnvelopes(month);
    renderMoneyChart(month);
  }

  function addSpend() {
    var amtEl = $('#spendAmount'), merEl = $('#spendMerchant');
    var err = FM.amountError(amtEl.value);
    if (err) {
      spendAck = { msg: esc(err), undoIndex: null };
      renderSpendAck();
      amtEl.focus();
      return;
    }
    var pence = FM.parseAmount(amtEl.value);
    var merchant = (merEl.value || '').trim().slice(0, 24) || 'Other';
    state.spend.push({
      date: TODAY,
      merchant: merchant,
      category: spendCat,
      amount: pence
    });
    save();
    amtEl.value = '';
    merEl.value = '';
    $('#spendAdd').disabled = true;
    spendAck = {
      msg: '<b>' + FM.fmtGBP(pence) + '</b> added · ' + FM.catByKey(spendCat).label + (merchant === 'Other' ? '' : ' · ' + esc(merchant)),
      undoIndex: state.spend.length - 1
    };
    playConfirm();
    renderAll();
  }

  function undoSpend() {
    if (!spendAck || spendAck.undoIndex == null) return;
    if (spendAck.undoIndex >= 0 && spendAck.undoIndex < state.spend.length) state.spend.splice(spendAck.undoIndex, 1);
    spendAck = { msg: 'Entry removed.', undoIndex: null };
    save();
    renderAll();
  }

  (function initSpend() {
    var cats = document.getElementById('spendCats');
    if (cats) cats.addEventListener('click', function (ev) {
      var b = ev.target.closest('.cat-chip');
      if (!b) return;
      spendCat = b.getAttribute('data-cat');
      renderCatChips();
    });
    var add = document.getElementById('spendAdd');
    if (add) add.addEventListener('click', addSpend);
    var ack = document.getElementById('spendAck');
    if (ack) ack.addEventListener('click', function (ev) {
      if (ev.target.closest('#spendUndo')) undoSpend();
    });
    var amt = document.getElementById('spendAmount');
    if (amt) {
      amt.addEventListener('input', function () { var b = document.getElementById('spendAdd'); if (b) b.disabled = FM.parseAmount(this.value) == null; });
      amt.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') addSpend(); });
    }
    var mer = document.getElementById('spendMerchant');
    if (mer) mer.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') addSpend(); });
  })();

  (function initPriceDrop() {
    var list = document.getElementById('pdList');
    if (list) {
      list.addEventListener('click', function (ev) {
        var b = ev.target.closest('.pd-copy');
        if (!b) return;
        var id = b.getAttribute('data-id');
        var row = (state.pricedrops || []).filter(function (p) { return p.id === id; })[0];
        var text = row ? PD.claimText(row, TODAY) : '';
        if (!text) return;
        copyText(text).then(function (ok) {
          b.textContent = ok ? 'Copied' : 'Copy failed';
          b.classList.add('done');
          setTimeout(function () { if (b.isConnected) { b.textContent = 'Copy claim'; b.classList.remove('done'); } }, 1800);
        });
      });
      list.addEventListener('change', function (ev) {
        var inp = ev.target.closest('.pd-now');
        if (!inp) return;
        var pence = FM.parseAmount(inp.value);
        if (pence == null) { inp.classList.add('bad'); return; }
        state.pricedrops = PD.setNow(state.pricedrops, inp.getAttribute('data-id'), pence);
        save();
        renderMoney();
      });
    }
    var add = document.getElementById('pdAdd');
    if (!add) return;
    var paid = document.getElementById('pdPaid');
    var nowEl = document.getElementById('pdNow');
    var mer = document.getElementById('pdMerchant');
    var item = document.getElementById('pdItem');
    function syncAdd() {
      add.disabled = FM.parseAmount(paid.value) == null || (nowEl.value.trim() !== '' && FM.parseAmount(nowEl.value) == null);
    }
    paid.addEventListener('input', syncAdd);
    nowEl.addEventListener('input', syncAdd);
    add.addEventListener('click', function () {
      var p = FM.parseAmount(paid.value);
      if (p == null) return;
      var n = nowEl.value.trim() === '' ? p : FM.parseAmount(nowEl.value);
      if (n == null) return;
      state.pricedrops = PD.addEntry(state.pricedrops, {
        merchant: (mer.value || '').trim() || 'Shop',
        item: (item.value || '').trim() || 'Purchase',
        paid: p,
        now: n,
        date: TODAY
      }, TODAY);
      save();
      paid.value = ''; nowEl.value = ''; mer.value = ''; item.value = '';
      add.disabled = true;
      renderMoney();
    });
    [paid, nowEl].forEach(function (el) {
      el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') add.click(); });
    });
  })();


  function briefNextTab(d) {
    for (var i = 0; i < BRIEF_ORDER.length; i++) {
      if (!briefDone(d, BRIEF_ORDER[i][0])) return { tab: BRIEF_ORDER[i][1], label: BRIEF_ORDER[i][2] };
    }
    return { tab: d.m.route.tab, label: d.m.route.label };
  }


  function briefDone(d, key) {
    if (key === 'move') return d.moveDone;
    if (key === 'suppsAM') return d.suppsAM;
    if (key === 'screen') return state.screenLogged;
    if (key === 'study') return d.studyDone;
    if (key === 'suppsPM') return d.suppsPM;
    return d.sleepDone;
  }


  /* ---------- Why this number: one explanation sheet for every anchor ---------- */
  function whyBtn(key, label) {
    return '<button type="button" class="why-btn" data-why-open="' + key + '" aria-label="Why this number? ' + label + '" aria-haspopup="dialog" aria-controls="whySheet"><span aria-hidden="true">?</span></button>';
  }

  var whyLastFocus = null;

  function whyCtx() {
    var d = derive(), m = d.m;
    var energyInput = {
      sleepMin: TODAY_DATA.sleepMin, volumeKg: d.volumeToday, avgVolumeKg: AVG_VOLUME7,
      screenMin: state.screenTodayMin, screenCapMin: m.capMin,
      suppsTaken: state.supps.filter(Boolean).length, suppsTotal: DEMO.supps.length
    };
    var eb = E.bank(energyInput);
    var taken = [], missed = [];
    DEMO.supps.forEach(function (sup, i) {
      var nm = (sup && sup.name) || String(sup);
      (state.supps[i] ? taken : missed).push(nm);
    });
    var food = F.planFor(TODAY, state.foodVariant, state.foodFridge);
    var sc = sleepScore();
    var ret = S.retention(state.reviewLog);
    var allCards = S.allCards(state.decks);
    var dueQ = S.dueQueue(state.decks, TODAY);
    var ends = RV.listReviewEnds(HISTORY, TODAY, 8);
    var ridx = clamp(state.reviewIndex || 0, 0, Math.max(0, ends.length - 1));
    var rv = ends.length ? RV.buildReview(HISTORY, ends[ridx]) : null;
    var ms = FM.summary(state.spend, DEMO.spend.budget, TODAY.slice(0, 7), TODAY);
    var tot = calTotals(CAL_MONTH);
    var yr = M.summary(HISTORY, 30);
    var avg7 = Math.round(LAST7.reduce(function (s, day) { return s + day.sleepMin; }, 0) / LAST7.length);
    var lightAvg = Math.round(LAST7.reduce(function (s, day) { return s + day.lightMin; }, 0) / LAST7.length);
    var hours = ((state.sleepPlan.wakeMin - state.sleepPlan.bedtimeMin) % 1440 + 1440) % 1440 || 1440;
    var moonPct = Math.round(clamp((hours - 240) / 300, 0.08, 1) * 100);
    var target = testTargets();
    var sess = (runner && runner.summary) ? runner.summary : null;
    var ws = wrappedStats();
    var band = M.bandFor(TODAY_DATA.mood);
    return {
      energy: eb.score,
      energyParts: eb.parts.map(function (p) { return { label: p.label, value: p.value }; }),
      sleepMin: TODAY_DATA.sleepMin, screenMin: state.screenTodayMin, screenCapMin: m.capMin,
      suppsTaken: taken.length, suppsTotal: DEMO.supps.length,
      waterMl: state.water[6], waterTarget: W.TARGET, waterLabel: W.leftLabel(state.water[6], W.TARGET),
      kcal: food.totals.kcal, protein: food.totals.protein,
      meals: food.meals.map(function (x) { return { name: x.name, kcal: x.kcal }; }),
      variantLabel: 'Plan ' + (state.foodVariant + 1),
      exercises: DEMO.exercises.map(function (ex, i) { return { name: ex.name, sets: ex.sets, reps: ex.reps, weightKg: ex.weightKg, perHand: ex.perHand, done: !!state.exercises[i] }; }),
      sessions: d.sessions, moveVolume: d.weekVolume,
      testDays: Math.max(0, daysUntilTest(state.testDay.date)), testDate: fmtTestDate(state.testDay.date),
      targets: 3, best: target.benchKg + ' kg bench',
      capMin: m.capMin, capLabel: m.capLabel, pickups: 41, dateLabel: 'Tue 29 Dec',
      bedtimeMin: TODAY_DATA.bedtimeMin, wakeMin: TODAY_DATA.wakeMin, wakeups: TODAY_DATA.wakeups, avg7: avg7,
      score: sc.score, scoreParts: sc.parts,
      lightMin: TODAY_DATA.lightMin, targetMin: DEMO.LIGHT_BEFORE10_MIN, lightAvg: lightAvg,
      planHours: hours, bedMin: state.sleepPlan.bedtimeMin, wakePlanMin: state.sleepPlan.wakeMin, moonPct: moonPct,
      taken: taken, missed: missed, total: DEMO.supps.length,
      due: dueQ.length + studyExtra().length, queue: dueQ.length, extra: studyExtra().length,
      decks: state.decks.length, cards: allCards.length,
      recall: ret ? { pct: ret.pct, reviews: ret.reviews } : null,
      lead: rv && rv.lead ? rv.lead.big : '', range: rv && rv.range ? rv.range.label : '',
      target: rv && rv.target ? rv.target.headline : '',
      avg: yr.avg, yearAvg: yr.yearAvg, today: TODAY_DATA.mood, todayBand: band ? band.label : '',
      high: yr.high, low: yr.low,
      month: CAL.monthName(CAL_MONTH), logged: tot.logged, days: tot.days, daysSoFar: tot.days, perfect: tot.perfect,
      totalLabel: FM.fmtGBP(ms.total), count: ms.count, budgetLabel: FM.fmtGBP(ms.budget),
      leftLabel: ms.left >= 0 ? FM.fmtGBP(ms.left) + ' left' : FM.fmtGBP(-ms.left) + ' over',
      daysLeft: ms.daysLeft, monthName: 'December',
      wrappedIndex: wrapIndex, wrappedStats: ws,
      session: sess ? {
        volumeKg: sess.rec.volumeKg, minutes: Math.max(1, Math.round((sess.rec.seconds || 0) / 60)),
        sets: sess.rec.sets != null ? sess.rec.sets : sess.totals.sets,
        exercises: sess.rec.exercises || [],
        bestE1rm: sess.totals.bestE1rm, bestE1rmName: sess.totals.bestE1rmName
      } : { volumeKg: d.volumeToday }
    };
  }

  function ensureWhySheet() {
    if ($('#whySheet')) return;
    var el = document.createElement('div');
    el.className = 'why-sheet';
    el.id = 'whySheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'whyTitle');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<button type="button" class="why-scrim" id="whyScrim" tabindex="-1" aria-label="Close explanation"></button>' +
      '<div class="why-panel" role="document">' +
        '<span class="why-grip" aria-hidden="true"></span>' +
        '<div class="why-head">' +
          '<div class="why-head-main"><span class="why-kicker" id="whyKicker"></span><h2 class="why-title" id="whyTitle"></h2></div>' +
          '<button type="button" class="why-close" id="whyClose" aria-label="Close explanation"><svg class="ic" aria-hidden="true"><use href="#i-close"/></svg></button>' +
        '</div>' +
        '<div class="why-value" id="whyValue"></div>' +
        '<p class="why-what" id="whyWhat"></p>' +
        '<div class="why-block"><h3 class="why-h">How it\u2019s worked out</h3><p class="why-how" id="whyHow"></p></div>' +
        '<div class="why-block" id="whyInputsBlock"><h3 class="why-h">Your inputs</h3><ul class="why-inputs" id="whyInputs"></ul></div>' +
        '<p class="why-note" id="whyNote"></p>' +
      '</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (ev) {
      if (ev.target.closest && (ev.target.closest('#whyScrim') || ev.target.closest('#whyClose'))) closeWhy();
    });
  }

  function whyTick() {
    if (!soundOn()) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    playTick(ctx, ctx.currentTime + 0.01, 1320);
  }

  function openWhy(key) {
    if (!window.DaywardWhy) return;
    var d = window.DaywardWhy.explain(key, whyCtx());
    if (!d) return;
    ensureWhySheet();
    var el = $('#whySheet');
    whyLastFocus = document.activeElement;
    $('#whyKicker').textContent = d.kicker;
    $('#whyTitle').textContent = d.title;
    $('#whyValue').textContent = d.value;
    $('#whyWhat').textContent = d.what;
    $('#whyHow').textContent = d.how;
    var list = $('#whyInputs');
    list.innerHTML = '';
    d.inputs.forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'why-input';
      var k = document.createElement('span'); k.className = 'why-k'; k.textContent = item.label;
      var v = document.createElement('span'); v.className = 'why-v'; v.textContent = item.value;
      li.appendChild(k); li.appendChild(v); list.appendChild(li);
    });
    var block = $('#whyInputsBlock');
    if (block) block.hidden = !d.inputs.length;
    var note = $('#whyNote');
    note.textContent = d.note || '';
    note.hidden = !d.note;
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    var panel = el.querySelector('.why-panel');
    if (panel) panel.scrollTop = 0;
    var close = $('#whyClose');
    if (close) close.focus();
    whyTick();
  }

  function closeWhy() {
    var el = $('#whySheet');
    if (!el || !el.classList.contains('open')) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    var target = whyLastFocus && document.contains(whyLastFocus) ? whyLastFocus : null;
    whyLastFocus = null;
    if (target) target.focus();
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-why-open]') : null;
    if (b) { ev.preventDefault(); openWhy(b.getAttribute('data-why-open')); }
  });

  document.addEventListener('keydown', function (ev) {
    var el = $('#whySheet');
    if (!el || !el.classList.contains('open')) return;
    if (ev.key === 'Escape') { ev.preventDefault(); closeWhy(); return; }
    if (ev.key !== 'Tab') return;
    var f = el.querySelectorAll('button:not([tabindex="-1"]), [href], input, select, textarea');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  });

  function setWhy(name, html) {
    var el = document.getElementById('why-' + name);
    if (el) el.innerHTML = html;
  }

  function toggleWhy(btn) {
    var el = document.getElementById('why-' + btn.getAttribute('data-why'));
    if (!el) return;
    var open = el.hasAttribute('hidden');
    if (open) el.removeAttribute('hidden'); else el.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function applyStationTemp() {
    $$('.station').forEach(function (st) {
      if (!state.dayTemp) {
        st.style.removeProperty('--c');
        st.style.removeProperty('--crgb');
        st.removeAttribute('data-temp');
        return;
      }
      var timeEl = $('[data-f="time"]', st);
      var hour = ST.hourOf(timeEl ? timeEl.textContent : '12:00');
      var a = ST.accentFor(st.getAttribute('data-area'), hour);
      st.style.setProperty('--crgb', a.rgb.join(','));
      st.style.setProperty('--c', 'rgb(' + a.rgb.join(',') + ')');
      st.setAttribute('data-temp', a.warm ? 'warm' : 'cool');
    });
  }

  function todayRest() {
    for (var i = 0; i < state.rests.length; i++) if (state.rests[i].date === TODAY) return state.rests[i];
    return null;
  }

  function setRest(reason) {
    state.rests = state.rests.filter(function (r) { return r.date !== TODAY; });
    state.rests.push({ date: TODAY, reason: reason });
    restPickOpen = false;
    save();
    renderAll();
  }

  function clearRest() {
    state.rests = state.rests.filter(function (r) { return r.date !== TODAY; });
    restPickOpen = false;
    save();
    renderAll();
  }


  function fmtHoursLabel(mins) {
    var h = mins / 60;
    return (h === Math.round(h) ? String(h) : h.toFixed(1)) + 'h';
  }

  var REC_SAMPLE = {
    hrv: [58, 60, 55, 59, 61, 57, 62],
    rhr: [54, 53, 55, 52, 53, 54, 52],
    hrvMs: 62,
    restingHr: 52,
    device: { name: 'Helio strap', connected: true, battery: 78 },
    sessions: [{ minutes: 45, avgHr: 135 }]
  };

  function renderRecovery() {
    var RC = window.DaywardRecovery;
    var big = $('#recBig');
    if (!RC || !big) return;
    var rec = state.sample ? RC.recovery({
      hrvMs: REC_SAMPLE.hrvMs,
      hrvBase: RC.baseline(REC_SAMPLE.hrv, 7),
      restingHr: REC_SAMPLE.restingHr,
      restingHrBase: RC.baseline(REC_SAMPLE.rhr, 7),
      sleepScore: sleepScore().score
    }) : null;
    if (!rec) {
      big.textContent = '\u2014';
      $('#recBand').textContent = '';
      $('#recParts').innerHTML = '';
      $('#recBasis').textContent = 'No HRV, resting HR or sleep yet \u00b7 connect a device to score recovery';
      $('#devLine').textContent = RC.deviceLine(null).text;
      if ($('#recLoad')) $('#recLoad').textContent = '';
      renderRecoveryTrend();
      return;
    }
    big.textContent = String(rec.score);
    $('#recBand').textContent = rec.band;
    $('#recParts').innerHTML = rec.parts.map(function (p) {
      return '<div class="score-line"><span>' + p.label + '</span><span class="track"><span class="fill" style="width:' + p.value + '%;display:block"></span></span><b>' + p.value + '</b></div>';
    }).join('');
    $('#recBasis').textContent = rec.basis + ' \u00b7 ' + REC_SAMPLE.sessions.length + ' session logged';
    $('#devLine').textContent = RC.deviceLine(REC_SAMPLE.device).text;
    var stL = RC.strain(REC_SAMPLE.sessions.map(function (x) { return { minutes: x.minutes, avgHr: x.avgHr, restHr: REC_SAMPLE.restingHr, maxHr: 190 }; }));
    if ($('#recLoad')) $('#recLoad').textContent = 'Strain today ' + stL.strain.toFixed(1) + ' / 21 \u00b7 ' + stL.band;
    renderRecoveryTrend();
  }

  function renderRecoveryTrend() {
    var RC = window.DaywardRecovery;
    var el = $('#recSeries'), why = $('#recTrend');
    if (!RC || !el || !why) return;
    var log = state.recLog || {};
    var dates = Object.keys(log).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k) && log[k]; }).sort();
    var hrvVals = dates.map(function (d) { return log[d].hrvMs; }).filter(Number.isFinite);
    var rhrVals = dates.map(function (d) { return log[d].restingHr; }).filter(Number.isFinite);
    var hrvBase = RC.baseline(hrvVals, 7), rhrBase = RC.baseline(rhrVals, 7);
    var points = [];
    for (var i = 6; i >= 0; i--) {
      var iso = CAL.addDays(TODAY, -i);
      var e = log[iso];
      if (!e) continue;
      var rec = RC.recovery({ hrvMs: e.hrvMs, hrvBase: hrvBase, restingHr: e.restingHr, restingHrBase: rhrBase });
      if (rec) points.push({ date: iso, score: rec.score });
    }
    if (points.length < 3) {
      el.innerHTML = '';
      why.textContent = 'Recovery trend needs 3 days of HRV or resting HR \u00b7 ' + points.length + ' so far';
      return;
    }
    el.innerHTML = points.map(function (p) {
      return '<i style="height:' + Math.max(6, Math.round(p.score)) + '%"' + (p.date === TODAY ? ' class="today"' : '') + '></i>';
    }).join('');
    var tr = RC.trend(points);
    why.textContent = tr ? (tr.text + ' \u00b7 ' + points[points.length - 1].score + '% today') : '';
  }

  function renderStrain() {
    var RC = window.DaywardRecovery;
    var big = $('#strainBig');
    if (!RC || !big) return;
    var todays = (state.sessions || []).filter(function (s) { return s && s.date === TODAY; });
    var mins = todays.reduce(function (n, s) {
      var sec = Number(s.seconds);
      if (Number.isFinite(sec) && sec > 0) return n + Math.max(1, Math.round(sec / 60));
      if (s.startedAt && s.finishedAt && s.finishedAt > s.startedAt) return n + Math.max(1, Math.round((s.finishedAt - s.startedAt) / 60000));
      return n;
    }, 0);
    if (!mins) {
      big.textContent = '—';
      $('#strainBand').textContent = '';
      $('#strainBasis').textContent = 'No sessions logged today · finish a Move session to score strain';
      return;
    }
    var st = RC.strainFromMinutes(mins);
    big.textContent = st.strain.toFixed(1);
    $('#strainBand').textContent = st.band;
    $('#strainBasis').textContent = 'TRIMP ' + st.load + ' · computed from ' + todays.length + (todays.length === 1 ? ' session' : ' sessions') + ' · ' + mins + ' min at assumed moderate effort';
  }

  function renderWhatIf() {
    var root = document.getElementById('whatIf');
    var WI = window.DaywardWhatIf;
    if (!root || !WI) return;
    var sleep = +document.getElementById('wiSleep').value;
    var cap = +document.getElementById('wiScreen').value;
    var mornings = +document.getElementById('wiMorning').value;
    var r = WI.simulate(HISTORY, { sleepMin: sleep, screenCapMin: cap, morningDays: mornings });
    var se = WI.screenEffect(HISTORY, cap);
    document.getElementById('wiSleepVal').textContent = sleep ? '+' + sleep + 'm' : 'off';
    document.getElementById('wiScreenVal').textContent = fmtHoursLabel(cap);
    document.getElementById('wiMorningVal').textContent = mornings + (mornings === 1 ? ' day/wk' : ' days/wk');
    document.getElementById('wiMood').textContent = (r.mood >= 0 ? '+' : '−') + Math.abs(r.mood).toFixed(1);
    document.getElementById('wiSleepOut').textContent = (r.sleepMin >= 0 ? '+' : '−') + fmtMin(Math.abs(r.sleepMin));
    var note = HISTORY.length + ' days';
    if (se.ok) note += ' · ' + se.nights + ' under ' + fmtHoursLabel(cap);
    else note += ' · only ' + se.nights + ' under ' + fmtHoursLabel(cap) + ' — not enough to say';
    note += ' · observational, not causal';
    document.getElementById('wiNote').textContent = note;
  }
  ['wiSleep', 'wiScreen', 'wiMorning'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', renderWhatIf);
  });

  var FOOD_PANE = 'week';
  var foodWeekCache = [];

  function renderEaten() {
    var top = F.topCooked(state.foodCooked, 3);
    var eat = '<div class="fc-eaten-head"><span class="sec-label">Recipes I ate most</span></div>';
    if (top.length) {
      eat += '<ol class="fc-eaten-list">';
      top.forEach(function (r, i) {
        eat += '<li><span class="fc-rank">' + (i + 1) + '</span><span class="fc-eaten-name">' + r.name + '</span><span class="fc-eaten-count">' + r.count + '×</span></li>';
      });
      eat += '</ol>';
    } else {
      eat += '<p class="fc-eaten-empty">Nothing cooked yet — tap a meal to start its timer.</p>';
    }
    $('#foodEaten').innerHTML = eat;
  }

  function logCooked(id) {
    if (!id) return;
    state.foodCooked = F.bumpCooked(state.foodCooked, id);
    save();
    renderFood();
  }

  function openCookMeal(m) {
    if (!m) return;
    if (cook.timer) { clearInterval(cook.timer); cook.timer = null; }
    cook.meal = m;
    cook.plan = { meals: [m] };
    cook.idx = 0;
    cook.total = m.minutes * 60;
    cook.left = cook.total;
    cook.running = false;
    cook.step = 0;
    $('#cookKicker').textContent = m.label + ' · ' + m.clock;
    $('#cookName').textContent = m.name;
    $('#cookMeta').textContent = m.kcal + ' kcal · ' + m.protein + ' g protein · ' + m.minutes + ' min';
    var cs = $('#cookSeason');
    if (!cs) {
      var meta = $('#cookMeta');
      if (meta && meta.parentNode) {
        cs = document.createElement('p');
        cs.id = 'cookSeason';
        cs.className = 'cook-season';
        meta.parentNode.insertBefore(cs, meta.nextSibling);
      }
    }
    if (cs) cs.textContent = F.seasonNote(m.id, TODAY).note;
    renderCook();
    var ck = $('#cook');
    ck.classList.add('open');
    ck.setAttribute('aria-hidden', 'false');
    $('#cookClose').focus();
  }

  var FOOD_PANE = 'week';
  var foodWeekCache = null;

  function foodGroceryCard(t) {
    var g = state.foodGrocery || { budget: F.GROCERY_WEEK, spends: [] };
    var ws = F.weekStartOf(TODAY);
    var b = F.groceryBudget(g.spends, g.budget, ws);
    var M = window.DaywardMoney;
    var fmt = M && M.fmtGBP ? M.fmtGBP : function (p) { return '£' + (Math.round(p) / 100).toFixed(2); };
    var planned = Math.round(t.cost * 100);
    var big = $('#foodBig');
    if (big) big.textContent = fmt(Math.abs(b.left));
    var unit = $('#foodBigUnit');
    if (unit) unit.textContent = b.over ? 'over budget' : 'left this week';
    var sub = $('#foodGrocerySub');
    if (sub) sub.innerHTML = '<b>' + fmt(b.spent) + '</b> spent of ' + fmt(b.budget) + ' · plan ' + fmt(planned);
    var meta = $('#foodGroceryMeta');
    if (meta) meta.textContent = fmt(b.budget) + ' a week';
    var pct = b.budget ? Math.min(100, Math.round((b.spent / b.budget) * 100)) : 0;
    var diff = b.budget - planned;
    var planLine = diff >= 0
      ? 'The plan costs ' + fmt(planned) + ', leaving ' + fmt(diff) + ' of the budget.'
      : 'The plan costs ' + fmt(planned) + ', ' + fmt(-diff) + ' over the budget.';
    var weekEnd = F.isoShift(ws, 6);
    var list = (g.spends || []).filter(function (s) { return s && s.date >= ws && s.date <= weekEnd; })
      .sort(function (a, c) { return a.date < c.date ? 1 : a.date > c.date ? -1 : 0; });
    var html = '<div class="card fg-card">' +
      '<div class="card-head"><span class="card-title">Grocery budget</span>' +
      '<label class="fg-budget"><span>£</span><input id="foodGroceryBudget" type="number" inputmode="decimal" min="1" max="1000" step="1" aria-label="Weekly grocery budget in pounds" value="' + (b.budget / 100) + '"><span>a week</span></label></div>' +
      '<div class="fg-bar' + (b.over ? ' over' : '') + '" role="img" aria-label="' + fmt(b.spent) + ' spent of ' + fmt(b.budget) + '"><i style="width:' + pct + '%"></i></div>' +
      '<div class="cap-scale"><span>£0</span><span>' + (b.over ? 'over by ' + fmt(-b.left) : fmt(b.left) + ' left') + '</span><span>' + fmt(b.budget) + '</span></div>' +
      '<p class="fg-plan">' + planLine + '</p>' +
      '<form class="fg-form" id="foodGroceryForm" novalidate>' +
        '<input class="fg-in" id="foodGroceryAmount" type="text" inputmode="decimal" placeholder="£0.00" aria-label="Amount in pounds" autocomplete="off">' +
        '<input class="fg-in" id="foodGroceryNote" type="text" maxlength="40" placeholder="Shop or note" aria-label="Shop or note" autocomplete="off">' +
        '<input class="fg-in fg-date" id="foodGroceryDate" type="date" value="' + TODAY + '" aria-label="Date">' +
        '<button type="submit" class="fg-add">Add spend</button>' +
      '</form>';
    if (list.length) {
      html += '<ul class="fg-list" id="foodGroceryList">';
      list.forEach(function (s) {
        var d = new Date(s.date + 'T12:00:00Z');
        html += '<li><span class="fg-day">' + DAY_NAMES[d.getUTCDay()] + ' ' + d.getUTCDate() + '</span>' +
          '<span class="fg-note">' + esc(s.note || 'Groceries') + '</span>' +
          '<span class="fg-sum">' + fmt(s.amount) + '</span>' +
          '<button type="button" class="fg-del" data-gdel="' + esc(s.id) + '" aria-label="Remove spend">×</button></li>';
      });
      html += '</ul>';
    } else {
      html += '<p class="fg-empty">No groceries logged this week yet.</p>';
    }
    return html + '</div>';
  }

  var FL = window.DaywardFoodLoop;

  /* ---------- nutrition: quick log, supplements, weight ---------- */
  function openNutrition() {
    if (!NU) return;
    renderNutrition();
    var sh = $('#nutritionSheet');
    if (sh) { sh.classList.add('open'); sh.setAttribute('aria-hidden', 'false'); }
    var c = $('#nutritionClose');
    if (c) c.focus();
  }

  function closeNutrition() {
    var sh = $('#nutritionSheet');
    if (!sh || !sh.classList.contains('open')) return;
    sh.classList.remove('open');
    sh.setAttribute('aria-hidden', 'true');
  }

  function nEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function renderNutrition() {
    var el = $('#nutritionBody');
    if (!el || !NU) return;
    var tg = state.targets || {};
    var t = NU.totals(state.ntLog || [], TODAY);
    var vs = NU.vsTargets(t, tg);
    var html = '<div class="nt-nums"><span class="nt-num"><b>' + t.kcal + '</b><em>kcal · ' + vs.kcalPct + '%</em></span>' +
      '<span class="nt-num"><b>' + t.p + '</b><em>g protein · ' + vs.pPct + '%</em></span>' +
      '<span class="nt-num"><b>' + t.count + '</b><em>' + (t.count === 1 ? 'entry' : 'entries') + '</em></span></div>' +
      '<div class="nt-bar" role="img" aria-label="Calories ' + vs.kcalPct + ' percent of target"><i style="width:' + Math.min(100, vs.kcalPct) + '%"></i></div>';

    html += '<form class="bc-form nt-form" id="ntLogForm" autocomplete="off">' +
      '<input class="bc-input" id="ntFood" type="text" list="ntFoods" placeholder="Oats" aria-label="Food" maxlength="40">' +
      '<datalist id="ntFoods">' + NU.FOODS.map(function (f) { return '<option value="' + nEsc(f.name) + '"></option>'; }).join('') + '</datalist>' +
      '<input class="bc-input nt-amt" id="ntAmount" type="number" min="0" max="5000" step="1" value="100" aria-label="Amount">' +
      '<select class="bc-input nt-unit" id="ntUnit" aria-label="Unit"><option value="g">g</option><option value="oz">oz</option><option value="serving">serving</option></select>' +
      '<button class="bc-go" type="submit">Log</button></form>' +
      '<p class="bc-hint" id="ntHint">46 foods in the local table · grams, ounces or a serving. <span id="ntLogList"></span></p>';

    var today = (state.ntLog || []).filter(function (e) { return e && e.date === TODAY; });
    html += today.length ? '<ul class="nt-list">' + today.slice(-6).reverse().map(function (e) {
      return '<li class="nt-row"><span class="nt-name">' + nEsc(e.name) + '</span><span class="nt-meta">' + e.grams + ' g · ' + e.kcal + ' kcal</span></li>';
    }).join('') + '</ul>' : '<p class="bc-hint">Nothing logged today yet.</p>';

    html += '<div class="nt-sect"><span class="cook-kicker">Supplements</span></div><ul class="nt-list">' + NU.SUPPLEMENTS.map(function (s) {
      var st = NU.suppStreak(state.suppLog || [], s.name, TODAY);
      return '<li class="nt-row"><span class="nt-name">' + nEsc(s.name) + '</span><span class="nt-meta">' + nEsc(s.dose) + ' · ' + st + 'd streak</span>' +
        '<button type="button" class="fg-add" data-supp="' + nEsc(s.name) + '" data-dose="' + nEsc(s.dose) + '">Take</button></li>';
    }).join('') + '</ul>';

    var tr = NU.weightTrend(state.weights || []);
    html += '<div class="nt-sect"><span class="cook-kicker">Weight</span></div>' +
      '<form class="bc-form" id="ntWeightForm" autocomplete="off"><input class="bc-input nt-amt" id="ntWeight" type="number" min="20" max="400" step="0.1" value="' + (tr.latest !== null ? tr.latest : '') + '" aria-label="Weight in kg">' +
      '<button class="bc-go" type="submit">Log kg</button></form>' +
      (tr.latest !== null ? '<p class="bc-hint">' + tr.latest + ' kg · 7-day average ' + tr.avg7 + ' kg' + (tr.change30 !== null ? ' · ' + (tr.change30 > 0 ? '+' : '') + tr.change30 + ' kg vs last month' : '') + '</p>' : '<p class="bc-hint">No weigh-ins yet — one number a week shows a trend.</p>');

    el.innerHTML = html;
  }

  function nutritionSubmit(ev) {
    if (ev.target.id === 'ntLogForm') {
      ev.preventDefault();
      var q = (($('#ntFood') || {}).value || '').trim();
      var f = NU.search(q)[0];
      if (!f) { var hint = $('#ntHint'); if (hint) hint.textContent = 'No match in the local table — try oats, chicken, milk…'; return; }
      state.ntLog = NU.addLog(state.ntLog || [], f.id, ($('#ntAmount') || {}).value, ($('#ntUnit') || {}).value, TODAY);
      save();
      renderNutrition();
    } else if (ev.target.id === 'ntWeightForm') {
      ev.preventDefault();
      state.weights = NU.addWeight(state.weights || [], ($('#ntWeight') || {}).value, TODAY);
      save();
      renderNutrition();
    }
  }

  function kitchenState() {
    if (!state.foodLoop || typeof state.foodLoop !== 'object') state.foodLoop = { targets: FL.cleanTargets(), pantry: [], receipts: [], cookLog: [], waste: [] };
    var k = state.foodLoop;
    if (!Array.isArray(k.pantry)) k.pantry = [];
    if (!Array.isArray(k.receipts)) k.receipts = [];
    if (!Array.isArray(k.cookLog)) k.cookLog = [];
    if (!Array.isArray(k.waste)) k.waste = [];
    k.targets = FL.cleanTargets(k.targets);
    return k;
  }

  function renderKitchenLoop() {
    var pane = $('#fpane-shop');
    if (!pane || !FL) return;
    var old = $('#kitchenLoop'); if (old) old.parentNode.removeChild(old);
    var k = kitchenState();
    var ws = FL.weekStartOf(TODAY);
    var spend = FL.spendThisWeek(k.receipts, ws);
    var b = FL.budgetStatus(spend, k.targets.budget);
    var soon = FL.expiringSoon(k.pantry, TODAY, 3);
    var w = FL.wasteThisWeek(k.waste, ws);
    var hint = FL.wasteHint(k.waste);
    var days = F.planWeek(TODAY, state.foodVariant + state.foodWeekShift, state.foodFridge ? state.foodPantry : false);
    var meals = [];
    days.forEach(function (d) { d.meals.forEach(function (m) { meals.push(m); }); });
    var shop = FL.shoppingFromPlan(meals, k.pantry);
    var html = '<div class="card kitchen-loop" id="kitchenLoop">' +
      '<div class="card-head"><span class="card-title">Kitchen loop</span><span class="card-meta">' + (b.over ? '£' + ((b.spent - b.budget) / 100).toFixed(2) + ' over' : '£' + (b.left / 100).toFixed(2) + ' left') + '</span></div>' +
      '<div class="fg-bar' + (b.over ? ' over' : '') + '"><i style="width:' + b.pct + '%"></i></div>' +
      '<p class="fg-plan">£' + (spend / 100).toFixed(2) + ' spent of £' + (b.budget / 100).toFixed(2) + ' · ' + shop.count + ' to buy · ' + w.count + ' wasted</p>';
    if (soon.length) html += '<p class="fg-plan">Use soon: ' + soon.map(function (x) { return esc(x.name); }).join(', ') + '</p>';
    if (hint) html += '<p class="fg-plan">You throw away ' + esc(hint.name) + ' most (' + hint.count + '×).</p>';
    html += '<form class="fg-form" id="kitchenReceiptForm" novalidate>' +
      '<input class="fg-in" id="kitchenReceiptTotal" type="text" inputmode="decimal" placeholder="£0.00" aria-label="Receipt total in pounds">' +
      '<input class="fg-in" id="kitchenReceiptStore" type="text" maxlength="40" placeholder="Shop" aria-label="Shop name">' +
      '<input class="fg-in fg-date" id="kitchenReceiptDate" type="date" value="' + TODAY + '" aria-label="Receipt date">' +
      '<button type="submit" class="fg-add">Log a shop</button></form>' +
      '<form class="fg-form" id="kitchenWasteForm" novalidate>' +
      '<input class="fg-in" id="kitchenWasteName" type="text" maxlength="40" placeholder="Item" aria-label="Wasted item">' +
      '<input class="fg-in" id="kitchenWasteCost" type="text" inputmode="decimal" placeholder="£ cost" aria-label="Wasted item cost">' +
      '<button type="submit" class="fg-add">Log waste</button></form>' +
      '<form class="fg-form" id="kitchenPantryForm" novalidate>' +
      '<input class="fg-in" id="kitchenPantryName" type="text" maxlength="40" placeholder="In the pantry" aria-label="Pantry item">' +
      '<input class="fg-in fg-date" id="kitchenPantryExpires" type="date" aria-label="Use by">' +
      '<button type="submit" class="fg-add">Add to pantry</button></form>' +
      '</div>';
    pane.insertAdjacentHTML('afterend', html);
  }

  function renderFoodScreen() {
    FOOD_PANE = FOOD_PANE || 'week';
    renderFoodWeek();
    renderFoodRecipes();
    renderFoodShop();
    $$('.fseg-btn').forEach(function (b) {
      var on = b.getAttribute('data-fpane') === FOOD_PANE;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['week', 'recipes', 'shop'].forEach(function (p) {
      var el = $('#fpane-' + p);
      if (el) el.hidden = p !== FOOD_PANE;
    });
  }

  function renderFoodWeek() {
    var days = F.planWeek(TODAY, state.foodVariant + state.foodWeekShift, state.foodFridge ? state.foodPantry : false);
    foodWeekCache = days;
    var t = F.weekTotals(days);
    $('#foodWeekMeta').textContent = t.avgKcal + ' kcal avg';
    var headNum = $('#foodHeadNum'); if (headNum) headNum.textContent = String(days[0].meals.length);
    var headBudget = $('#foodHeadBudget'); if (headBudget) headBudget.textContent = '£' + t.avgCost.toFixed(2);
    var html = foodGroceryCard(t) + '<div class="fstat">' +
      '<div class="fstat-cell"><b>' + t.avgKcal + '</b><span>kcal a day</span></div>' +
      '<div class="fstat-cell"><b>' + t.avgProtein + 'g</b><span>protein a day</span></div>' +
      '<div class="fstat-cell"><b>£' + t.avgCost.toFixed(2) + '</b><span>a day · £' + F.DAILY.budget + ' budget</span></div>' +
      '</div>' +
      '<div class="fbar" aria-hidden="true"><i style="width:' + Math.min(100, Math.round((t.avgCost / F.DAILY.budget) * 100)) + '%"></i></div>';
    days.forEach(function (d, i) {
      var dt = new Date(d.date + 'T12:00:00Z');
      var label = i === 0 ? 'Today' : DAY_NAMES[dt.getUTCDay()] + ' ' + dt.getUTCDate();
      html += '<div class="fday' + (i === 0 ? ' today' : '') + '">' +
        '<div class="fday-head"><span class="fday-name">' + label + '</span><span class="fday-mac">' + d.totals.kcal + ' kcal · ' + d.totals.protein + ' g</span></div>';
      d.meals.forEach(function (m, k) {
        html += '<button type="button" class="fday-meal" data-fweek="' + i + ':' + k + '">' +
          '<span class="fday-slot">' + m.label + '</span><span class="fday-title">' + m.name + '</span>' +
          '<span class="fday-time">' + m.minutes + ' min</span></button>';
      });
      html += '</div>';
    });
    html += '<button type="button" class="fbtn" id="foodShuffleWeek">Shuffle week</button>';
    $('#fpane-week').innerHTML = html;
  }

  function renderFoodList() {
    var list = F.filterRecipes({ q: state.foodQuery, slot: state.foodSlot, canMake: state.foodCanMake, pantry: state.foodPantry });
    var html = '';
    list.forEach(function (r) {
      var sn = F.seasonNote(r.id, TODAY);
      html += '<button type="button" class="frec" data-frecipe="' + r.id + '">' +
        '<span class="frec-name">' + r.name + '</span>' +
        '<span class="frec-meta">' + r.time + ' min · ' + r.kcal + ' kcal · ' + r.protein + ' g P · £' + r.cost.toFixed(2) + '</span>' +
        '<span class="frec-season">' + sn.note + '</span>' +
      '</button>';
    });
    if (!list.length) html = emptyState('No recipes match these filters.', 'Clear filters', 'recipe-clear');
    $('#foodList').innerHTML = html;
  }

  function renderFoodRecipes() {
    $$('#foodSlotChips [data-fslot]').forEach(function (b) {
      var on = b.getAttribute('data-fslot') === state.foodSlot;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var cm = $('#foodOnlyMake');
    cm.classList.toggle('on', state.foodCanMake);
    cm.setAttribute('aria-pressed', state.foodCanMake ? 'true' : 'false');
    renderFoodList();
    var strip = $('#foodSeason');
    if (!strip) {
      var listEl = $('#foodList');
      if (listEl && listEl.parentNode) {
        strip = document.createElement('p');
        strip.id = 'foodSeason';
        strip.className = 'fseason';
        listEl.parentNode.insertBefore(strip, listEl);
      }
    }
    if (strip) strip.textContent = F.seasonLine(TODAY);
  }

  function renderFoodShop() {
    var days = F.planWeek(TODAY, state.foodVariant + state.foodWeekShift, state.foodFridge ? state.foodPantry : false);
    var t = F.weekTotals(days);
    var items = F.weekShopping(days, state.foodPantry);
    var groups = {};
    var bought = 0;
    items.forEach(function (it) {
      var a = F.aisleOf(it.name);
      (groups[a] = groups[a] || []).push(it);
      if (state.foodBought[it.name]) bought++;
    });
    var html = '<div class="fshop-top"><span class="fshop-count">' + (items.length - bought) + ' to buy</span>' +
      '<span class="fshop-sub">' + items.length + ' lines · 21 meals · pantry subtracted</span></div>';
    ['Produce', 'Protein', 'Dairy', 'Bakery', 'Pantry', 'Other'].forEach(function (a) {
      if (!groups[a]) return;
      html += '<div class="fgroup"><span class="fgroup-name">' + a + '</span>';
      groups[a].forEach(function (it) {
        var on = !!state.foodBought[it.name];
        html += '<button type="button" class="fshop-item' + (on ? ' on' : '') + '" data-fbuy="' + it.name + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="ftick" aria-hidden="true"></span>' +
          '<span class="fshop-name">' + it.name + '</span>' +
          '<span class="fshop-uses">' + it.uses + '×</span></button>';
      });
      html += '</div>';
    });
    html += '<p class="fshop-note">Week food cost £' + t.cost.toFixed(2) + ' · daily average ' + t.avgKcal + ' kcal, ' + t.avgProtein + ' g protein.</p>';
    html += '<div class="fpantry"><div class="fpantry-head"><span class="sec-label">In your pantry</span><span class="fpantry-sub">' + state.foodPantry.length + ' items</span></div><div class="fpantry-chips">';
    F.FRIDGE.forEach(function (name) {
      var on = state.foodPantry.indexOf(name) !== -1;
      html += '<button type="button" class="fpchip' + (on ? ' on' : '') + '" data-fpantry="' + name + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + name + '</button>';
    });
    html += '</div></div>';
    $('#fpane-shop').innerHTML = html;
  }

  function syncMiles() {
    if (!state.miles) state.miles = { byDay: {}, total: 0, week: 0, claimed: false };
    var d = derive();
    var fresh = MI.ledgerFrom(HISTORY, function (day, i) { return dayTicks(day, i === HISTORY.length - 1, d); });
    var byDay = MI.mergeLedger(state.miles.byDay, fresh);
    state.miles.byDay = byDay;
    state.miles.total = MI.sum(byDay);
    state.miles.week = MI.rangeTotal(byDay, LAST7.map(function (day) { return day.date; }));
    save();
  }

  function renderMiles() {
    syncMiles();
    var m = state.miles;
    var reward = MI.rewardProgress(m.week, MI.REWARD.cost);
    $('#todayMiles').textContent = m.week;
    $('#milesWeek').textContent = m.week;
    $('#milesTotal').textContent = m.total + ' miles total';
    $('#milesRewardBar').style.width = reward.pct + '%';
    $('#milesRewardState').textContent = m.claimed ? 'Claimed' : (reward.ready ? 'Ready' : reward.pct + '%');
    var claim = $('#milesClaim');
    claim.disabled = m.claimed || !reward.ready;
    claim.classList.toggle('ready', !m.claimed && reward.ready);
    claim.textContent = m.claimed ? 'Streak freeze claimed' : (reward.ready ? 'Claim streak freeze' : 'Earn ' + reward.left + ' more miles');
  }

  function habitWeekInfo(h) {
    var dates = HB.doneDates(h);
    var created = h.created || HISTORY[0].date;
    var sched = H.scheduleOf(h.days, created);
    var weekStart = H.startOfWeek(TODAY, 1);
    var ws = H.weeklyStreak(dates, h.days, TODAY, created, 1);
    var counts = H.weekCounts(dates, TODAY, 1, 1);
    return { dates: dates, ws: ws, weekStart: weekStart, target: H.targetForWeek(sched, weekStart), weekDone: counts.length ? counts[0].count : 0 };
  }

  function habitRing(done, target) {
    var C = 2 * Math.PI * 17;
    var p = target ? Math.min(1, done / target) : 0;
    return '<svg viewBox="0 0 44 44" aria-hidden="true"><circle class="hr-bg" cx="22" cy="22" r="17"/><circle class="hr-fg" cx="22" cy="22" r="17" stroke-dasharray="' + (p * C).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 22 22)"/></svg>';
  }

  var hfDays = 3, hfIcon = HB.ICONS[0].icon;

  function renderHabitTemplates() {
    var el = $('#habitTemplates');
    if (!el || !HB.TEMPLATES) return;
    el.innerHTML = HB.TEMPLATES.map(function (t) {
      return '<button type="button" class="hf-tpl" data-tpl="' + t.id + '">' + esc(t.name) + '</button>';
    }).join('');
  }

  function renderHabits() {
    var list = state.habits || [];
    $('#habitCount').textContent = list.length;
    var doneTodayN = 0, html = '';
    list.forEach(function (h, idx) {
      var onToday = !!(h.done && h.done[TODAY]);
      if (onToday) doneTodayN++;
      var info = habitWeekInfo(h);
      var marks = h.done ? Object.keys(h.done).filter(function (k) { return h.done[k]; }).sort() : [];
      var lfreq = LOOP ? LOOP.frequency('weekly', Math.max(1, Math.min(7, h.days || 7))) : null;
      var lscore = lfreq ? Math.round(LOOP.score(lfreq, marks, TODAY) * 100) : 0;
      var lbest = lfreq ? LOOP.bestStreak(lfreq, marks) : 0;
      var lheat = '';
      if (LOOP) {
        for (var hi = 29; hi >= 0; hi--) {
          var hIso = H.addDays(TODAY, -hi);
          lheat += '<i class="' + ((h.done && h.done[hIso]) ? 'on' : '') + '"></i>';
        }
      }
      var cells = '';
      for (var i = 0; i < 7; i++) {
        var iso = H.addDays(info.weekStart, i);
        var on = !!(h.done && h.done[iso]);
        cells += '<i class="hb-dot' + (on ? ' on' : '') + (iso === TODAY ? ' today' : '') + (iso > TODAY ? ' future' : '') + '"></i>';
      }
      html += '<div class="habit" role="listitem" data-id="' + esc(h.id) + '" data-a="' + esc(h.a || 'sun') + '">' +
        '<span class="hb-drag" aria-hidden="true"><svg viewBox="0 0 10 16" fill="currentColor"><circle cx="2.5" cy="2.5" r="1.4"/><circle cx="7.5" cy="2.5" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13.5" r="1.4"/><circle cx="7.5" cy="13.5" r="1.4"/></svg></span>' +
        '<span class="hb-ring">' + habitRing(info.weekDone, info.target) + '<span class="hr-num">' + info.weekDone + '/' + info.target + '</span></span>' +
        '<div class="hb-body">' +
          '<div class="hb-top"><span class="hb-name">' + esc(h.name) + '</span><span class="hb-sched">' + h.days + ' of 7</span></div>' +
          '<div class="hb-dots" aria-hidden="true">' + cells + '</div>' +
          '<div class="hb-meta">score <b>' + lscore + '</b> · best <b>' + lbest + '</b> d · now <b>' + info.ws.current + '</b> wk</div>' +
          '<div class="hb-heat" aria-hidden="true">' + lheat + '</div>' +
        '</div>' +
        '<span class="hb-move" role="group" aria-label="Reorder ' + esc(h.name) + '">' +
          '<button type="button" class="hb-move-btn hb-up" aria-label="Move ' + esc(h.name) + ' up"' + (idx === 0 ? ' disabled' : '') + '><svg class="ic"><use href="#i-right"/></svg></button>' +
          '<button type="button" class="hb-move-btn hb-down" aria-label="Move ' + esc(h.name) + ' down"' + (idx === list.length - 1 ? ' disabled' : '') + '><svg class="ic"><use href="#i-right"/></svg></button>' +
        '</span>' +
        '<button type="button" class="hb-detail" data-detail="' + esc(h.id) + '" aria-label="Details for ' + esc(h.name) + '"><svg class="ic" aria-hidden="true"><use href="#i-right"/></svg></button>' +
        '<button class="hb-tick" aria-pressed="' + (onToday ? 'true' : 'false') + '" aria-label="' + (onToday ? 'Untick ' : 'Tick ') + esc(h.name) + ' today"><svg class="ic"><use href="#i-check"/></svg></button>' +
      '</div>';
    });
    if (!list.length) html = emptyState('No habits yet \u2014 add one to start a streak.', 'Add a habit', 'habit-add');
    $('#habitList').innerHTML = html;
    $('#habitDoneToday').textContent = doneTodayN;
    $('#habitOf').textContent = 'of ' + list.length;
    $('#habitMeta').textContent = 'week of ' + CAL.fmtDayLong(H.startOfWeek(TODAY, 1)).split(' ').slice(1).join(' ');
    renderHabitHeat();
  }

  /* ---------- habits: streak calendar ---------- */
  var heatPickId = null;

  function renderHabitHeat() {
    var host = $('#habitHeat');
    if (!host || !HT) return;
    var list = state.habits || [];
    var g = HT.habitHeatmap({ habits: list }, TODAY, { weeks: 20, habitId: heatPickId || null });
    host.classList.toggle('is-empty', !list.length);
    var em = $('#heatEmpty');
    if (em) em.hidden = list.length > 0;
    var pick = $('#heatPick');
    if (pick) {
      var opts = '<option value="">All ' + list.length + ' habit' + (list.length === 1 ? '' : 's') + '</option>';
      g.picker.forEach(function (p) {
        opts += '<option value="' + esc(p.id) + '"' + (p.id === heatPickId ? ' selected' : '') + '>' + esc(p.name) + '</option>';
      });
      pick.innerHTML = opts;
      pick.disabled = list.length < 2;
    }
    var st = g.stats;
    $('#heatCurrent').textContent = String(st.current);
    var sub;
    if (!list.length) sub = 'Add a habit below. Each tick fills a day.';
    else if (!g.hasData) sub = 'Nothing ticked in the last 20 weeks. Today is still open.';
    else if (st.activeDays === st.openDays) sub = 'Longest ' + st.longest + ' days \u00b7 a tick on all ' + st.openDays + ' days so far.';
    else sub = 'Longest ' + st.longest + ' days \u00b7 ticked on ' + st.activeDays + ' of ' + st.openDays + ' days (' + Math.round(st.rate * 100) + '%).';
    $('#heatSub').textContent = sub;
    var weekSub = $('#openHabitsSub');
    if (weekSub) weekSub.textContent = 'Last 20 weeks \u00b7 ' + list.length + ' habit' + (list.length === 1 ? '' : 's');

    var names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var dows = '';
    for (var r = 0; r < 7; r++) {
      var wd = names[(g.weekStart + r) % 7];
      dows += '<span>' + (r === 0 || r === 2 || r === 4 ? wd : '') + '</span>';
    }
    $('#heatDows').innerHTML = dows;
    var mon = '';
    g.months.forEach(function (m) {
      if (m.col >= g.weeks.length - 2) mon += '<span style="grid-column:' + (g.weeks.length - 1) + '/span 2;justify-self:end">' + m.label + '</span>';
      else mon += '<span style="grid-column:' + (m.col + 1) + '">' + m.label + '</span>';
    });
    $('#heatMonths').innerHTML = mon;
    var gridEl = $('#heatGrid');
    host.style.setProperty('--weeks', String(g.weeks.length));
    var cells = '';
    var latest = null;
    g.weeks.forEach(function (w) {
      w.days.forEach(function (d) {
        var what = d.future ? 'not yet' : (d.due ? d.done + ' of ' + d.due + ' habit' + (d.due === 1 ? '' : 's') + ' ticked' : 'no habits yet');
        var say = HT.dayText ? HT.dayText(d) : (HT.dayLabel(d.date) + ' \u00b7 ' + what);
        if (d.done > 0) latest = d.date;
        cells += '<button type="button" class="heat-cell lv' + d.level + (d.today ? ' today' : '') + (d.future ? ' future' : '') + '"' +
          ' data-heat="' + d.date + '" aria-label="' + esc(say) + '" title="' + esc(say) + '" tabindex="' + (d.today ? '0' : '-1') + '"></button>';
      });
    });
    gridEl.innerHTML = cells;
    gridEl.setAttribute('aria-label', 'Habit completions by day, ' + HT.dayLabel(g.start) + ' to ' + HT.dayLabel(g.end));
    heatSay(latest || TODAY);
  }

  function heatSay(date) {
    var out = $('#heatDay');
    if (!out || !HT) return;
    var list = state.habits || [];
    var pool = heatPickId ? list.filter(function (h) { return h.id === heatPickId; }) : list;
    var ticked = pool.filter(function (h) { return h.done && h.done[date]; }).map(function (h) { return h.name; });
    var txt = HT.dayLabel(date) + ' \u00b7 ';
    if (date > TODAY) txt += 'not here yet';
    else if (!pool.length) txt += 'no habits yet';
    else if (!ticked.length) txt += 'nothing ticked';
    else txt += ticked.length + ' of ' + pool.length + ' ticked: ' + ticked.join(', ');
    out.textContent = txt;
  }

  function heatEditable() {
    if (!HT) return;
    var gridEl = $('#heatGrid');
    if (!gridEl) return;
    gridEl.addEventListener('focusin', function (ev) {
      var cell = ev.target.closest('.heat-cell');
      if (!cell) return;
      $$('#heatGrid .heat-cell[tabindex="0"]').forEach(function (c) { if (c !== cell) c.setAttribute('tabindex', '-1'); });
      cell.setAttribute('tabindex', '0');
      heatSay(cell.getAttribute('data-heat'));
    });
    gridEl.addEventListener('click', function (ev) {
      var cell = ev.target.closest('.heat-cell');
      if (cell) heatSay(cell.getAttribute('data-heat'));
    });
    gridEl.addEventListener('keydown', function (ev) {
      var cell = ev.target.closest('.heat-cell');
      if (!cell) return;
      var all = $$('#heatGrid .heat-cell');
      var i = all.indexOf(cell);
      var step = 0;
      if (ev.key === 'ArrowLeft') step = -7;
      else if (ev.key === 'ArrowRight') step = 7;
      else if (ev.key === 'ArrowUp') step = -1;
      else if (ev.key === 'ArrowDown') step = 1;
      else if (ev.key === 'Home') { step = -i; }
      else if (ev.key === 'End') { step = all.length - 1 - i; }
      if (!step) return;
      var n = Math.max(0, Math.min(all.length - 1, i + step));
      if (n === i) return;
      ev.preventDefault();
      cell.setAttribute('tabindex', '-1');
      all[n].setAttribute('tabindex', '0');
      all[n].focus();
    });
  }

  var hdId = null;
  function habitById(id) {
    return (state.habits || []).filter(function (x) { return x.id === id; })[0] || null;
  }
  function renderHabitDetail() {
    var h = hdId ? habitById(hdId) : null;
    if (!h || !LOOP) return;
    var marks = h.done ? Object.keys(h.done).filter(function (k) { return h.done[k]; }).sort() : [];
    var freq = LOOP.freqOfHabit ? LOOP.freqOfHabit(h) : LOOP.frequency('weekly', Math.max(1, Math.min(7, h.days || 7)));
    var strip = LOOP.strip(marks, TODAY, 84);
    var rate = Math.round(LOOP.completionRate(marks, strip.map(function (c) { return c.date; })) * 100);
    $('#hdName').textContent = h.name;
    $('#hdFreq').textContent = LOOP.freqLabel ? LOOP.freqLabel(freq) : (freq.den === 7 ? (freq.num === 7 ? 'every day' : freq.num + ' a week') : 'every ' + freq.den + ' days');
    $('#hdBest').textContent = LOOP.bestStreak(freq, marks);
    $('#hdRate').textContent = rate + '%';
    $('#hdStrip').innerHTML = strip.map(function (c) { return '<i class="' + (c.value ? 'on' : '') + '"></i>'; }).join('');
    $('#hdNote').value = h.note || '';
  }
  function openHabitDetail(id) {
    var h = habitById(id);
    if (!h) return;
    hdId = id;
    renderHabitDetail();
    var el = $('#habitDetail');
    if (!el) return;
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    if ($('#hdClose')) $('#hdClose').focus();
  }
  function closeHabitDetail() {
    var el = $('#habitDetail');
    if (!el) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    hdId = null;
  }
  (function initHabitDetail() {
    var hdClose = $('#hdClose');
    if (hdClose) hdClose.addEventListener('click', closeHabitDetail);
    var hdNote = $('#hdNote');
    if (hdNote) hdNote.addEventListener('input', function () {
      var h = hdId ? habitById(hdId) : null;
      if (!h) return;
      h.note = hdNote.value.slice(0, 120);
      save('habit note');
    });
    var hdSheet = $('#habitDetail');
    if (hdSheet) hdSheet.addEventListener('click', function (ev) { if (ev.target === hdSheet) closeHabitDetail(); });
  })();

  function toggleHabit(id) {
    var h = (state.habits || []).filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    h.done = HB.add(h, TODAY);
    save();
    renderAll();
    var btn = $('.habit[data-id="' + id + '"] .hb-tick');
    if (btn) btn.focus();
  }

  function moveHabit(id, delta) {
    if (!RO) return;
    var before = state.habits || [];
    var idx = RO.indexById(before, id);
    var to = idx + delta;
    if (idx < 0 || to < 0 || to >= before.length) return;
    state.habits = RO.moveBy(before, idx, delta);
    save();
    renderHabits();
    var row = $('.habit[data-id="' + id + '"]');
    if (!row) return;
    var btn = row.querySelector(delta < 0 ? '.hb-up' : '.hb-down');
    if (btn && !btn.disabled) btn.focus();
    else {
      var other = row.querySelector('.hb-up:not(:disabled), .hb-down:not(:disabled)');
      if (other) other.focus();
    }
  }

  function renderHabitIcons() {
    var html = '';
    HB.ICONS.forEach(function (o) {
      html += '<button type="button" class="hf-ic" data-icon="' + o.icon + '" data-a="' + o.a + '" aria-pressed="false" aria-label="' + o.icon.replace('i-', '') + '"><svg class="ic"><use href="#' + o.icon + '"/></svg></button>';
    });
    $('#habitIcons').innerHTML = html;
  }

  var hfDays = 3;
  var hfIcon = HB.ICONS[0].icon;

  function syncHabitForm() {
    $('#habitDays').textContent = hfDays;
    $$('#habitIcons .hf-ic').forEach(function (b) {
      var on = b.getAttribute('data-icon') === hfIcon;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('#habitDaysMinus').disabled = hfDays <= 1;
    $('#habitDaysPlus').disabled = hfDays >= 7;
  }

  function openHabitForm() {
    $('#habitForm').hidden = false;
    $('#habitsAdd').setAttribute('aria-expanded', 'true');
    $('#habitName').value = '';
    $('#habitName').removeAttribute('aria-invalid');
    hfDays = 3;
    hfIcon = HB.ICONS[0].icon;
    renderHabitIcons();
    syncHabitForm();
    $('#habitName').focus();
  }

  function closeHabitForm() {
    $('#habitForm').hidden = true;
    $('#habitsAdd').setAttribute('aria-expanded', 'false');
  }

  function saveHabit() {
    var nameEl = $('#habitName');
    var name = (nameEl.value || '').trim();
    if (!name) { nameEl.setAttribute('aria-invalid', 'true'); nameEl.focus(); return; }
    var h = HB.newHabit({ name: name, days: hfDays, icon: hfIcon }, TODAY, (state.habits || []).length);
    if (!h) return;
    state.habits = (state.habits || []).concat([h]);
    save();
    closeHabitForm();
    renderHabits();
  }

  (function initHabits() {
    var add = $('#habitsAdd');
    if (add) add.addEventListener('click', function () { if ($('#habitForm').hidden) openHabitForm(); else closeHabitForm(); });
    var form = $('#habitForm');
    if (form) form.addEventListener('submit', function (ev) { ev.preventDefault(); saveHabit(); });
    var cancel = $('#habitCancel');
    if (cancel) cancel.addEventListener('click', closeHabitForm);
    var plus = $('#habitDaysPlus');
    if (plus) plus.addEventListener('click', function () { hfDays = Math.min(7, hfDays + 1); syncHabitForm(); });
    var minus = $('#habitDaysMinus');
    if (minus) minus.addEventListener('click', function () { hfDays = Math.max(1, hfDays - 1); syncHabitForm(); });
    var icons = $('#habitIcons');
    if (icons) icons.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('.hf-ic') : null;
      if (!b) return;
      hfIcon = b.getAttribute('data-icon');
      syncHabitForm();
    });
    var tpls = $('#habitTemplates');
    if (tpls) tpls.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('.hf-tpl') : null;
      if (!b) return;
      var id = b.getAttribute('data-tpl');
      var t = (HB.TEMPLATES || []).filter(function (x) { return x.id === id; })[0];
      if (!t) return;
      $('#habitName').value = t.name;
      $('#habitName').removeAttribute('aria-invalid');
      hfDays = t.days;
      hfIcon = t.icon;
      $$('#habitTemplates .hf-tpl').forEach(function (x) { x.classList.toggle('on', x === b); });
      syncHabitForm();
    });
    var list = $('#habitList');
    if (list) list.addEventListener('click', function (ev) {
      var db = ev.target.closest ? ev.target.closest('.hb-detail') : null;
      if (db) { openHabitDetail(db.getAttribute('data-detail')); return; }
      var t = ev.target.closest ? ev.target.closest('.hb-tick') : null;
      if (t) {
        var row = t.closest ? t.closest('.habit') : null;
        if (row) toggleHabit(row.getAttribute('data-id'));
        return;
      }
      var mv = ev.target.closest ? ev.target.closest('.hb-move-btn') : null;
      if (!mv || mv.disabled) return;
      var mrow = mv.closest ? mv.closest('.habit') : null;
      if (mrow) moveHabit(mrow.getAttribute('data-id'), mv.classList.contains('hb-up') ? -1 : 1);
    });
    if (list && window.Sortable) {
      window.Sortable.create(list, {
        animation: 150,
        handle: '.hb-drag',
        draggable: '.habit',
        ghostClass: 'hb-ghost',
        chosenClass: 'hb-chosen',
        filter: 'button',
        preventOnFilter: true,
        onEnd: function (evt) {
          if (evt.oldIndex == null || evt.newIndex == null || evt.oldIndex === evt.newIndex) return;
          if (!RO) return;
          state.habits = RO.move(state.habits || [], evt.oldIndex, evt.newIndex);
          save();
          renderHabits();
        }
      });
    }
    var heatPickSel = $('#heatPick');
    if (heatPickSel) heatPickSel.addEventListener('change', function () {
      heatPickId = heatPickSel.value || null;
      renderHabitHeat();
    });
    heatEditable();
  })();

  function renderWord() {
    var el = $('#studyWord');
    if (!el) return;
    if (studyQueue().length) { el.innerHTML = ''; el.hidden = true; return; }
    var w = S.wordOfDay(D.study.words, TODAY);
    if (!w) { el.innerHTML = ''; el.hidden = true; return; }
    el.hidden = false;
    var pick = (state.word && state.word.date === TODAY) ? state.word.pick : null;
    var html = '<div class="word-head"><span class="word-kicker">Word of the day</span><span class="word-date">' + fmtDateShort(TODAY) + '</span></div>' +
      '<div class="word-main"><b class="word-w">' + escapeHtml(w.word) + '</b><span class="word-pos">' + escapeHtml(w.pos) + '</span></div>' +
      '<p class="word-def">' + escapeHtml(w.def) + '</p>' +
      '<p class="word-ex">' + escapeHtml(w.cloze) + '</p>';
    if (!pick) {
      html += '<div class="word-ask">Fill the blank</div><div class="word-choices">' +
        w.choices.map(function (c) {
          return '<button class="word-choice" data-word="' + escapeHtml(c) + '" type="button">' + escapeHtml(c) + '</button>';
        }).join('') + '</div>';
    } else {
      var right = pick === w.answer;
      html += '<div class="word-res ' + (right ? 'right' : 'wrong') + '">' +
        (right ? 'Right: <b>' + escapeHtml(w.answer) + '</b>.' : 'Not quite — <b>' + escapeHtml(w.answer) + '</b>.') +
        '<span class="word-exfull">' + escapeHtml(w.example) + '</span></div>';
    }
    el.hidden = false;
    el.innerHTML = html;
  }

  function todayLesson() {
    if (!L || !L.lessonFor) return null;
    return L.lessonFor(TODAY, L.LESSONS);
  }

  function fmtRecapDay(iso) {
    var p = String(iso).split('-');
    return (+p[2]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][(+p[1]) - 1];
  }

  function renderLearnRecap() {
    var el = $('#learnRecap');
    if (!el) return;
    var r = RC.learnRecap(state, DEMO, TODAY);
    if (!r.hasData) {
      el.innerHTML = '<div class="card-head"><span class="card-title">What you\'ve learned</span><span class="card-meta">Nothing yet</span></div>' +
        '<p class="rc-empty">Read today\'s lesson or review a card and your recap starts here.</p>' +
        '<button type="button" class="learn-entry rc-start" data-recap-action="lesson">' +
        '<span class="le-kicker">Learn</span><span class="le-title">Start today\'s lesson</span>' +
        '<svg class="ic" aria-hidden="true"><use href="#i-right"/></svg></button>';
      return;
    }
    var lr = r.lessons;
    var anchorNum = lr.read || r.cards.reviewed;
    var anchorUnit = lr.read ? (lr.read === 1 ? 'lesson read' : 'lessons read') : (r.cards.reviewed === 1 ? 'card reviewed' : 'cards reviewed');
    var rows = [];
    if (lr.topicCount) rows.push({ k: 'Topics', v: lr.topics.map(function (t) { return t.label; }).join(', ') });
    if (lr.recent) rows.push({ k: 'Latest', v: lr.recent.title + ' \u00b7 ' + lr.recent.label + ' \u00b7 ' + fmtRecapDay(lr.recent.date) });
    if (r.cards.reviewed) {
      rows.push({ k: 'Cards', v: r.cards.reviewed + (r.cards.reviewed === 1 ? ' review' : ' reviews') + ' \u00b7 ' + r.cards.distinct + (r.cards.distinct === 1 ? ' card' : ' cards') +
        (r.cards.recallPct != null ? ' \u00b7 ' + r.cards.recallPct + '% recall' : '') });
    }
    if (r.weakSpot) rows.push({ k: 'Weak spot', v: r.weakSpot.topic + ' \u00b7 ' + r.weakSpot.misses + (r.weakSpot.misses === 1 ? ' miss' : ' misses') + ' in ' + r.weakSpot.reviews, deck: r.weakSpot.deckId });
    el.innerHTML = '<div class="card-head"><span class="card-title">What you\'ve learned</span><span class="card-meta">' +
      'All time' + '</span></div>' +
      '<div class="rc-anchor"><span class="rc-num">' + anchorNum + '</span><span class="rc-unit">' + anchorUnit + '</span></div>' +
      '<div class="rc-rows">' + rows.map(function (rw) {
        if (rw.deck) {
          return '<button type="button" class="rc-row rc-link" data-weak-deck="' + escapeHtml(rw.deck) + '" aria-label="' +
            escapeHtml('Weak spot: ' + rw.v + '. Open the deck in Study') + '">' +
            '<span class="rc-k">' + rw.k + '</span><span class="rc-v">' + escapeHtml(rw.v) + '</span>' +
            '<svg class="ic" aria-hidden="true"><use href="#i-right"/></svg></button>';
        }
        return '<div class="rc-row"><span class="rc-k">' + rw.k + '</span><span class="rc-v">' + escapeHtml(rw.v) + '</span></div>';
      }).join('') + '</div>';
  }

  function renderLearn() {
    var card = $('#learnCard');
    if (!card) return;
    var l = todayLesson();
    if (!l) { card.hidden = true; return; }
    card.hidden = false;
    var done = L.isDone(state.learned, TODAY);
    var st = L.streak(state.learned, TODAY);
    $('#learnKicker').textContent = 'Learn · ' + L.SECTOR_LABEL[l.sector];
    $('#learnTitle').textContent = l.title;
    $('#learnStreak').textContent = st ? (st + '-day streak') : 'First lesson';
    $('#learnSub').textContent = done ? 'Read today · the next lesson arrives tomorrow' : 'A short lesson a day · tap to read';
    $('#learnOpenText').textContent = done ? 'Read again' : 'Open lesson';
    card.classList.toggle('done', done);
    var cardS = $('#learnCardS');
    if (cardS) {
      cardS.hidden = false;
      cardS.classList.toggle('done', done);
      var kS = $('#learnKickerS');
      if (kS) kS.textContent = 'Learn · ' + L.SECTOR_LABEL[l.sector];
      var tS = $('#learnTitleS');
      if (tS) tS.textContent = l.title;
      var stS = $('#learnStreakS');
      if (stS) stS.textContent = st ? (st + '-day streak') : 'First lesson';
      var sbS = $('#learnSubS');
      if (sbS) sbS.textContent = done ? 'Read today · the next lesson arrives tomorrow' : 'A short lesson a day · tap to read';
      var otS = $('#learnOpenTextS');
      if (otS) otS.textContent = done ? 'Read again' : 'Open lesson';
    }
    renderLearnRecap();
  }

  function openWeakDeck(deckId) {
    setTab('study');
    var rows = $$('#deckList .deck-row');
    var row = null;
    rows.forEach(function (r) {
      r.classList.remove('deck-focus');
      if (r.getAttribute('data-deck') === deckId) row = r;
    });
    if (!row) return;
    row.classList.add('deck-focus');
    try { row.focus({ preventScroll: true }); } catch (e) { row.focus(); }
    if (row.scrollIntoView) row.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  function openLearnScreen() {
    if (DIRTY.learn) renderLearn();
    $$('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'learn'); });
    $('#nav').classList.add('hidden');
    $('#nav').inert = true;
    var scr = $('.screen[data-screen="learn"]');
    if (scr) scr.scrollTop = 0;
    var back = $('#closeLearnScreen');
    if (back) back.focus();
  }
  function closeLearnScreen() { setTab('study'); }
  function markLearnDone() {
    var l = todayLesson();
    if (!l || L.isDone(state.learned, TODAY)) return;
    state.learned = L.markDone(state.learned, TODAY, l.id);
    save('learn');
    openLearn();
    renderLearn();
  }

  function openLearn() {
    var l = todayLesson();
    if (!l) return;
    $('#lsKicker').textContent = 'Learn · ' + L.SECTOR_LABEL[l.sector];
    $('#lsTitle').textContent = l.title;
    $('#lsBody').textContent = l.body;
    $('#lsTry').textContent = l.tryThis;
    $('#lsLinkText').textContent = l.link.label;
    var done = L.isDone(state.learned, TODAY);
    $('#lsDone').classList.toggle('done', done);
    $('#lsDoneText').textContent = done ? 'Done' : 'Mark done';
    var sh = $('#learnSheet');
    sh.className = 'sheet open';
    sh.setAttribute('aria-hidden', 'false');
    var close = $('#lsClose');
    if (close) close.focus();
  }

  function closeLearn() {
    var sh = $('#learnSheet');
    sh.className = 'sheet';
    sh.setAttribute('aria-hidden', 'true');
    var card = $('#learnCard');
    if (card) card.focus();
  }

  function flowOpts() { return { strictness: state.flow.strictness, vocabulary: state.flow.vocab || [] }; }

  function flowHud(kicker, text) {
    var hud = $('#flowHud');
    if (!hud) return;
    if (kicker === null) { hud.hidden = true; return; }
    hud.hidden = false;
    $('#flowHudKicker').textContent = kicker;
    $('#flowHudText').textContent = text || '';
  }

  function flowToast(msg) {
    flowHud('Flow', msg);
    clearTimeout(flowToastT);
    flowToastT = setTimeout(function () { flowHud(null); }, 2400);
  }

  function addFlowTask(text) {
    var t = Flow.clean(text, flowOpts());
    if (!t) return;
    var added = TK ? TK.createTask(t, TODAY, state.tasks.length) : null;
    state.tasks.push(added || { text: t, done: false });
    save();
    renderFlow();
    flowToast('Task added · ' + t);
  }

  function insertFlowText(text) {
    var tgt = flowTarget && document.body.contains(flowTarget) && (flowTarget.tagName === 'INPUT' || flowTarget.tagName === 'TEXTAREA') ? flowTarget : $('#dayNote');
    var v = tgt.value || '';
    var start = tgt.selectionStart == null ? v.length : tgt.selectionStart;
    var end = tgt.selectionEnd == null ? v.length : tgt.selectionEnd;
    var before = v.slice(0, start), after = v.slice(end);
    var ins = text;
    if (before && !/\s$/.test(before) && !/^[.,!?;:]/.test(ins)) ins = ' ' + ins;
    if (after && !/^\s/.test(after) && !/\s$/.test(ins)) ins = ins + ' ';
    tgt.value = before + ins + after;
    var pos = (before + ins).length;
    try { tgt.setSelectionRange(pos, pos); } catch (e) { /* no caret on this input */ }
    tgt.dispatchEvent(new Event('input', { bubbles: true }));
    if (tgt.id !== 'dayNote') tgt.focus();
    flowToast('Added to ' + (tgt.id === 'dayNote' ? 'Day note' : 'field'));
  }

  function flowFinish() {
    var raw = (flowFinal + ' ' + flowInterim).trim();
    flowFinal = ''; flowInterim = '';
    if (!raw) { flowHud(null); return; }
    var cleaned = Flow.clean(raw, flowOpts());
    var cmd = Flow.parseCommand(cleaned);
    if (cmd.kind === 'task') { addFlowTask(cmd.text); return; }
    if (cmd.kind === 'water') {
      state.waterMl += cmd.ml; save(); renderFlow();
      flowToast('Water +' + cmd.ml + ' ml · ' + state.waterMl + ' ml today');
      return;
    }
    if (cmd.kind === 'mood') {
      selectMood(cmd.mood, true);
      flowToast('Mood ' + cmd.score + '/10 · ' + MOODS[cmd.mood].label);
      return;
    }
    if (!cleaned) { flowHud(null); return; }
    insertFlowText(cleaned);
  }

  function flowStart() {
    if (flowRunning) return;
    if (!state.flow.enabled) { flowToast('Flow is off · turn it on in Flow setup.'); return; }
    if (!SR) { flowToast('No mic in this browser · open Dayward in Chrome or Safari, or use the test field.'); return; }
    flowTarget = document.activeElement;
    flowFinal = ''; flowInterim = '';
    try {
      flowRec = new SR();
      flowRec.lang = 'en-GB';
      flowRec.continuous = true;
      flowRec.interimResults = true;
      flowRec.onresult = function (ev) {
        var fin = '', inter = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var r = ev.results[i];
          if (r.isFinal) fin += r[0].transcript; else inter += r[0].transcript;
        }
        if (fin) flowFinal = (flowFinal + ' ' + fin).trim();
        flowInterim = inter.trim();
        flowHud('Listening', Flow.clean(flowFinal + ' ' + flowInterim, flowOpts()) || '…');
      };
      flowRec.onerror = function (ev) {
        var msg = ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'Microphone blocked · allow it in the address bar.' : ev.error === 'no-speech' ? 'Did not catch anything.' : ('Mic error · ' + ev.error);
        flowHud('Flow', msg);
        clearTimeout(flowToastT);
        flowToastT = setTimeout(function () { flowHud(null); }, 2600);
      };
      flowRec.onend = function () {
        flowRunning = false;
        var micEl = $('#flowMic'); if (micEl) micEl.classList.remove('listening');
        if (flowHeld) { try { flowRec.start(); } catch (e) { flowHeld = false; flowFinish(); } }
        else flowFinish();
      };
      flowRec.start();
      flowRunning = true;
      $('#flowMic').classList.add('listening');
      flowHud('Listening', '…');
    } catch (e) {
      flowRunning = false;
      flowToast('Could not start the mic.');
    }
  }

  function flowStop() {
    flowHeld = false;
    if (flowRec && flowRunning) { try { flowRec.stop(); } catch (e) { /* already stopped */ } }
  }

  function updateFlowTest() {
    var el = $('#flowTest'), out = $('#flowOut');
    if (!el || !out) return;
    var v = el.value;
    if (!v.trim()) { out.textContent = 'Type a phrase to see what Flow does to it.'; return; }
    var cleaned = Flow.clean(v, flowOpts());
    var cmd = Flow.parseCommand(cleaned);
    var res = '';
    if (cmd.kind === 'task') res = 'task · ' + cmd.text;
    else if (cmd.kind === 'water') res = 'water · +' + cmd.ml + ' ml';
    else if (cmd.kind === 'mood') res = 'mood · ' + cmd.score + '/10 · ' + MOODS[cmd.mood].label;
    out.textContent = (res ? res + '\n' : '') + cleaned;
  }

  function renderFlow() {
    var note = $('#dayNote');
    if (note && document.activeElement !== note) note.value = state.dayNote || '';
    renderTasks();
    var water = $('#flowWater');
    if (water) water.textContent = 'Water ' + state.waterMl + ' ml';
    var sw = $('#flowOn');
    if (sw) sw.setAttribute('aria-checked', state.flow.enabled ? 'true' : 'false');
    $$('[data-flow-strict]').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-flow-strict') === state.flow.strictness); });
    var vocab = $('#flowVocab');
    if (vocab && document.activeElement !== vocab) vocab.value = (state.flow.vocab || []).join(', ');
    var pill = $('#flowMic');
    if (pill) {
      var today = document.querySelector('.screen[data-screen="today"]');
      pill.classList.toggle('on', !!(today && today.classList.contains('active')) && state.flow.enabled);
    }
    var fb = $('#flowFallback');
    if (fb) fb.hidden = !!SR;
  }

  /* ---------- Tasks: quick-add, tick-off, edit / delete / snooze / undo, XP + streak (src/lib/tasks.js) ---------- */
  var taskToastT = null;
  var taskUndo = null;
  var taskMenuId = null;
  var taskEditId = null;

  function taskToastShow(msg, undoable) {
    var toast = $('#taskToast');
    if (!toast) return;
    var text = $('#taskToastText');
    if (text) text.textContent = msg; else toast.textContent = msg;
    var u = $('#taskUndo');
    if (u) u.hidden = !undoable;
    toast.hidden = false;
    clearTimeout(taskToastT);
    taskToastT = setTimeout(function () {
      toast.hidden = true;
      if (undoable) taskUndo = null;
    }, undoable ? 7000 : 3000);
  }

  function taskDoneCue(leveledUp) {
    if (!soundOn() || (mqReduce && mqReduce.matches)) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime + 0.01;
    var notes = leveledUp ? [SND.chimeFreq(0), SND.chimeFreq(2), SND.chimeFreq(4), SND.chimeFreq(5)] : [SND.chimeFreq(1), SND.chimeFreq(3)];
    notes.forEach(function (f, i) { playChime(ctx, t + i * 0.1, f); });
  }

  function taskById(id) {
    var list = state.tasks || [];
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }

  function taskEditorHtml(t) {
    var opts = TK.PRIORITIES.map(function (p, i) {
      return '<option value="' + i + '"' + (i === t.priority ? ' selected' : '') + '>' + p.label + '</option>';
    }).join('');
    var reps = [['none', 'One-off'], ['daily', 'Every day'], ['weekly', 'Every week']].map(function (r) {
      return '<option value="' + r[0] + '"' + (t.repeat === r[0] ? ' selected' : '') + '>' + r[1] + '</option>';
    }).join('');
    return '<li class="tk-edit"><form class="tk-editor" data-task-edit="' + escHtml(t.id) + '" autocomplete="off">' +
      '<label class="tk-fl"><span class="tk-fl-k">Task</span>' +
      '<input class="tk-ein" name="text" type="text" maxlength="80" required value="' + escHtml(t.text) + '"></label>' +
      '<div class="tk-egrid">' +
      '<label class="tk-fl"><span class="tk-fl-k">Priority</span><select class="tk-esel" name="priority">' + opts + '</select></label>' +
      '<label class="tk-fl"><span class="tk-fl-k">Repeat</span><select class="tk-esel" name="repeat">' + reps + '</select></label>' +
      '<label class="tk-fl"><span class="tk-fl-k">Due</span><input class="tk-esel" name="due" type="date" value="' + (t.due || '') + '"></label>' +
      '</div>' +
      '<div class="tk-erow"><button class="tk-save" type="submit">Save</button><button class="tk-cancel" type="button" data-task-act="cancel-edit">Cancel</button></div>' +
      '</form></li>';
  }

  function renderTasks() {
    if (!TK) return;
    state.tasks = TK.normalise(state.tasks);
    state.game = TK.normaliseGame(state.game);
    var g = state.game;
    var need = TK.toNextLevel(g.level);
    var pct = Math.min(100, Math.round(g.xp / need * 100));
    var lvl = $('#taskLevel');
    if (lvl) lvl.textContent = String(g.level);
    var fill = $('#taskXpFill');
    if (fill) fill.style.width = pct + '%';
    var xpt = $('#taskXpText');
    if (xpt) xpt.textContent = g.xp + ' / ' + need + ' XP';
    var sum = TK.summary(state.tasks, TODAY);
    var meta = $('#taskMeta');
    if (meta) {
      meta.textContent = sum.open === 0
        ? (sum.doneToday ? 'All clear · ' + sum.doneToday + ' done today' : 'Nothing yet')
        : (sum.overdue ? sum.overdue + ' overdue · ' + sum.open + ' open' : sum.open + ' open');
    }
    var list = $('#taskList');
    if (list) {
      var sorted = TK.sortTasks(state.tasks, TODAY);
      list.innerHTML = sorted.map(function (t) {
        var st = TK.statusOf(t, TODAY);
        var done = st === 'done';
        var pri = TK.PRIORITIES[TK.priorityIndex(t.priority)];
        var id = escHtml(t.id);
        var name = escHtml(t.text);
        var bits = [TK.dueLabel(t, TODAY)];
        var rep = TK.repeatLabel(t);
        if (rep) bits.push(rep);
        if (t.repeat !== 'none' && t.streak > 0) bits.push(t.streak + '-day streak');
        var bars = '';
        for (var b = 1; b <= 3; b++) bars += '<i' + (b <= t.priority ? ' class="on"' : '') + '></i>';
        var row = '<li class="tk-row pri-' + t.priority + (done ? ' done' : '') + (taskMenuId === t.id ? ' open' : '') + '">' +
          '<button class="tk-tick" type="button" data-task-id="' + id + '" aria-pressed="' + (done ? 'true' : 'false') + '" aria-label="' + (done ? 'Done: ' : 'Complete ') + name + '"' + (done ? ' disabled' : '') + '><svg class="ic" aria-hidden="true"><use href="#i-check"/></svg></button>' +
          '<span class="tk-body"><span class="tk-text">' + name + '</span><span class="tk-sub">' + escHtml(bits.join(' · ')) + '</span></span>' +
          '<span class="tk-pri pri-' + t.priority + '" title="' + pri.label + '" aria-label="Priority: ' + pri.label + '">' + bars + '</span>' +
          '<span class="tk-acts">' +
          '<button class="tk-act" type="button" data-task-act="snooze" data-task-id="' + id + '" aria-label="Snooze ' + name + '">Snooze</button>' +
          '<button class="tk-act tk-more" type="button" data-task-act="menu" data-task-id="' + id + '" aria-expanded="' + (taskMenuId === t.id ? 'true' : 'false') + '" aria-label="More actions for ' + name + '">···</button>' +
          '</span></li>';
        if (taskMenuId === t.id) {
          row += '<li class="tk-menu" role="group" aria-label="Actions for ' + name + '">' +
            '<button class="tk-menu-btn" type="button" data-task-act="edit" data-task-id="' + id + '">Edit</button>' +
            '<button class="tk-menu-btn tk-del" type="button" data-task-act="delete" data-task-id="' + id + '">Delete</button>' +
            '</li>';
        }
        if (taskEditId === t.id) row += taskEditorHtml(t);
        return row;
      }).join('');
    }
    var empty = $('#taskEmpty');
    if (empty) empty.hidden = !!(state.tasks && state.tasks.length);
  }

  function focusTask(sel) {
    var el = sel && document.querySelector(sel);
    if (el && el.focus) el.focus();
  }

  function tickTask(id) {
    var list = state.tasks || [];
    var i, idx = -1;
    for (i = 0; i < list.length; i++) if (list[i].id === id) { idx = i; break; }
    if (idx < 0) return;
    var res = TK.complete(list[idx], TODAY);
    if (!res) return;
    taskUndo = TK.makeUndo(list[idx], state.game);
    list[idx] = res.task;
    state.tasks = TK.normalise(list);
    var g = TK.applyXp(state.game, res.award.xp);
    state.game = { level: g.level, xp: g.xp };
    taskMenuId = null; taskEditId = null;
    save('task done');
    renderTasks();
    var msg = '+' + res.award.xp + ' XP';
    if (res.award.streak > 0) msg += ' · ' + res.award.streak + '-day streak';
    if (g.leveledUp) msg += ' · Level ' + g.level;
    taskToastShow(msg, true);
    taskDoneCue(g.leveledUp);
    focusTask(document.querySelector('.tk-tick:not([disabled])') ? '.tk-tick:not([disabled])' : '#taskInput');
  }

  function undoTaskTick() {
    if (!taskUndo) return;
    var entry = taskUndo;
    taskUndo = null;
    var r = TK.undo(state.tasks, entry);
    if (!r) return;
    state.tasks = r.list;
    state.game = r.game;
    save('task undone');
    renderTasks();
    taskToastShow('Undone');
    focusTask('.tk-tick[data-task-id="' + entry.id + '"]');
    if (!document.querySelector('.tk-tick[data-task-id="' + entry.id + '"]')) focusTask('#taskInput');
  }

  function snoozeTask(id) {
    var t = taskById(id);
    if (!t) return;
    state.tasks = TK.snooze(state.tasks, id, TODAY);
    taskMenuId = null; taskEditId = null;
    save('task snoozed');
    renderTasks();
    var moved = taskById(id);
    taskToastShow('Snoozed to ' + (moved ? TK.dueLabel(moved, TODAY) : 'later'));
  }

  function deleteTask(id) {
    var order = TK.sortTasks(state.tasks, TODAY);
    var idx = 0;
    for (var i = 0; i < order.length; i++) if (order[i].id === id) { idx = i; break; }
    taskMenuId = null; taskEditId = null;
    state.tasks = TK.remove(state.tasks, id);
    save('task deleted');
    renderTasks();
    taskToastShow('Deleted');
    var after = TK.sortTasks(state.tasks, TODAY);
    var near = after[Math.min(idx, after.length - 1)];
    focusTask(near ? '.tk-tick[data-task-id="' + near.id + '"]' : '#taskInput');
  }

  function saveTaskEdit(form) {
    var id = form.getAttribute('data-task-edit');
    var cur = taskById(id);
    if (!cur) return;
    var patch = {
      text: form.elements.text.value,
      priority: form.elements.priority.value,
      repeat: form.elements.repeat.value,
      due: form.elements.due.value || null
    };
    var next = TK.editTask(cur, patch, TODAY);
    if (!next) {
      taskToastShow('Give the task a title');
      focusTask('.tk-editor[data-task-edit="' + id + '"] input[name="text"]');
      return;
    }
    state.tasks = TK.edit(state.tasks, id, patch, TODAY);
    taskEditId = null;
    save('task edited');
    renderTasks();
    taskToastShow('Saved');
    focusTask('.tk-more[data-task-id="' + id + '"]');
  }

  (function initTasks() {
    var form = $('#taskForm');
    var list = $('#taskList');
    if (!form || !TK) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var inp = $('#taskInput');
      var t = TK.createTask(inp ? inp.value : '', TODAY, (state.tasks || []).length);
      if (!t) return;
      state.tasks.push(t);
      if (inp) inp.value = '';
      save('task added');
      renderTasks();
      var msg = 'Added · ' + TK.dueLabel(t, TODAY);
      var rep = TK.repeatLabel(t);
      if (rep) msg += ' · ' + rep;
      taskToastShow(msg);
    });
    var emptyAdd = $('#taskEmptyAdd');
    if (emptyAdd) emptyAdd.addEventListener('click', function () { focusTask('#taskInput'); });
    var undoBtn = $('#taskUndo');
    if (undoBtn) undoBtn.addEventListener('click', undoTaskTick);
    if (!list) return;
    list.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-task-act]');
      if (!btn) {
        var tick = ev.target.closest('.tk-tick');
        if (tick) tickTask(tick.getAttribute('data-task-id'));
        return;
      }
      var act = btn.getAttribute('data-task-act');
      var id = btn.getAttribute('data-task-id');
      if (act === 'menu') {
        taskEditId = null;
        taskMenuId = taskMenuId === id ? null : id;
        renderTasks();
        focusTask(taskMenuId ? '.tk-menu [data-task-act="edit"]' : '.tk-more[data-task-id="' + id + '"]');
      } else if (act === 'edit') {
        taskMenuId = null; taskEditId = id;
        renderTasks();
        focusTask('.tk-editor[data-task-edit="' + id + '"] input[name="text"]');
      } else if (act === 'cancel-edit') {
        taskEditId = null;
        renderTasks();
        focusTask('.tk-more[data-task-id="' + id + '"]');
      } else if (act === 'delete') {
        deleteTask(id);
      } else if (act === 'snooze') {
        snoozeTask(id);
      }
    });
    list.addEventListener('submit', function (ev) {
      var f = ev.target.closest('.tk-editor');
      if (!f) return;
      ev.preventDefault();
      saveTaskEdit(f);
    });
    list.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && (taskMenuId || taskEditId)) {
        var id = taskMenuId || taskEditId;
        taskMenuId = null; taskEditId = null;
        renderTasks();
        focusTask('.tk-more[data-task-id="' + id + '"]');
      }
    });
  })();

  function partnerStreakDays() {
    var d = derive();
    var days = [];
    var start = Math.max(0, HISTORY.length - 30);
    for (var i = start; i < HISTORY.length; i++) {
      days.push(dayTicks(HISTORY[i], i === HISTORY.length - 1, d).some(Boolean));
    }
    return Partner.sharedStreak(days);
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function partnerFeedback(msg) {
    var el = $('#partnerFeedback');
    if (!el) return;
    el.textContent = msg || '';
    clearTimeout(partnerFeedback.t);
    if (msg) partnerFeedback.t = setTimeout(function () { var x = $('#partnerFeedback'); if (x) x.textContent = ''; }, 2400);
  }

  function renderPartner() {
    if (!state.partner.code) state.partner.code = Partner.makeCode((HISTORY[HISTORY.length - 1].date || 'today') + '|dayward');
    var codeEl = $('#partnerCode');
    if (codeEl) codeEl.textContent = state.partner.code;
    var streak = partnerStreakDays();
    var meta = $('#partnerStreak');
    if (meta) meta.textContent = 'Shared streak · ' + streak + (streak === 1 ? ' day' : ' days');
    var linked = !!state.partner.linked;
    var linkRow = $('#partnerLinkRow'), linkedRow = $('#partnerLinkedRow');
    if (linkRow) linkRow.hidden = linked;
    if (linkedRow) linkedRow.hidden = !linked;
    var pl = $('#partnerLinked');
    if (pl && linked) pl.textContent = 'Partner · ' + state.partner.linked;
  }

  function billEsc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderBill() {
    var teaser = $('#billTeaser');
    if (teaser) teaser.textContent = state.billSaved > 0 ? Bill.money(state.billSaved) + ' saved this year' : 'Paste a bill \u2014 flag duplicates and one-off charges';
    var savedEl = $('#billSaved');
    if (savedEl) savedEl.textContent = Bill.money(state.billSaved || 0) + ' saved this year';
  }

  function renderBillResult() {
    var host = $('#billResult');
    var letHost = $('#billLetter');
    if (!host) return;
    if (!billResult || !billResult.lines.length) {
      host.innerHTML = emptyState('No bill to check yet \u2014 paste one above, or try a sample.', 'Try a sample bill', 'bill-sample');
      if (letHost) letHost.innerHTML = '';
      return;
    }
    var r = billResult;
    var html = '<div class="bill-total">' +
      '<div class="bill-total-main"><span class="bill-total-k">Ask back</span><span class="bill-total-v">' + Bill.money(r.total) + '</span></div>' +
      '<span class="bill-total-s">' + r.flags.length + ' flag' + (r.flags.length === 1 ? '' : 's') + ' on ' + r.lines.length + ' lines \u00b7 ' + Bill.money(r.billed) + ' billed</span></div>';
    if (!r.flags.length) {
      html += emptyState('Nothing looks off on this bill.', 'Check another bill', 'bill-again');
    } else {
      html += '<ul class="bill-flags">';
      r.flags.forEach(function (f) {
        html += '<li class="bill-flag" data-kind="' + f.kind + '">' +
          '<span class="bill-flag-k">' + (BILL_KIND[f.kind] || f.kind) + '</span>' +
          '<span class="bill-flag-t">' + billEsc(f.text) + '</span>' +
          '<span class="bill-flag-a">' + Bill.money(f.amount) + '</span></li>';
      });
      html += '</ul>';
    }
    host.innerHTML = html;
    if (letHost) {
      if (r.flags.length) {
        letHost.innerHTML = '<div class="card bill-letter-card">' +
          '<div class="card-head"><span class="card-title">Dispute letter</span><span class="card-meta">' + r.flags.length + ' points \u00b7 ' + Bill.money(r.total) + '</span></div>' +
          '<pre class="bill-letter" id="billLetterText">' + billEsc(Bill.letter(r)) + '</pre>' +
          '<div class="bill-actions">' +
          '<button class="cta bill-cta" id="billCopy" type="button">Copy letter</button>' +
          '<button class="text-btn bill-save-btn" id="billSavedBtn" type="button"' + (r.savedFlag ? ' disabled' : '') + '>' + (r.savedFlag ? 'Added to saved this year' : 'Add ' + Bill.money(r.total) + ' to saved this year') + '</button>' +
          '</div></div>';
      } else { letHost.innerHTML = ''; }
    }
  }

  function runBillCheck() {
    var ta = $('#billText');
    if (!ta) return;
    billResult = Bill.audit(ta.value);
    renderBillResult();
  }

  function copyBillLetter() {
    var pre = $('#billLetterText');
    if (!pre) return;
    var text = pre.textContent;
    var btn = $('#billCopy');
    var flash = function () { if (btn) btn.textContent = 'Copied'; };
    var fallback = function () {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      } catch (e) { /* copy is best-effort */ }
      flash();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(flash, fallback);
    else fallback();
  }

  function markBillSaved() {
    if (!billResult || !billResult.flags.length || billResult.savedFlag) return;
    billResult.savedFlag = true;
    state.billSaved = Math.round((state.billSaved + billResult.total) * 100) / 100;
    save();
    renderBill();
    renderBillResult();
  }

  function openBill() {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'bill'); });
    $('#nav').classList.add('hidden');
    var scr = $('.screen[data-screen="bill"]');
    if (scr) scr.scrollTop = 0;
    renderBill();
    if (!billResult) runBillCheck();
  }

  function wxArtSvg(cond) {
    var s = '<svg class="wx-art" viewBox="0 0 132 104" aria-hidden="true">';
    if (cond === 'sun') {
      s += '<circle cx="66" cy="52" r="22" fill="#FFD166"/>' +
        '<g stroke="#FFD166" stroke-width="4" stroke-linecap="round" opacity=".85">' +
        '<path d="M66 8v10M66 86v10M22 52h10M100 52h10M35 21l7 7M90 77l7 7M97 21l-7 7M42 77l-7 7"/></g>' +
        '<circle cx="66" cy="52" r="6" fill="#FFE08A"/>';
    } else {
      if (cond === 'cloud') s += '<circle cx="94" cy="34" r="13" fill="#FFD166"/>';
      s += '<path d="M34 72h58a17 17 0 0 0 2.6-33.8 22 22 0 0 0-42.4 2.4A15.5 15.5 0 0 0 34 72Z" fill="#182131" stroke="#2E3D57" stroke-width="1.8"/>';
      s += '<path d="M43 49.4c2.6-6.4 8.4-10.6 15.2-11" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.8" stroke-linecap="round"/>';
      if (cond === 'rain') {
        s += '<g stroke="#6CCBFF" stroke-width="3.6" stroke-linecap="round">' +
          '<path d="M44 81l-4 12"/><path d="M62 81l-4 12"/><path d="M80 81l-4 12"/>' +
          '<path d="M53 86l-2 6"/><path d="M71 86l-2 6"/></g>';
      }
    }
    s += '</svg>';
    return s;
  }

  function wxStripSvg(wx) {
    var Wd = 322, H = 116;
    var g = WL.stripGeom(wx.hours, { w: Wd, h: 62, pad: 8 });
    var base = 78;
    var s = '<svg class="wx-strip" viewBox="0 0 ' + Wd + ' ' + H + '" role="img" aria-label="Hourly temperature and rain, ' + wx.place + '">';
    s += '<line x1="0" y1="' + base + '" x2="' + Wd + '" y2="' + base + '" stroke="rgba(255,255,255,.08)" stroke-width="1"/>';
    g.bars.forEach(function (b) {
      if (b.rain > 0) {
        var bh = Math.max(4, Math.round(b.frac * 26));
        s += '<rect x="' + (b.x - 3.5) + '" y="' + (base - bh) + '" width="7" height="' + bh + '" rx="2.5" fill="rgba(108,203,255,.82)"/>';
      }
    });
    s += '<polyline fill="none" stroke="#FFD166" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" points="' + g.pts.map(function (p) { return p.x + ',' + p.y; }).join(' ') + '"/>';
    g.pts.forEach(function (p, i) {
      if (i % 3 === 0 && i !== wx.nowHour) s += '<circle cx="' + p.x + '" cy="' + p.y + '" r="2.3" fill="#0E131D" stroke="#FFD166" stroke-width="1.7"/>';
    });
    var np = g.pts[wx.nowHour];
    s += '<circle cx="' + np.x + '" cy="' + np.y + '" r="4.4" fill="#FFD166" stroke="#0E131D" stroke-width="2"/>';
    [0, 6, 12, 18, 23].forEach(function (i) {
      var anchor = i === 0 ? 'start' : (i === 23 ? 'end' : 'middle');
      s += '<text x="' + g.pts[i].x + '" y="' + (H - 6) + '" text-anchor="' + anchor + '" class="wx-tick' + (i === 18 ? ' now' : '') + '">' + WL.fmtHour(i).slice(0, 2) + '</text>';
    });
    s += '</svg>';
    return s;
  }

  function wxDaysHtml(wx) {
    return wx.days.map(function (d) {
      return '<div class="wx-day">' +
        '<span class="wx-day-d">' + d.dow + '</span>' +
        '<span class="wx-day-i" data-c="' + d.cond + '"><svg class="ic"><use href="#i-w-' + d.cond + '"/></svg></span>' +
        '<span class="wx-day-t"><b>' + d.hi + '&deg;</b><i>' + d.lo + '&deg;</i></span>' +
        '</div>';
    }).join('');
  }

  var wxLive = null;

  function renderWeather() {
    if (!WXD || !WL) return;
    var W = wxLive || WXD;
    if (W.nowHour == null) W.nowHour = WXD.nowHour;
    var nowT = W.now != null ? W.now : W.hours[W.nowHour].t;
    var line = WL.dayLine(W);
    var rainH = WL.firstRain(W.hours);
    var hero = $('#wxHero');
    if (hero) hero.innerHTML = wxArtSvg(W.cond);
    var el;
    el = $('#wxTemp'); if (el) el.textContent = nowT + '°';
    el = $('#wxCond'); if (el) el.textContent = (W.cond === 'rain' && rainH >= 0 ? 'Rain from ' + WL.fmtHour(rainH) : W.cond.charAt(0).toUpperCase() + W.cond.slice(1));
    el = $('#wxHiLo'); if (el) el.textContent = 'H ' + W.hi + '° · L ' + W.lo + '°';
    el = $('#wxLineText'); if (el) el.textContent = line;
    /* wx:graph — hourly temperature + rain probability graph */
    var graphLib = window.DaywardWeatherGraph;
    var gEl = $('#wxGraph');
    if (gEl && graphLib) {
      gEl.innerHTML = graphLib.svg(WXD);
      el = $('#wxGraphSum'); if (el) el.textContent = graphLib.summary(WXD);
    }
    /* wx:screen — what to wear and sunrise/sunset on the Weather screen */
    var wearLib = window.DaywardWeatherWear, sunLib = window.DaywardWeatherSun;
    if (wearLib) {
      var wearInfo = wearLib.wear(WXD);
      el = $('#wxWearText'); if (el) el.textContent = wearInfo.text;
      el = $('#wxWearUse'); if (el) el.setAttribute('href', '#' + wearInfo.icon);
    }
    if (sunLib) {
      var sunInfo = sunLib.copy(WXD);
      el = $('#wxSunText'); if (el) el.textContent = sunInfo.line + ' · ' + sunInfo.countdown;
    }
    /* wx:nudges — rain around a planned run, high UV, sunset soon */
    var nudgeLib = window.DaywardWeatherNudges;
    var nudgeHost = $('#wxNudges');
    if (nudgeHost && nudgeLib) {
      var runEl = $('.station[data-key="move"] [data-f="time"]');
      var runAt = null;
      if (runEl) {
        var rm = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(runEl.textContent || '');
        if (rm) runAt = (+rm[1]) * 60 + (+rm[2]);
      }
      var ns = nudgeLib.nudges(WXD, { runAt: runAt });
      nudgeHost.innerHTML = ns.map(function (n) {
        return '<li class="wx-nudge" data-k="' + n.key + '"><svg class="ic" aria-hidden="true"><use href="#' + n.icon + '"/></svg><span>' + n.text + '</span></li>';
      }).join('');
      nudgeHost.hidden = ns.length === 0;
    }
    el = $('#wxHourly'); if (el) el.innerHTML = wxStripSvg(W);
    el = $('#wxDays'); if (el) el.innerHTML = wxDaysHtml(W);
    el = $('#wxWeekLine'); if (el) el.textContent = WL.weekLine(W);
    el = $('#wxEntryArt'); if (el) el.innerHTML = '<svg class="ic"><use href="#i-w-' + W.cond + '"/></svg>';
    el = $('#wxHourly'); if (el) el.innerHTML = wxStripSvg(W);
    el = $('#wxDays'); if (el) el.innerHTML = wxDaysHtml(W);
    el = $('#wxWeekLine'); if (el) el.textContent = WL.weekLine(W);
    el = $('#wxEntryArt'); if (el) el.innerHTML = '<svg class="ic"><use href="#i-w-' + W.cond + '"/></svg>';
    el = $('#wxEntryLine'); if (el) el.textContent = line;
    el = $('#wxEntrySub'); if (el) el.textContent = nowT + '° now · H ' + W.hi + '° · L ' + W.lo + '°';
    el = $('#wxPlaceLabel'); if (el) el.textContent = wxLive ? W.place : 'London · sample';
    el = $('#wxNote'); if (el) el.textContent = wxLive ? 'Live forecast · ' + W.attribution : 'Sample weather · deterministic prototype dataset';
  }

  function wxSetLive(live) {
    wxLive = live;
    if (live) {
      var h = new Date().getHours(), idx = 0;
      for (var i = 0; i < live.hours.length; i++) if (live.hours[i].h <= h) idx = i;
      live.nowHour = idx;
    }
    renderWeather();
  }

  function wxLoadPlace(place) {
    var st = $('#wxStatus');
    if (!WXL || typeof fetch !== 'function') { if (st) st.textContent = 'Live weather needs a connection.'; return; }
    if (st) st.textContent = 'Loading ' + place.name + '…';
    fetch(WXL.buildUrl(place.lat, place.lon, { place: place.name }))
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        wxSetLive(WXL.fromOpenMeteo(j, { place: place.name }));
        if (st) st.textContent = 'Live from Open-Meteo · ' + place.name;
      })
      .catch(function () {
        if (st) st.textContent = 'No connection — showing the last weather we had.';
        renderWeather();
      });
  }

  function wxInitPicker() {
    var pick = $('#wxPick'), panel = $('#wxPicker');
    if (!pick || !panel) return;
    pick.addEventListener('click', function () {
      var open = panel.hidden;
      panel.hidden = !open;
      pick.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { var inp = $('#wxCity'); if (inp) inp.focus(); }
    });
    function search() {
      var inp = $('#wxCity'), res = $('#wxResults'), st = $('#wxStatus');
      if (!inp || !WXL) return;
      var q = inp.value.trim();
      if (!q) { if (st) st.textContent = 'Type a city name first.'; return; }
      if (st) st.textContent = 'Searching ' + q + '…';
      fetch(WXL.geocodeUrl(q))
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var places = WXL.parseGeocode(j);
          if (res) res.innerHTML = places.length ? places.map(function (p, i) {
            return '<button type="button" class="wx-pick-opt" role="option" data-i="' + i + '">' + p.label + '</button>';
          }).join('') : '<p class="wx-pick-none">No city called ' + q.replace(/[<>&]/g, '') + '. Try a bigger town.</p>';
          if (res) Array.prototype.forEach.call(res.querySelectorAll('.wx-pick-opt'), function (b) {
            b.addEventListener('click', function () { wxLoadPlace(places[+b.getAttribute('data-i')]); });
          });
          if (st) st.textContent = places.length ? places.length + ' match' + (places.length === 1 ? '' : 'es') : '';
        })
        .catch(function () { if (st) st.textContent = 'No connection — search needs a signal.'; });
    }
    var go = $('#wxSearch'); if (go) go.addEventListener('click', search);
    var inp2 = $('#wxCity'); if (inp2) inp2.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } });
    var geo = $('#wxGeo');
    if (geo) geo.addEventListener('click', function () {
      var st = $('#wxStatus');
      if (!navigator.geolocation) { if (st) st.textContent = 'This browser cannot share a location.'; return; }
      if (st) st.textContent = 'Finding you…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        wxLoadPlace({ name: 'Here', lat: pos.coords.latitude, lon: pos.coords.longitude });
      }, function () { if (st) st.textContent = 'Location off — search by city instead.'; });
    });
    var sample = $('#wxSample');
    if (sample) sample.addEventListener('click', function () { wxSetLive(null); var st = $('#wxStatus'); if (st) st.textContent = 'Back to sample data.'; });
  }

  function openWeather() {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'weather'); });
    $('#nav').classList.add('hidden');
    var scr = $('.screen[data-screen="weather"]');
    if (scr) scr.scrollTop = 0;
    renderWeather();
  }

  function openHabits() {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'habits'); });
    $('#nav').classList.add('hidden');
    var scr = $('.screen[data-screen="habits"]');
    if (scr) scr.scrollTop = 0;
    renderHabits();
    renderHabitIcons();
    renderHabitTemplates();
  }

  (function initTools() {
    var wxEntry = $('#wxEntry');
    if (wxEntry) wxEntry.addEventListener('click', openWeather);
    var wxBack = $('#wxBack');
    if (wxBack) wxBack.addEventListener('click', function () { setTab('today'); });
    var hEntry = $('#habitsEntry');
    if (hEntry) hEntry.addEventListener('click', openHabits);
    var hBack = $('#habitBack');
    if (hBack) hBack.addEventListener('click', function () { setTab('today'); });
    wxInitPicker();
  })();

  function setListening(on) {
    listening = on;
    var btn = $('#noteMic'), hint = $('#noteHint');
    if (btn) { btn.classList.toggle('listening', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    if (hint) hint.textContent = on ? 'Listening…' : '';
    var stopBtn = $('#noteStop');
    if (stopBtn) stopBtn.hidden = !on;
  }

  function stopVoice() {
    if (recog) { try { recog.stop(); } catch (e) {} }
    setListening(false);
  }

  function toggleVoice() {
    if (!SpeechRec) return;
    if (listening) { stopVoice(); return; }
    var input = $('#noteInput');
    var base = input.value.replace(/\s+$/, '');
    try {
      recog = new SpeechRec();
      recog.lang = 'en-GB';
      recog.interimResults = true;
      recog.continuous = false;
      recog.onresult = function (ev) {
        var said = '';
        for (var i = 0; i < ev.results.length; i++) said += ev.results[i][0].transcript;
        said = said.replace(/\s+/g, ' ').trim();
        input.value = ((base ? base + ' ' : '') + said).slice(0, N.MAX_LEN);
        updateNoteCount();
      };
      recog.onerror = function (ev) {
        setListening(false);
        var hint = $('#noteHint');
        if (hint) hint.textContent = (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') ? 'Mic blocked — type instead' : 'Didn’t catch that — try again';
        setTimeout(function () { if (!listening && hint) hint.textContent = ''; }, 2400);
      };
      recog.onend = function () { setListening(false); };
      recog.start();
      setListening(true);
    } catch (e) { setListening(false); }
  }

  function initVoice() {
    var btn = $('#noteMic');
    if (!btn) return;
    if (!SpeechRec) { btn.hidden = true; return; }
    btn.hidden = false;
    btn.addEventListener('click', toggleVoice);
    var stopBtn = $('#noteStop');
    if (stopBtn) stopBtn.addEventListener('click', stopVoice);
  }

  var coursesView = { strandId: null, courseId: null, pick: null, lesson: 0 };

  function coursesAnchor(label, num, unit, sub) {
    var el = $('#coursesAnchorLabel'); if (el) el.textContent = label;
    var p = $('#coursesPct'); if (p) p.textContent = String(num);
    var u = $('#coursesUnit'); if (u) u.textContent = unit;
    var s = $('#coursesSource'); if (s) s.textContent = sub;
  }

  function renderCourses() {
    var body = $('#coursesBody');
    if (!body) return;
    var strands = CRS.normalise(CANON);
    var tot = CRS.totals(strands, state.courses);
    if ($('#coursesLinkTitle')) $('#coursesLinkTitle').textContent = strands.length + ' strands · ' + tot.total + ' courses';
    if ($('#coursesLinkCount')) $('#coursesLinkCount').textContent = tot.read + ' / ' + tot.total + ' read';

    if (!strands.length) {
      $('#coursesBackText').textContent = 'Study';
      $('#coursesBig').textContent = 'Courses';
      coursesAnchor('Read', 0, '%', 'No strands yet');
      body.innerHTML = '<div class="courses-empty"><b>No courses yet</b><span>The learning canon loads with the app data.</span></div>';
      return;
    }

    if (coursesView.courseId) {
      var found = CRS.findCourse(strands, coursesView.courseId);
      if (!found) { coursesView = { strandId: null, courseId: null, pick: null, lesson: 0 }; return renderCourses(); }
      var co = found.course;
      var les = CRS.courseLessons(co);
      var li = Math.max(0, Math.min(coursesView.lesson || 0, les.length - 1));
      var les1 = les[li];
      var spr = CRS.strandProgress(found.strand, state.courses);
      var read = CRS.isRead(state.courses, co.id);
      $('#coursesBackText').textContent = found.strand.name;
      $('#coursesBig').textContent = co.title;
      coursesAnchor('Lesson', li + 1, 'of ' + les.length, spr.read + ' of ' + spr.total + ' read in ' + found.strand.name);
      var q = les1.quiz || { q: '', options: [], answer: 0 };
      var opts = (q.options || []).map(function (o, i) {
        var cls = 'qz-opt';
        if (coursesView.pick != null) {
          if (i === q.answer) cls += ' right';
          else if (i === coursesView.pick) cls += ' wrong';
        }
        return '<button class="' + cls + '" data-opt="' + i + '" type="button" aria-pressed="' + (coursesView.pick === i) + '">' + escapeHtml(o) + '</button>';
      }).join('');
      var fb = '';
      if (coursesView.pick != null) {
        fb = coursesView.pick === q.answer
          ? '<div class="qz-fb right" role="status">Right. ' + escapeHtml(q.options[q.answer]) + '</div>'
          : '<div class="qz-fb wrong" role="status">Not quite — the answer is <b>' + escapeHtml(q.options[q.answer]) + '</b>.</div>';
      }
      var more = li < les.length - 1;
      var foot = more
        ? '<div class="course-foot"><button class="ls-done next" id="courseNext" type="button"><span>Next lesson</span><svg class="ic" aria-hidden="true"><use href="#i-right"/></svg></button></div>'
        : '<div class="course-foot"><button class="ls-done' + (read ? ' done' : '') + '" id="courseDone" type="button"><svg class="ic" aria-hidden="true"><use href="#i-check"/></svg><span>' + (read ? 'Read' : 'Mark as read') + '</span></button></div>';
      body.innerHTML = '<div class="course-meta">' + escapeHtml(les1.title || ('Lesson ' + (li + 1))) + '</div>' +
        '<div class="course-body">' + escapeHtml(les1.body) + '</div>' +
        '<div class="quiz"><div class="qz-q">' + escapeHtml(q.q) + '</div><div class="qz-opts">' + opts + '</div>' + fb + '</div>' + foot;
      return;
    }

    if (coursesView.strandId) {
      var strand = CRS.findStrand(strands, coursesView.strandId);
      if (!strand) { coursesView = { strandId: null, courseId: null, pick: null, lesson: 0 }; return renderCourses(); }
      $('#coursesBackText').textContent = 'Courses';
      $('#coursesBig').textContent = strand.name;
      var sp = CRS.strandProgress(strand, state.courses);
      var next = CRS.nextUnread(strand, state.courses);
      coursesAnchor('Read', sp.pct, '%', sp.read + ' of ' + sp.total + ' read' + (strand.blurb ? ' · ' + strand.blurb : ''));
      body.innerHTML = (strand.blurb ? '<div class="strand-meta">' + escapeHtml(strand.blurb) + '</div>' : '') +
        strand.courses.map(function (c) {
          var done = CRS.isRead(state.courses, c.id);
          var isNext = !done && next && next.id === c.id;
          var n = CRS.courseLessons(c).length;
          return '<button class="course-row' + (done ? ' done' : '') + (isNext ? ' next' : '') + '" data-course="' + c.id + '" type="button">' +
            '<span class="cr-check"><svg class="ic" aria-hidden="true"><use href="#i-check"/></svg></span>' +
            '<span class="cr-body"><span class="cr-title">' + escapeHtml(c.title) + '</span>' +
            '<span class="cr-sub">' + (isNext ? 'Next · ' : '') + n + (n === 1 ? ' lesson' : ' lessons') + '</span></span>' +
            '<svg class="ic cr-go" aria-hidden="true"><use href="#i-right"/></svg></button>';
        }).join('');
      return;
    }

    $('#coursesBackText').textContent = 'Study';
    $('#coursesBig').textContent = 'Courses';
    coursesAnchor('Read', tot.pct, '%', strands.length + ' strands · ' + tot.read + ' of ' + tot.total + ' read');
    body.innerHTML = strands.map(function (s) {
      var p = CRS.strandProgress(s, state.courses);
      return '<button class="strand-row" data-strand="' + s.id + '" type="button">' +
        '<span class="sr-body"><span class="sr-name">' + escapeHtml(s.name) + '</span>' +
        '<span class="sr-blurb">' + escapeHtml(s.blurb || '') + '</span></span>' +
        '<span class="sr-prog"><b>' + p.read + ' of ' + p.total + '</b><i><em style="width:' + p.pct + '%"></em></i></span></button>';
    }).join('');
  }

  function drawDotMatrixCanvas(c, text, cx, top, o) {
    var chars = String(text).split('');
    var cols = chars.length * 6 - 1;
    var w = cols * (o.cell + o.gapX) - o.gapX;
    var x0 = cx - w / 2;
    c.fillStyle = o.color;
    chars.forEach(function (ch, idx) {
      var g = GLYPHS[ch];
      if (!g) return;
      for (var r = 0; r < 7; r++) {
        for (var col = 0; col < 5; col++) {
          if (g[r].charAt(col) === '1') {
            c.beginPath();
            c.arc(x0 + (idx * 6 + col) * (o.cell + o.gapX) + o.dot, top + r * (o.cell + o.gapY) + o.dot, o.dot, 0, Math.PI * 2);
            c.fill();
          }
        }
      }
    });
    return { width: w, height: 7 * (o.cell + o.gapY) - o.gapY };
  }

  function drawWrappedCard() {
    var w = wrappedStats();
    var W = 1080, H = 1920;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    if (!c) return null;
    var INK = '#D8FF3E', BG = '#123B24', CREAM = '#F3E4C3';
    var MONO = '"DM Mono", ui-monospace, monospace';
    var SANS = '"Bricolage Grotesque", system-ui, sans-serif';

    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    var glow = c.createRadialGradient(W / 2, 260, 0, W / 2, 260, 1000);
    glow.addColorStop(0, 'rgba(216,255,62,.16)');
    glow.addColorStop(1, 'rgba(216,255,62,0)');
    c.fillStyle = glow; c.fillRect(0, 0, W, H);

    c.textBaseline = 'alphabetic';
    c.fillStyle = INK; c.globalAlpha = 0.72;
    c.font = '500 30px ' + MONO;
    c.textAlign = 'left'; c.fillText('DAYWARD', 84, 132);
    c.textAlign = 'right'; c.fillText('2026 WRAPPED', W - 84, 132);
    c.globalAlpha = 1;

    drawDotMatrixCanvas(c, '2026', W / 2, 236, { cell: 30, gapX: 12, gapY: 10, dot: 8.6, color: INK });

    c.fillStyle = INK;
    c.font = '500 30px ' + MONO;
    c.textAlign = 'left';
    c.fillText('YOUR STRONGEST THREAD', 84, 648);
    c.font = '700 156px ' + SANS;
    c.fillText(w.topName, 76, 800);
    c.font = '700 86px ' + SANS;
    c.fillText('showed up most.', 84, 900);

    c.globalAlpha = 0.82;
    c.font = '400 30px ' + MONO;
    c.fillText(w.topCount + ' days · ' + w.logged + ' logged · ' + w.checkins + ' check-ins', 84, 962);
    c.globalAlpha = 1;

    c.fillStyle = 'rgba(216,255,62,.28)';
    c.fillRect(84, 1016, W - 168, 2);

    c.fillStyle = INK; c.globalAlpha = 0.72;
    c.font = '500 28px ' + MONO;
    c.fillText('THE FOUR AREAS · DAYS', 84, 1074);
    c.globalAlpha = 1;

    var hues = { move: '#FF9560', screen: '#6CCBFF', sleep: '#9A97FF', supps: '#B9E87A' };
    var names = { move: 'Move', screen: 'Screen', sleep: 'Sleep', supps: 'Supps' };
    var y = 1114;
    ['move', 'screen', 'sleep', 'supps'].forEach(function (k) {
      var n = w.areaCounts[k];
      c.fillStyle = hues[k];
      c.beginPath(); c.arc(110, y + 40, 14, 0, Math.PI * 2); c.fill();
      c.fillStyle = CREAM;
      c.font = '700 52px ' + SANS;
      c.textAlign = 'left';
      c.fillText(names[k], 148, y + 60);
      c.textAlign = 'right';
      c.font = '700 62px ' + SANS;
      c.fillText(String(n), W - 84, y + 58);
      c.textAlign = 'left';
      c.fillStyle = 'rgba(243,228,195,.16)';
      c.fillRect(84, y + 86, W - 168, 8);
      c.fillStyle = hues[k];
      c.fillRect(84, y + 86, Math.max(10, Math.round((W - 168) * n / w.days)), 8);
      y += 138;
    });

    c.fillStyle = INK; c.globalAlpha = 0.62;
    c.font = '400 26px ' + MONO;
    c.fillText('Sample ' + w.days + ' days · Dayward', 84, H - 108);
    c.textAlign = 'right';
    c.fillText('one place for your whole day', W - 84, H - 108);
    c.textAlign = 'left'; c.globalAlpha = 1;
    return cv;
  }

  function downloadWrappedCard() {
    var cv = drawWrappedCard();
    if (!cv) return;
    window.__lastWrappedCard = cv;
    var save = function (url, revoke) {
      var a = document.createElement('a');
      a.href = url;
      a.download = 'dayward-wrapped-2026.png';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { if (revoke) URL.revokeObjectURL(url); a.remove(); }, 1500);
    };
    if (cv.toBlob) {
      cv.toBlob(function (blob) {
        if (blob) save(URL.createObjectURL(blob), true);
        else save(cv.toDataURL('image/png'), false);
      }, 'image/png');
    } else {
      save(cv.toDataURL('image/png'), false);
    }
  }

  function askContext() {
    var d = derive();
    var wk = RV.stats(LAST7);
    var lw = RV.stats(HISTORY.slice(-14, -7));
    var sc = sleepScore();
    return {
      mood: {
        label: d.m.label,
        weekAvg: Math.round(wk.moodAvg * 10) / 10,
        delta: Math.round((Math.round(wk.moodAvg * 10) - Math.round(lw.moodAvg * 10))) / 10,
        readout: d.m.readout
      },
      sleep: {
        avg: Math.round(wk.sleepAvg), nights7: wk.sleep7h, today: TODAY_DATA.sleepMin,
        score: sc.score, bed: fmtClock(state.sleepPlan.bedtimeMin), wake: fmtClock(state.sleepPlan.wakeMin)
      },
      screen: { today: state.screenTodayMin, cap: d.m.capMin, left: d.remaining, avg: Math.round(wk.screenAvg), under: wk.screenOk },
      move: { sessions: wk.moveDays, volume: wk.volume, todayTitle: d.moveTitle, todayVolume: d.volumeToday, exercises: state.exercises.filter(Boolean).length, done: d.moveDone },
      supps: {
        taken: state.supps.filter(Boolean).length, total: state.supps.length,
        missing: D.supps.filter(function (s, i) { return !state.supps[i]; }).map(function (s) { return s.name; }),
        fullDays: wk.suppsAll, days: wk.n
      },
      week: { sessions: wk.moveDays, fullDays: wk.suppsAll, mood: Math.round(wk.moodAvg * 10) / 10 }
    };
  }

  function askAddBubble(who, text) {
    var log = $('#askLog');
    if (!log) return;
    var el = document.createElement('div');
    el.className = 'ask-msg ' + who;
    el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
  }

  function askFallbackCard(res) {
    var log = $('#askLog');
    if (!log) return;
    var card = document.createElement('div');
    card.className = 'ask-fallback';
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', 'Ask me anything');
    var kick = document.createElement('span');
    kick.className = 'af-kicker';
    kick.textContent = 'Ask me anything';
    card.appendChild(kick);
    var line = document.createElement('p');
    line.className = 'af-line';
    line.textContent = res.nearest
      ? 'Type your own question below, or start with ' + res.nearest.label + '.'
      : 'Type your own question below.';
    card.appendChild(line);
    if (res.nearest) {
      var go = document.createElement('button');
      go.type = 'button';
      go.className = 'af-go';
      go.setAttribute('data-ask', res.nearest.q);
      var span = document.createElement('span');
      span.textContent = 'Ask about ' + res.nearest.label;
      go.appendChild(span);
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'ic');
      svg.setAttribute('aria-hidden', 'true');
      var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#i-right');
      svg.appendChild(use);
      go.appendChild(svg);
      card.appendChild(go);
    }
    log.appendChild(card);
    log.scrollTop = log.scrollHeight;
  }

  function renderAskChips(list) {
    var box = $('#askChips');
    if (!box) return;
    var energyChip = box.querySelector('#askChipEnergy');
    box.innerHTML = '';
    if (energyChip) box.appendChild(energyChip);
    (list && list.length ? list : ASK.suggestions).forEach(function (s) {
      var b = document.createElement('button');
      b.className = 'ask-chip';
      b.type = 'button';
      b.textContent = s.label;
      b.setAttribute('data-ask', s.q);
      box.appendChild(b);
    });
  }

  function askSend(text) {
    var q = String(text == null ? '' : text).trim();
    if (!q) return;
    askAddBubble('me', q);
    var res = askReply(q);
    askAddBubble('bot', res.text);
    if (res.fallback) {
      askFallbackCard(res);
      renderAskChips(res.examples);
      var bound = $('#askBoundary');
      if (bound) bound.textContent = res.boundary || ASK.BOUNDARY_SHORT;
    } else {
      renderAskChips(ASK.suggestions);
    }
    askTick();
  }


  var ttDraft = null;

  function ttDefault() {
    var t = (state.tomorrow && state.tomorrow.setOn === TODAY) ? state.tomorrow : null;
    return {
      train: (t && TOMORROW_PICKS.indexOf(t.train) >= 0) ? t.train : (state.movePick || 'Push day'),
      wakeMin: (t && Number.isFinite(t.wakeMin)) ? t.wakeMin : state.sleepPlan.wakeMin,
      priority: (t && t.priority) ? t.priority : ''
    };
  }

  function renderTonight() {
    var evening = NOW_MIN >= 20 * 60;
    var btn = $('#openTonight');
    if (btn) {
      btn.style.display = evening ? '' : 'none';
      btn.classList.toggle('pending', evening && !(state.tomorrow && state.tomorrow.setOn === TODAY));
    }
    var brief = $('#morningBrief');
    if (brief) {
      var show = NOW_MIN < 12 * 60 && state.tomorrow && state.tomorrow.setOn !== TODAY;
      brief.hidden = !show;
      if (show) {
        var t = state.tomorrow;
        var el = $('#briefText');
        el.textContent = '';
        var b = document.createElement('b');
        b.textContent = t.train;
        el.appendChild(b);
        el.appendChild(document.createTextNode((currentLang() === 'cy' ? ' · deffro ' : ' · wake ') + fmtClock(t.wakeMin) + (t.priority ? ' · ' + t.priority : '')));
      }
    }
  }

  function renderTonightSheet() {
    var t = ttDraft || (ttDraft = ttDefault());
    var trainBox = $('#ttTrain');
    trainBox.innerHTML = '';
    TOMORROW_PICKS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tt-chip' + (t.train === p ? ' sel' : '');
      b.setAttribute('aria-pressed', t.train === p ? 'true' : 'false');
      b.textContent = p;
      b.addEventListener('click', function () { ttDraft.train = p; renderTonightSheet(); });
      trainBox.appendChild(b);
    });
    var wakeBox = $('#ttWake');
    wakeBox.innerHTML = '';
    var wakes = WAKE_PICKS.slice();
    if (wakes.indexOf(t.wakeMin) < 0) wakes.push(t.wakeMin);
    wakes.sort(function (a, b) { return a - b; });
    wakes.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tt-chip' + (t.wakeMin === m ? ' sel' : '');
      b.setAttribute('aria-pressed', t.wakeMin === m ? 'true' : 'false');
      b.textContent = fmtClock(m);
      b.addEventListener('click', function () { ttDraft.wakeMin = m; renderTonightSheet(); });
      wakeBox.appendChild(b);
    });
    var prioBox = $('#ttPrio');
    prioBox.innerHTML = '';
    PRIO_PICKS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tt-chip' + (t.priority === p ? ' sel' : '');
      b.setAttribute('aria-pressed', t.priority === p ? 'true' : 'false');
      b.textContent = p;
      b.addEventListener('click', function () { ttDraft.priority = p; renderTonightSheet(); });
      prioBox.appendChild(b);
    });
    $('#ttPriority').value = t.priority;
  }

  function openTonight() {
    ttDraft = null;
    renderTonightSheet();
    var sheet = $('#tonightSheet');
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
  }

  function closeTonight() {
    var sheet = $('#tonightSheet');
    if (!sheet) return;
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    var save = $('#ttSave');
    if (save) { save.classList.remove('done'); save.textContent = 'Set tomorrow'; }
  }

  function saveTonight() {
    var t = ttDraft || ttDefault();
    state.tomorrow = { setOn: TODAY, train: t.train, wakeMin: t.wakeMin, priority: String(t.priority || '').trim() };
    state.movePick = t.train;
    state.sleepPlan = { bedtimeMin: state.sleepPlan.bedtimeMin, wakeMin: t.wakeMin };
    save();
    var btn = $('#ttSave');
    if (btn) { btn.classList.add('done'); btn.textContent = 'Set for tomorrow ✓'; }
    setTimeout(function () { closeTonight(); renderAll(); renderTonight(); }, 420);
  }


  /* ---------- keyboard: tabs, week, palette, cheatsheet ---------- */
  var KEYS = window.DaywardKeys;
  var paletteMatches = [];
  var paletteIndex = 0;
  var paletteReturnFocus = null;
  var cheatReturnFocus = null;

  function isTypingEl(el) {
    if (!el) return false;
    var tag = (el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable === true;
  }

  function dialogOpen() {
    var ds = document.querySelectorAll('[role="dialog"]');
    for (var i = 0; i < ds.length; i++) {
      var el = ds[i];
      if (el.classList.contains('open')) return true;
      var p = el.parentElement;
      while (p && p !== document.body) {
        if (p.classList && p.classList.contains('open')) return true;
        p = p.parentElement;
      }
    }
    return false;
  }

  function renderPalette() {
    var list = $('#paletteList');
    if (!list) return;
    var q = $('#paletteInput') ? $('#paletteInput').value : '';
    paletteMatches = KEYS.match(q);
    if (paletteIndex >= paletteMatches.length) paletteIndex = 0;
    var html = '';
    var group = '';
    paletteMatches.forEach(function (c, i) {
      if (c.group !== group) { group = c.group; html += '<div class="pl-group">' + escapeHtml(group) + '</div>'; }
      html += '<button type="button" class="pl-item' + (i === paletteIndex ? ' sel' : '') + '" role="option" aria-selected="' + (i === paletteIndex ? 'true' : 'false') + '" data-cmd="' + i + '">' +
        '<span class="pl-name">' + escapeHtml(c.label) + '</span>' +
        (c.hint ? '<span class="pl-hint">' + escapeHtml(c.hint) + '</span>' : '') + '</button>';
    });
    list.innerHTML = html;
    var empty = $('#paletteEmpty');
    if (empty) empty.hidden = paletteMatches.length > 0;
  }

  function openPalette() {
    var el = $('#palette');
    if (!el) return;
    paletteReturnFocus = document.activeElement;
    paletteIndex = 0;
    var inp = $('#paletteInput');
    if (inp) inp.value = '';
    renderPalette();
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    if (inp) inp.focus();
  }

  function closePalette(refocus) {
    var el = $('#palette');
    if (!el || !el.classList.contains('open')) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (refocus !== false && paletteReturnFocus && paletteReturnFocus.focus) paletteReturnFocus.focus();
    paletteReturnFocus = null;
  }

  function runCommand(cmd) {
    if (!cmd || !cmd.action) return;
    var a = cmd.action;
    closePalette(false);
    if (a.type === 'tab') setTab(a.tab);
    else if (a.type === 'week') openWeek();
    else if (a.type === 'yearlog') openYearlog();
    else if (a.type === 'calendar') openCalendar();
    else if (a.type === 'reminders') openReminders();
    else if (a.type === 'settings') openSettings();
    else if (a.type === 'ask') openAsk();
    else if (a.type === 'cheatsheet') openCheatsheet();
  }

  function renderCheatsheet() {
    var box = $('#cheatList');
    if (!box || !KEYS) return;
    box.innerHTML = KEYS.SHORTCUTS.map(function (s) {
      var keys = s.keys.map(function (k) { return '<kbd>' + escapeHtml(k) + '</kbd>'; }).join('');
      return '<div class="ch-row"><span class="ch-keys">' + keys + '</span><span class="ch-label">' + escapeHtml(s.label) + '</span></div>';
    }).join('');
  }

  function openCheatsheet() {
    var el = $('#cheatsheet');
    if (!el) return;
    cheatReturnFocus = document.activeElement;
    renderCheatsheet();
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    var close = $('#cheatsheetClose');
    if (close) close.focus();
  }

  function closeCheatsheet() {
    var el = $('#cheatsheet');
    if (!el || !el.classList.contains('open')) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (cheatReturnFocus && cheatReturnFocus.focus) cheatReturnFocus.focus();
    cheatReturnFocus = null;
  }

  if (KEYS) {
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if ($('#palette') && $('#palette').classList.contains('open')) { ev.preventDefault(); closePalette(); return; }
        if ($('#cheatsheet') && $('#cheatsheet').classList.contains('open')) { ev.preventDefault(); closeCheatsheet(); return; }
      }
      var act = KEYS.plan(ev, { typing: isTypingEl(document.activeElement), modal: dialogOpen() });
      if (!act) return;
      if (act.type === 'tab') { ev.preventDefault(); setTab(act.tab); }
      else if (act.type === 'week') {
        ev.preventDefault();
        var wk = $('.screen[data-screen="week"]');
        if (wk && wk.classList.contains('active')) closeWeek(); else openWeek();
      }
      else if (act.type === 'palette') { ev.preventDefault(); openPalette(); }
      else if (act.type === 'cheatsheet') { ev.preventDefault(); openCheatsheet(); }
    });

    if ($('#palette')) {
      $('#paletteScrim').addEventListener('click', function () { closePalette(); });
      $('#paletteClose').addEventListener('click', function () { closePalette(); });
      $('#paletteInput').addEventListener('input', function () { paletteIndex = 0; renderPalette(); });
      $('#paletteInput').addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowDown') { ev.preventDefault(); paletteIndex = Math.min(paletteIndex + 1, Math.max(paletteMatches.length - 1, 0)); renderPalette(); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); paletteIndex = Math.max(paletteIndex - 1, 0); renderPalette(); }
        else if (ev.key === 'Enter') { ev.preventDefault(); if (paletteMatches[paletteIndex]) runCommand(paletteMatches[paletteIndex]); }
      });
      $('#paletteList').addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-cmd]');
        if (!b) return;
        var i = +b.getAttribute('data-cmd');
        runCommand(paletteMatches[i]);
      });
    }

    if ($('#cheatsheet')) {
      $('#cheatsheetScrim').addEventListener('click', function () { closeCheatsheet(); });
      $('#cheatsheetClose').addEventListener('click', function () { closeCheatsheet(); });
    }
  }

  /* ---------- 30-day challenge ---------- */
  var chgConfirm = '';
  var chgConfirmTimer = null;
  var chgLastChecked = 0;

  function chgDef() { return state.challenge && CH ? CH.byId(state.challenge.id) : null; }

  function chgSound(kind) {
    if (!soundOn()) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime;
    if (kind === 'complete') {
      [392, 523.25, 659.25, 783.99].forEach(function (f, i) { playChime(ctx, t + i * 0.14, f); });
    } else {
      playTick(ctx, t, kind === 'pick' ? 880 : 1040);
    }
  }

  function renderChallengeTeaser() {
    var el = $('#challengeTeaser');
    if (!el || !CH) return;
    var ch = state.challenge, def = chgDef();
    if (!ch || !def) { el.textContent = 'Pick a challenge · one check a day'; return; }
    var p = CH.progress(ch, TODAY);
    if (!p || p.status === 'upcoming') { el.textContent = def.name + ' · starts ' + fmtDateShort(ch.start); return; }
    if (p.status === 'complete') el.textContent = def.name + ' · complete · 30 of 30';
    else if (p.status === 'ended') el.textContent = def.name + ' · ended · ' + p.done + ' of 30';
    else if (p.status === 'paused') el.textContent = def.name + ' · paused before day ' + p.day;
    else el.textContent = def.name + ' · day ' + p.day + ' of 30 · ' + p.done + ' done';
  }

  function chgEmptyHtml() {
    var rows = CH.LIST.map(function (c) {
      return '<button type="button" class="chg-pick" data-chg="' + c.id + '" style="--p-ac:' + c.rgb + '">' +
        '<span class="chg-pick-dot" aria-hidden="true"></span>' +
        '<span class="chg-pick-body"><span class="chg-pick-name">' + esc(c.name) + '</span>' +
        '<span class="chg-pick-line">' + esc(c.line) + '</span></span>' +
        '<svg class="ic"><use href="#i-right"/></svg></button>';
    }).join('');
    return '<div class="area-head"><div class="area-title"><h2>Pick a challenge</h2></div></div>' +
      '<div class="anchor">' +
        '<div class="anchor-label">One check a day</div>' +
        '<div class="anchor-num"><span class="big">30</span><span class="unit">days</span></div>' +
        '<div class="anchor-sub">Pick one. Check in once a day. The grid fills in behind you.</div>' +
      '</div>' +
      '<div class="chg-picks">' + rows + '</div>';
  }

  function renderChallenge() {
    if (!CH) return;
    var scr = $('.screen[data-screen="challenge"]');
    var body = $('#chgBody');
    if (!scr || !body) return;
    var def = chgDef();
    var rgb = def ? def.rgb : '255,209,102';
    scr.style.setProperty('--ac', rgb);
    scr.style.setProperty('--acrgb', rgb);
    var kicker = $('#chgKicker');
    if (kicker) kicker.textContent = def ? def.kicker + ' · 30-day challenge' : '30-day challenge';

    var ch = state.challenge;
    if (!ch || !def) { body.innerHTML = chgEmptyHtml(); return; }
    var p = CH.progress(ch, TODAY);
    if (!p) { state.challenge = null; body.innerHTML = chgEmptyHtml(); return; }

    var paused = p.status === 'paused';
    var complete = p.status === 'complete';
    var ended = p.status === 'ended';
    var todayCell = null;
    p.cells.forEach(function (c) { if (c.date === TODAY) todayCell = c; });

    var source = complete ? 'Complete' : paused ? 'Paused' : ended ? 'Window closed' : p.status === 'upcoming' ? ('Starts ' + fmtDateShort(ch.start)) : ('Day ' + p.day + ' of 30');

    var cells = p.cells.map(function (c) {
      var cls = 'chg-cell ' + c.status + (c.n === chgLastChecked ? ' pop' : '');
      var glyph = c.status === 'done'
        ? '<svg class="ic" aria-hidden="true"><use href="#i-check"/></svg>'
        : '<span class="chg-n">' + c.n + '</span>';
      if (c.status === 'today') {
        return '<button type="button" class="' + cls + '" data-chg-check="1" aria-label="Day ' + c.n + ', today. Check in">' + glyph + '</button>';
      }
      return '<span class="' + cls + '" aria-hidden="true">' + glyph + '</span>';
    }).join('');

    var html = '<div class="area-head">' +
      '<div class="area-title"><h2>' + esc(def.name) + '</h2><span class="area-source">' + source + '</span></div>' +
    '</div>';

    if (complete) {
      html += '<div class="anchor">' +
        '<div class="anchor-label">Days done</div>' +
        '<div class="anchor-num"><span class="big">30</span><span class="unit">/ 30</span></div>' +
        '<div class="anchor-sub"><b>Complete.</b> ' + fmtDateShort(ch.start) + ' → ' + fmtDateShort(p.end) + '</div>' +
      '</div>';
    } else if (ended) {
      html += '<div class="anchor">' +
        '<div class="anchor-label">Days done</div>' +
        '<div class="anchor-num"><span class="big">' + p.done + '</span><span class="unit">/ 30</span></div>' +
        '<div class="anchor-sub">' + p.missed + ' missed · the window closed on ' + fmtDateShort(p.end) + '</div>' +
      '</div>';
    } else {
      html += '<div class="anchor">' +
        '<div class="anchor-label">' + (paused ? 'Paused before day' : 'Day') + '</div>' +
        '<div class="anchor-num"><span class="big">' + p.day + '</span><span class="unit">/ 30</span></div>' +
        '<div class="anchor-sub"><b>' + p.done + ' done</b> · ' + p.missed + ' missed · ' + p.left + ' left' + (paused ? ' · clock frozen' : '') + '</div>' +
      '</div>';
    }

    var chgKey = '<span class="chg-ki"><i class="k-done"></i>Done</span>' +
      (paused ? '<span class="chg-ki"><i class="k-paused"></i>Paused</span>' : '<span class="chg-ki"><i class="k-today"></i>Today</span>') +
      '<span class="chg-ki"><i class="k-missed"></i>Missed</span>';
    html += '<div class="chg-gridcard">' +
      '<div class="card-head"><span class="card-title">The 30 days</span><span class="card-meta">' + p.done + ' done · ' + p.missed + ' missed</span></div>' +
      '<div class="chg-grid" role="group" aria-label="30-day grid, ' + p.done + ' done, ' + p.missed + ' missed' + (todayCell && todayCell.status === 'today' ? ', today open' : '') + '">' + cells + '</div>' +
      '<div class="chg-key">' + chgKey + '</div>' +
    '</div>';

    if (complete) {
      html += '<div class="chg-goal chg-goal-done">' +
        '<span class="chg-goal-kicker">30 of 30</span>' +
        '<p class="chg-goal-text">A full 30 days, checked in. Restart it whenever you want another run.</p>' +
      '</div>';
    } else if (ended) {
      html += '<div class="chg-goal chg-goal-done">' +
        '<span class="chg-goal-kicker">Run closed</span>' +
        '<p class="chg-goal-text">The 30 days ran out with ' + p.done + ' checked in. Restart to take another run at it.</p>' +
      '</div>';
    } else {
      html += '<div class="chg-goal">' +
        '<span class="chg-goal-kicker">' + (paused ? 'Paused at day ' + p.day : 'Day ' + p.day + ' · ' + fmtDateShort(TODAY)) + '</span>' +
        '<p class="chg-goal-text">' + esc(CH.goalFor(ch, p.day)) + '</p>' +
      '</div>';
    }

    if (paused) {
      html += '<button type="button" class="chg-cta" id="chgResume">Resume challenge</button>';
    } else if (todayCell && todayCell.status === 'today') {
      html += '<button type="button" class="chg-cta" id="chgCheck">Check in for day ' + p.day + '</button>';
    } else if (todayCell && todayCell.status === 'done' && !complete) {
      html += '<div class="chg-caught"><svg class="ic"><use href="#i-check"/></svg><span>Checked in today · day ' + p.day + '</span></div>';
    }

    var controls = '';
    if (p.status === 'active') controls += '<button type="button" class="chg-btn" id="chgPause">Pause</button>';
    controls += '<button type="button" class="chg-btn' + (chgConfirm === 'restart' ? ' armed' : '') + '" id="chgRestart">' + (chgConfirm === 'restart' ? 'Tap again to restart' : 'Restart') + '</button>';
    if (p.done > 0) controls += '<button type="button" class="chg-btn' + (chgConfirm === 'change' ? ' armed' : '') + '" id="chgChange">' + (chgConfirm === 'change' ? 'Tap again to change' : 'Change challenge') + '</button>';
    html += '<div class="chg-controls">' + controls + '</div>';

    html += '<div class="insight-line" style="border-top:0;padding-top:2px;margin-top:16px">' +
      '<span class="insight-dot"></span>' +
      '<span class="insight-text">One check a day, only on the day. Missed days stay missed — pause freezes the clock.</span>' +
    '</div>';

    body.innerHTML = html;
  }

  function openChallenge() {
    chgConfirm = '';
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'challenge'); });
    $('#nav').classList.add('hidden');
    $('#nav').inert = true;
    renderChallenge();
    var scr = $('.screen[data-screen="challenge"]');
    if (scr) scr.scrollTop = 0;
    var back = $('#closeChallenge');
    if (back) back.focus();
  }

  function chgArm(kind) {
    chgConfirm = kind;
    if (chgConfirmTimer) clearTimeout(chgConfirmTimer);
    chgConfirmTimer = setTimeout(function () {
      if (!chgConfirm) return;
      chgConfirm = '';
      var s = $('.screen[data-screen="challenge"]');
      if (s && s.classList.contains('active')) renderChallenge();
    }, 3200);
  }

  function challengePick(id) {
    var next = CH.start(id, TODAY);
    if (!next) return;
    state.challenge = next;
    save('challenge');
    chgConfirm = ''; chgLastChecked = 0;
    chgSound('pick');
    renderChallenge(); renderChallengeTeaser();
  }

  function challengeCheck() {
    var ch = state.challenge;
    if (!ch) return;
    var next = CH.checkIn(ch, TODAY, TODAY);
    if (next === ch) return;
    state.challenge = next;
    save('challenge');
    var p = CH.progress(next, TODAY);
    var n = 0;
    if (p) p.cells.forEach(function (c) { if (c.date === TODAY) n = c.n; });
    chgLastChecked = n;
    chgConfirm = '';
    chgSound(p && p.status === 'complete' ? 'complete' : 'tap');
    renderChallenge(); renderChallengeTeaser();
    chgLastChecked = 0;
  }

  function challengePause() {
    var ch = state.challenge;
    if (!ch) return;
    var next = CH.pause(ch, TODAY);
    if (next === ch) return;
    state.challenge = next; save('challenge'); chgConfirm = ''; chgSound('tap');
    renderChallenge(); renderChallengeTeaser();
  }

  function challengeResume() {
    var ch = state.challenge;
    if (!ch) return;
    var next = CH.resume(ch, TODAY);
    if (next === ch) return;
    state.challenge = next; save('challenge'); chgConfirm = ''; chgSound('tap');
    renderChallenge(); renderChallengeTeaser();
  }

  function challengeRestart() {
    var ch = state.challenge;
    if (!ch) return;
    if (chgConfirm !== 'restart') { chgArm('restart'); renderChallenge(); return; }
    chgConfirm = '';
    state.challenge = CH.restart(ch, TODAY);
    save('challenge');
    chgLastChecked = 0;
    chgSound('tap');
    renderChallenge(); renderChallengeTeaser();
  }

  function challengeChange() {
    var ch = state.challenge;
    if (!ch) return;
    if (chgConfirm !== 'change') { chgArm('change'); renderChallenge(); return; }
    chgConfirm = '';
    state.challenge = null;
    save('challenge');
    chgSound('tap');
    renderChallenge(); renderChallengeTeaser();
  }

  if ($('#openChallenge')) $('#openChallenge').addEventListener('click', openChallenge);
  if ($('#closeChallenge')) $('#closeChallenge').addEventListener('click', openWeek);
  if ($('#chgBody')) {
    $('#chgBody').addEventListener('click', function (ev) {
      var pick = ev.target.closest('[data-chg]');
      if (pick) { challengePick(pick.getAttribute('data-chg')); return; }
      if (ev.target.closest('#chgCheck') || ev.target.closest('[data-chg-check]')) { challengeCheck(); return; }
      if (ev.target.closest('#chgPause')) { challengePause(); return; }
      if (ev.target.closest('#chgResume')) { challengeResume(); return; }
      if (ev.target.closest('#chgRestart')) { challengeRestart(); return; }
      if (ev.target.closest('#chgChange')) { challengeChange(); return; }
    });
  }

  /* ---------- quiet hour, tonight, what-if: open and close wiring ---------- */
  if ($('#openQuiet')) $('#openQuiet').addEventListener('click', openQuiet);
  if ($('#quietExit')) $('#quietExit').addEventListener('click', closeQuiet);
  if ($('#quietBack')) $('#quietBack').addEventListener('click', closeQuiet);
  if ($('#openTonight')) $('#openTonight').addEventListener('click', openTonight);
  if ($('#ttClose')) $('#ttClose').addEventListener('click', closeTonight);
  if ($('#tonightScrim')) $('#tonightScrim').addEventListener('click', closeTonight);
  if ($('#ttSave')) $('#ttSave').addEventListener('click', saveTonight);
  if ($('#ttPriority')) $('#ttPriority').addEventListener('input', function () {
    if (!ttDraft) ttDraft = ttDefault();
    ttDraft.priority = String(this.value || '').slice(0, 60);
  });
  /* ---------- Bill check, Flow, partner and note voice wiring ---------- */
  var Flow = window.DaywardFlow;
  var Partner = window.DaywardPartner;
  var Bill = window.DaywardBill;
  var BILL_KIND = { duplicate: 'Duplicate', sameday: 'Same day', oneoff: 'One-off', unknown: 'Unknown charge', round: 'Round number' };
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var SpeechRec = SR;
  var flowRunning = false, flowRec = null, flowHeld = false, flowTarget = null, flowFinal = '', flowInterim = '', flowToastT = 0;
  var listening = false, recog = null, billResult = null;

  (function initFlowPartnerBill() {
    var openBillBtn = $('#openBill');
    if (openBillBtn) openBillBtn.addEventListener('click', openBill);
    var billBack = $('#billBack');
    if (billBack) billBack.addEventListener('click', function () { setTab('today'); });
    var billText = $('#billText');
    if (billText) billText.addEventListener('input', runBillCheck);
    var billCheckBtn = $('#billCheck');
    if (billCheckBtn) billCheckBtn.addEventListener('click', runBillCheck);
    var billSampleBtn = $('#billSample');
    if (billSampleBtn) billSampleBtn.addEventListener('click', function () {
      var ta = $('#billText');
      if (ta && Bill) { ta.value = Bill.SAMPLE_BILL; runBillCheck(); }
    });
    var billLetter = $('#billLetter');
    if (billLetter) billLetter.addEventListener('click', function (ev) {
      if (!ev.target || !ev.target.closest) return;
      if (ev.target.closest('#billCopy')) { copyBillLetter(); return; }
      if (ev.target.closest('#billSavedBtn')) { markBillSaved(); }
    });
    renderBill();
    if (billText && billText.value) runBillCheck(); else renderBillResult();

    var flowPanel = $('#flowPanel');
    function flowPanelOpen(on) {
      if (!flowPanel) return;
      flowPanel.classList.toggle('open', on);
      flowPanel.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) { renderFlow(); var close = $('#flowPanelClose'); if (close) close.focus(); }
      else { var open = $('#openFlow'); if (open) open.focus(); }
    }
    var openFlowBtn = $('#openFlow');
    if (openFlowBtn) openFlowBtn.addEventListener('click', function () { flowPanelOpen(true); });
    var flowCloseBtn = $('#flowPanelClose');
    if (flowCloseBtn) flowCloseBtn.addEventListener('click', function () { flowPanelOpen(false); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && flowPanel && flowPanel.classList.contains('open')) flowPanelOpen(false);
    });
    var flowOn = $('#flowOn');
    if (flowOn) flowOn.addEventListener('click', function () {
      state.flow.enabled = !state.flow.enabled;
      save();
      if (!state.flow.enabled && flowRunning) flowStop();
      renderFlow();
    });
    $$('[data-flow-strict]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.flow.strictness = b.getAttribute('data-flow-strict');
        save();
        renderFlow();
        updateFlowTest();
      });
    });
    var flowVocab = $('#flowVocab');
    if (flowVocab) flowVocab.addEventListener('input', function () {
      state.flow.vocab = flowVocab.value.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
      save();
      updateFlowTest();
    });
    var flowTest = $('#flowTest');
    if (flowTest) flowTest.addEventListener('input', updateFlowTest);

    var mic = $('#flowMic');
    if (mic) {
      mic.addEventListener('pointerdown', function (ev) { ev.preventDefault(); flowHeld = true; flowStart(); });
      var micUp = function () { if (flowHeld) { flowHeld = false; flowStop(); } };
      mic.addEventListener('pointerup', micUp);
      mic.addEventListener('pointercancel', micUp);
      mic.addEventListener('pointerleave', micUp);
      mic.addEventListener('keydown', function (ev) {
        if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) { ev.preventDefault(); flowHeld = true; flowStart(); }
      });
      mic.addEventListener('keyup', function (ev) {
        if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); flowHeld = false; flowStop(); }
      });
    }
    $$('.tab').forEach(function (t) { t.addEventListener('click', function () { renderFlow(); }); });

    var partnerCopy = $('#partnerCopy');
    if (partnerCopy) partnerCopy.addEventListener('click', function () {
      copyText(state.partner.code || '').then(function (ok) { partnerFeedback(ok ? 'Code copied' : 'Could not copy'); });
    });
    function partnerLink() {
      var input = $('#partnerInput');
      var norm = Partner ? Partner.normalizeCode(input ? input.value : '') : null;
      if (!norm) { partnerFeedback('That code does not look right'); return; }
      if (norm === state.partner.code) { partnerFeedback('That is your own code'); return; }
      state.partner.linked = norm;
      save();
      renderPartner();
      partnerFeedback('Linked · ' + norm);
    }
    var partnerBtn = $('#partnerLinkBtn');
    if (partnerBtn) partnerBtn.addEventListener('click', partnerLink);
    var partnerInput = $('#partnerInput');
    if (partnerInput) partnerInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); partnerLink(); }
    });
    var partnerUnlink = $('#partnerUnlink');
    if (partnerUnlink) partnerUnlink.addEventListener('click', function () {
      state.partner.linked = '';
      save();
      renderPartner();
      partnerFeedback('Unlinked');
    });

    initVoice();
    renderFlow();
    renderPartner();
  })();

  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('#studySched .sched-btn') : null;
    if (!t) return;
    setStudyScheduler(t.getAttribute('data-scheduler'));
  });
  /* ---------- Saved for later: wallabag-ported reading list ---------- */
  var slFilter = 'inbox';

  function slTagList(raw) {
    return String(raw || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);
  }

  function renderSavelater() {
    if (!SLE) return;
    var items = state.savelater || [];
    var list = SLE.list(items, { filter: slFilter });
    var c = SLE.counts(items);
    var count = $('#slCount');
    if (count) count.textContent = c.total ? (c.unread + ' unread · ' + c.total + ' saved') : 'Nothing saved yet';
    var host = $('#slList');
    if (host) host.innerHTML = list.map(function (it) {
      return '<article class="sl-item' + (it.read ? ' is-read' : '') + '">' +
        '<div class="sl-item-top"><span class="sl-host">' + escapeHtml(it.host) + '</span><span class="sl-time">' + escapeHtml(it.readingLabel) + '</span></div>' +
        '<h3 class="sl-title">' + escapeHtml(it.title) + '</h3>' +
        (it.tags.length ? '<div class="sl-tags">' + it.tags.map(function (t) { return '<span class="sl-tag">#' + escapeHtml(t) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="sl-actions">' +
          '<button class="sl-act" type="button" data-sl-act="' + (it.read ? 'unread' : 'read') + '" data-sl-id="' + escapeHtml(it.uuid) + '">' + (it.read ? 'Mark unread' : 'Mark read') + '</button>' +
          '<button class="sl-act' + (it.starred ? ' on' : '') + '" type="button" data-sl-act="star" data-sl-id="' + escapeHtml(it.uuid) + '" aria-pressed="' + (it.starred ? 'true' : 'false') + '">' + (it.starred ? 'Starred' : 'Star') + '</button>' +
          '<button class="sl-act" type="button" data-sl-act="' + (it.archived ? 'unarchive' : 'archive') + '" data-sl-id="' + escapeHtml(it.uuid) + '">' + (it.archived ? 'Unarchive' : 'Archive') + '</button>' +
        '</div>' +
      '</article>';
    }).join('');
    var empty = $('#slEmpty');
    if (empty) {
      var msgs = {
        inbox: 'Nothing saved yet. Paste a link above and it lands here.',
        unread: 'Nothing unread. Every saved link has been read.',
        starred: 'No starred links yet. Tap Star on one you want back.',
        archived: 'No archived links yet. Archive one when you are done with it.'
      };
      empty.textContent = list.length ? '' : (msgs[slFilter] || msgs.inbox);
      empty.hidden = list.length > 0;
    }
    var sub = $('#saveEntrySub');
    if (sub) sub.textContent = c.unread ? c.unread + ' unread · ' + c.minutes + ' min queued' : (c.total ? 'All read · ' + c.archived + ' archived' : 'Save a link, tag it, read it later');
    $$('.sl-chip').forEach(function (b) {
      var on = b.getAttribute('data-sl-filter') === slFilter;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function openSavelater() {
    $$('.screen').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-screen') === 'savelater'); });
    $('#nav').classList.add('hidden');
    renderSavelater();
    var scr = $('.screen[data-screen="savelater"]');
    if (scr) scr.scrollTop = 0;
  }

  (function initSavelater() {
    var f = $('#slForm');
    if (f) f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var res = SLE.add(state.savelater || [], { url: $('#slUrl').value, title: $('#slTitle').value, tags: slTagList($('#slTags').value) });
      var msg = $('#slMsg');
      if (!res.added) {
        if (msg) msg.textContent = res.reason === 'duplicate' ? 'That link is already saved.' : 'Enter a full http(s) link.';
        return;
      }
      state.savelater = res.items;
      save('saved link');
      $('#slUrl').value = ''; $('#slTitle').value = ''; $('#slTags').value = '';
      if (msg) msg.textContent = 'Saved · ' + res.item.title;
      renderSavelater();
    });
    var list = $('#slList');
    if (list) list.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-sl-act]');
      if (!b) return;
      var id = b.getAttribute('data-sl-id'), act = b.getAttribute('data-sl-act');
      if (act === 'star') state.savelater = SLE.toggleStar(state.savelater, id);
      else if (act === 'read') state.savelater = SLE.update(state.savelater, id, { read: true });
      else if (act === 'unread') state.savelater = SLE.update(state.savelater, id, { read: false });
      else if (act === 'archive') state.savelater = SLE.archive(state.savelater, id);
      else if (act === 'unarchive') state.savelater = SLE.unarchive(state.savelater, id);
      save('saved ' + act);
      renderSavelater();
    });
    var chips = document.querySelector('.sl-filters');
    if (chips) chips.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-sl-filter]');
      if (!b) return;
      slFilter = b.getAttribute('data-sl-filter');
      renderSavelater();
    });
    var entry = $('#saveEntry');
    if (entry) entry.addEventListener('click', openSavelater);
    var back = $('#slBack');
    if (back) back.addEventListener('click', function () { setTab('week'); });
  })();

  renderSavelater();

})();
