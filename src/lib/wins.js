/*
 * Dayward - this week's wins.
 * Reads only what the app already stores (habits, review log, workout
 * sessions, mood days, check-ins, day notes) and returns the week's real
 * wins in the seven days ending today. Pure UMD, no DOM, no hard-coded
 * sample values: the app and the node tests share this file.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWins = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAY_MS = 86400000;
  var MAX_WINS = 6;
  var SLEEP_TARGET_MIN = 450;
  var SCREEN_CAP_MIN = 180;
  var ISO = /^\d{4}-\d{2}-\d{2}$/;

  function pad(n) { return String(n).padStart(2, '0'); }
  function toMs(iso) {
    var p = String(iso).split('-');
    return Date.UTC(+p[0], +p[1] - 1, +p[2]);
  }
  function addDays(iso, n) {
    var d = new Date(toMs(iso) + n * DAY_MS);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function inWindow(day, from, to) {
    return typeof day === 'string' && ISO.test(day) && day >= from && day <= to;
  }
  function fmtInt(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function fmtOne(v) {
    var r = Math.round(v * 10) / 10;
    return r % 1 === 0 ? String(r) : r.toFixed(1);
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function weekWins(state, today) {
    state = state || {};
    var end = ISO.test(String(today)) ? today : (ISO.test(String(state.dayKey)) ? state.dayKey : null);
    if (!end) return [];
    var start = addDays(end, -6);
    var hist = (Array.isArray(state.history) ? state.history : []).filter(function (d) {
      return d && inWindow(d.date, start, end);
    });
    var out = [];
    var habitWins = [];

    (Array.isArray(state.habits) ? state.habits : []).forEach(function (h) {
      if (!h || typeof h.name !== 'string' || !h.name.trim()) return;
      var done = Object.keys(h.done || {}).filter(function (k) {
        return h.done[k] && inWindow(k, start, end);
      }).length;
      if (!done) return;
      var target = Math.round(Number(h.days));
      var met = target > 0 && target <= 7 && done >= target;
      var detail = done === 7 ? 'Every day this week'
        : met ? (done === target ? done + ' of ' + target + ' target days' : done + ' of 7 days, target ' + target + ' met')
          : done + ' of 7 days';
      habitWins.push({
        id: 'habit:' + (h.id || h.name.trim()),
        icon: typeof h.icon === 'string' && h.icon ? h.icon : 'i-spark',
        label: h.name.trim(),
        detail: detail,
        count: done,
        screen: 'habits',
        score: (met ? 100 : 50) + done
      });
    });
    habitWins.sort(function (a, b) { return b.score - a.score; });
    habitWins.slice(0, 3).forEach(function (w) { out.push(w); });

    var sessionRows = (Array.isArray(state.sessions) ? state.sessions : []).filter(function (s) {
      return s && inWindow(s.date, start, end);
    });
    var trainCount, trainKg;
    if (sessionRows.length) {
      trainCount = sessionRows.length;
      trainKg = sessionRows.reduce(function (a, s) { return a + (Number(s.volumeKg) || 0); }, 0);
    } else {
      var moved = hist.filter(function (d) { return !!d.moveDone; });
      trainCount = moved.length;
      trainKg = moved.reduce(function (a, d) { return a + (Number(d.volumeKg) || 0); }, 0);
    }
    if (trainCount > 0) {
      out.push({
        id: 'training',
        icon: 'i-move',
        label: 'Training',
        detail: plural(trainCount, 'session', 'sessions') + (trainKg > 0 ? ', ' + fmtInt(trainKg) + ' kg lifted' : ''),
        count: trainCount,
        screen: 'move',
        score: 40 + trainCount
      });
    }

    var reviews = (Array.isArray(state.reviewLog) ? state.reviewLog : []).filter(function (e) {
      return e && inWindow(e.at, start, end);
    });
    if (reviews.length) {
      var recalled = reviews.filter(function (e) { return e.grade !== 'again'; }).length;
      out.push({
        id: 'study',
        icon: 'i-study',
        label: 'Study',
        detail: plural(reviews.length, 'review', 'reviews') + ', ' + Math.round(recalled / reviews.length * 100) + '% recalled',
        count: reviews.length,
        screen: 'study',
        score: 35 + Math.min(reviews.length, 10)
      });
    } else {
      var studyMin = hist.reduce(function (a, d) { return a + (Number(d.studyMin) || 0); }, 0);
      if (studyMin > 0) {
        out.push({
          id: 'study',
          icon: 'i-study',
          label: 'Study',
          detail: fmtInt(studyMin) + ' minutes studied',
          count: Math.round(studyMin),
          screen: 'study',
          score: 30
        });
      }
    }

    var moodDays = hist.filter(function (d) { return typeof d.mood === 'number' && isFinite(d.mood); });
    if (moodDays.length) {
      var avg = moodDays.reduce(function (a, d) { return a + d.mood; }, 0) / moodDays.length;
      out.push({
        id: 'mood',
        icon: 'i-steady',
        label: 'Mood',
        detail: plural(moodDays.length, 'day', 'days') + ' logged, average ' + fmtOne(avg),
        count: moodDays.length,
        screen: 'today',
        score: 26 + moodDays.length
      });
    }

    var sleepNights = hist.filter(function (d) { return Number(d.sleepMin) >= SLEEP_TARGET_MIN; }).length;
    if (sleepNights > 0) {
      out.push({
        id: 'sleep',
        icon: 'i-sleep',
        label: 'Sleep',
        detail: plural(sleepNights, 'night', 'nights') + ' of 7h 30m or more',
        count: sleepNights,
        screen: 'sleep',
        score: 30 + sleepNights
      });
    }

    var checkins = Object.keys(state.checkins || {}).filter(function (k) {
      return state.checkins[k] && state.checkins[k].done && inWindow(k, start, end);
    }).length;
    if (checkins > 0) {
      out.push({
        id: 'checkins',
        icon: 'i-note',
        label: 'Reflections',
        detail: plural(checkins, 'check-in', 'check-ins') + ' written',
        count: checkins,
        screen: 'today',
        score: 22 + checkins
      });
    }

    var notes = Object.keys(state.notes || {}).filter(function (k) {
      return state.notes[k] && inWindow(k, start, end);
    }).length;
    if (notes > 0) {
      out.push({
        id: 'notes',
        icon: 'i-book',
        label: 'Day notes',
        detail: plural(notes, 'note', 'notes') + ' written',
        count: notes,
        screen: 'today',
        score: 20 + notes
      });
    }

    var fullStack = hist.filter(function (d) {
      return Array.isArray(d.supps) && d.supps.length >= 4 && d.supps.every(Boolean);
    }).length;
    if (fullStack > 0) {
      out.push({
        id: 'supps',
        icon: 'i-supps',
        label: 'Supps',
        detail: plural(fullStack, 'full-stack day', 'full-stack days'),
        count: fullStack,
        screen: 'supps',
        score: 18 + fullStack
      });
    }

    var underCap = hist.filter(function (d) {
      return d.screenMin != null && Number(d.screenMin) < SCREEN_CAP_MIN;
    }).length;
    if (underCap > 0) {
      out.push({
        id: 'screen',
        icon: 'i-screen',
        label: 'Screen',
        detail: plural(underCap, 'day', 'days') + ' under 3h',
        count: underCap,
        screen: 'screen',
        score: 15 + underCap
      });
    }

    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, MAX_WINS);
  }

  return {
    weekWins: weekWins,
    addDays: addDays,
    MAX_WINS: MAX_WINS,
    SLEEP_TARGET_MIN: SLEEP_TARGET_MIN,
    SCREEN_CAP_MIN: SCREEN_CAP_MIN
  };
});
