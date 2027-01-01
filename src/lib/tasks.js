/*
 * Tasks — pure logic for Dayward's Tasks block (no DOM, no deps).
 *
 * Recurrence (daily / weekly, anchored on the due date or on completion) is a simplified
 * reimplementation of Tasks.org (tasks/tasks, GPL-3.0) RepeatTaskHelper.computeNextDueDate
 * and handleWeeklyRepeatAfterComplete.
 * XP, streak bonus and level thresholds reimplement the Habitica scoring rules
 * (HabitRPG/habitica, GPL-3.0): website/common/script/ops/scoreTask.js,
 * fns/updateStats.js and statHelpers.toNextLevel.
 * Attribution and the list of what was left out: docs/PORT-TASKS.md. Algorithm only — no upstream code copied.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardTasks = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PRIORITIES = [
    { key: 'none', label: 'Trivial', weight: 0.1 },
    { key: 'low', label: 'Easy', weight: 1 },
    { key: 'med', label: 'Medium', weight: 1.5 },
    { key: 'high', label: 'Hard', weight: 2 }
  ];
  var REPEATS = ['none', 'daily', 'weekly'];
  var MAX_VALUE = 21.27;
  var MIN_VALUE = -47.27;
  var XP_PER_DELTA = 6;
  var WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  var WEEKDAY_LABEL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function isTime(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }
  function isDate(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-').map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2];
  }
  function toUtc(iso) { var p = iso.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function fromUtc(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }
  function addDays(iso, n) { return fromUtc(toUtc(iso) + n * 86400000); }
  function dow(iso) { return new Date(toUtc(iso)).getUTCDay(); }
  function diffDays(a, b) { return Math.round((toUtc(a) - toUtc(b)) / 86400000); }

  function clampValue(v) {
    var n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.min(MAX_VALUE, Math.max(MIN_VALUE, n));
  }

  function priorityIndex(v) {
    if (typeof v === 'string') {
      var k = v.toLowerCase().replace(/^!/, '');
      if (k === 'high' || k === 'hard' || k === '3') return 3;
      if (k === 'med' || k === 'medium' || k === '2') return 2;
      if (k === 'low' || k === 'easy' || k === '1') return 1;
      if (k === 'none' || k === 'trivial' || k === '0') return 0;
    }
    var n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(3, Math.max(0, n)) : 0;
  }

  function parseDays(days) {
    var out = [];
    function push(x) {
      var n = -1;
      if (typeof x === 'string') {
        var k = x.toLowerCase().slice(0, 3);
        n = WEEKDAYS.indexOf(k);
        if (n < 0 && /^[0-6]$/.test(x)) n = Number(x);
      } else {
        n = Math.round(Number(x));
      }
      if (n >= 0 && n <= 6 && out.indexOf(n) < 0) out.push(n);
    }
    if (Array.isArray(days)) days.forEach(push);
    else if (typeof days === 'string') days.split(/[,\s]+/).filter(Boolean).forEach(push);
    else if (days !== undefined && days !== null) push(days);
    return out.sort();
  }

  function nextOnOrAfter(today, dayIdx) {
    var delta = (dayIdx - dow(today) + 7) % 7;
    return addDays(today, delta);
  }
  function nextMatchOnOrAfter(today, days) {
    var best = null;
    (days || []).forEach(function (d) {
      var iso = nextOnOrAfter(today, d);
      if (!best || iso < best) best = iso;
    });
    return best || today;
  }

  function parseDue(token, today) {
    var s = String(token || '').toLowerCase();
    if (!s) return null;
    if (s === 'today' || s === 'tod') return today;
    if (s === 'tomorrow' || s === 'tmr' || s === 'tom') return addDays(today, 1);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return isDate(s) ? s : null;
    var k = s.slice(0, 3);
    var wi = WEEKDAYS.indexOf(k);
    if (wi >= 0) return nextOnOrAfter(today, wi);
    return null;
  }

  /* quick-add: "Pay rent @weekly:mon,thu #tomorrow !high" -> fields + cleaned text.
     A clock token ("18:00", "6pm", "@9:30") sets an optional due time. */
  function parseQuickAdd(raw, today) {
    var text = String(raw == null ? '' : raw).trim();
    if (!text) return null;
    var out = { text: '', priority: 0, repeat: 'none', days: [], due: null, dueTime: null, repeatFrom: 'due' };
    var keep = [];
    text.split(/\s+/).forEach(function (tok) {
      var m;
      if (/^!([a-z0-9]+)$/i.test(tok) && (m = tok.slice(1).toLowerCase()) &&
          /^(high|hard|med|medium|low|easy|none|trivial|[0-3])$/.test(m)) {
        out.priority = priorityIndex(m);
        return;
      }
      if ((m = tok.match(/^@(daily|weekly)(?::([a-z0-9,]+))?$/i))) {
        out.repeat = m[1].toLowerCase();
        if (m[2]) out.days = parseDays(m[2]);
        return;
      }
      if (tok.charAt(0) === '#') {
        var d = parseDue(tok.slice(1), today);
        if (d) { out.due = d; return; }
      }
      if (!out.due && /^(today|tod|tomorrow|tmr|tom)$/i.test(tok)) {
        var bd = parseDue(tok, today);
        if (bd) { out.due = bd; return; }
      }
      if (out.dueTime == null) {
        var tm = /^@?(\d{1,2}):(\d{2})$/.exec(tok);
        if (tm && Number(tm[1]) < 24 && Number(tm[2]) < 60) {
          out.dueTime = pad2(Number(tm[1])) + ':' + tm[2];
          return;
        }
        tm = /^@?(\d{1,2})(am|pm)$/i.exec(tok);
        if (tm) {
          var h12 = Number(tm[1]);
          if (h12 >= 1 && h12 <= 12) {
            out.dueTime = pad2((h12 % 12) + (tm[2].toLowerCase() === 'pm' ? 12 : 0)) + ':00';
            return;
          }
        }
      }
      keep.push(tok);
    });
    out.text = keep.join(' ').replace(/\s+/g, ' ').trim();
    if (!out.text) return null;
    if (out.dueTime && !out.due && isDate(today)) out.due = today;
    if (out.repeat === 'daily' && !out.due) out.due = today;
    if (out.repeat === 'weekly' && !out.due) out.due = out.days.length ? nextMatchOnOrAfter(today, out.days) : today;
    return out;
  }

  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 18) || 'task';
  }

  function createTask(input, today, count) {
    var parsed;
    if (typeof input === 'string') parsed = parseQuickAdd(input, today);
    else if (input && typeof input === 'object') parsed = input;
    if (!parsed) return null;
    var text = String(parsed.text || '').trim().slice(0, 80);
    if (!text) return null;
    var rep = REPEATS.indexOf(String(parsed.repeat || 'none').toLowerCase()) >= 0 ? String(parsed.repeat).toLowerCase() : 'none';
    var days = rep === 'weekly' ? parseDays(parsed.days) : [];
    var due = isDate(parsed.due) ? parsed.due : null;
    if (rep === 'daily' && !due) due = today;
    if (rep === 'weekly' && !due) due = days.length ? nextMatchOnOrAfter(today, days) : today;
    var dueTime = due && isTime(parsed.dueTime) ? parsed.dueTime : null;
    return {
      id: 'task-' + (Number(count || 0) + 1) + '-' + slug(text),
      text: text,
      priority: priorityIndex(parsed.priority),
      due: due,
      dueTime: dueTime,
      repeat: rep,
      days: days,
      repeatFrom: parsed.repeatFrom === 'done' ? 'done' : 'due',
      done: false,
      doneOn: null,
      lastDone: null,
      streak: 0,
      value: 0,
      created: isDate(today) ? today : null
    };
  }

  function normaliseTask(h, i) {
    if (!h || typeof h.text !== 'string' || !h.text.trim()) return null;
    var repKey = String(h.repeat || 'none').toLowerCase();
    var rep = REPEATS.indexOf(repKey) >= 0 ? repKey : 'none';
    return {
      id: String(h.id || ('task-' + ((i || 0) + 1))),
      text: h.text.trim().slice(0, 80),
      priority: priorityIndex(h.priority),
      due: isDate(h.due) ? h.due : null,
      dueTime: isDate(h.due) && isTime(h.dueTime) ? h.dueTime : null,
      repeat: rep,
      days: rep === 'weekly' ? parseDays(h.days) : [],
      repeatFrom: h.repeatFrom === 'done' ? 'done' : 'due',
      done: !!h.done,
      doneOn: isDate(h.doneOn) ? h.doneOn : null,
      lastDone: isDate(h.lastDone) ? h.lastDone : null,
      streak: Math.max(0, Math.round(Number(h.streak) || 0)),
      value: clampValue(h.value),
      created: isDate(h.created) ? h.created : null
    };
  }

  function normalise(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    list.forEach(function (h) { var t = normaliseTask(h, out.length); if (t) out.push(t); });
    return out;
  }

  function add(list, input, today) {
    var base = Array.isArray(list) ? list.slice() : [];
    var t = createTask(input, today, base.length);
    if (!t) return base;
    base.push(t);
    return base;
  }

  function cloneTask(task) {
    var c = {};
    Object.keys(task || {}).forEach(function (k) { c[k] = task[k]; });
    c.days = Array.isArray(task && task.days) ? task.days.slice() : [];
    return c;
  }

  /* edit one task: title, priority, repeat, weekday set, repeat anchor, due. Blank title is rejected. */
  function editTask(task, patch, today) {
    if (!task) return null;
    var p = patch && typeof patch === 'object' ? patch : {};
    var next = cloneTask(task);
    if (p.text !== undefined) {
      var txt = String(p.text == null ? '' : p.text).trim().slice(0, 80);
      if (!txt) return null;
      next.text = txt;
    }
    if (p.priority !== undefined) next.priority = priorityIndex(p.priority);
    if (p.repeat !== undefined) {
      var rk = String(p.repeat).toLowerCase();
      if (REPEATS.indexOf(rk) >= 0) next.repeat = rk;
    }
    if (p.days !== undefined) next.days = parseDays(p.days);
    if (p.repeatFrom !== undefined) next.repeatFrom = p.repeatFrom === 'done' ? 'done' : 'due';
    if (p.due !== undefined) {
      if (p.due === null || p.due === '') next.due = null;
      else if (isDate(p.due)) next.due = p.due;
    }
    if (p.dueTime !== undefined) {
      if (p.dueTime === null || p.dueTime === '') next.dueTime = null;
      else if (isTime(p.dueTime)) next.dueTime = p.dueTime;
    }
    if (!next.due) next.dueTime = null;
    if (next.repeat !== 'weekly') next.days = [];
    else if (!next.days.length) next.days = isDate(next.due) ? [dow(next.due)] : [];
    if (next.repeat !== 'none' && !next.due && isDate(today)) {
      next.due = next.repeat === 'daily' ? today : (next.days.length ? nextMatchOnOrAfter(today, next.days) : today);
    }
    return next;
  }

  function edit(list, id, patch, today) {
    var base = Array.isArray(list) ? list : [];
    var out = [], changed = false;
    base.forEach(function (t) {
      if (!changed && t && t.id === id) {
        var next = editTask(t, patch, today);
        out.push(next || t);
        changed = !!next;
      } else out.push(t);
    });
    return out;
  }

  function remove(list, id) {
    return (Array.isArray(list) ? list : []).filter(function (t) { return t && t.id !== id; });
  }

  /* snooze: a one-off slips one day; a repeating task moves to its next occurrence past today */
  function snoozeTask(task, today) {
    if (!task) return null;
    var next = cloneTask(task);
    var t = isDate(today) ? today : (isDate(next.due) ? next.due : null);
    if (!t) return null;
    var later = isDate(next.due) && next.due > t;
    if (next.repeat && next.repeat !== 'none') {
      var probe = cloneTask(next);
      probe.due = later ? next.due : t;
      next.due = nextDue(probe, t);
    } else {
      next.due = addDays(later ? next.due : t, 1);
    }
    return next;
  }

  function snooze(list, id, today) {
    return (Array.isArray(list) ? list : []).map(function (t) {
      return t && t.id === id ? (snoozeTask(t, today) || t) : t;
    });
  }

  /* undo entry: the task as it was before the tick, plus the game profile before the XP */
  function makeUndo(task, game) {
    if (!task || !task.id) return null;
    return { id: String(task.id), prev: cloneTask(task), game: normaliseGame(game) };
  }

  function undo(list, entry) {
    if (!entry || !entry.prev || !entry.prev.id) return null;
    var prev = normaliseTask(entry.prev, 0);
    if (!prev) return null;
    var base = Array.isArray(list) ? list.slice() : [];
    var found = false;
    for (var i = 0; i < base.length; i++) {
      if (base[i] && base[i].id === prev.id) { base[i] = prev; found = true; break; }
    }
    if (!found) base.push(prev);
    return { list: normalise(base), game: normaliseGame(entry.game) };
  }

  /* Tasks.org: anchor on the due date, or on the completion day when repeatFrom = 'done' */
  function nextDue(task, today) {
    if (!task) return null;
    if (!task.repeat || task.repeat === 'none') return task.due || null;
    var base = task.repeatFrom === 'done' ? today : (task.due || today);
    if (task.repeat === 'daily') return addDays(base, 1);
    if (task.repeat === 'weekly') {
      var days = parseDays(task.days);
      if (!days.length) return addDays(base, 7);
      var bd = dow(base);
      for (var i = 0; i < days.length; i++) {
        if (days[i] > bd) return addDays(base, days[i] - bd);
      }
      return addDays(base, 7 - bd + days[0]);
    }
    return task.due || null;
  }

  /* Habitica: exp += round(0.9747^value × priority × 6); streak bonus = 1 + streak/100 (min +1) */
  function award(value, priority, streak) {
    var v = clampValue(value);
    var w = PRIORITIES[priorityIndex(priority)].weight;
    var delta = Math.pow(0.9747, v);
    var base = Math.round(delta * w * XP_PER_DELTA);
    var s = Math.max(0, Math.round(Number(streak) || 0));
    var bonus = s > 0 ? Math.max(1, Math.round(base * s / 100)) : 0;
    return { base: base, bonus: bonus, xp: base + bonus, delta: delta };
  }

  function complete(task, today) {
    if (!task) return null;
    var repeat = !!task.repeat && task.repeat !== 'none';
    if (repeat && task.lastDone === today) return null;
    if (!repeat && task.done) return null;

    var prevStreak = Math.max(0, Math.round(Number(task.streak) || 0));
    var streak = 0;
    if (repeat) {
      var continued = false;
      if (prevStreak > 0 && isDate(task.lastDone)) {
        var gap = diffDays(today, task.lastDone);
        continued = task.repeat === 'daily' ? gap === 1 : (gap >= 1 && gap <= 7);
      }
      streak = continued ? prevStreak + 1 : 1;
    }

    var value = clampValue(task.value);
    var a = award(value, task.priority, streak);
    var next = {};
    Object.keys(task).forEach(function (k) { next[k] = task[k]; });
    next.value = clampValue(value + a.delta);
    next.lastDone = today;
    next.streak = streak;
    if (repeat) {
      next.due = nextDue(task, today);
      next.done = false;
    } else {
      next.done = true;
      next.doneOn = today;
    }
    return {
      task: next,
      award: { xp: a.xp, base: a.base, bonus: a.bonus, streak: streak, delta: a.delta, value: next.value }
    };
  }

  /* Habitica toNextLevel: 25×lvl below 5, 150 at 5, then round((.25 lvl² + 10 lvl + 139.75)/10)×10 */
  function toNextLevel(level) {
    var l = Math.max(1, Math.round(Number(level) || 1));
    if (l < 5) return 25 * l;
    if (l === 5) return 150;
    return Math.round((l * l * 0.25 + 10 * l + 139.75) / 10) * 10;
  }

  function normaliseGame(g) {
    var level = Math.max(1, Math.round(Number(g && g.level) || 1));
    var xp = Math.max(0, Math.round(Number(g && g.xp) || 0));
    while (xp >= toNextLevel(level)) { xp -= toNextLevel(level); level += 1; }
    return { level: level, xp: xp };
  }

  function applyXp(profile, gain) {
    var p = normaliseGame(profile);
    var g = Math.max(0, Math.round(Number(gain) || 0));
    var level = p.level, xp = p.xp + g, leveledUp = false;
    while (xp >= toNextLevel(level)) { xp -= toNextLevel(level); level += 1; leveledUp = true; }
    return { level: level, xp: xp, toNext: toNextLevel(level), leveledUp: leveledUp };
  }

  function levelFromXp(totalXp) {
    var r = applyXp({ level: 1, xp: 0 }, Math.max(0, Math.round(Number(totalXp) || 0)));
    return { level: r.level, xp: r.xp, toNext: r.toNext };
  }

  function statusOf(task, today) {
    if (!task) return 'none';
    if (task.repeat === 'none') { if (task.done) return 'done'; }
    else if (task.lastDone === today) return 'done';
    if (!task.due) return 'none';
    if (task.due < today) return 'overdue';
    if (task.due === today) return 'today';
    return 'upcoming';
  }

  /* Order: overdue -> today -> upcoming -> no date -> done.
     In the two urgent buckets priority leads; upcoming is led by the nearest date.
     Same-day tasks come earliest clock time first (no time = start of the day). */
  function sortTasks(list, today) {
    var rank = { overdue: 0, today: 1, upcoming: 2, none: 3, done: 4 };
    function byDue(a, b) {
      var da = a.due || '9999-99-99', db = b.due || '9999-99-99';
      if (da !== db) return da < db ? -1 : 1;
      var ta = a.dueTime || '', tb = b.dueTime || '';
      if (ta !== tb) return ta < tb ? -1 : 1;
      return 0;
    }
    return (list || []).slice().sort(function (a, b) {
      var sa = statusOf(a, today), sb = statusOf(b, today);
      if (rank[sa] !== rank[sb]) return rank[sa] - rank[sb];
      var pa = PRIORITIES[priorityIndex(a.priority)].weight;
      var pb = PRIORITIES[priorityIndex(b.priority)].weight;
      if (sa === 'upcoming') {
        var du = byDue(a, b);
        if (du) return du;
        if (pa !== pb) return pb - pa;
      } else if (sa !== 'done') {
        if (pa !== pb) return pb - pa;
        var dr = byDue(a, b);
        if (dr) return dr;
      }
      var ca = a.created || '', cb = b.created || '';
      if (ca !== cb) return ca < cb ? -1 : 1;
      return String(a.id).localeCompare(String(b.id));
    });
  }

  /* when a task is due as a local timestamp: the due date at its due time (00:00 when untimed) */
  function dueAt(task) {
    if (!task || !isDate(task.due)) return null;
    var t = isTime(task.dueTime) ? task.dueTime : '00:00';
    var p = task.due.split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), Number(t.slice(0, 2)), Number(t.slice(3, 5))).getTime();
  }

  /* reminder cue: the task has a clock time and falls within the next hour of `now` */
  function isDueSoon(task, now) {
    if (!task || task.done || !isTime(task.dueTime) || !isDate(task.due)) return false;
    var at = dueAt(task);
    var n = now == null ? Date.now() : (now instanceof Date ? now.getTime() : Number(now));
    if (at == null || !Number.isFinite(n)) return false;
    return at >= n && at - n <= 3600000;
  }

  function fmtShort(iso) {
    var p = iso.split('-').map(Number);
    return WEEKDAY_LABEL[dow(iso)] + ' ' + p[2] + ' ' + MONTHS[p[1] - 1];
  }

  function dueLabel(task, today) {
    if (!task) return '';
    if (task.repeat !== 'none' && task.lastDone === today) return 'Done today';
    if (!task.due) return 'No date';
    var d = diffDays(task.due, today);
    if (d < -1) return 'Overdue ' + Math.abs(d) + ' days';
    if (d === -1) return 'Yesterday';
    if (d === 0) return 'Today';
    if (d === 1) return 'Tomorrow';
    return fmtShort(task.due);
  }

  function repeatLabel(task) {
    if (!task || !task.repeat || task.repeat === 'none') return '';
    if (task.repeat === 'daily') return 'Daily';
    var days = parseDays(task.days);
    if (!days.length) return 'Weekly';
    return 'Weekly · ' + days.map(function (d) { return WEEKDAY_LABEL[d]; }).join(' ');
  }

  function summary(list, today) {
    var out = { open: 0, overdue: 0, dueToday: 0, doneToday: 0 };
    (list || []).forEach(function (t) {
      var s = statusOf(t, today);
      if (s === 'done') out.doneToday += 1;
      else {
        out.open += 1;
        if (s === 'overdue') out.overdue += 1;
        if (s === 'today') out.dueToday += 1;
      }
    });
    return out;
  }

  return {
    PRIORITIES: PRIORITIES,
    REPEATS: REPEATS,
    MAX_VALUE: MAX_VALUE,
    MIN_VALUE: MIN_VALUE,
    isDate: isDate,
    isTime: isTime,
    addDays: addDays,
    dow: dow,
    diffDays: diffDays,
    priorityIndex: priorityIndex,
    parseDays: parseDays,
    parseDue: parseDue,
    parseQuickAdd: parseQuickAdd,
    createTask: createTask,
    normaliseTask: normaliseTask,
    normalise: normalise,
    add: add,
    cloneTask: cloneTask,
    editTask: editTask,
    edit: edit,
    remove: remove,
    snoozeTask: snoozeTask,
    snooze: snooze,
    makeUndo: makeUndo,
    undo: undo,
    nextDue: nextDue,
    award: award,
    complete: complete,
    toNextLevel: toNextLevel,
    normaliseGame: normaliseGame,
    applyXp: applyXp,
    levelFromXp: levelFromXp,
    statusOf: statusOf,
    sortTasks: sortTasks,
    dueLabel: dueLabel,
    dueAt: dueAt,
    isDueSoon: isDueSoon,
    repeatLabel: repeatLabel,
    summary: summary
  };
});
