/*
 * Dayward devices — the device-sync data model, ported from Gadgetbridge
 * (AGPL-3.0, https://codeberg.org/Freeyourgadget/Gadgetbridge):
 *   - ActivityKind sleep flags (model/ActivityKind.java): LIGHT_SLEEP 0x2,
 *     DEEP_SLEEP 0x4, REM_SLEEP 0x01000000, AWAKE_SLEEP 0x02000000
 *   - BatteryState levels (model/BatteryState.java), low at 20%
 *   - DailyTotals sleep rule (model/DailyTotals.java): light + deep + rem,
 *     awake excluded
 * Pure: no DOM, no storage.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardDevices = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var KIND = {
    ACTIVITY: 0x00000001,
    LIGHT_SLEEP: 0x00000002,
    DEEP_SLEEP: 0x00000004,
    NOT_WORN: 0x00000008,
    REM_SLEEP: 0x01000000,
    AWAKE_SLEEP: 0x02000000
  };
  var SLEEP_ANY = KIND.LIGHT_SLEEP | KIND.DEEP_SLEEP | KIND.REM_SLEEP | KIND.AWAKE_SLEEP;

  function sleepStage(code) {
    if (code === KIND.LIGHT_SLEEP) return 'light';
    if (code === KIND.DEEP_SLEEP) return 'deep';
    if (code === KIND.REM_SLEEP) return 'rem';
    if (code === KIND.AWAKE_SLEEP) return 'awake';
    return null;
  }
  function isSleep(code) { return sleepStage(code) !== null || code === SLEEP_ANY; }

  function batteryState(level, charging) {
    if (level == null || isNaN(level) || level < 0) return 'unknown';
    if (charging) return level >= 100 ? 'charging-full' : 'charging';
    if (level >= 100) return 'full';
    if (level <= 20) return 'low';
    return 'normal';
  }
  function batteryText(level, charging) {
    var st = batteryState(level, charging);
    if (st === 'unknown') return 'Battery unknown';
    var pct = Math.round(level) + '%';
    if (st === 'charging') return 'Charging · ' + pct;
    if (st === 'charging-full') return 'Charged · 100%';
    if (st === 'full') return 'Full · 100%';
    if (st === 'low') return 'Low · ' + pct;
    return pct;
  }

  /* samples: [{ kind, steps, hr, spo2, battery, charging, minutes }] — one entry per
     minute (or weighted by minutes). Returns a single-day roll-up. */
  function summarise(samples) {
    var out = {
      samples: 0, minutes: 0, steps: 0,
      hrMin: null, hrAvg: null, hrMax: null,
      spo2Avg: null, spo2Min: null,
      sleepMin: { light: 0, deep: 0, rem: 0, awake: 0, total: 0 },
      battery: null, batteryState: 'unknown'
    };
    var list = Array.isArray(samples) ? samples : [];
    var hrSum = 0, hrN = 0, spSum = 0, spN = 0;
    for (var i = 0; i < list.length; i++) {
      var s = list[i] || {};
      var mins = s.minutes > 0 ? s.minutes : 1;
      out.samples++;
      out.minutes += mins;
      if (s.steps > 0) out.steps += s.steps;
      if (s.hr > 0) {
        hrSum += s.hr; hrN++;
        if (out.hrMin === null || s.hr < out.hrMin) out.hrMin = s.hr;
        if (out.hrMax === null || s.hr > out.hrMax) out.hrMax = s.hr;
      }
      if (s.spo2 > 0) {
        spSum += s.spo2; spN++;
        if (out.spo2Min === null || s.spo2 < out.spo2Min) out.spo2Min = s.spo2;
      }
      var stage = sleepStage(s.kind);
      if (stage) out.sleepMin[stage] += mins;
      if (s.battery != null && !isNaN(s.battery)) {
        out.battery = Math.round(s.battery);
        out.batteryState = batteryState(s.battery, !!s.charging);
      }
    }
    if (hrN) out.hrAvg = Math.round(hrSum / hrN);
    if (spN) out.spo2Avg = Math.round(spSum / spN);
    out.sleepMin.total = out.sleepMin.light + out.sleepMin.deep + out.sleepMin.rem;
    return out;
  }

  /* The health import already carries steps and sleep; the card reads them through
     the same shape so one renderer covers file imports and live sync. */
  function fromHealth(health) {
    if (!health || !Array.isArray(health.rows) || !health.rows.length) return null;
    var sum = health.summary || {};
    var rows = health.rows;
    return {
      source: health.source || 'health import',
      days: health.days || rows.length,
      from: health.from || rows[0].date,
      to: health.to || rows[rows.length - 1].date,
      stepsAvg: sum.stepsAvg != null ? sum.stepsAvg : null,
      sleepAvgMin: sum.sleepAvgMin != null ? sum.sleepAvgMin : null,
      hrAvg: sum.hrAvg != null ? sum.hrAvg : null,
      spo2Avg: sum.spo2Avg != null ? sum.spo2Avg : null,
      battery: sum.battery != null ? sum.battery : null
    };
  }

  /* Gadgetbridge's supported device families and what each can hand over. */
  var FAMILIES = [
    { id: 'huami', name: 'Mi Band / Amazfit' },
    { id: 'xiaomi', name: 'Xiaomi watches' },
    { id: 'garmin', name: 'Garmin' },
    { id: 'huawei', name: 'Huawei' },
    { id: 'pebble', name: 'Pebble' },
    { id: 'banglejs', name: 'Bangle.js' },
    { id: 'pinetime', name: 'PineTime' },
    { id: 'casio', name: 'Casio' },
    { id: 'colmi', name: 'Colmi' },
    { id: 'cmfwatchpro', name: 'CMF Watch Pro' }
  ];

  return {
    KIND: KIND, SLEEP_ANY: SLEEP_ANY,
    sleepStage: sleepStage, isSleep: isSleep,
    batteryState: batteryState, batteryText: batteryText,
    summarise: summarise, fromHealth: fromHealth, FAMILIES: FAMILIES
  };
});
