/*
 * Dayward — sources parse: read an export the user chose into real day rows.
 * Pure and file-in, days-out: Apple Health export.xml (steps, sleep, workouts with
 * type/duration/distance), Fitbit / Garmin CSV (date + steps, sleep minutes) and a
 * simple strength-session CSV (date, exercise, sets, reps, kg). Never invents a number.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardSourcesParse = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MAX_CHARS = 40 * 1024 * 1024;

  var ACTIVITY = {
    Running: 'Running', Walking: 'Walking', Cycling: 'Cycling', Swimming: 'Swimming', HIIT: 'HIIT',
    Yoga: 'Yoga', Hiking: 'Hiking', Rowing: 'Rowing', Elliptical: 'Elliptical', Pilates: 'Pilates',
    FunctionalStrengthTraining: 'Strength', TraditionalStrengthTraining: 'Strength', CoreTraining: 'Core',
    MixedCardio: 'Mixed cardio', CrossTraining: 'Cross training', Dance: 'Dance', Climbing: 'Climbing'
  };

  function activityName(type) {
    var t = String(type || '').replace(/^HKWorkoutActivityType/, '') || 'Workout';
    return ACTIVITY[t] || t.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  function dayOf(s) {
    var v = String(s == null ? '' : s).trim();
    if (!v) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
    if (m) return m[1] + '-' + m[2] + '-' + m[3];
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(v);
    if (m) {
      var y = Number(m[3]); if (y < 100) y += 2000;
      var a = Number(m[1]), b = Number(m[2]);
      var mo = String(a > 12 ? b : a).padStart(2, '0');
      var d = String(a > 12 ? a : b).padStart(2, '0');
      return y + '-' + mo + '-' + d;
    }
    return null;
  }

  function row(days, d) {
    if (!days[d]) days[d] = { steps: 0, sleepMin: 0, workouts: 0, sessions: [] };
    return days[d];
  }

  function attr(tag, name) {
    var m = new RegExp(name + '="([^"]*)"').exec(tag);
    return m ? m[1] : null;
  }

  function stampOf(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(String(s || ''));
    if (!m) return NaN;
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6] || 0));
  }

  function minutesBetween(a, b) {
    var t1 = stampOf(a), t2 = stampOf(b);
    if (!Number.isFinite(t1) || !Number.isFinite(t2) || t2 <= t1) return 0;
    return Math.round((t2 - t1) / 60000);
  }

  function durationMin(tag) {
    var d = Number(attr(tag, 'duration'));
    if (!Number.isFinite(d) || d <= 0) return 0;
    var u = String(attr(tag, 'durationUnit') || 'min').toLowerCase();
    if (u === 'hr' || u === 'h') return Math.round(d * 60);
    if (u === 's' || u === 'sec') return Math.round(d / 60);
    return Math.round(d);
  }

  function distanceKm(tag, body) {
    var tot = Number(attr(tag, 'totalDistance'));
    if (Number.isFinite(tot) && tot > 0) {
      var tu = String(attr(tag, 'totalDistanceUnit') || 'km').toLowerCase();
      return tu === 'mi' ? Math.round(tot * 1609.34) / 1000 : tot;
    }
    var m = /HKQuantityTypeIdentifierDistance[^>]*^[^>]*?sum="([\d.]+)"[^>]*?unit="(km|mi|m)"/.exec(body || '');
    if (!m) m = /HKQuantityTypeIdentifierDistance[^>]*?sum="([\d.]+)"[^>]*?unit="(km|mi|m)"/.exec(body || '');
    if (!m) return 0;
    var v = Number(m[1]);
    if (!Number.isFinite(v) || v <= 0) return 0;
    if (m[2] === 'mi') return Math.round(v * 1609.34) / 1000;
    if (m[2] === 'm') return Math.round(v) / 1000;
    return v;
  }

  function summarise(days) {
    var keys = Object.keys(days || {}).sort();
    var steps = 0, stepsDays = 0, sleep = 0, sleepDays = 0, workouts = 0;
    keys.forEach(function (k) {
      var r = days[k];
      if (r.steps > 0) { steps += r.steps; stepsDays++; }
      if (r.sleepMin > 0) { sleep += r.sleepMin; sleepDays++; }
      if (r.workouts > 0) workouts += r.workouts;
    });
    return {
      days: keys.length,
      from: keys[0] || null,
      to: keys[keys.length - 1] || null,
      stepsTotal: Math.round(steps),
      avgSteps: stepsDays ? Math.round(steps / stepsDays) : 0,
      sleepAvgMin: sleepDays ? Math.round(sleep / sleepDays) : 0,
      sleepNights: sleepDays,
      workouts: workouts
    };
  }

  function parseExportXml(text) {
    if (typeof text !== 'string' || !text.trim()) return { ok: false, error: 'empty', warnings: [], days: {} };
    if (text.length > MAX_CHARS) return { ok: false, error: 'too-big', warnings: [], days: {} };
    if (text.indexOf('<HealthData') < 0 && text.indexOf('HKQuantityTypeIdentifier') < 0) return { ok: false, error: 'not-export', warnings: [], days: {} };
    var days = {};
    var warnings = [];
    var re = /<(Record|Workout)\b[^>]*>/g, m;
    var seen = 0;
    while ((m = re.exec(text))) {
      seen++;
      var tag = m[0];
      if (m[1] === 'Workout') continue;
      var type = attr(tag, 'type') || '';
      if (type.indexOf('StepCount') >= 0) {
        var sd = dayOf(attr(tag, 'startDate'));
        var val = Number(attr(tag, 'value'));
        if (sd && Number.isFinite(val) && val > 0) row(days, sd).steps += val;
      } else if (type.indexOf('SleepAnalysis') >= 0) {
        var asleep = attr(tag, 'value') || '';
        if (asleep.indexOf('Asleep') < 0) continue;
        var sday = dayOf(attr(tag, 'startDate'));
        var mins = minutesBetween(attr(tag, 'startDate'), attr(tag, 'endDate'));
        if (sday && mins > 0 && mins <= 16 * 60) row(days, sday).sleepMin += mins;
      }
    }
    var wre = /<Workout\b([^>]*?)(?:\/>|>([\s\S]*?)<\/Workout>)/g, wm;
    while ((wm = wre.exec(text))) {
      seen++;
      var wtag = '<Workout ' + wm[1] + '>';
      var wbody = wm[2] || '';
      var wd = dayOf(attr(wtag, 'startDate'));
      if (!wd) continue;
      var r = row(days, wd);
      r.workouts += 1;
      r.sessions.push({
        type: activityName(attr(wtag, 'workoutActivityType')),
        durationMin: durationMin(wtag),
        distanceKm: Math.round(distanceKm(wtag, wbody) * 100) / 100
      });
    }
    if (!seen) warnings.push('No Record or Workout tags found in this export.');
    if (!Object.keys(days).length) return { ok: false, error: 'no-days', warnings: warnings, days: {} };
    return { ok: true, source: 'apple-health', days: days, summary: summarise(days), warnings: warnings };
  }

  function splitCsvLine(line) {
    var out = [], cur = '', q = false;
    for (var i = 0; i < line.length; i++) {
      var c = line[i];
      if (q) {
        if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ',') { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out.map(function (v) { return v.trim(); });
  }

  function parseCsv(text, sourceId) {
    if (typeof text !== 'string' || !text.trim()) return { ok: false, error: 'empty', warnings: [], days: {} };
    if (text.length > MAX_CHARS) return { ok: false, error: 'too-big', warnings: [], days: {} };
    var lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (lines.length < 2) return { ok: false, error: 'short', warnings: [], days: {} };
    var hi = -1;
    for (var i = 0; i < Math.min(lines.length, 8); i++) {
      var probe = lines[i].toLowerCase();
      if (/date/.test(probe) && /(steps|sleep)/.test(probe)) { hi = i; break; }
    }
    if (hi < 0) return { ok: false, error: 'no-header', warnings: [], days: {} };
    var head = splitCsvLine(lines[hi]).map(function (h) { return h.toLowerCase(); });
    var dateCol = head.findIndex(function (h) { return /date|day/.test(h); });
    var stepsCol = head.findIndex(function (h) { return /steps/.test(h); });
    var sleepCol = head.findIndex(function (h) { return /sleep/.test(h) && /(min|duration|minutes)/.test(h); });
    if (sleepCol < 0) sleepCol = head.findIndex(function (h) { return /sleep/.test(h); });
    if (dateCol < 0 || (stepsCol < 0 && sleepCol < 0)) return { ok: false, error: 'no-columns', warnings: [], days: {} };
    var days = {}, warnings = [], skipped = 0, rowsSeen = 0;
    for (var r = hi + 1; r < lines.length; r++) {
      var cols = splitCsvLine(lines[r]);
      var d = dayOf(cols[dateCol]);
      if (!d) { skipped++; continue; }
      rowsSeen++;
      if (stepsCol >= 0) {
        var s = Number(String(cols[stepsCol] || '').replace(/,/g, ''));
        if (Number.isFinite(s) && s > 0) row(days, d).steps += s;
      }
      if (sleepCol >= 0) {
        var sl = Number(String(cols[sleepCol] || '').replace(/,/g, ''));
        if (Number.isFinite(sl) && sl > 0) row(days, d).sleepMin += sl;
      }
    }
    if (skipped) warnings.push(skipped + ' rows had no readable date.');
    if (!rowsSeen) return { ok: false, error: 'no-rows', warnings: warnings, days: {} };
    return { ok: true, source: sourceId || 'csv', days: days, summary: summarise(days), warnings: warnings };
  }

  // A strength log: date, exercise|name, sets, reps, kg|weight (optional). One session per day.
  function parseStrengthCsv(text) {
    if (typeof text !== 'string' || !text.trim()) return { ok: false, error: 'empty', warnings: [], days: {} };
    if (text.length > MAX_CHARS) return { ok: false, error: 'too-big', warnings: [], days: {} };
    var lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (lines.length < 2) return { ok: false, error: 'short', warnings: [], days: {} };
    var hi = -1;
    for (var i = 0; i < Math.min(lines.length, 8); i++) {
      var probe = lines[i].toLowerCase();
      if (/date/.test(probe) && /(exercise|movement|sets|reps)/.test(probe)) { hi = i; break; }
    }
    if (hi < 0) return { ok: false, error: 'no-header', warnings: [], days: {} };
    var head = splitCsvLine(lines[hi]).map(function (h) { return h.toLowerCase(); });
    var col = function (re) { return head.findIndex(function (h) { return re.test(h); }); };
    var dateCol = col(/date|day/), nameCol = col(/exercise|movement|name|lift/), setsCol = col(/sets/), repsCol = col(/reps|reps/), kgCol = col(/kg|weight/);
    if (dateCol < 0 || nameCol < 0) return { ok: false, error: 'no-columns', warnings: [], days: {} };
    var days = {}, skipped = 0, rowsSeen = 0;
    for (var r = hi + 1; r < lines.length; r++) {
      var cols = splitCsvLine(lines[r]);
      var d = dayOf(cols[dateCol]);
      var name = String(cols[nameCol] || '').trim();
      if (!d || !name) { skipped++; continue; }
      rowsSeen++;
      var rowD = row(days, d);
      if (!rowD.sessions.length) { rowD.workouts += 1; rowD.sessions.push({ type: 'Strength', durationMin: 0, distanceKm: 0, exercises: [] }); }
      var sess = rowD.sessions[0];
      var sets = setsCol >= 0 ? Number(cols[setsCol]) : NaN;
      var reps = repsCol >= 0 ? Number(cols[repsCol]) : NaN;
      var kg = kgCol >= 0 ? Number(String(cols[kgCol] || '').replace(/[^\d.]/g, '')) : NaN;
      sess.exercises.push({ name: name, sets: Number.isFinite(sets) ? Math.max(0, Math.round(sets)) : 0, reps: Number.isFinite(reps) ? Math.max(0, Math.round(reps)) : 0, kg: Number.isFinite(kg) ? kg : 0 });
    }
    var warnings = skipped ? [skipped + ' rows had no readable date or exercise.'] : [];
    if (!rowsSeen) return { ok: false, error: 'no-rows', warnings: warnings, days: {} };
    return { ok: true, source: 'strength', days: days, summary: summarise(days), warnings: warnings };
  }

  function parseFile(name, text, sourceId) {
    var n = String(name || '').toLowerCase();
    if (/\.xml$/.test(n) || /<HealthData/.test(text || '')) return parseExportXml(text);
    if (/\.csv$/.test(n) || /\.txt$/.test(n)) {
      var head = String(text || '').slice(0, 400).toLowerCase();
      if (/(exercise|movement|sets|reps)/.test(head) && !/(steps|sleep)/.test(head)) return parseStrengthCsv(text);
      return parseCsv(text, sourceId);
    }
    return { ok: false, error: 'unsupported', warnings: [], days: {} };
  }

  function cloneSessions(list) {
    var out = [];
    (list || []).forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      out.push({ type: String(s.type || 'Workout'), durationMin: Math.max(0, Math.round(Number(s.durationMin) || 0)), distanceKm: Math.max(0, Number(s.distanceKm) || 0), exercises: Array.isArray(s.exercises) ? s.exercises.slice(0, 40) : [] });
    });
    return out;
  }

  function sessionKey(s) { return s.type + '|' + s.durationMin + '|' + s.distanceKm + '|' + (s.exercises || []).map(function (e) { return e.name + ':' + e.sets + 'x' + e.reps + '@' + e.kg; }).join(','); }

  function mergeSessions(a, b) {
    var out = cloneSessions(a);
    var seen = {};
    out.forEach(function (s) { seen[sessionKey(s)] = 1; });
    cloneSessions(b).forEach(function (s) { var k = sessionKey(s); if (!seen[k]) { seen[k] = 1; out.push(s); } });
    return out;
  }

  function merge(existing, incoming) {
    var out = {};
    var a = existing || {}, b = incoming || {};
    Object.keys(a).forEach(function (k) { out[k] = { steps: a[k].steps || 0, sleepMin: a[k].sleepMin || 0, workouts: a[k].workouts || 0, sessions: cloneSessions(a[k].sessions) }; });
    Object.keys(b).forEach(function (k) {
      var r = out[k] || (out[k] = { steps: 0, sleepMin: 0, workouts: 0, sessions: [] });
      r.steps = Math.max(r.steps, b[k].steps || 0);
      r.sleepMin = Math.max(r.sleepMin, b[k].sleepMin || 0);
      r.workouts = Math.max(r.workouts, b[k].workouts || 0);
      r.sessions = mergeSessions(r.sessions, b[k].sessions);
    });
    return out;
  }

  function headline(summary) {
    if (!summary || !summary.days) return 'No days in this file.';
    var parts = [summary.days + (summary.days === 1 ? ' day' : ' days')];
    if (summary.stepsTotal) parts.push(summary.avgSteps.toLocaleString ? summary.avgSteps.toLocaleString('en-GB') + ' steps a day' : summary.avgSteps + ' steps a day');
    if (summary.sleepAvgMin) parts.push(Math.round(summary.sleepAvgMin / 6) / 10 + 'h sleep a night');
    if (summary.workouts) parts.push(summary.workouts + (summary.workouts === 1 ? ' workout' : ' workouts'));
    return parts.join(' \u00b7 ');
  }

  function normalise(days) {
    var out = {};
    if (!days || typeof days !== 'object') return out;
    Object.keys(days).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      var r = days[k];
      if (!r || typeof r !== 'object') return;
      out[k] = {
        steps: Math.max(0, Math.round(Number(r.steps) || 0)),
        sleepMin: Math.max(0, Math.round(Number(r.sleepMin) || 0)),
        workouts: Math.max(0, Math.round(Number(r.workouts) || 0)),
        sessions: cloneSessions(r.sessions)
      };
    });
    return out;
  }

  function hasData(days) { return !!(days && typeof days === 'object' && Object.keys(days).length); }

  function workoutDays(days) {
    return Object.keys(days || {}).filter(function (k) { return days[k] && days[k].workouts > 0; }).sort();
  }

  function sessionsOf(days) {
    var out = [];
    Object.keys(days || {}).sort().forEach(function (k) {
      cloneSessions(days[k] && days[k].sessions).forEach(function (s) { out.push({ date: k, type: s.type, durationMin: s.durationMin, distanceKm: s.distanceKm, exercises: s.exercises }); });
    });
    return out;
  }

  function sessionLine(s) {
    if (!s) return '';
    var bits = [s.type || 'Workout'];
    if (s.durationMin) bits.push(s.durationMin + ' min');
    if (s.distanceKm) bits.push((Math.round(s.distanceKm * 10) / 10) + ' km');
    if (s.exercises && s.exercises.length) bits.push(s.exercises.length + (s.exercises.length === 1 ? ' exercise' : ' exercises'));
    return bits.join(' \u00b7 ');
  }

  function healthRows(days) {
    return Object.keys(days || {}).sort().map(function (k) {
      return { date: k, sleepMin: days[k].sleepMin || 0, steps: days[k].steps || 0, screenMin: 0 };
    });
  }

  function healthSummary(days) {
    var s = summarise(days);
    return { days: s.days, from: s.from, to: s.to, sleepAvgMin: s.sleepNights ? s.sleepAvgMin : null, stepsAvg: s.avgSteps || null };
  }

  return {
    hasData: hasData,
    workoutDays: workoutDays,
    sessionsOf: sessionsOf,
    sessionLine: sessionLine,
    activityName: activityName,
    healthRows: healthRows,
    healthSummary: healthSummary,
    parseExportXml: parseExportXml,
    parseCsv: parseCsv,
    parseStrengthCsv: parseStrengthCsv,
    parseFile: parseFile,
    summarise: summarise,
    headline: headline,
    merge: merge,
    normalise: normalise,
    dayOf: dayOf,
    MAX_CHARS: MAX_CHARS
  };
});
