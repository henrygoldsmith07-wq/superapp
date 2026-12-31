/*
 * Dayward health import — parses Apple Health / Google Fit CSV exports (sleep,
 * steps, screen time) into per-day rows for the last 7-30 days. Pure: no DOM, no storage.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardHealthImport = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MAX_DAYS = 30;
  var MIN_DAYS = 7;
  var MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  function fail(code, error) { return { ok: false, code: code, error: error }; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }

  function detectDelim(text) {
    var line = text.split(/\r?\n/)[0] || '';
    var counts = { ',': 0, '\t': 0, ';': 0 };
    var inQ = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') inQ = !inQ;
      else if (!inQ && counts[ch] !== undefined) counts[ch]++;
    }
    if (counts['\t'] > counts[','] && counts['\t'] >= counts[';']) return '\t';
    if (counts[';'] > counts[',']) return ';';
    return ',';
  }

  function splitCsv(text, delim) {
    var rows = [], row = [], cur = '', inQ = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (inQ) {
        if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
        else cur += ch;
      } else if (ch === '"') inQ = true;
      else if (ch === delim) { row.push(cur); cur = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cur); cur = '';
        if (row.length > 1 || row[0].trim() !== '') rows.push(row);
        row = [];
      } else cur += ch;
    }
    row.push(cur);
    if (row.length > 1 || row[0].trim() !== '') rows.push(row);
    return rows;
  }

  function parseDate(v) {
    if (v == null) return null;
    var s = String(v).trim();
    if (!s) return null;
    var m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
    if (m) return iso(+m[1], +m[2], +m[3]);
    m = s.match(/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})/);
    if (m) {
      var a = +m[1], b = +m[2];
      var mo = a > 12 ? b : a, da = a > 12 ? a : b;
      return iso(+m[3], mo, da);
    }
    m = s.match(/^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/);
    if (m) { var mi = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()); if (mi >= 0) return iso(+m[3], mi + 1, +m[1]); }
    m = s.match(/^([A-Za-z]{3,})\s+(\d{1,2}),?\s+(\d{4})/);
    if (m) { var mi2 = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()); if (mi2 >= 0) return iso(+m[3], mi2 + 1, +m[2]); }
    var d = new Date(s);
    if (!isNaN(d.getTime())) return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    return null;
  }

  function parseNum(v) {
    if (v == null) return null;
    var s = String(v).trim().replace(/[,\s]/g, '');
    var m = s.match(/-?\d+(?:\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  }

  function parseDurationMin(v, unit, hint) {
    if (v == null) return null;
    var s = String(v).trim().toLowerCase();
    if (!s) return null;
    var h = s.match(/(\d+(?:\.\d+)?)\s*h/);
    var mi = s.match(/(\d+(?:\.\d+)?)\s*m(?:in)?/);
    if (h || mi) return (h ? parseFloat(h[1]) * 60 : 0) + (mi ? parseFloat(mi[1]) : 0);
    var colon = s.match(/^(\d{1,3}):(\d{2})(?::(\d{2}))?$/);
    if (colon) return (+colon[1]) * 60 + (+colon[2]) + (colon[3] ? (+colon[3]) / 60 : 0);
    var n = parseNum(s);
    if (n == null) return null;
    var u = String(unit || '').toLowerCase();
    if (u.indexOf('sec') === 0 || u === 's') return n / 60;
    if (u.indexOf('hour') === 0 || u === 'h' || u === 'hr' || u === 'hrs') return n * 60;
    if (u.indexOf('min') === 0) return n;
    if (hint === 'hours') return n * 60;
    if (hint === 'minutes') return n;
    return n <= 24 ? n * 60 : n;
  }

  function findCol(low, regexes) {
    for (var r = 0; r < regexes.length; r++) {
      for (var i = 0; i < low.length; i++) if (regexes[r].test(low[i])) return i;
    }
    return -1;
  }

  function parseHealthCsv(text, today) {
    today = parseDate(today) || '2026-12-29';
    if (typeof text !== 'string') return fail('type', 'That is not a CSV file. Drop an Apple Health, Google Fit or Fitbit CSV export.');
    text = text.replace(/^\uFEFF/, '');
    if (!text.trim()) return fail('empty', 'This file is empty. Export an Apple Health or Google Fit CSV and drop it here.');
    var delim = detectDelim(text);
    var rows = splitCsv(text, delim);
    if (rows.length < 2) return fail('short', 'This file needs a header row and at least one day of data. Export an Apple Health or Google Fit CSV and drop it here.');

    var headerIdx = -1;
    for (var r = 0; r < Math.min(rows.length, 5); r++) {
      var cells = rows[r].filter(function (c) { return String(c).trim() !== ''; });
      if (cells.length >= 2) { headerIdx = r; break; }
    }
    if (headerIdx < 0) return fail('header', 'We could not find column headers in this file. Export an Apple Health or Google Fit CSV and drop it here.');

    var headers = rows[headerIdx].map(function (h) { return String(h).trim(); });
    var low = headers.map(function (h) { return h.toLowerCase(); });

    var dateIdx = findCol(low, [/^date$/, /^day$/, /^start(date)?$/, /^start ?time$/, /^sleep ?start/, /date/, /^timestamp$/, /^time$/]);
    var endIdx = findCol(low, [/^end(date)?$/, /end date/, /^end$/]);
    var typeIdx = findCol(low, [/^type$/, /^metric$/, /^category$/, /^record$/, /^data ?type$/]);
    var valueIdx = findCol(low, [/^value$/, /^amount$/, /^count$/, /^total$/]);
    var unitIdx = findCol(low, [/^unit$/, /units/]);
    var sleepIdx = findCol(low, [/sleep/]);
    var stepsIdx = findCol(low, [/step/]);
    var screenIdx = findCol(low, [/screen/, /app ?usage/, /device usage/]);
    var hrIdx = findCol(low, [/heart ?rate/, /^hr$/, /bpm/, /pulse/]);
    var spo2Idx = findCol(low, [/spo2/, /oxygen/, /o2 ?sat/]);
    var batteryIdx = findCol(low, [/battery/]);

    var hasMetricCols = sleepIdx >= 0 || stepsIdx >= 0 || screenIdx >= 0 || hrIdx >= 0 || spo2Idx >= 0 || batteryIdx >= 0;
    var hasEventStyle = typeIdx >= 0 && (valueIdx >= 0 || endIdx >= 0);
    if (dateIdx < 0) return fail('nodate', 'No date column found. Dayward needs a date for every row, like 2026-12-29.');
    if (!hasMetricCols && !hasEventStyle) return fail('nometrics', 'No sleep, steps or screen columns found. Use an Apple Health, Google Fit or Fitbit export with a date plus sleep, steps or screen time.');

    var endMs = Date.parse(today + 'T00:00:00Z');
    var fromIso = new Date(endMs - (MAX_DAYS - 1) * 86400000).toISOString().slice(0, 10);
    var byDate = {};
    function add(d, key, val) {
      if (!(val > 0) || !isFinite(val)) return;
      if (!byDate[d]) byDate[d] = { sleepMin: 0, steps: 0, screenMin: 0, hrSum: 0, hrN: 0, spo2Sum: 0, spo2N: 0, battery: null };
      if (key === 'hr') { byDate[d].hrSum += val; byDate[d].hrN++; return; }
      if (key === 'spo2') { byDate[d].spo2Sum += val; byDate[d].spo2N++; return; }
      if (key === 'battery') { byDate[d].battery = Math.min(100, Math.round(val)); return; }
      byDate[d][key] += val;
    }

    for (var i = headerIdx + 1; i < rows.length; i++) {
      var row = rows[i];
      if (!row || row.length < 2) continue;
      var d = parseDate(row[dateIdx]);
      if (!d || d > today || d < fromIso) continue;
      if (hasMetricCols) {
        if (sleepIdx >= 0) {
          var sh = low[sleepIdx].indexOf('hour') >= 0 ? 'hours' : (low[sleepIdx].indexOf('min') >= 0 ? 'minutes' : undefined);
          add(d, 'sleepMin', parseDurationMin(row[sleepIdx], '', sh));
        }
        if (stepsIdx >= 0) add(d, 'steps', parseNum(row[stepsIdx]));
        if (screenIdx >= 0) {
          var sch = low[screenIdx].indexOf('hour') >= 0 ? 'hours' : (low[screenIdx].indexOf('min') >= 0 ? 'minutes' : undefined);
          add(d, 'screenMin', parseDurationMin(row[screenIdx], '', sch));
        }
        if (hrIdx >= 0) add(d, 'hr', parseNum(row[hrIdx]));
        if (spo2Idx >= 0) add(d, 'spo2', parseNum(row[spo2Idx]));
        if (batteryIdx >= 0) add(d, 'battery', parseNum(row[batteryIdx]));
      } else {
        var t = String(row[typeIdx] || '').toLowerCase();
        var unit = unitIdx >= 0 ? row[unitIdx] : '';
        var kind = /sleep/.test(t) ? 'sleepMin' : (/step/.test(t) ? 'steps' : ((/heart ?rate|pulse|bpm/.test(t)) ? 'hr' : ((/spo2|oxygen/.test(t)) ? 'spo2' : ((/battery/.test(t)) ? 'battery' : ((/screen/.test(t) || /app ?usage/.test(t)) ? 'screenMin' : null)))));
        if (!kind) continue;
        var val = null;
        if (kind !== 'steps' && endIdx >= 0) {
          var s1 = Date.parse(row[dateIdx]);
          var s2 = Date.parse(row[endIdx]);
          if (isFinite(s1) && isFinite(s2) && s2 > s1) val = (s2 - s1) / 60000;
        }
        if (val == null && valueIdx >= 0) {
          if (kind === 'steps' || kind === 'hr' || kind === 'spo2' || kind === 'battery') val = parseNum(row[valueIdx]);
          else val = parseDurationMin(row[valueIdx], unit, /hour/.test(t) ? 'hours' : undefined);
        }
        add(d, kind, val);
      }
    }

    var days = Object.keys(byDate).sort().map(function (k) {
      var x = byDate[k];
      return {
        date: k,
        sleepMin: Math.min(1440, Math.round(x.sleepMin)),
        steps: Math.min(200000, Math.round(x.steps)),
        screenMin: Math.min(1440, Math.round(x.screenMin)),
        hrAvg: x.hrN ? Math.round(x.hrSum / x.hrN) : null,
        spo2Avg: x.spo2N ? Math.round(x.spo2Sum / x.spo2N) : null,
        battery: x.battery
      };
    });
    if (!days.length) return fail('nodata', 'No rows fell in the last 30 days. Check the dates are recent and look like 2026-12-29.');

    var sums = { sleepMin: 0, steps: 0, screenMin: 0 };
    var counts = { sleepMin: 0, steps: 0, screenMin: 0 };
    days.forEach(function (x) {
      ['sleepMin', 'steps', 'screenMin'].forEach(function (k) {
        if (x[k] > 0) { sums[k] += x[k]; counts[k]++; }
      });
    });
    var summary = {
      days: days.length,
      from: days[0].date,
      to: days[days.length - 1].date,
      sleepAvgMin: counts.sleepMin ? Math.round(sums.sleepMin / counts.sleepMin) : null,
      stepsAvg: counts.steps ? Math.round(sums.steps / counts.steps) : null,
      screenAvgMin: counts.screenMin ? Math.round(sums.screenMin / counts.screenMin) : null,
      totals: sums
    };
    var hrDays = days.filter(function (x) { return x.hrAvg > 0; });
    var spo2Days = days.filter(function (x) { return x.spo2Avg > 0; });
    summary.hrAvg = hrDays.length ? Math.round(hrDays.reduce(function (a, x) { return a + x.hrAvg; }, 0) / hrDays.length) : null;
    summary.spo2Avg = spo2Days.length ? Math.round(spo2Days.reduce(function (a, x) { return a + x.spo2Avg; }, 0) / spo2Days.length) : null;
    for (var bi = days.length - 1; bi >= 0; bi--) { if (days[bi].battery != null) { summary.battery = days[bi].battery; break; } }
    var warnings = [];
    if (days.length < MIN_DAYS) warnings.push('Only ' + days.length + ' day' + (days.length === 1 ? '' : 's') + ' in the last 30. Import at least 7 for useful averages.');
    var gotSleep = counts.sleepMin > 0, gotSteps = counts.steps > 0, gotScreen = counts.screenMin > 0;
    if (!gotSleep && !gotSteps && !gotScreen) return fail('nodata', 'The date column was found, but no rows had sleep, steps or screen values.');
    return { ok: true, days: days, summary: summary, warnings: warnings, columns: { date: dateIdx, sleep: sleepIdx, steps: stepsIdx, screen: screenIdx, hr: hrIdx, spo2: spo2Idx, battery: batteryIdx } };
  }

  function parseAppleHealthXml(text, today) {
    today = parseDate(today) || '2026-12-29';
    if (typeof text !== 'string') return fail('type', 'That is not an Apple Health export. Pick export.xml from the Health export ZIP.');
    if (text.indexOf('<Record') === -1) return fail('notxml', 'This does not look like an Apple Health export.xml (no <Record> entries found).');
    var endMs = Date.parse(today + 'T00:00:00Z');
    var fromIso = new Date(endMs - (MAX_DAYS - 1) * 86400000).toISOString().slice(0, 10);
    var byDate = {};
    function add(d, key, val) {
      if (!(val > 0) || !isFinite(val)) return;
      if (!byDate[d]) byDate[d] = { sleepMin: 0, steps: 0, screenMin: 0 };
      byDate[d][key] += val;
    }
    function attr(tag, name) {
      var m = tag.match(new RegExp(name + '="([^"]*)"'));
      return m ? m[1] : '';
    }
    var re = /<Record\b[^>]*>/g, m;
    var seen = { steps: 0, sleep: 0 };
    while ((m = re.exec(text))) {
      var tag = m[0];
      var type = attr(tag, 'type');
      var start = attr(tag, 'startDate');
      var end = attr(tag, 'endDate');
      var val = attr(tag, 'value');
      if (/StepCount/i.test(type)) {
        var dStep = parseDate(String(start).slice(0, 10));
        if (!dStep || dStep > today || dStep < fromIso) continue;
        var n = parseNum(val);
        if (n > 0) { add(dStep, 'steps', n); seen.steps++; }
      } else if (/SleepAnalysis/i.test(type)) {
        var d = parseDate(String(end).slice(0, 10));
        if (!d || d > today || d < fromIso) continue;
        if (/InBed|Awake|AsleepCore/i.test(val) && !/Asleep/i.test(val)) continue;
        if (/InBed|Awake/i.test(val)) continue;
        var a = Date.parse(String(start).replace(' ', 'T').replace(/ ([+-]\d{2})(\d{2})$/, '$1:$2'));
        var b = Date.parse(String(end).replace(' ', 'T').replace(/ ([+-]\d{2})(\d{2})$/, '$1:$2'));
        if (isFinite(a) && isFinite(b) && b > a) {
          var mins = (b - a) / 60000;
          if (mins > 0 && mins < 960) { add(d, 'sleepMin', mins); seen.sleep++; }
        }
      }
    }
    var days = Object.keys(byDate).sort().map(function (k) {
      var x = byDate[k];
      return {
        date: k,
        sleepMin: Math.min(1440, Math.round(x.sleepMin)),
        steps: Math.min(200000, Math.round(x.steps)),
        screenMin: Math.min(1440, Math.round(x.screenMin))
      };
    });
    if (!days.length) return fail('nodata', 'No step or sleep records fell in the last 30 days. Check the export covers recent dates.');
    var sums = { sleepMin: 0, steps: 0, screenMin: 0 };
    var counts = { sleepMin: 0, steps: 0, screenMin: 0 };
    days.forEach(function (x) {
      ['sleepMin', 'steps', 'screenMin'].forEach(function (k) {
        if (x[k] > 0) { sums[k] += x[k]; counts[k]++; }
      });
    });
    var summary = {
      days: days.length,
      from: days[0].date,
      to: days[days.length - 1].date,
      sleepAvgMin: counts.sleepMin ? Math.round(sums.sleepMin / counts.sleepMin) : null,
      stepsAvg: counts.steps ? Math.round(sums.steps / counts.steps) : null,
      screenAvgMin: counts.screenMin ? Math.round(sums.screenMin / counts.screenMin) : null,
      totals: sums
    };
    var warnings = [];
    if (days.length < MIN_DAYS) warnings.push('Only ' + days.length + ' day' + (days.length === 1 ? '' : 's') + ' in the last 30. Import at least 7 for useful averages.');
    if (!counts.screenMin) warnings.push('Apple Health does not export screen time here, so Screen stays as it is.');
    return { ok: true, days: days, summary: summary, warnings: warnings, columns: { source: 'apple-health' } };
  }

  function parseGoogleFitJson(text, today) {
    today = parseDate(today) || '2026-12-29';
    if (typeof text !== 'string') return fail('type', 'That is not a Google Fit JSON export. Export it from Google Takeout or the Fit REST aggregate API.');
    var data;
    try { data = JSON.parse(text.replace(/^\uFEFF/, '')); }
    catch (e) { return fail('json', 'This file is not valid JSON. Export Google Fit from Takeout or the Fit REST API and try again.'); }
    var endMs = Date.parse(today + 'T00:00:00Z');
    var fromIso = new Date(endMs - (MAX_DAYS - 1) * 86400000).toISOString().slice(0, 10);
    var byDate = {};
    function add(d, key, val) {
      if (!(val > 0) || !isFinite(val)) return;
      if (!byDate[d]) byDate[d] = { sleepMin: 0, steps: 0, screenMin: 0 };
      byDate[d][key] += val;
    }
    function isoOfMs(ms) { return new Date(ms).toISOString().slice(0, 10); }
    function pick(obj) {
      var low = {};
      Object.keys(obj || {}).forEach(function (k) { low[k.toLowerCase().replace(/[^a-z]/g, '')] = obj[k]; });
      return {
        date: low.date || low.day || low.starttime || low.timestamp || '',
        steps: low.steps || low.stepcount || low.stepscount || 0,
        sleep: low.sleepmin || low.sleepminutes || low.sleepdurationmin || low.minutesasleep || 0,
        screen: low.screenmin || low.screentimemin || low.screentime || 0
      };
    }
    if (Array.isArray(data)) {
      data.forEach(function (row) {
        var r = pick(row);
        var d = parseDate(String(r.date).slice(0, 10));
        if (!d || d > today || d < fromIso) return;
        add(d, 'steps', parseNum(r.steps));
        add(d, 'sleepMin', parseNum(r.sleep));
        add(d, 'screenMin', parseNum(r.screen));
      });
    } else if (data && Array.isArray(data.bucket)) {
      data.bucket.forEach(function (b) {
        var d = isoOfMs(Number(b.startTimeMillis));
        if (!d || d > today || d < fromIso) return;
        (b.dataset || []).forEach(function (ds) {
          var id = String(ds.dataSourceId || '');
          (ds.point || []).forEach(function (pt) {
            var v = (pt.value && pt.value[0] && Number(pt.value[0].intVal ?? pt.value[0].fpVal)) || 0;
            if (/step/i.test(id)) add(d, 'steps', v);
            else if (/sleep/i.test(id)) {
              var a = Number(pt.startTimeNanos) / 1e6, z = Number(pt.endTimeNanos) / 1e6;
              if (!(a > 0) || !(z > a)) { var s = Number(pt.startTimeMillis), e = Number(pt.endTimeMillis); a = s; z = e; }
              if (z > a) add(d, 'sleepMin', (z - a) / 60000);
            } else if (/screen|app_usage/i.test(id)) add(d, 'screenMin', v / 60000);
          });
        });
      });
    } else {
      return fail('shape', 'This JSON has no Google Fit buckets or daily rows. Use the Fit aggregate export (bucket[]) or daily JSON rows.');
    }
    var days = Object.keys(byDate).sort().map(function (k) {
      var x = byDate[k];
      return {
        date: k,
        sleepMin: Math.min(1440, Math.round(x.sleepMin)),
        steps: Math.min(200000, Math.round(x.steps)),
        screenMin: Math.min(1440, Math.round(x.screenMin))
      };
    });
    if (!days.length) return fail('nodata', 'No Google Fit days fell in the last 30 days. Check the export covers recent dates.');
    var sums = { sleepMin: 0, steps: 0, screenMin: 0 };
    var counts = { sleepMin: 0, steps: 0, screenMin: 0 };
    days.forEach(function (x) {
      ['sleepMin', 'steps', 'screenMin'].forEach(function (k) {
        if (x[k] > 0) { sums[k] += x[k]; counts[k]++; }
      });
    });
    var summary = {
      days: days.length,
      from: days[0].date,
      to: days[days.length - 1].date,
      sleepAvgMin: counts.sleepMin ? Math.round(sums.sleepMin / counts.sleepMin) : null,
      stepsAvg: counts.steps ? Math.round(sums.steps / counts.steps) : null,
      screenAvgMin: counts.screenMin ? Math.round(sums.screenMin / counts.screenMin) : null,
      totals: sums
    };
    var warnings = [];
    if (days.length < MIN_DAYS) warnings.push('Only ' + days.length + ' day' + (days.length === 1 ? '' : 's') + ' in the last 30. Import at least 7 for useful averages.');
    return { ok: true, days: days, summary: summary, warnings: warnings, columns: { source: 'google-fit' } };
  }

  return { parseHealthCsv: parseHealthCsv, parseGoogleFitJson: parseGoogleFitJson, parseAppleHealthXml: parseAppleHealthXml, parseDate: parseDate, parseDurationMin: parseDurationMin, MAX_DAYS: MAX_DAYS, MIN_DAYS: MIN_DAYS };
});
