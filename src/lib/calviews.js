/*
 * Dayward calendar views — month + week agenda, all-day events, quick add, and a
 * small RRULE subset (DAILY / WEEKLY / MONTHLY with INTERVAL, COUNT, UNTIL,
 * BYDAY and BYMONTHDAY, plus per-event EXDATEs).
 *
 * Ported (logic re-implemented in plain ES5, nothing copied verbatim) after reading:
 *   - Nextcloud Calendar — github.com/nextcloud/calendar (AGPL-3.0-or-later):
 *       src/utils/recurrence.js: getBySetPositionAndBySetFromDate / getWeekDayFromDate
 *         (weekday codes SU..SA, "nth weekday of the month" position);
 *       src/components/Editor/Repeat/RepeatFreqWeeklyOptions.vue: Monday-first BYDAY picker;
 *       nextcloud/calendar-js src/values/recurValue.js: RRULE fields (interval, until,
 *         count, byday, bymonthday, bysetpos).
 *   - Fossify Calendar — github.com/FossifyOrg/Calendar (GPL-3.0):
 *       Event.kt: addIntervalTime (step by repeatInterval), addMonthsWithSameDay
 *         (months without the day are skipped, e.g. the 31st), addXthDayInterval
 *         ("third Monday", "last Friday"), isOnProperWeek (weeks start Monday and an
 *         every-x-weeks event keeps its week parity), addRepetitionException (a day
 *         code excluded from the series);
 *       EventsHelper.kt: getRepeatableEventsFor / getEventsRepeatingTillDateOrForever
 *         (one-time events plus expansions clipped to a [from, to] window, all-day
 *         events kept whole).
 *   - Month-grid geometry and the local-date helpers follow the existing
 *     src/lib/calendar.js (ported from solstice-calendar).
 *
 * Dates are local YYYY-MM-DD strings; times are HH:MM 24h or null (all-day).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardCalviews = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var DAY_LABEL = { SU: 'Sun', MO: 'Mon', TU: 'Tue', WE: 'Wed', TH: 'Thu', FR: 'Fri', SA: 'Sat' };
  var DAY_FULL = { SU: 'Sunday', MO: 'Monday', TU: 'Tuesday', WE: 'Wednesday', TH: 'Thursday', FR: 'Friday', SA: 'Saturday' };
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MONTHS_S = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MAX_STEPS = 4000;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function isDate(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
  function isTime(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }

  function fromYMD(s) {
    var p = String(s).slice(0, 10).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function ymdOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function addDays(s, n) { var d = fromYMD(s); d.setDate(d.getDate() + n); return ymdOf(d); }
  function diffDays(a, b) { return Math.round((fromYMD(b).getTime() - fromYMD(a).getTime()) / 86400000); }
  function dowOf(s) { return fromYMD(s).getDay(); }

  function startOfWeek(s, ws) {
    var w = ws == null ? 1 : ws;
    return addDays(s, -((dowOf(s) - w + 7) % 7));
  }
  function daysInMonth(ym) { return new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0).getDate(); }
  function addMonths(s, n) {
    var d = fromYMD(s), day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
    return ymdOf(d);
  }
  function monthMatrix(anchor, ws) {
    var w = ws == null ? 1 : ws;
    var ym = anchor.slice(0, 7);
    var start = ym + '-01';
    var first = startOfWeek(start, w);
    var dim = daysInMonth(ym);
    var offset = diffDays(first, start);
    var rows = Math.ceil((offset + dim) / 7);
    var days = [];
    for (var i = 0; i < rows * 7; i++) days.push(addDays(first, i));
    return { ym: ym, first: first, offset: offset, rows: rows, dim: dim, days: days };
  }
  function weekDates(anchor, ws) {
    var w = ws == null ? 1 : ws;
    var first = startOfWeek(anchor, w);
    var out = [];
    for (var i = 0; i < 7; i++) out.push(addDays(first, i));
    return out;
  }
  function monthName(ym) { return MONTHS[Number(ym.slice(5, 7)) - 1]; }
  function monthShort(ym) { return MONTHS_S[Number(ym.slice(5, 7)) - 1]; }

  function dayLabel(iso, todayISO) {
    if (todayISO) {
      var d = diffDays(todayISO, iso);
      if (d === 0) return 'Today';
      if (d === 1) return 'Tomorrow';
      if (d === -1) return 'Yesterday';
    }
    var dt = fromYMD(iso);
    return DOW[dt.getDay()] + ' ' + dt.getDate() + ' ' + MONTHS_S[dt.getMonth()];
  }

  function weekRangeLabel(anchorISO) {
    var a = startOfWeek(anchorISO, 1), b = addDays(a, 6);
    var da = Number(a.slice(8, 10)), db = Number(b.slice(8, 10));
    if (a.slice(0, 7) === b.slice(0, 7)) return da + '\u2013' + db + ' ' + monthShort(b);
    return da + ' ' + monthShort(a) + ' \u2013 ' + db + ' ' + monthShort(b);
  }

  /* ---------- RRULE subset (Nextcloud recurValue fields + Fossify ordering) ---------- */

  function parseRRule(str) {
    if (typeof str !== 'string') return null;
    var s = str.trim().replace(/^RRULE:/i, '').toUpperCase();
    if (!s) return null;
    var rule = { freq: null, interval: 1, count: null, until: null, byday: [], bymonthday: [], wkst: 'MO' };
    var parts = s.split(';');
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!p) continue;
      var eq = p.indexOf('=');
      if (eq < 1) continue;
      var k = p.slice(0, eq).trim(), v = p.slice(eq + 1).trim();
      if (k === 'FREQ') {
        if (v !== 'DAILY' && v !== 'WEEKLY' && v !== 'MONTHLY') return null;
        rule.freq = v;
      } else if (k === 'INTERVAL') {
        if (!/^\d+$/.test(v) || Number(v) < 1) return null;
        rule.interval = Math.min(Number(v), 366);
      } else if (k === 'COUNT') {
        if (!/^\d+$/.test(v) || Number(v) < 1) return null;
        rule.count = Math.min(Number(v), 5000);
      } else if (k === 'UNTIL') {
        var u = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(v);
        if (!u || Number(u[2]) > 12 || Number(u[2]) < 1 || Number(u[3]) > 31 || Number(u[3]) < 1) return null;
        rule.until = u[1] + '-' + u[2] + '-' + u[3];
      } else if (k === 'BYDAY') {
        var toks = v.split(',');
        for (var j = 0; j < toks.length; j++) {
          var m = /^([+-]?\d{1,2})?(SU|MO|TU|WE|TH|FR|SA)$/.exec(toks[j].trim());
          if (!m) return null;
          rule.byday.push({ n: m[1] ? Number(m[1]) : 0, day: m[2] });
        }
        if (!rule.byday.length) return null;
      } else if (k === 'BYMONTHDAY') {
        var dts = v.split(',');
        for (var b = 0; b < dts.length; b++) {
          var n = Number(dts[b]);
          if (!/^[+-]?\d{1,2}$/.test(dts[b].trim()) || n === 0 || Math.abs(n) > 31) return null;
          rule.bymonthday.push(n);
        }
        if (!rule.bymonthday.length) return null;
      } else if (k === 'WKST') {
        if (DAYS.indexOf(v) < 0) return null;
        rule.wkst = v;
      }
    }
    if (!rule.freq) return null;
    return rule;
  }

  function rruleString(rule) {
    if (!rule || !rule.freq) return '';
    var out = ['FREQ=' + rule.freq];
    if (rule.interval > 1) out.push('INTERVAL=' + rule.interval);
    if (rule.byday && rule.byday.length) {
      out.push('BYDAY=' + rule.byday.map(function (b) { return (b.n ? String(b.n) : '') + b.day; }).join(','));
    }
    if (rule.bymonthday && rule.bymonthday.length) out.push('BYMONTHDAY=' + rule.bymonthday.join(','));
    if (rule.count) out.push('COUNT=' + rule.count);
    if (rule.until) out.push('UNTIL=' + rule.until.replace(/-/g, ''));
    if (rule.wkst && rule.wkst !== 'MO') out.push('WKST=' + rule.wkst);
    return out.join(';');
  }

  function repeatRule(kind, dateISO) {
    if (kind === 'daily') return 'FREQ=DAILY';
    if (kind === 'weekdays') return 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR';
    if (kind === 'weekly') return 'FREQ=WEEKLY;BYDAY=' + DAYS[dowOf(dateISO)];
    if (kind === 'monthly') return 'FREQ=MONTHLY;BYMONTHDAY=' + Number(dateISO.slice(8, 10));
    return null;
  }

  function ordinal(n) {
    var s = ['th', 'st', 'nd', 'rd'], v = Math.abs(n) % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function repeatLabel(rrule) {
    if (!rrule) return 'Once';
    var r = typeof rrule === 'string' ? parseRRule(rrule) : rrule;
    if (!r || !r.freq) return 'Once';
    var n = r.interval || 1;
    if (r.freq === 'DAILY') return n === 1 ? 'Every day' : 'Every ' + n + ' days';
    if (r.freq === 'WEEKLY') {
      var days = r.byday.map(function (b) { return b.day; });
      var every = n === 1 ? 'Every ' : 'Every ' + n + ' weeks on ';
      if (!days.length) return n === 1 ? 'Every week' : 'Every ' + n + ' weeks';
      if (days.slice().sort().join(',') === 'FR,MO,TH,TU,WE') return n === 1 ? 'Every weekday' : 'Every ' + n + ' weeks on weekdays';
      return every + days.map(function (c) { return DAY_LABEL[c]; }).join(', ');
    }
    if (r.freq === 'MONTHLY') {
      var everyM = n === 1 ? 'Every month' : 'Every ' + n + ' months';
      if (r.byday.length && r.byday[0].n) {
        var b = r.byday[0];
        return everyM + ' on the ' + (b.n > 0 ? ordinal(b.n) : 'last') + ' ' + DAY_FULL[b.day];
      }
      if (r.bymonthday.length) return everyM + ' on the ' + r.bymonthday.map(ordinal).join(', ');
      return everyM;
    }
    return 'Repeats';
  }

  /* ---------- expansion (Fossify stepping + exceptions, Nextcloud BYDAY rules) ---------- */

  function monthCandidates(rule, start, ym, dim) {
    var out = [];
    if (rule.bymonthday.length) {
      rule.bymonthday.forEach(function (md) {
        var d = md > 0 ? md : dim + 1 + md;
        if (d >= 1 && d <= dim) out.push(d);
      });
    } else if (rule.byday.length) {
      var firstDow = dowOf(ym + '-01');
      rule.byday.forEach(function (b) {
        var target = DAYS.indexOf(b.day);
        if (b.n > 0) {
          var d = 1 + ((target - firstDow + 7) % 7) + (b.n - 1) * 7;
          if (d <= dim) out.push(d);
        } else if (b.n < 0) {
          var lastDow = dowOf(ym + '-' + pad2(dim));
          var dl = dim - ((lastDow - target + 7) % 7) - (Math.abs(b.n) - 1) * 7;
          if (dl >= 1) out.push(dl);
        } else {
          for (var d2 = 1 + ((target - firstDow + 7) % 7); d2 <= dim; d2 += 7) out.push(d2);
        }
      });
    } else {
      var day = Number(start.slice(8, 10));
      if (day <= dim) out.push(day);
    }
    out.sort(function (a, b) { return a - b; });
    return out.filter(function (d, i) { return i === 0 || d !== out[i - 1]; });
  }

  function expandDates(ev, rule, rangeStart, rangeEnd) {
    var start = ev.date;
    var cap = rule.until && rule.until < rangeEnd ? rule.until : rangeEnd;
    if (cap < start) return [];
    var out = [];
    var emitted = 0;
    var guard = 0;
    var cnt = rule.count;
    var interval = Math.max(1, rule.interval || 1);

    if (rule.freq === 'DAILY') {
      var idx = 0;
      if (cnt == null && rangeStart > start) idx = Math.max(0, Math.floor(diffDays(start, rangeStart) / interval));
      while (guard++ < MAX_STEPS) {
        var d = addDays(start, idx * interval);
        if (d > cap) break;
        if (cnt != null && emitted >= cnt) break;
        emitted++;
        if (d >= rangeStart) out.push(d);
        idx++;
      }
      return out;
    }

    if (rule.freq === 'WEEKLY') {
      var ws = rule.wkst === 'SU' ? 0 : 1;
      var days = rule.byday.length ? rule.byday.map(function (b) { return b.day; }) : [DAYS[dowOf(start)]];
      var offsets = days.map(function (day) { return (DAYS.indexOf(day) - ws + 7) % 7; });
      offsets = offsets.filter(function (o, i) { return offsets.indexOf(o) === i; });
      offsets.sort(function (a, b) { return a - b; });
      var w0 = startOfWeek(start, ws);
      var widx = 0;
      if (cnt == null && rangeStart > w0) {
        var wks = Math.floor(diffDays(w0, rangeStart) / 7);
        widx = Math.max(0, Math.floor(wks / interval) * interval);
      }
      while (guard++ < MAX_STEPS) {
        var wkStart = addDays(w0, widx * 7);
        if (wkStart > cap) break;
        for (var k = 0; k < offsets.length; k++) {
          var cand = addDays(wkStart, offsets[k]);
          if (cand < start) continue;
          if (cand > cap) return out;
          if (cnt != null && emitted >= cnt) return out;
          emitted++;
          if (cand >= rangeStart) out.push(cand);
        }
        widx += interval;
        if (widx > 53 * 400) break;
      }
      return out;
    }

    var sy = Number(start.slice(0, 4)), sm = Number(start.slice(5, 7)) - 1;
    var mIdx = 0;
    if (cnt == null && rangeStart > start) {
      var between = (Number(rangeStart.slice(0, 4)) - sy) * 12 + (Number(rangeStart.slice(5, 7)) - 1 - sm);
      mIdx = Math.max(0, Math.floor(between / interval) * interval);
    }
    var step = 0;
    while (guard++ < MAX_STEPS) {
      var month = new Date(sy, sm + step * interval, 1);
      var ym = month.getFullYear() + '-' + pad2(month.getMonth() + 1);
      if (ym + '-01' > cap) break;
      var dim = daysInMonth(ym);
      var cands = monthCandidates(rule, start, ym, dim);
      for (var c = 0; c < cands.length; c++) {
        var cd = ym + '-' + pad2(cands[c]);
        if (cd < start) continue;
        if (cd > cap) return out;
        if (cnt != null && emitted >= cnt) return out;
        emitted++;
        if (cd >= rangeStart) out.push(cd);
      }
      step++;
      if (step * interval > 12 * 400) break;
    }
    return out;
  }

  function occurrenceOf(ev, date) {
    return {
      id: ev.id, title: ev.title, date: date,
      start: ev.start || null, end: ev.end || null,
      allDay: !ev.start, rrule: ev.rrule || null, recurring: !!ev.rrule
    };
  }

  function expandEvent(ev, rangeStart, rangeEnd) {
    if (!ev || !isDate(ev.date) || !isDate(rangeStart) || !isDate(rangeEnd)) return [];
    var ex = {};
    if (Array.isArray(ev.exdates)) ev.exdates.forEach(function (d) { ex[d] = true; });
    var dates = [];
    if (ev.rrule) {
      var rule = typeof ev.rrule === 'string' ? parseRRule(ev.rrule) : ev.rrule;
      if (rule && rule.freq) dates = expandDates(ev, rule, rangeStart, rangeEnd);
      else if (ev.date >= rangeStart && ev.date <= rangeEnd) dates = [ev.date];
    } else if (ev.date >= rangeStart && ev.date <= rangeEnd) {
      dates = [ev.date];
    }
    var out = [];
    for (var i = 0; i < dates.length; i++) if (!ex[dates[i]]) out.push(occurrenceOf(ev, dates[i]));
    return out;
  }

  function cmpOcc(a, b) {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
    var sa = a.start || '', sb = b.start || '';
    if (sa !== sb) return sa < sb ? -1 : 1;
    var ta = a.title.toLowerCase(), tb = b.title.toLowerCase();
    if (ta !== tb) return ta < tb ? -1 : 1;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  }

  function occurrences(events, rangeStart, rangeEnd) {
    var out = [];
    (Array.isArray(events) ? events : []).forEach(function (ev) {
      var occ = expandEvent(ev, rangeStart, rangeEnd);
      for (var i = 0; i < occ.length; i++) out.push(occ[i]);
    });
    out.sort(cmpOcc);
    return out;
  }

  /* ---------- agenda grouping: days in order, all-day first, then timed ---------- */

  function groupByDay(occs, startISO, endISO, opts) {
    var fill = !opts || opts.fill !== false;
    var by = {};
    (Array.isArray(occs) ? occs : []).forEach(function (o) {
      if (!o || !isDate(o.date)) return;
      if (!by[o.date]) by[o.date] = { date: o.date, allDay: [], timed: [] };
      (o.allDay ? by[o.date].allDay : by[o.date].timed).push(o);
    });
    var dates = [];
    if (fill) {
      var d = startISO, guard = 0;
      while (isDate(d) && d <= endISO && guard++ < 400) { dates.push(d); d = addDays(d, 1); }
    } else {
      dates = Object.keys(by).sort();
    }
    return dates.map(function (dt) {
      var g = by[dt] || { date: dt, allDay: [], timed: [] };
      return { date: dt, allDay: g.allDay.slice().sort(cmpOcc), timed: g.timed.slice().sort(cmpOcc) };
    });
  }

  function agenda(events, startISO, endISO, opts) {
    return groupByDay(occurrences(events, startISO, endISO), startISO, endISO, opts);
  }

  function dayAgenda(events, iso) {
    var g = groupByDay(occurrences(events, iso, iso), iso, iso, { fill: true })[0];
    return { date: iso, allDay: g.allDay, timed: g.timed };
  }

  function weekAgenda(events, anchorISO, todayISO) {
    var days = weekDates(anchorISO, 1);
    var first = days[0], last = days[6];
    var groups = groupByDay(occurrences(events, first, last), first, last, { fill: true });
    return groups.map(function (g) {
      return {
        date: g.date, dow: DOW[dowOf(g.date)], dayNum: Number(g.date.slice(8, 10)),
        isToday: todayISO ? g.date === todayISO : false,
        allDay: g.allDay, timed: g.timed
      };
    });
  }

  function monthDots(events, ym) {
    var first = ym + '-01';
    var last = ym + '-' + pad2(daysInMonth(ym));
    var map = {};
    occurrences(events, first, last).forEach(function (o) { map[o.date] = (map[o.date] || 0) + 1; });
    return map;
  }

  /* ---------- quick add: "Dentist tomorrow 9:30", "Gym every Mon, Wed 18:00" ---------- */

  var DAY_WORD = { sun: 'SU', sunday: 'SU', mon: 'MO', monday: 'MO', tue: 'TU', tuesday: 'TU', wed: 'WE', wednesday: 'WE', thu: 'TH', thursday: 'TH', fri: 'FR', friday: 'FR', sat: 'SA', saturday: 'SA' };
  var WD = 'sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|wed|thu|fri|sat';

  function cleanTitle(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, 100); }

  function parseQuickAdd(text, anchorISO) {
    var anchor = isDate(anchorISO) ? anchorISO : ymdOf(new Date());
    var work = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!work) return null;
    function cut(re) {
      var m = re.exec(work);
      if (!m) return null;
      work = (work.slice(0, m.index) + ' ' + work.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim();
      return m;
    }
    var m, rrule = null;
    if ((m = cut(/\bevery\s+(\d+)\s+(days?|weeks?|months?)\b/i))) {
      var n = Math.max(1, Math.min(366, Number(m[1])));
      var unit = m[2].toLowerCase().charAt(0);
      rrule = 'FREQ=' + (unit === 'd' ? 'DAILY' : unit === 'w' ? 'WEEKLY' : 'MONTHLY') + (n > 1 ? ';INTERVAL=' + n : '');
    } else if (cut(/\bevery\s+weekday\b/i)) {
      rrule = 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR';
    } else if ((m = cut(new RegExp('\\bevery\\s+((?:' + WD + ')(?:\\s*(?:,|and|&)\\s*(?:' + WD + '))*)\\b', 'i')))) {
      var codes = [];
      var reDay = new RegExp('(' + WD + ')', 'gi');
      var wd;
      while ((wd = reDay.exec(m[1]))) {
        var code = DAY_WORD[wd[1].toLowerCase()];
        if (codes.indexOf(code) < 0) codes.push(code);
      }
      codes.sort(function (a, b) { return ((DAYS.indexOf(a) + 6) % 7) - ((DAYS.indexOf(b) + 6) % 7); });
      rrule = 'FREQ=WEEKLY;BYDAY=' + codes.join(',');
    } else if (cut(/\bevery\s+day\b/i) || cut(/\bdaily\b/i)) {
      rrule = 'FREQ=DAILY';
    } else if (cut(/\bevery\s+week\b/i) || cut(/\bweekly\b/i)) {
      rrule = 'FREQ=WEEKLY';
    } else if (cut(/\bevery\s+month\b/i) || cut(/\bmonthly\b/i)) {
      rrule = 'FREQ=MONTHLY';
    }

    var date = null;
    if ((m = cut(/\b(\d{4})-(\d{2})-(\d{2})\b/))) {
      var iso = m[1] + '-' + m[2] + '-' + m[3];
      if (isDate(iso) && Number(m[2]) >= 1 && Number(m[2]) <= 12 && Number(m[3]) >= 1 && Number(m[3]) <= 31) date = iso;
    }
    if (!date && cut(/\btoday\b/i)) date = anchor;
    if (!date && cut(/\btomorrow\b/i)) date = addDays(anchor, 1);
    if (!date && cut(/\byesterday\b/i)) date = addDays(anchor, -1);
    if (!date && (m = cut(new RegExp('\\b(' + WD + ')\\b', 'i')))) {
      var tgt = DAY_WORD[m[1].toLowerCase()];
      date = addDays(anchor, (DAYS.indexOf(tgt) - dowOf(anchor) + 7) % 7);
    }

    var start = null;
    if ((m = /\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)\b/i.exec(work))) {
      var h12 = Number(m[1]), mins = m[2] ? Number(m[2]) : 0;
      if (h12 >= 1 && h12 <= 12 && mins < 60) {
        var h24 = (h12 % 12) + (m[3].toLowerCase() === 'pm' ? 12 : 0);
        start = pad2(h24) + ':' + pad2(mins);
        work = (work.slice(0, m.index) + ' ' + work.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim();
      }
    } else if ((m = /\b(\d{1,2})[:.](\d{2})\b/.exec(work))) {
      var hh = Number(m[1]), mm = Number(m[2]);
      if (hh < 24 && mm < 60) {
        start = pad2(hh) + ':' + pad2(mm);
        work = (work.slice(0, m.index) + ' ' + work.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim();
      }
    }

    var title = work.replace(/\s+/g, ' ').replace(/^[\s,;:.\-\u2013\u2014]+|[\s,;:.\-\u2013\u2014]+$/g, '').replace(/\s+\bat$/i, '').trim();
    if (!title) return null;

    var out = {
      title: cleanTitle(title), date: date || anchor,
      start: start, end: null, allDay: !start,
      rrule: rrule ? rruleString(parseRRule(rrule)) : null
    };
    if (out.rrule) {
      var probe = occurrences([{ id: 'q', title: 'q', date: out.date, start: out.start, end: null, rrule: out.rrule }], out.date, addDays(out.date, 400));
      if (probe.length) out.date = probe[0].date;
    }
    return out;
  }

  /* ---------- event records ---------- */

  function makeEvent(f) {
    if (!f || typeof f !== 'object') return null;
    var title = cleanTitle(f.title);
    if (!title || !isDate(f.date)) return null;
    var start = isTime(f.start) ? f.start : null;
    var end = start && isTime(f.end) && f.end > start ? f.end : null;
    var rule = typeof f.rrule === 'string' && f.rrule ? parseRRule(f.rrule) : null;
    var ev = {
      id: typeof f.id === 'string' && f.id ? f.id.slice(0, 40) : ('ev-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
      title: title, date: f.date, start: start, end: end,
      rrule: rule ? rruleString(rule) : null,
      exdates: Array.isArray(f.exdates) ? f.exdates.filter(isDate) : []
    };
    if (ev.rrule) {
      var first = occurrences([ev], ev.date, addDays(ev.date, 400));
      if (first.length) ev.date = first[0].date;
    }
    return ev;
  }

  function normaliseEvents(list) {
    if (!Array.isArray(list)) return [];
    var out = [], seen = {};
    list.forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      var title = cleanTitle(e.title);
      if (!title || !isDate(e.date)) return;
      var id = typeof e.id === 'string' && e.id ? e.id.slice(0, 40) : '';
      if (!id || seen[id]) {
        var n = 1;
        do { id = 'ev-' + (out.length + 1) + '-' + n; n++; } while (seen[id]);
      }
      seen[id] = true;
      var start = isTime(e.start) ? e.start : null;
      var end = start && isTime(e.end) && e.end > start ? e.end : null;
      var ruleIn = typeof e.rrule === 'string' ? e.rrule : (e.rrule && typeof e.rrule === 'object' && e.rrule.freq ? rruleString(e.rrule) : null);
      var rule = ruleIn ? parseRRule(ruleIn) : null;
      var ev = {
        id: id, title: title, date: e.date, start: start, end: end,
        rrule: rule ? rruleString(rule) : null,
        exdates: Array.isArray(e.exdates) ? e.exdates.filter(isDate) : []
      };
      if (typeof e.seriesId === 'string' && e.seriesId) ev.seriesId = e.seriesId.slice(0, 40);
      if (isDate(e.seriesDate)) ev.seriesDate = e.seriesDate;
      out.push(ev);
    });
    return out;
  }

  function addEvent(list, ev) {
    var base = Array.isArray(list) ? list.slice() : [];
    if (ev) base.push(ev);
    return normaliseEvents(base);
  }

  /* ---------- editing, deleting and restoring a user event ---------- */

  function cloneEvent(ev) {
    var c = {
      id: ev.id, title: ev.title, date: ev.date,
      start: ev.start || null, end: ev.end || null,
      rrule: ev.rrule || null,
      exdates: Array.isArray(ev.exdates) ? ev.exdates.slice() : []
    };
    if (ev.seriesId) c.seriesId = ev.seriesId;
    if (isDate(ev.seriesDate)) c.seriesDate = ev.seriesDate;
    return c;
  }

  function findEvent(list, id) {
    var arr = Array.isArray(list) ? list : [];
    for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].id === id) return arr[i];
    return null;
  }

  /* which repeat option an event sits on: none / daily / weekly / weekdays / monthly, else custom */
  function repeatKind(rrule, dateISO) {
    if (!rrule) return 'none';
    var rule = typeof rrule === 'string' ? parseRRule(rrule) : rrule;
    var s = rule ? rruleString(rule) : '';
    if (!s) return 'none';
    if (s === 'FREQ=DAILY') return 'daily';
    if (s === 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR') return 'weekdays';
    if (isDate(dateISO)) {
      if (s === 'FREQ=WEEKLY;BYDAY=' + DAYS[dowOf(dateISO)]) return 'weekly';
      if (s === 'FREQ=MONTHLY;BYMONTHDAY=' + Number(dateISO.slice(8, 10))) return 'monthly';
    }
    return 'custom';
  }

  /* edit one event in place: title, date, time/all-day, repeat. Returns the new list or null.
     A repeat is rebuilt from the (possibly new) date, so "every week" follows the new weekday. */
  function updateEvent(list, id, patch) {
    var base = Array.isArray(list) ? list : [];
    var cur = findEvent(base, id);
    if (!cur) return null;
    var p = patch && typeof patch === 'object' ? patch : {};
    var next = cloneEvent(cur);
    if (p.title !== undefined) {
      var title = cleanTitle(p.title);
      if (!title) return null;
      next.title = title;
    }
    if (p.date !== undefined) {
      if (!isDate(p.date)) return null;
      next.date = p.date;
    }
    if (p.allDay === true) { next.start = null; next.end = null; }
    if (p.start !== undefined) next.start = isTime(p.start) ? p.start : null;
    if (p.end !== undefined) next.end = isTime(p.end) ? p.end : null;
    if (!next.start) next.end = null;
    else if (next.end && next.end <= next.start) next.end = null;
    if (p.rrule !== undefined) {
      if (p.rrule === null || p.rrule === '') next.rrule = null;
      else {
        var rr = parseRRule(String(p.rrule));
        if (!rr) return null;
        next.rrule = rruleString(rr);
      }
    } else if (p.repeat !== undefined) {
      var kind = String(p.repeat).toLowerCase();
      if (kind === 'none' || kind === '') next.rrule = null;
      else {
        var rawRule = repeatRule(kind, next.date);
        if (!rawRule) return null;
        next.rrule = rruleString(parseRRule(rawRule));
      }
    }
    if (next.rrule) {
      var first = occurrences([next], next.date, addDays(next.date, 400));
      if (first.length) next.date = first[0].date;
    }
    return normaliseEvents(base.map(function (e) { return e && e.id === id ? next : e; }));
  }

  /* delete one event: the list plus an undo snapshot holding the exact event and its slot.
     Deleting a series also takes its edited occurrences with it, so undo can bring them back. */
  function deleteEvent(list, id) {
    var base = Array.isArray(list) ? list.slice() : [];
    var idx = -1;
    for (var i = 0; i < base.length; i++) if (base[i] && base[i].id === id) { idx = i; break; }
    if (idx < 0) return null;
    var removed = cloneEvent(base[idx]);
    base.splice(idx, 1);
    var overrides = [];
    for (var j = base.length - 1; j >= 0; j--) {
      if (base[j] && base[j].seriesId === id) { overrides.unshift(cloneEvent(base[j])); base.splice(j, 1); }
    }
    var undo = { event: removed, index: idx };
    if (overrides.length) undo.overrides = overrides;
    return { list: normaliseEvents(base), undo: undo };
  }

  /* put a deleted event back in its old slot, repeat rule and exdates included */
  function restoreEvent(list, snapshot) {
    if (!snapshot || !snapshot.event) return null;
    var ev = cloneEvent(snapshot.event);
    if (!ev.id || !cleanTitle(ev.title) || !isDate(ev.date)) return null;
    var base = Array.isArray(list) ? list.slice() : [];
    var at = Math.max(0, Math.min(base.length, Number(snapshot.index) || 0));
    base.splice(at, 0, ev);
    if (Array.isArray(snapshot.overrides)) {
      snapshot.overrides.forEach(function (o) {
        if (o && o.id && o.seriesId === ev.id && cleanTitle(o.title) && isDate(o.date)) base.push(cloneEvent(o));
      });
    }
    return normaliseEvents(base);
  }

  /* ---------- single-occurrence edits (EXDATE + standalone override linked to the series) ---------- */

  function overrideId(seriesId, occDate) {
    return ('ov-' + occDate + '-' + String(seriesId)).slice(0, 40);
  }

  function findOverride(list, seriesId, occDate) {
    var arr = Array.isArray(list) ? list : [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] && arr[i].seriesId === seriesId && arr[i].seriesDate === occDate) return arr[i];
    }
    return null;
  }

  function isOccurrenceDate(ev, occDate) {
    if (!ev || !ev.rrule || !isDate(occDate)) return false;
    return expandEvent(ev, occDate, occDate).length > 0;
  }

  function withExdate(ev, occDate) {
    var ex = Array.isArray(ev.exdates) ? ev.exdates.slice() : [];
    if (ex.indexOf(occDate) < 0) ex.push(occDate);
    ex.sort();
    var next = cloneEvent(ev);
    next.exdates = ex;
    return next;
  }

  /* apply the user's edits to one occurrence record: title, date, time/all-day */
  function patchOccurrence(cur, patch) {
    var p = patch && typeof patch === 'object' ? patch : {};
    var next = cloneEvent(cur);
    if (p.title !== undefined) {
      var title = cleanTitle(p.title);
      if (!title) return null;
      next.title = title;
    }
    if (p.date !== undefined) {
      if (!isDate(p.date)) return null;
      next.date = p.date;
    }
    if (p.allDay === true) { next.start = null; next.end = null; }
    if (p.start !== undefined) next.start = isTime(p.start) ? p.start : null;
    if (p.end !== undefined) next.end = isTime(p.end) ? p.end : null;
    if (!next.start) next.end = null;
    else if (next.end && next.end <= next.start) next.end = null;
    next.rrule = null;
    delete next.exdates;
    next.exdates = [];
    return next;
  }

  /* split one occurrence off its series: EXDATE on the series + a standalone override
     carrying the edited fields and a link back (seriesId + seriesDate) for undo. */
  function splitOccurrence(list, id, occDate, patch) {
    var base = Array.isArray(list) ? list : [];
    var series = findEvent(base, id);
    if (!series || !series.rrule || !isDate(occDate)) return null;
    var existing = findOverride(base, id, occDate);
    if (!existing && !isOccurrenceDate(series, occDate)) return null;
    var seed = existing || {
      id: overrideId(series.id, occDate), title: series.title, date: occDate,
      start: series.start || null, end: series.end || null, rrule: null, exdates: [],
      seriesId: series.id, seriesDate: occDate
    };
    var ov = patchOccurrence(seed, patch);
    if (!ov) return null;
    ov.seriesId = series.id;
    ov.seriesDate = occDate;
    ov.rrule = null;
    var nextSeries = withExdate(series, occDate);
    var out = base.map(function (e) {
      if (e && e.id === id) return nextSeries;
      if (existing && e && e.id === existing.id) return ov;
      return e;
    });
    if (!existing) out.push(ov);
    var normalised = normaliseEvents(out);
    return {
      list: normalised,
      override: findEvent(normalised, ov.id),
      undo: {
        seriesId: id, occDate: occDate,
        exdates: Array.isArray(series.exdates) ? series.exdates.slice() : [],
        hadOverride: !!existing,
        override: existing ? cloneEvent(existing) : null
      }
    };
  }

  /* edit a single occurrence without touching the series */
  function editOccurrence(list, id, occDate, patch) {
    var r = splitOccurrence(list, id, occDate, patch);
    return r ? r.list : null;
  }

  /* delete a single occurrence: EXDATE only, or drop its override too. */
  function deleteOccurrence(list, id, occDate) {
    var base = Array.isArray(list) ? list : [];
    var series = findEvent(base, id);
    if (!series || !series.rrule || !isDate(occDate)) return null;
    var existing = findOverride(base, id, occDate);
    var alreadyOut = Array.isArray(series.exdates) && series.exdates.indexOf(occDate) >= 0;
    if (alreadyOut && !existing) return null;
    if (!existing && !isOccurrenceDate(series, occDate)) return null;
    var removedIdx = -1;
    var out = [];
    base.forEach(function (e, i) {
      if (existing && e && e.id === existing.id) { removedIdx = i; return; }
      out.push(e && e.id === id ? withExdate(series, occDate) : e);
    });
    return {
      list: normaliseEvents(out),
      undo: {
        seriesId: id, occDate: occDate,
        exdates: Array.isArray(series.exdates) ? series.exdates.slice() : [],
        override: existing ? cloneEvent(existing) : null,
        index: removedIdx
      }
    };
  }

  /* undo one of the single-occurrence edits or deletes */
  function restoreOccurrence(list, undo) {
    if (!undo || typeof undo.seriesId !== 'string' || !isDate(undo.occDate)) return null;
    var base = Array.isArray(list) ? list : [];
    var series = findEvent(base, undo.seriesId);
    if (!series) return null;
    var restored = cloneEvent(series);
    restored.exdates = Array.isArray(undo.exdates) ? undo.exdates.filter(isDate).slice() : [];
    var out = base.map(function (e) { return e && e.id === undo.seriesId ? restored : e; });
    if (undo.override && undo.override.id) {
      var at = -1;
      for (var i = 0; i < out.length; i++) if (out[i] && out[i].id === undo.override.id) { at = i; break; }
      if (at >= 0) out[at] = cloneEvent(undo.override);
      else out.push(cloneEvent(undo.override));
    } else if (undo.hadOverride === false || undo.override === null) {
      out = out.filter(function (e) { return !(e && e.seriesId === undo.seriesId && e.seriesDate === undo.occDate); });
    }
    return normaliseEvents(out);
  }

  /* re-expand one event over a window after an edit or an undo */
  function expandById(events, id, rangeStart, rangeEnd) {
    var ev = findEvent(events, id);
    return ev ? expandEvent(ev, rangeStart, rangeEnd) : [];
  }

  return {
    DAYS: DAYS, DOW: DOW, MONTHS: MONTHS, MONTHS_S: MONTHS_S,
    pad2: pad2, isDate: isDate, isTime: isTime,
    fromYMD: fromYMD, ymdOf: ymdOf, addDays: addDays, diffDays: diffDays, dowOf: dowOf,
    startOfWeek: startOfWeek, daysInMonth: daysInMonth, addMonths: addMonths,
    monthMatrix: monthMatrix, weekDates: weekDates, monthName: monthName, monthShort: monthShort,
    dayLabel: dayLabel, weekRangeLabel: weekRangeLabel,
    parseRRule: parseRRule, rruleString: rruleString, repeatRule: repeatRule, repeatLabel: repeatLabel,
    expandEvent: expandEvent, occurrences: occurrences,
    groupByDay: groupByDay, agenda: agenda, dayAgenda: dayAgenda, weekAgenda: weekAgenda, monthDots: monthDots,
    parseQuickAdd: parseQuickAdd, makeEvent: makeEvent, normaliseEvents: normaliseEvents, addEvent: addEvent,
    findEvent: findEvent, repeatKind: repeatKind, updateEvent: updateEvent, deleteEvent: deleteEvent,
    restoreEvent: restoreEvent, expandById: expandById,
    splitOccurrence: splitOccurrence, editOccurrence: editOccurrence,
    deleteOccurrence: deleteOccurrence, restoreOccurrence: restoreOccurrence
  };
});
