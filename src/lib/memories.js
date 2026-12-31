/*
 * Memories — "on this day" across years.
 * Matches the month-day of an anchor date in earlier years, stacks the
 * recorded facts by year and keeps quiet rows for the years that have nothing.
 * Pure helpers only; storage and rendering live in app.js / memories-ui.js.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMemories = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ISO = /^\d{4}-\d{2}-\d{2}$/;
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function pad2(n) { return String(n).padStart(2, '0'); }

  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }

  function daysInMonth(y, m) {
    if (m === 2) return isLeap(y) ? 29 : 28;
    return (m === 4 || m === 6 || m === 9 || m === 11) ? 30 : 31;
  }

  function parse(iso) {
    var s = String(iso == null ? '' : iso).slice(0, 10);
    if (!ISO.test(s)) return null;
    var p = s.split('-');
    var y = +p[0], m = +p[1], d = +p[2];
    if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
    return { y: y, m: m, d: d };
  }

  /* The same month-day in another year. 29 Feb has no date in a common year. */
  function sameDayInYear(anchorIso, year) {
    var p = parse(anchorIso);
    if (!p || year < 1900 || year > 2200) return null;
    if (p.m === 2 && p.d === 29 && !isLeap(year)) return null;
    return year + '-' + pad2(p.m) + '-' + pad2(p.d);
  }

  function monthDay(iso) {
    var p = parse(iso);
    return p ? pad2(p.m) + '-' + pad2(p.d) : '';
  }

  function dayLabel(iso) {
    var p = parse(iso);
    return p ? p.d + ' ' + MON[p.m - 1] : '';
  }

  function dayName(iso) {
    var p = parse(iso);
    return p ? p.d + ' ' + MONTH[p.m - 1] : '';
  }

  function weekday(iso) {
    var p = parse(iso);
    if (!p) return '';
    return DAY[new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()];
  }

  function fullLabel(iso) {
    var p = parse(iso);
    return p ? weekday(iso) + ' ' + p.d + ' ' + MON[p.m - 1] + ' ' + p.y : '';
  }

  function agoLabel(n) {
    if (!(n > 0)) return 'this year';
    if (n === 1) return 'last year';
    return n + ' years ago';
  }

  function fmtMin(mins) {
    var m = Math.max(0, Math.round(mins));
    var h = Math.floor(m / 60), r = m % 60;
    return h ? (h + 'h ' + pad2(r) + 'm') : (r + 'm');
  }

  function fmtKg(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* A day record -> the facts worth remembering, in Dayward's area order. */
  function facts(day) {
    var out = [];
    if (!day || typeof day !== 'object') return out;
    if (typeof day.mood === 'number' && isFinite(day.mood)) {
      out.push({ key: 'mood', label: 'Mood', value: (Math.round(day.mood * 10) / 10).toFixed(1) });
    }
    if (typeof day.sleepMin === 'number' && isFinite(day.sleepMin) && day.sleepMin > 0) {
      out.push({ key: 'sleep', label: 'Sleep', value: fmtMin(day.sleepMin) });
    }
    if (typeof day.volumeKg === 'number' && isFinite(day.volumeKg) && day.volumeKg > 0) {
      out.push({ key: 'move', label: 'Move', value: fmtKg(day.volumeKg) + ' kg' });
    } else if (day.moveDone) {
      out.push({ key: 'move', label: 'Move', value: 'Trained' });
    }
    if (typeof day.screenMin === 'number' && isFinite(day.screenMin) && day.screenMin > 0) {
      out.push({ key: 'screen', label: 'Screen', value: fmtMin(day.screenMin) });
    }
    var supps = typeof day.suppsCount === 'number' ? day.suppsCount
      : (Array.isArray(day.supps) ? day.supps.filter(Boolean).length : 0);
    if (supps > 0) out.push({ key: 'supps', label: 'Supps', value: supps + '/4' });
    if (typeof day.sessions === 'number' && day.sessions > 0) {
      out.push({ key: 'sessions', label: 'Sessions', value: String(day.sessions) });
    }
    return out;
  }

  function cleanNote(v) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 140);
  }

  function byDate(days) {
    var map = {};
    if (Array.isArray(days)) {
      days.forEach(function (d) { if (d && parse(d.date)) map[String(d.date).slice(0, 10)] = d; });
    } else if (days && typeof days === 'object') {
      Object.keys(days).forEach(function (k) { if (parse(k) && days[k]) map[String(k).slice(0, 10)] = days[k]; });
    }
    return map;
  }

  function emptyModel(anchorIso) {
    return {
      anchor: anchorIso, monthDay: monthDay(anchorIso), label: dayLabel(anchorIso), weekday: weekday(anchorIso),
      hasHistory: false, years: [], filledYears: 0, gapYears: 0, earliest: null
    };
  }

  /*
   * input: { days: [...] | {iso: day}, notes: {iso: text}, checkins: {iso: {done, happened}} }
   * Returns the year-by-year stack for the anchor's month-day, newest first,
   * with quiet gaps between the earliest record and last year.
   */
  function build(input, anchorIso) {
    var model = emptyModel(anchorIso);
    var anchor = parse(anchorIso);
    if (!anchor) return model;

    var days = byDate(input && input.days);
    var notes = (input && input.notes) || {};
    var checkins = (input && input.checkins) || {};
    var found = {};

    function isMatch(p) { return p && p.y < anchor.y && p.m === anchor.m && p.d === anchor.d; }
    function ensure(year, iso) {
      if (!found[year]) found[year] = { year: year, date: iso, facts: [], note: '' };
      return found[year];
    }

    Object.keys(days).forEach(function (iso) {
      var p = parse(iso);
      if (!isMatch(p)) return;
      var f = facts(days[iso]);
      if (!f.length) return;
      ensure(p.y, iso).facts = f;
    });

    Object.keys(notes).forEach(function (k) {
      var iso = String(k).slice(0, 10);
      var p = parse(iso);
      if (!isMatch(p)) return;
      var text = cleanNote(notes[k]);
      if (!text) return;
      var r = ensure(p.y, iso);
      if (!r.note) r.note = text;
    });

    Object.keys(checkins).forEach(function (k) {
      var iso = String(k).slice(0, 10);
      var p = parse(iso);
      if (!isMatch(p)) return;
      var e = checkins[k];
      if (!e || !e.done) return;
      var text = cleanNote(e.happened);
      if (!text) return;
      var r = ensure(p.y, iso);
      if (!r.note) r.note = text;
    });

    var years = Object.keys(found).map(Number).sort(function (a, b) { return b - a; });
    if (!years.length) return model;

    var earliest = years[years.length - 1];
    var rows = [];
    for (var y = anchor.y - 1; y >= earliest; y--) {
      var r = found[y];
      if (r) {
        rows.push({
          year: y, date: r.date, ago: anchor.y - y, agoLabel: agoLabel(anchor.y - y),
          filled: true, gap: false, noDate: false, facts: r.facts, note: r.note,
          label: fullLabel(r.date)
        });
        model.filledYears++;
      } else {
        var date = sameDayInYear(anchorIso, y);
        rows.push({
          year: y, date: date, ago: anchor.y - y, agoLabel: agoLabel(anchor.y - y),
          filled: false, gap: true, noDate: date === null, facts: [], note: '',
          label: date ? fullLabel(date) : ('No ' + pad2(anchor.d) + ' ' + MON[anchor.m - 1] + ' in ' + y)
        });
        model.gapYears++;
      }
    }
    model.hasHistory = true;
    model.years = rows;
    model.earliest = earliest;
    return model;
  }

  return {
    parse: parse, isLeap: isLeap, sameDayInYear: sameDayInYear, monthDay: monthDay,
    dayLabel: dayLabel, dayName: dayName, weekday: weekday, fullLabel: fullLabel,
    agoLabel: agoLabel, fmtMin: fmtMin, fmtKg: fmtKg, facts: facts,
    byDate: byDate, build: build
  };
});
