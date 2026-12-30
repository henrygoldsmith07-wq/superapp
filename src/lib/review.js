/*
 * Dayward — Sunday review.
 * Reads the last 7 logged days against the 7 before them and returns plain
 * language: what moved, what slipped, and next week's target.
 * Also builds the archive of past weeks (listReviewEnds) and a plain-text share line.
 * Pure functions: no DOM, no clock — the day is the demo TODAY (or the ISO passed in).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardReview = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function parseISO(iso) {
    var p = String(iso).slice(0, 10).split('-');
    return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function toISO(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  function addDays(iso, delta) { return toISO(parseISO(iso) + delta * 86400000); }
  function weekdayOf(iso) { return new Date(parseISO(iso)).getUTCDay(); }
  function isSunday(iso) { return weekdayOf(iso) === 0; }

  function fmtMin(mins) {
    var m = Math.max(0, Math.round(mins));
    var h = Math.floor(m / 60), r = m % 60;
    return h ? h + 'h ' + String(r).padStart(2, '0') + 'm' : r + 'm';
  }
  function fmtKg(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function fmtRange(start, end) {
    var a = String(start).split('-'), b = String(end).split('-');
    if (a[1] === b[1]) return (+a[2]) + '\u2013' + (+b[2]) + ' ' + MONTHS[+b[1] - 1];
    return (+a[2]) + ' ' + MONTHS[+a[1] - 1] + ' \u2013 ' + (+b[2]) + ' ' + MONTHS[+b[1] - 1];
  }
  function round1(v) { return Math.round(v * 10) / 10; }
  function round5(v) { return Math.round(v / 5) * 5; }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function stats(days) {
    var n = days.length || 1;
    function sum(f) { return days.reduce(function (s, d) { return s + f(d); }, 0); }
    return {
      n: days.length,
      moveDays: days.filter(function (d) { return d.moveDone; }).length,
      volume: sum(function (d) { return d.volumeKg; }),
      trained: days.filter(function (d) { return d.trainedBefore10; }).length,
      screenAvg: sum(function (d) { return d.screenMin; }) / n,
      screenOk: days.filter(function (d) { return d.screenOk; }).length,
      sleepAvg: sum(function (d) { return d.sleepMin; }) / n,
      sleep7h: days.filter(function (d) { return d.sleepMin >= 420; }).length,
      suppsAll: days.filter(function (d) { return d.suppsAll; }).length,
      moodAvg: sum(function (d) { return d.mood; }) / n
    };
  }

  /*
   * Each metric reads one number per week. dir: +1 higher is better, -1 lower is better.
   * minDelta: the smallest change worth mentioning: move copies use abs(delta).
   */
  var METRICS = [
    {
      id: 'screen', area: 'screen',
      read: function (s) { return Math.round(s.screenAvg); },
      dir: -1, minDelta: 12,
      describe: function (v) { return fmtMin(v) + ' a day'; },
      copy: function (d, up, s) {
        return {
          headline: 'Screens ' + (up ? 'up' : 'down') + ' to ' + fmtMin(s.screenAvg) + ' a day',
          detail: d + 'm ' + (up ? 'more' : 'less') + ' than last week \u00b7 ' + s.screenOk + ' of ' + s.n + ' days under 3h'
        };
      },
      lead: function (d, up) { return { big: (up ? '+' : '\u2212') + d + 'm', caption: 'screen a day' }; },
      series: function (week) { return { values: week.map(function (d) { return d.screenMin; }), cap: 180 }; },
      target: function (s, p) {
        var goal, headline;
        if (s.screenAvg > p.screenAvg) {
          goal = clamp(round5((s.screenAvg + p.screenAvg) / 2), 120, 180);
          headline = 'Bring screens back under ' + fmtMin(goal) + ' a day';
        } else {
          goal = Math.min(180, round5(s.screenAvg));
          headline = 'Hold screens under ' + fmtMin(goal) + ' a day';
        }
        return {
          headline: headline,
          detail: fmtMin(s.screenAvg) + ' this week \u00b7 ' + fmtMin(p.screenAvg) + ' last week',
          goal: goal, dir: -1, actual: Math.round(s.screenAvg), actualText: fmtMin(s.screenAvg) + ' a day'
        };
      }
    },
    {
      id: 'sleep', area: 'sleep',
      read: function (s) { return Math.round(s.sleepAvg); },
      dir: 1, minDelta: 10,
      describe: function (v) { return fmtMin(v) + ' a night'; },
      copy: function (d, up, s) {
        return {
          headline: 'Sleep ' + (up ? 'up' : 'down') + ' to ' + fmtMin(s.sleepAvg) + ' a night',
          detail: d + 'm ' + (up ? 'more' : 'less') + ' than last week \u00b7 ' + s.sleep7h + ' of ' + s.n + ' nights at 7h+'
        };
      },
      lead: function (d, up) { return { big: (up ? '+' : '\u2212') + d + 'm', caption: 'sleep a night' }; },
      series: function (week) { return { values: week.map(function (d) { return d.sleepMin; }), cap: 450 }; },
      target: function (s, p) {
        var goal, headline;
        if (s.sleepAvg < p.sleepAvg) {
          goal = clamp(round5((s.sleepAvg + p.sleepAvg) / 2), 420, 480);
          headline = 'Get sleep back to ' + fmtMin(goal) + ' a night';
        } else {
          goal = Math.min(480, round5(s.sleepAvg) + 10);
          headline = 'Sleep ' + fmtMin(goal) + ' a night';
        }
        return {
          headline: headline,
          detail: fmtMin(s.sleepAvg) + ' this week \u00b7 ' + fmtMin(p.sleepAvg) + ' last week',
          goal: goal, dir: 1, actual: Math.round(s.sleepAvg), actualText: fmtMin(s.sleepAvg) + ' a night'
        };
      }
    },
    {
      id: 'move', area: 'move',
      read: function (s) { return s.moveDays; },
      dir: 1, minDelta: 1,
      describe: function (v) { return v + ' session' + (v === 1 ? '' : 's'); },
      copy: function (d, up, s, p) {
        if (up) {
          return {
            headline: 'Moved ' + s.moveDays + ' times',
            detail: 'Up from ' + p.moveDays + ' \u00b7 ' + fmtKg(s.volume) + ' kg lifted'
          };
        }
        return {
          headline: 'Move slipped to ' + s.moveDays + ' session' + (s.moveDays === 1 ? '' : 's'),
          detail: 'Down from ' + p.moveDays + ' \u00b7 ' + fmtKg(s.volume) + ' kg lifted vs ' + fmtKg(p.volume)
        };
      },
      lead: function (d, up) { return { big: (up ? '+' : '\u2212') + d, caption: 'session' + (d === 1 ? '' : 's') }; },
      series: function (week) { return { values: week.map(function (d) { return d.volumeKg; }), cap: null }; },
      target: function (s, p) {
        var goal = s.moveDays < p.moveDays
          ? clamp(Math.ceil((s.moveDays + p.moveDays) / 2), s.moveDays + 1, p.moveDays)
          : Math.min(7, s.moveDays + 1);
        var mornings = s.trained < p.trained
          ? clamp(Math.ceil((s.trained + p.trained) / 2), s.trained + 1, p.trained)
          : Math.min(goal, s.trained + 1);
        mornings = Math.min(mornings, goal);
        return {
          headline: goal + ' session' + (goal === 1 ? '' : 's') + ', ' + (mornings >= goal ? 'all' : mornings) + ' by 10:00',
          detail: s.moveDays + ' this week \u00b7 ' + p.moveDays + ' last week',
          goal: goal, dir: 1, actual: s.moveDays, actualText: s.moveDays + ' session' + (s.moveDays === 1 ? '' : 's')
        };
      }
    },
    {
      id: 'supps', area: 'supps',
      read: function (s) { return s.suppsAll; },
      dir: 1, minDelta: 1,
      describe: function (v) { return v + ' of 7 days'; },
      copy: function (d, up, s) {
        return {
          headline: 'Full stack ' + s.suppsAll + ' of ' + s.n + ' days',
          detail: d + (up ? ' more' : ' fewer') + ' than last week'
        };
      },
      lead: function (d, up) { return { big: (up ? '+' : '\u2212') + d, caption: 'full-stack day' + (d === 1 ? '' : 's') }; },
      series: function (week) { return { values: week.map(function (d) { return d.suppsCount; }), cap: 4 }; },
      target: function (s, p) {
        var goal = s.suppsAll < p.suppsAll
          ? clamp(Math.ceil((s.suppsAll + p.suppsAll) / 2), s.suppsAll + 1, 7)
          : Math.min(7, s.suppsAll + 1);
        return {
          headline: 'Full stack ' + goal + ' of 7 days',
          detail: s.suppsAll + ' this week \u00b7 ' + p.suppsAll + ' last week',
          goal: goal, dir: 1, actual: s.suppsAll, actualText: s.suppsAll + ' of ' + s.n + ' days'
        };
      }
    },
    {
      id: 'mood', area: 'sun',
      read: function (s) { return round1(s.moodAvg); },
      dir: 1, minDelta: 0.3,
      describe: function (v) { return String(round1(v)); },
      copy: function (d, up, s) {
        return {
          headline: 'Mood ' + (up ? 'up' : 'down') + ' to ' + s.moodAvg.toFixed(1),
          detail: d.toFixed(1) + ' ' + (up ? 'higher' : 'lower') + ' than last week'
        };
      },
      lead: function (d, up) { return { big: (up ? '+' : '\u2212') + d.toFixed(1), caption: 'mood, out of 10' }; },
      series: function (week) { return { values: week.map(function (d) { return d.mood; }), cap: 10 }; },
      target: null
    }
  ];

  function compute(days, iso) {
    var list = Array.isArray(days) ? days : [];
    var idx = -1;
    for (var i = list.length - 1; i >= 0; i--) if (list[i].date === iso) { idx = i; break; }
    if (idx < 0) idx = list.length - 1;
    var week = list.slice(Math.max(0, idx - 6), idx + 1);
    var prev = list.slice(Math.max(0, idx - 13), idx - 6);
    var hasCompare = week.length === 7 && prev.length === 7;
    var out = {
      sunday: isSunday(iso), hasCompare: hasCompare, days: week.length,
      range: week.length ? { start: week[0].date, end: week[week.length - 1].date, label: fmtRange(week[0].date, week[week.length - 1].date) } : null,
      moved: [], slipped: [], target: null, lead: null
    };
    if (!hasCompare) return out;

    var s = stats(week), p = stats(prev);
    var rows = METRICS.map(function (m) {
      var a = m.read(s), b = m.read(p);
      var delta = Math.round((a - b) * 100) / 100;
      return { m: m, a: a, b: b, delta: delta, good: delta * m.dir, score: Math.abs(delta) / m.minDelta };
    });
    var changed = rows.filter(function (r) { return Math.abs(r.delta) >= r.m.minDelta; });
    var ups = changed.filter(function (r) { return r.good > 0; }).sort(function (x, y) { return y.score - x.score; });
    var downs = changed.filter(function (r) { return r.good < 0; }).sort(function (x, y) { return y.score - x.score; });

    out.moved = ups.slice(0, 2).map(function (r) {
      var c = r.m.copy(Math.abs(r.delta), r.delta > 0, s, p);
      return { id: r.m.id, area: r.m.area, headline: c.headline, detail: c.detail };
    });
    out.slipped = downs.slice(0, 2).map(function (r) {
      var c = r.m.copy(Math.abs(r.delta), r.delta > 0, s, p);
      return { id: r.m.id, area: r.m.area, headline: c.headline, detail: c.detail };
    });

    var tRow = downs.filter(function (r) { return r.m.target; })[0] ||
      rows.filter(function (r) { return r.m.id === 'move'; })[0];
    var tc = tRow.m.target(s, p);
    out.target = { id: tRow.m.id, area: tRow.m.area, headline: tc.headline, detail: tc.detail, goal: tc.goal, dir: tc.dir, actual: tc.actual, actualText: tc.actualText };

    var top = ups[0] || downs[0];
    if (top) {
      var l = top.m.lead(Math.abs(top.delta), top.delta > 0, s);
      out.lead = { big: l.big, caption: l.caption, area: top.m.area, series: top.m.series(week) };
    }
    out._s = s;
    return out;
  }

  function buildReview(days, today) {
    var out = compute(days, today);
    if (!out.hasCompare || !out.target || out.target.goal == null) { delete out._s; return out; }
    var prevEnd = addDays(out.range.start, -1);
    var prev = compute(days, prevEnd);
    if (prev.hasCompare && prev.target && prev.target.goal != null) {
      var pm = METRICS.filter(function (m) { return m.id === prev.target.id; })[0];
      var actual = pm.read(out._s);
      var met = prev.target.dir < 0 ? actual <= prev.target.goal : actual >= prev.target.goal;
      out.lastTarget = {
        id: prev.target.id, headline: prev.target.headline, goal: prev.target.goal,
        actual: actual, met: met, actualText: pm.describe(actual)
      };
    }
    delete out._s;
    return out;
  }

  /* The 7-day windows that can carry a review, newest first: today, 7 days before, ... */
  function listReviewEnds(days, today, limit) {
    var list = Array.isArray(days) ? days : [];
    var out = [];
    if (!list.length) return out;
    var byDate = {};
    for (var i = 0; i < list.length; i++) byDate[list[i].date] = i;
    var end = today || list[list.length - 1].date;
    var cap = limit || 8, guard = 0;
    while (out.length < cap && guard++ < 80) {
      var idx = byDate[end];
      if (idx == null || idx < 13) break;
      out.push(end);
      end = addDays(end, -7);
    }
    return out;
  }

  /* Plain-text line for the share sheet / clipboard. */
  function shareText(rv) {
    if (!rv || !rv.hasCompare) return '';
    var lines = ['Dayward weekly review \u00b7 ' + (rv.range ? rv.range.label : '')];
    if (rv.lead) lines.push(rv.lead.big + ' ' + rv.lead.caption + ' vs last week');
    if (rv.moved.length) lines.push('Moved: ' + rv.moved.map(function (x) { return x.headline; }).join(' \u00b7 '));
    if (rv.slipped.length) lines.push('Slipped: ' + rv.slipped.map(function (x) { return x.headline; }).join(' \u00b7 '));
    if (rv.target) lines.push('Next week: ' + rv.target.headline);
    return lines.join('\n');
  }

  return {
    isSunday: isSunday,
    weekdayOf: weekdayOf,
    addDays: addDays,
    buildReview: buildReview,
    listReviewEnds: listReviewEnds,
    shareText: shareText,
    fmtRange: fmtRange,
    stats: stats,
    fmtMin: fmtMin,
    fmtKg: fmtKg
  };
});
