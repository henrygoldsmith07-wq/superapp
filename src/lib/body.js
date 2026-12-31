/*
 * Body metrics — ported from openScale (oliexdev/openScale, GPL-3.0-or-later).
 * Formulas and approaches are openScale's own: BMI (weight / height^2), WHR,
 * WHtR, BMR (Mifflin-St Jeor default, Harris-Benedict revised, Katch-McArdle),
 * TDEE activity factors (sedentary 1.2, mild 1.375, moderate 1.55, heavy 1.725,
 * extreme 1.9), three-site Jackson-Pollock caliper body fat, exponential
 * smoothing and simple moving average (core/utils/CalculationUtils.kt and
 * core/service/DerivedValuesCalculator.kt). Pure functions only, no clock.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardBody = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ACTIVITY = { sedentary: 1.2, mild: 1.375, moderate: 1.55, heavy: 1.725, extreme: 1.9 };
  var SEXES = ['male', 'female'];

  function round1(n) { return Math.round(n * 10) / 10; }
  function round2(n) { return Math.round(n * 100) / 100; }
  function finite(n) { return typeof n === 'number' && isFinite(n); }

  function bmi(weightKg, heightCm) {
    if (!finite(weightKg) || !finite(heightCm) || weightKg <= 0 || heightCm <= 0) return null;
    var h = heightCm / 100;
    return round1(weightKg / (h * h));
  }

  function bmiBand(value) {
    if (!finite(value)) return { key: 'unknown', label: '–' };
    if (value < 18.5) return { key: 'under', label: 'Under 18.5' };
    if (value < 25) return { key: 'normal', label: 'Normal 18.5–24.9' };
    if (value < 30) return { key: 'over', label: 'Over 25–29.9' };
    return { key: 'obese', label: '30 and over' };
  }

  function whr(waistCm, hipsCm) {
    if (!finite(waistCm) || !finite(hipsCm) || waistCm <= 0 || hipsCm <= 0) return null;
    return round2(waistCm / hipsCm);
  }

  function whtr(waistCm, heightCm) {
    if (!finite(waistCm) || !finite(heightCm) || waistCm <= 0 || heightCm <= 0) return null;
    return round2(waistCm / heightCm);
  }

  function bmr(opts) {
    var o = opts || {};
    var w = o.weightKg, h = o.heightCm, age = o.age;
    if (!finite(w) || w <= 0 || !finite(h) || h <= 0 || !finite(age) || age < 1 || age > 120) return null;
    var sex = SEXES.indexOf(o.sex) >= 0 ? o.sex : 'male';
    var formula = o.formula || 'mifflin';
    if (formula === 'katch' && finite(o.lbmKg) && o.lbmKg > 0) return round1(370 + 21.6 * o.lbmKg);
    if (formula === 'harris') {
      return round1(sex === 'male'
        ? 88.362 + 13.397 * w + 4.799 * h - 5.677 * age
        : 447.593 + 9.247 * w + 3.098 * h - 4.33 * age);
    }
    return round1(sex === 'male'
      ? 10 * w + 6.25 * h - 5 * age + 5
      : 10 * w + 6.25 * h - 5 * age - 161);
  }

  function tdee(bmrValue, activity) {
    var f = ACTIVITY[activity];
    if (!finite(bmrValue) || bmrValue <= 0 || !f) return null;
    return Math.round(bmrValue * f);
  }

  function caliperFat(opts) {
    var o = opts || {};
    var c1 = o.c1, c2 = o.c2, c3 = o.c3, age = o.age;
    if (!finite(c1) || !finite(c2) || !finite(c3) || c1 <= 0 || c2 <= 0 || c3 <= 0) return null;
    if (!finite(age) || age <= 0) return null;
    var S = (c1 + c2 + c3) * 10;
    var male = o.sex !== 'female';
    var k0 = male ? 1.10938 : 1.0994921;
    var k1 = male ? 0.0008267 : 0.0009929;
    var k2 = male ? 0.0000016 : 0.0000023;
    var ka = male ? 0.0002574 : 0.0001392;
    var density = k0 - k1 * S + k2 * S * S - ka * age;
    if (density <= 0) return null;
    return round1((4.95 / density - 4.5) * 100);
  }

  function smooth(values, alpha) {
    var a = Math.max(0.01, Math.min(1, finite(alpha) ? alpha : 0.35));
    var out = [];
    for (var i = 0; i < values.length; i++) {
      out.push(i === 0 ? values[i] : a * values[i] + (1 - a) * out[i - 1]);
    }
    return out;
  }

  function sma(values, windowSize) {
    if (!values.length || !finite(windowSize) || windowSize <= 0) return [];
    if (windowSize === 1) return values.slice();
    if (windowSize > values.length) return [];
    var out = [], sum = 0;
    for (var i = 0; i < values.length; i++) {
      sum += values[i];
      if (i >= windowSize) sum -= values[i - windowSize];
      if (i >= windowSize - 1) out.push(sum / windowSize);
    }
    return out;
  }

  function parseCsv(text) {
    var rows = [];
    String(text || '').split(/\r?\n/).forEach(function (line, idx) {
      var s = line.trim();
      if (!s) return;
      var parts = s.split(/[;,\t]/).map(function (p) { return p.trim(); });
      var date = parts[0];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      var num = function (v) { var n = parseFloat(String(v || '').replace(',', '.')); return isFinite(n) && n > 0 ? n : null; };
      var kg = num(parts[1]);
      if (kg === null) return;
      rows.push({ date: date, kg: kg, fat: num(parts[2]), muscle: num(parts[3]), water: num(parts[4]) });
    });
    return rows;
  }

  function cleanEntry(e) {
    if (!e || typeof e.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) return null;
    if (!finite(e.kg) || e.kg <= 0 || e.kg > 500) return null;
    return {
      date: e.date.slice(0, 10),
      kg: round1(e.kg),
      fat: finite(e.fat) && e.fat > 0 && e.fat < 70 ? round1(e.fat) : null,
      muscle: finite(e.muscle) && e.muscle > 0 && e.muscle < 80 ? round1(e.muscle) : null,
      water: finite(e.water) && e.water > 0 && e.water < 85 ? round1(e.water) : null
    };
  }

  function normalise(list) {
    var seen = {}, out = [];
    (Array.isArray(list) ? list : []).forEach(function (e) {
      var c = cleanEntry(e);
      if (c) { seen[c.date] = c; }
    });
    Object.keys(seen).sort().forEach(function (k) { out.push(seen[k]); });
    return out;
  }

  function upsert(list, entry) {
    var c = cleanEntry(entry);
    if (!c) return normalise(list);
    var rows = normalise(list).filter(function (r) { return r.date !== c.date; });
    rows.push(c);
    rows.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    return rows;
  }

  function summary(entries, opts) {
    var rows = normalise(entries);
    var o = opts || {};
    if (!rows.length) return { empty: true, n: 0 };
    var latest = rows[rows.length - 1];
    var first = rows[0];
    var bmiValue = finite(o.heightCm) ? bmi(latest.kg, o.heightCm) : null;
    var ema = smooth(rows.map(function (r) { return r.kg; }), 0.35);
    var prev7 = null;
    var latestMs = Date.parse(latest.date);
    for (var i = rows.length - 2; i >= 0; i--) {
      if (latestMs - Date.parse(rows[i].date) >= 7 * 86400000) { prev7 = rows[i].kg; break; }
    }
    var lastKnown = { fat: null, muscle: null, water: null, date: null };
    for (var j = rows.length - 1; j >= 0; j--) {
      ["fat", "muscle", "water"].forEach(function (k) { if (lastKnown[k] === null && finite(rows[j][k])) lastKnown[k] = rows[j][k]; });
      if (lastKnown.fat !== null || lastKnown.muscle !== null || lastKnown.water !== null) { lastKnown.date = rows[j].date; break; }
    }
    var goal = finite(o.goalKg) && o.goalKg > 0 ? o.goalKg : null;
    var toGoal = goal === null ? null : round1(latest.kg - goal);
    var progress = null;
    if (goal !== null && Math.abs(first.kg - goal) > 0.3) {
      progress = Math.max(0, Math.min(100, Math.round(((first.kg - latest.kg) / (first.kg - goal)) * 100)));
    }
    return {
      empty: false,
      n: rows.length,
      latest: latest,
      first: first,
      bmi: bmiValue,
      band: bmiBand(bmiValue),
      trend: ema.map(function (v, k) { return { date: rows[k].date, v: round2(v) }; }),
      change7: prev7 === null ? null : round1(latest.kg - prev7),
      changeAll: round1(latest.kg - first.kg),
      lastKnown: lastKnown,
      goalKg: goal,
      toGoal: toGoal,
      progress: progress
    };
  }

  // Deterministic sample series for the demo (30 daily points ending TODAY).
  function sample(TODAY, endKg, seed) {
    var end = Date.parse(TODAY);
    var out = [];
    var s = finite(seed) ? seed : 7;
    for (var i = 29; i >= 0; i--) {
      s = (s * 1103515245 + 12345) % 2147483648;
      var wobble = ((s / 2147483648) - 0.5) * 0.7;
      var kg = endKg + i * 0.045 + wobble;
      var d = new Date(end - i * 86400000).toISOString().slice(0, 10);
      out.push({ date: d, kg: round1(kg), fat: i % 7 === 0 ? round1(18.4 + wobble) : null, muscle: i % 7 === 0 ? round1(41.2 + wobble / 2) : null, water: i % 7 === 0 ? round1(55.1 + wobble) : null });
    }
    return out;
  }

  return {
    ACTIVITY: ACTIVITY, bmi: bmi, bmiBand: bmiBand, whr: whr, whtr: whtr, bmr: bmr, tdee: tdee,
    caliperFat: caliperFat, smooth: smooth, sma: sma, parseCsv: parseCsv, normalise: normalise,
    upsert: upsert, summary: summary, sample: sample, cleanEntry: cleanEntry
  };
});
