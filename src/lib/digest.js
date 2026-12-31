/*
 * Today in one glance — one sentence built from the saved state and today's dataset.
 * Pure, UMD: the same file drives Today and the node tests.
 * Returns one plain sentence: streak, stations done vs left, next stop, one nudge.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardDigest = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PLANS = {
    wired: { capMin: 180, capLabel: '3h', curfew: '21:30', lights: '22:45', move: '20-min walk' },
    bright: { capMin: 180, capLabel: '3h', curfew: '22:00', lights: '23:00', move: 'Push day' },
    steady: { capMin: 180, capLabel: '3h', curfew: '22:30', lights: '23:00', move: 'Push day' },
    flat: { capMin: 120, capLabel: '2h', curfew: '22:00', lights: '23:00', move: '10-min walk outside' },
    foggy: { capMin: 120, capLabel: '2h', curfew: '21:30', lights: '23:15', move: '15-min mobility' }
  };

  var STOPS = [
    { key: 'move', name: 'Move' },
    { key: 'suppsAM', name: 'Supps' },
    { key: 'screen', name: 'Screen' },
    { key: 'study', name: 'Study' },
    { key: 'suppsPM', name: 'Supps' },
    { key: 'sleep', name: 'Sleep' }
  ];

  /* where a tap on "next up" lands: the screen that owns that stop */
  var NEXT_SCREEN = {
    move: 'move',
    suppsAM: 'supps',
    screen: 'screen',
    study: 'study',
    suppsPM: 'supps',
    sleep: 'sleep'
  };

  function toMin(hhmm) {
    var p = String(hhmm || '').split(':');
    return (+p[0]) * 60 + (+p[1] || 0);
  }

  function fmtMin(min) {
    min = Math.max(0, Math.round(min));
    return Math.floor(min / 60) + 'h ' + String(min % 60).padStart(2, '0') + 'm';
  }

  function parseISO(iso) {
    var p = String(iso).slice(0, 10).split('-');
    return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function shiftDay(iso, delta) {
    var d = new Date(parseISO(iso) + delta * 86400000);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  function dayLogged(d) {
    if (!d) return false;
    if (typeof d.logged === 'boolean') return d.logged;
    return !!(d.moveDone || d.screenOk || d.sleepOk || d.suppsAll);
  }

  function dueCards(decks, today) {
    var n = 0;
    (decks || []).forEach(function (deck) {
      (deck && deck.cards ? deck.cards : []).forEach(function (c) {
        if (c && c.due <= today) n++;
      });
    });
    return n;
  }

  function stations(state, demo, facts) {
    state = state || {};
    var m = (facts && facts.m) || PLANS[state.mood] || PLANS.steady;
    var today = demo.TODAY;
    var ex = state.exercises || [];
    var exDone = ex.length > 0 && ex.every(Boolean);
    var supps = state.supps || [];
    var wind = state.wind || [];
    var studyLeft = facts && facts.studyLeft != null ? facts.studyLeft : dueCards(state.decks, today);
    var hasDecks = (state.decks || []).some(function (d) { return d && d.cards && d.cards.length > 0; });
    var studyDone = !!state.studyDone || (studyLeft === 0 && hasDecks);
    var capMin = m.capMin;
    var screenMin = Number(state.screenTodayMin) || 0;
    return {
      m: m,
      capMin: capMin,
      screenMin: screenMin,
      remaining: capMin - screenMin,
      studyLeft: studyLeft,
      done: {
        move: exDone,
        suppsAM: !!(supps[0] && supps[1]),
        screen: !!state.screenLogged,
        study: studyDone,
        suppsPM: !!supps[3],
        sleep: wind.length > 0 && wind.every(Boolean)
      },
      time: {
        move: '07:10',
        suppsAM: '08:00',
        screen: '15:10',
        study: '17:30',
        suppsPM: m.magnesium || '21:00',
        sleep: m.lights
      },
      moveTitle: (state.movePick && (state.mood === 'steady' || state.mood === 'bright')) ? state.movePick : m.move
    };
  }

  /* consecutive logged days ending today (if anything is ticked) or yesterday */
  function streakOf(state, demo, todayLogged) {
    var today = demo.TODAY;
    var logged = {};
    (demo.history || []).forEach(function (d) {
      if (d && d.date && d.date !== today && dayLogged(d)) logged[d.date] = true;
    });
    var n = 0;
    var cursor = today;
    if (todayLogged) { n = 1; cursor = shiftDay(today, -1); }
    else { cursor = shiftDay(today, -1); }
    while (logged[cursor]) { n++; cursor = shiftDay(cursor, -1); }
    return n;
  }

  function nextStop(st, nowMin) {
    var undone = STOPS.filter(function (s) { return !st.done[s.key]; });
    if (!undone.length) return null;
    for (var i = 0; i < undone.length; i++) {
      if (toMin(st.time[undone[i].key]) >= nowMin) return undone[i];
    }
    return undone[undone.length - 1];
  }

  function todayDigest(state, demo, facts) {
    return digestModel(state, demo, facts).text;
  }

  /*
   * The same sentence, split so the app can make the "next up" clause a real
   * button: { text, before, next: { key, name, time, screen, phrase } | null,
   * after, why }. `why` spells out the numbers behind the sentence.
   */
  function digestModel(state, demo, facts) {
    state = state || {};
    demo = demo || {};
    demo.TODAY = demo.TODAY || '2026-12-29';
    demo.history = demo.history || [];
    var st = stations(state, demo, facts);
    var nowMin = facts && facts.nowMin != null ? facts.nowMin : (demo.nowMin != null ? demo.nowMin : 12 * 60);

    var keys = STOPS.map(function (s) { return s.key; });
    var doneCount = keys.filter(function (k) { return st.done[k]; }).length;
    var total = keys.length;
    var left = total - doneCount;
    var todayLogged = doneCount > 0;
    var streak = streakOf(state, demo, todayLogged);
    var lightsMin = toMin(st.m.lights);
    var night = nowMin >= 21 * 60;
    var histLogged = (demo.history || []).some(dayLogged);

    if (!histLogged && !todayLogged) {
      var first = { key: 'move', name: 'Move', time: '07:10', screen: NEXT_SCREEN.move, phrase: 'first up Move at 07:10' };
      var fBefore = 'New day, nothing ticked yet; ';
      var fAfter = ' — one stop starts a streak.';
      return {
        text: fBefore + first.phrase + fAfter,
        before: fBefore,
        next: first,
        after: fAfter,
        why: 'No streak yet · 0 of ' + total + ' stations done · next Move at 07:10 · one stop starts a streak'
      };
    }

    var out = '';
    if (todayLogged) {
      out += 'Day ' + streak + ' of your streak';
    } else if (streak > 0) {
      out += streak + '-day streak on the line today';
    } else {
      out += 'No streak yet';
    }

    if (doneCount === total) {
      out += '; all ' + total + ' done';
    } else if (doneCount === 0) {
      out += '; nothing ticked yet';
    } else {
      out += '; ' + doneCount + ' of ' + total + ' done, ' + left + ' left';
    }

    var next = nextStop(st, nowMin);
    var phrase = next ? ('next up ' + next.name + ' at ' + st.time[next.key]) : '';

    var nudge;
    if (doneCount === total) {
      nudge = night
        ? (nowMin < lightsMin ? (lightsMin - nowMin) + 'm to lights out at ' + st.m.lights : 'lights out was at ' + st.m.lights)
        : 'lights out at ' + st.m.lights;
    } else if (st.remaining < 0) {
      nudge = 'screen is ' + Math.abs(st.remaining) + 'm over the ' + st.m.capLabel + ' cap';
    } else if (night) {
      nudge = nowMin < lightsMin
        ? (lightsMin - nowMin) + 'm to lights out, wind down now'
        : 'past lights-out at ' + st.m.lights;
    } else if (!st.done.study && st.studyLeft > 0) {
      nudge = st.studyLeft + (st.studyLeft === 1 ? ' card' : ' cards') + ' still due';
    } else if (!st.done.screen && st.remaining > 0) {
      nudge = st.remaining + 'm of screen cap left';
    } else if (streak === 0) {
      nudge = 'one stop starts a streak';
    } else {
      nudge = 'one stop at a time';
    }

    var before = out + (next ? '; ' : ' — ');
    var after = next ? ' — ' + nudge + '.' : nudge + '.';
    var nextObj = next ? {
      key: next.key,
      name: next.name,
      time: st.time[next.key],
      screen: NEXT_SCREEN[next.key],
      phrase: phrase
    } : null;
    return {
      text: before + (next ? phrase : '') + after,
      before: before,
      next: nextObj,
      after: after,
      why: (todayLogged ? 'Day ' + streak + ' streak' : (streak > 0 ? streak + '-day streak on the line' : 'No streak yet')) +
        ' · ' + doneCount + ' of ' + total + ' stations done' + (left ? ', ' + left + ' left' : '') +
        (nextObj ? ' · next ' + nextObj.name + ' at ' + nextObj.time : '') +
        ' · ' + nudge
    };
  }

  return { todayDigest: todayDigest, digestModel: digestModel, streakOf: streakOf, stations: stations, NEXT_SCREEN: NEXT_SCREEN };
});
