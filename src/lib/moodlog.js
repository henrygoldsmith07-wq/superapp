/*
 * Mood log for the year log: five mood bands on the 0-10 mood score,
 * a 30-day heat-strip, the average line and the check-in shape.
 *
 * The check-in shape is ported from emotion-tracker (github.com/henrygoldsmith07-wq/emotion-tracker,
 * src/components/QuickReflection.tsx + src/lib/quickReflection.ts): three questions one at a time
 * (what happened / what might you be assuming / what will you do next), then an OPTIONAL prediction.
 * Answers persist as typed, so an unfinished check-in resumes at the first unanswered question.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMoodlog = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Lowest to highest. max = upper bound of the band on the 0-10 mood scale.
  var BANDS = [
    { key: 'foggy', label: 'Foggy', icon: 'i-fog', rgb: '154,151,255', max: 5.5 },
    { key: 'flat', label: 'Flat', icon: 'i-flat', rgb: '108,203,255', max: 6.3 },
    { key: 'steady', label: 'Steady', icon: 'i-steady', rgb: '185,232,122', max: 6.9 },
    { key: 'bright', label: 'Bright', icon: 'i-sun', rgb: '255,209,102', max: 7.4 },
    { key: 'wired', label: 'Wired', icon: 'i-bolt', rgb: '255,149,96', max: Infinity }
  ];

  function bandFor(mood) {
    for (var i = 0; i < BANDS.length; i++) {
      if (mood < BANDS[i].max) return BANDS[i];
    }
    return BANDS[BANDS.length - 1];
  }

  function mean(values) {
    if (!values.length) return 0;
    var sum = 0;
    for (var i = 0; i < values.length; i++) sum += values[i];
    return sum / values.length;
  }

  function round1(v) { return Math.round(v * 10) / 10; }

  function strip(days, n) {
    var last = (days || []).slice(-n);
    return last.map(function (d, i) {
      return {
        date: d.date,
        mood: d.mood,
        band: bandFor(d.mood).key,
        today: i === last.length - 1
      };
    });
  }

  function average(days, n) {
    var last = (days || []).slice(-n);
    if (!last.length) return null;
    return round1(mean(last.map(function (d) { return d.mood; })));
  }

  function counts(days) {
    var out = {};
    BANDS.forEach(function (b) { out[b.key] = 0; });
    (days || []).forEach(function (d) { out[bandFor(d.mood).key] += 1; });
    return out;
  }

  function extremes(days) {
    if (!days || !days.length) return null;
    var hi = days[0], lo = days[0];
    days.forEach(function (d) {
      if (d.mood > hi.mood) hi = d;
      if (d.mood < lo.mood) lo = d;
    });
    return {
      hi: { date: hi.date, mood: hi.mood, band: bandFor(hi.mood).key },
      lo: { date: lo.date, mood: lo.mood, band: bandFor(lo.mood).key }
    };
  }

  function summary(days, n) {
    var last = (days || []).slice(-n);
    var ex = extremes(last);
    return {
      days: last.length,
      avg: average(last, last.length),
      yearAvg: average(days, (days || []).length),
      counts: counts(last),
      hi: ex ? ex.hi : null,
      lo: ex ? ex.lo : null
    };
  }

  // Ported check-in shape: three questions, one at a time, then an optional prediction.
  var CHECKIN = [
    { key: 'happened', kicker: 'Question 1 of 3', title: 'What happened?', hint: 'A line is enough. What actually happened today, before any story about it.', ph: 'Skipped the session, sat at the desk all afternoon.' },
    { key: 'assuming', kicker: 'Question 2 of 3', title: 'What might you be assuming?', hint: 'The story your mind added on top of the fact.', ph: 'One missed session undoes the week.' },
    { key: 'next', kicker: 'Question 3 of 3', title: 'What will you do next?', hint: 'One small step, today or tomorrow.', ph: 'Ten minutes outside after lunch.' }
  ];

  // First unanswered question (0..2), or CHECKIN.length when the three answers are in.
  function checkinStep(entry) {
    if (!entry) return 0;
    for (var i = 0; i < CHECKIN.length; i++) {
      if (!String(entry[CHECKIN[i].key] || '').trim()) return i;
    }
    return CHECKIN.length;
  }

  function addDays(iso, n) {
    var p = String(iso).split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  // A prediction made today is checked against reality three days later.
  function checkDate(iso) { return addDays(iso, 3); }

  // The year at a glance: one cell per day from the first to the last day with a mood,
  // padded to whole weeks (Monday first). Days without a mood stay in the grid as blanks.
  function yearCells(days) {
    var list = (days || []).filter(function (d) { return d && d.mood > 0; });
    if (!list.length) return { cells: [], logged: 0, lead: 0 };
    var byDate = {};
    list.forEach(function (d) { byDate[d.date] = d; });
    var first = list[0].date, last = list[list.length - 1].date;
    var p = first.split('-');
    var lead = (new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay() + 6) % 7;
    var cells = [];
    for (var i = 0; i < lead; i++) cells.push({ blank: true });
    var cur = first, guard = 0;
    while (cur <= last && guard++ < 800) {
      var d = byDate[cur];
      if (d) {
        var b = bandFor(d.mood);
        cells.push({ date: d.date, mood: d.mood, band: b.key, rgb: b.rgb, today: cur === last });
      } else {
        cells.push({ blank: true, blankDay: cur });
      }
      cur = addDays(cur, 1);
    }
    while (cells.length % 7) cells.push({ blank: true });
    return { cells: cells, logged: list.length, lead: lead };
  }

  // Biggest day-over-day move in the window: the up day and the down day.
  function moves(days, n) {
    var s = (days || []).slice(-n);
    var up = null, down = null;
    for (var i = 1; i < s.length; i++) {
      var delta = Math.round((s[i].mood - s[i - 1].mood) * 10) / 10;
      if (delta > 0 && (!up || delta > up.delta)) up = { date: s[i].date, from: s[i - 1].mood, to: s[i].mood, delta: delta, index: i };
      if (delta < 0 && (!down || delta < down.delta)) down = { date: s[i].date, from: s[i - 1].mood, to: s[i].mood, delta: delta, index: i };
    }
    return { up: up, down: down };
  }

  // Check-ins joined to the move they followed: the biggest day-over-day move first.
  function checkinMoves(checkins, days, n) {
    var s = (days || []).slice(-n);
    var byDate = {}, prev = {};
    for (var i = 0; i < s.length; i++) {
      byDate[s[i].date] = s[i];
      if (i > 0) prev[s[i].date] = s[i - 1];
    }
    var out = [];
    Object.keys(checkins || {}).forEach(function (date) {
      var e = checkins[date];
      if (!e || !e.done || !byDate[date] || !prev[date]) return;
      out.push({
        date: date, mood: byDate[date].mood, band: bandFor(byDate[date].mood).key,
        from: prev[date].mood, delta: Math.round((byDate[date].mood - prev[date].mood) * 10) / 10,
        happened: e.happened
      });
    });
    out.sort(function (a, b) {
      var d = Math.abs(b.delta) - Math.abs(a.delta);
      return d !== 0 ? d : (a.date < b.date ? -1 : 1);
    });
    return out;
  }

  return {
    BANDS: BANDS,
    bandFor: bandFor,
    mean: mean,
    strip: strip,
    average: average,
    counts: counts,
    extremes: extremes,
    summary: summary,
    CHECKIN: CHECKIN,
    checkinStep: checkinStep,
    addDays: addDays,
    checkDate: checkDate,
    yearCells: yearCells,
    moves: moves,
    checkinMoves: checkinMoves
  };
});