/*
 * Dayward i18n — English (default) and Welsh (Cymraeg) interface strings.
 * Pure lookup with English fallback: t(key, lang). The app keeps the choice in
 * state.lang, persists it in dayward.v1 and mirrors it on <html lang>.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardI18n = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var LANGS = ['en', 'cy'];

  var DICT = {
    'app.title': { en: 'Dayward — your whole day, one route', cy: 'Dayward — dy ddiwrnod i gyd, un llwybr' },

    'nav.today': { en: 'Today', cy: 'Heddiw' },
    'nav.move': { en: 'Move', cy: 'Symud' },
    'nav.screen': { en: 'Screen', cy: 'Sgrin' },
    'nav.sleep': { en: 'Sleep', cy: 'Cwsg' },
    'nav.supps': { en: 'Supps', cy: 'Atch.' },
    'nav.study': { en: 'Study', cy: 'Astudio' },
    'nav.food': { en: 'Food', cy: 'Bwyd' },
    'nav.money': { en: 'Money', cy: 'Arian' },
    'nav.habits': { en: 'Habits', cy: 'Arferion' },

    'area.supps': { en: 'Supps', cy: 'Atchwan.' },
    'sleep.last7Nights': { en: 'Last 7 nights', cy: '7 noson olaf' },
    'supps.stack': { en: "Today's stack", cy: 'Stac heddiw' },
    'week.weave': { en: 'The weave', cy: 'Y gwead' },

    'ob.welcome.title': { en: "Your day, in one place.", cy: "Dy ddiwrnod, mewn un lle." },
    'ob.value.title': { en: "Your week at a glance.", cy: "Dy wythnos ar un wep." },
    'ob.wish.title': { en: "What do you want to fix?", cy: "Beth hoffet ti ei drwsio?" },
    'ob.focus.title': { en: "What should we track?", cy: "Beth ddylen ni ei gofnodi?" },
    'ob.sleep.title': { en: "When do you sleep?", cy: "Pryd wyt ti'n cysgu?" },
    'ob.move.title': { en: "What do you train?", cy: "Beth wyt ti'n hyfforddi?" },
    'ob.mood.title': { en: "What do you feel like?", cy: "Sut wyt ti'n teimlo?" },
    'ob.welcome.sub': { en: "Nothing leaves your phone.", cy: "Nid yw unrhyw beth yn gadael dy ffôn." },
    'ob.value.sub': { en: "Every check-in adds a tick.", cy: "Mae pob cofnod yn ychwanegu tic." },
    'ob.wish.sub': { en: "Say it your way. Edit every chip.", cy: "Dywed dy ffordd. Golyga bob sglodyn." },
    'ob.focus.sub': { en: "Pick one or more.", cy: "Dewisa un neu fwy." },
    'ob.sleep.sub': { en: "Rough is fine. Edit it anytime.", cy: "Bras yw iawn. Golyga unrhyw bryd." },
    'ob.move.sub': { en: "Sets your first station.", cy: "Yn gosod dy orsaf gyntaf." },
    'ob.ready.sub': { en: "Edit any station in Today.", cy: "Golyga unrhyw orsaf yn Heddiw." },
    'ob.kicker.value': { en: "What you get", cy: "Beth gei di" },
    'ob.kicker.ai': { en: "Plan with AI", cy: "Cynllun gydag AI" },
    'ob.kicker.areas': { en: "Areas", cy: "Meysydd" },
    'ob.kicker.sleep': { en: "Sleep", cy: "Cwsg" },
    'ob.kicker.move': { en: "Move", cy: "Symud" },
    'ob.kicker.now': { en: "Right now", cy: "Nawr" },
    'ob.kicker.route': { en: "Your route", cy: "Dy lwybr" },
    'ob.cta.start': { en: "Set up my route", cy: "Gosod fy llwybr" },
    'ob.cta.continue': { en: "Continue", cy: "Parhau" },
    'ob.cta.build': { en: "Build my route", cy: "Adeiladu fy llwybr" },
    'ob.cta.open': { en: "Open my day", cy: "Agor fy niwrnod" },
    'ob.skip': { en: "Skip", cy: "Hepgor" },
    'ob.ai.goal': { en: "Your goal", cy: "Dy nod" },
    'ob.ai.go': { en: "Suggest with AI", cy: "Awgrymu gydag AI" },
    'ob.ai.thinking': { en: "Thinking...", cy: "Meddwl..." },
    'ob.ai.apply': { en: "Use the selected suggestions", cy: "Defnyddio'r rhai a ddewiswyd" },
    'ob.ai.added': { en: "Added to your setup. You can still change it in the next steps.", cy: "Wedi'i ychwanegu. Gelli newid nesaf." },
    'ob.ai.failed': { en: "The AI could not make a plan - here is a plain keyword guess you can edit.", cy: "Ni allai'r AI wneud cynllun - dyma ddylaliad allweddair i'w olygu." },
    'ob.ai.busy': { en: "The free AI is busy right now - here is a quick keyword guess you can edit.", cy: "Mae'r AI am ddim yn brysur rwan - dyma ddylaliad allweddair sydyn i'w olygu." },

    'card.volume': { en: "Volume", cy: "Cyfaint" },
    'card.weeklySets': { en: "Weekly sets", cy: "Setiau wythnosol" },
    'card.todayExercises': { en: "Today's exercises", cy: "Ymarferion heddiw" },
    'card.recordsWall': { en: "Records wall", cy: "Wal recordiau" },
    'card.history': { en: "History", cy: "Hanes" },
    'card.miles': { en: "Miles", cy: "Miledd" },
    'card.library': { en: "Exercise library", cy: "Llyfrgell ymarferion" },
    'card.rest': { en: "Rest & recall", cy: "Gorffwys" },
    'card.testDay': { en: "Test day", cy: "Diwrnod prawf" },
    'card.byApp': { en: "By app", cy: "Yn ôl ap" },
    'card.last7days': { en: "Last 7 days", cy: "7 diwrnod diwethaf" },
    'card.sleepScore': { en: "Sleep score", cy: "Sgôr cwsg" },
    'card.morningLight': { en: "Morning light", cy: "Golau'r bore" },
    'card.sleepPlan': { en: "Sleep plan", cy: "Cynllun cwsg" },
    'card.stages': { en: "Stages", cy: "Cyfnodau" },
    'card.windDown': { en: "Tonight's wind-down", cy: "Ymlacio heno" },
    'card.stack': { en: "Stack", cy: "Stac" },
    'card.whyEach': { en: "The number behind each pick", cy: "Y rhif o dan bob dewis" },
    'card.bloodTest': { en: "Blood test", cy: "Prawf gwaed" },
    'card.studyMinutes': { en: "Study minutes", cy: "Munudau astudio" },
    'card.decks': { en: "Decks", cy: "Pecynnau" },
    'card.theme': { en: "Theme", cy: "Thema" },
    'card.whatIf': { en: "What if…", cy: "Beth os…" },
    'card.last30': { en: "Last 30 days", cy: "30 diwrnod diwethaf" },
    'card.last90': { en: "The last 90 days", cy: "90 diwrnod diwethaf" },
    'card.movedMood': { en: "What moved your mood", cy: "Beth symudodd dy hwyl" },
    'card.checkIn': { en: "Today's check-in", cy: "Cofnod heddiw" },
    'card.partner': { en: "Accountability partner", cy: "Partner atebolrwydd" },
    'card.budget': { en: "Budget", cy: "Cyllideb" },
    'card.whereWent': { en: "Where it went", cy: "Ble aeth hi" },
    'card.vsLastMonth': { en: "vs last month", cy: "vs y mis diwethaf" },
    'card.merchants': { en: "Top merchants", cy: "Prif fasnachwyr" },
    'card.priceDrop': { en: "Price-drop refunds", cy: "Ad-daliadau gostyngiad" },
    'card.addSpend': { en: "Add spend", cy: "Ychwanegu" },
    'card.next24': { en: "Next 24 hours", cy: "24 awr nesaf" },
    'card.outlook7': { en: "7-day outlook", cy: "Rhagolwg 7 diwrnod" },
    'card.billLines': { en: "Bill lines", cy: "Llinellau bil" },

    'today.title': { en: 'What do you feel like?', cy: "Sut wyt ti'n teimlo?" },
    'mood.wired': { en: 'Wired', cy: 'Prysur' },
    'mood.bright': { en: 'Bright', cy: 'Lachar' },
    'mood.steady': { en: 'Steady', cy: 'Cadarn' },
    'mood.flat': { en: 'Flat', cy: 'Fflat' },
    'mood.foggy': { en: 'Foggy', cy: 'Niwlog' },
    'today.route': { en: "Today's route", cy: 'Llwybr heddiw' },
    'today.note': { en: 'Note', cy: 'Nodyn' },
    'today.noteAdd': { en: 'Add a note for today', cy: 'Ychwanegu nodyn ar gyfer heddiw' },
    'today.energy': { en: 'Energy', cy: 'Egni' },
    'today.evening': { en: 'Evening check-in', cy: 'Cofnod yr hwyr' },
    'today.eveningSub': { en: '30 seconds on what happened today', cy: '30 eiliad ar yr hyn ddigwyddodd heddiw' },
    'today.last7': { en: 'Last 7 days', cy: '7 diwrnod olaf' },
    'today.milesWeek': { en: 'miles this week', cy: 'milltir yr wythnos hon' },
    'today.openLast7': { en: 'Open last 7 days', cy: 'Agor 7 diwrnod olaf' },

    'station.lightsOut': { en: 'Lights out', cy: 'Diffodd y golau' },
    'station.cardDue': { en: 'card due', cy: 'cerdyn ar ôl' },
    'station.cardsDue': { en: 'cards due', cy: 'cerdyn ar ôl' },
    'station.allCaughtUp': { en: 'All caught up', cy: 'Wedi dal i fyny' },
    'station.lastNight': { en: 'last night', cy: 'neithiwr' },

    'mood.wired.readout': { en: '20-min walk. Screens off 21:30.', cy: '20 munud o gerdded. Sgrin i ffwrdd 21:30.' },
    'mood.bright.readout': { en: 'Push day. Screens off 22:00.', cy: 'Diwrnod gwthio. Sgrin i ffwrdd 22:00.' },
    'mood.steady.readout': { en: 'Push day. Screens off 22:30.', cy: 'Diwrnod gwthio. Sgrin i ffwrdd 22:30.' },
    'mood.flat.readout': { en: '10 minutes outside. Cap screens 2h.', cy: '10 munud tu allan. Terfyn sgrin 2h.' },
    'mood.foggy.readout': { en: 'Mobility only. Cap screens 2h.', cy: 'Symudedd yn unig. Terfyn sgrin 2h.' },

    'brief.move': { en: 'training', cy: 'hyfforddi' },
    'brief.suppsAM': { en: 'morning stack', cy: 'stac y bore' },
    'brief.screen': { en: 'screen log', cy: 'cofnod sgrin' },
    'brief.suppsPM': { en: 'magnesium', cy: 'magnesiwm' },
    'brief.sleep': { en: 'wind-down', cy: 'ymlacio' },
    'brief.allDone': { en: 'All six stations done.', cy: 'Wedi gorffen y chwe gorsaf.' },

    'settings.title': { en: 'Settings', cy: 'Gosodiadau' },
    'settings.ctxTitle': { en: 'AI context', cy: 'Cyd-destun AI' },
    'settings.ctxSub': { en: 'A plain-text summary of today you can paste into any AI chat. Built on this device; nothing is sent.', cy: "Crynodeb testun plaen o heddiw i'w ludo i unrhyw sgwrs AI. Wedi'i adeiladu ar y ddyfais hon; nid oes dim yn cael ei anfon." },
    'settings.ctxCopy': { en: 'Copy context', cy: 'Copio cyd-destun' },
    'settings.ctxDownload': { en: 'Download JSON', cy: 'Lawrlwytho JSON' },
    'settings.backupLink': { en: 'Backup and restore', cy: 'Copi wrth gefn ac adfer' },
    'settings.healthTitle': { en: 'Health import', cy: 'Mewnforio iechyd' },
    'settings.healthSub': { en: 'Drop an Apple Health or Google Fit CSV covering sleep, steps or screen time in the last 30 days.', cy: "Gollwng CSV Apple Health neu Google Fit sy'n cynnwys cwsg, camau neu amser sgrin o'r 30 diwrnod diwethaf." },
    'settings.healthDrop': { en: 'Drop a CSV here, or choose a file', cy: 'Gollwng CSV yma, neu dewis ffeil' },
    'settings.healthAria': { en: 'Choose an Apple Health or Google Fit CSV', cy: 'Dewis CSV Apple Health neu Google Fit' },
    'settings.aria': { en: 'Settings and backup', cy: 'Gosodiadau a chopi wrth gefn' },
    'settings.kicker': { en: 'On this device', cy: 'Ar y ddyfais hon' },
    'settings.language': { en: 'Language', cy: 'Iaith' },
    'settings.backupTitle': { en: 'In your backup', cy: 'Yn dy gopi wrth gefn' },
    'settings.export': { en: 'Export dayward.v1.json', cy: 'Allforio dayward.v1.json' },
    'settings.exportSettings': { en: 'Export settings only', cy: 'Allforio gosodiadau yn unig' },
    'settings.notExported': { en: 'Not exported yet', cy: 'Heb allforio eto' },
    'settings.restoreTitle': { en: 'Restore a backup', cy: 'Adfer copi wrth gefn' },
    'settings.chooseFile': { en: 'Choose file', cy: 'Dewis ffeil' },
    'settings.restore': { en: 'Restore', cy: 'Adfer' },
    'settings.backupAria': { en: 'Backup JSON', cy: 'JSON wrth gefn' },
    'settings.importPlaceholder': { en: 'Paste dayward.v1 JSON', cy: 'Gludia JSON dayward.v1' },
    'settings.aiTitle': { en: 'Bring your own AI key', cy: 'Defnyddia dy allwedd AI' },
    'settings.aiNote': { en: 'Optional — powers fuller answers later. Never sent anywhere in this build; stored only on this device.', cy: "Dewisol — bydd yn gallu rhoi atebion llawnach yn nes ymlaen. Ni chaiff ei anfon i unman yn y fersiwn hwn; dim ond ar y ddyfais hon y caiff ei storio." },
    'settings.keyPlaceholder': { en: 'Paste a key', cy: 'Gludia allwedd' },
    'settings.keyAria': { en: 'Your AI key (optional)', cy: 'Dy allwedd AI (dewisol)' },
    'settings.clearKey': { en: 'Clear key', cy: 'Dileu allwedd' },
    'settings.noKey': { en: 'No key saved · local coach works without one', cy: "Dim allwedd wedi'i chadw · mae'r hyfforddwr lleol yn gweithio hebddi" },
    'settings.clearDevice': { en: 'Clear this device', cy: "Clirio'r ddyfais hon" },
    'settings.clearArm': { en: 'Tap again to clear everything', cy: 'Tapia eto i glirio popeth' },
    'settings.backupCount': { en: 'fields · today', cy: 'maes · heddiw' }
  };

  function isLang(lang) {
    return LANGS.indexOf(lang) !== -1;
  }

  function pickLang(saved) {
    return saved === 'cy' ? 'cy' : 'en';
  }

  function t(key, lang) {
    var entry = Object.prototype.hasOwnProperty.call(DICT, key) ? DICT[key] : null;
    if (!entry) return String(key);
    var want = isLang(lang) ? lang : 'en';
    if (typeof entry[want] === 'string' && entry[want]) return entry[want];
    return typeof entry.en === 'string' ? entry.en : String(key);
  }

  return { LANGS: LANGS, DICT: DICT, isLang: isLang, pickLang: pickLang, t: t };
});
