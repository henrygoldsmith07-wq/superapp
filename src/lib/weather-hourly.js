/*
 * Dayward — the hourly forecast strip on Today. Pure: slices the next hours
 * from the deterministic sample weather (src/weather-data.js) and shapes them
 * for the timeline. No clock, no network, no randomness.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWeatherHourly = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mod(n, m) { return ((n % m) + m) % m; }

  /* the next n hours from fromHour, wrapping past midnight */
  function nextHours(hours, fromHour, n) {
    var out = [];
    if (!hours || !hours.length) return out;
    var len = hours.length;
    var count = n == null ? 7 : n;
    for (var i = 0; i < count; i++) {
      var row = hours[mod((fromHour == null ? 0 : fromHour) + i, len)];
      if (!row) break;
      out.push({ h: row.h, t: row.t, rain: row.rain || 0, cond: row.cond || 'cloud', now: i === 0 });
    }
    return out;
  }

  function peakRain(list) {
    var rain = 0, at = -1;
    var n = (list || []).length;
    for (var i = 0; i < n; i++) {
      if ((list[i].rain || 0) > rain) { rain = list[i].rain; at = i; }
    }
    return { rain: rain, at: at };
  }

  function firstRain(list) {
    var n = (list || []).length;
    for (var i = 0; i < n; i++) if ((list[i].rain || 0) > 0) return i;
    return -1;
  }

  /* column label: "Now" for the first hour, else the two-digit hour ("16") */
  function hourLabel(item) { return item && item.now ? 'Now' : pad2(item ? item.h : 0); }

  function clockLabel(h) { return pad2(h) + ':00'; }

  /* one plain line above the strip: when rain starts and the peak */
  function rainLine(list) {
    if (!list || !list.length) return '';
    var first = firstRain(list);
    if (first < 0) return 'Dry for the next ' + list.length + ' hours';
    var peak = peakRain(list).rain;
    return (first === 0 ? 'Raining now' : 'Rain from ' + clockLabel(list[first].h)) +
      ' · ' + (Math.round(peak * 10) / 10) + ' mm peak';
  }

  /* 0..1 bar heights, relative to the wettest hour in the slice */
  function rainFracs(list) {
    var peak = peakRain(list).rain;
    return (list || []).map(function (h) {
      return peak ? Math.round(((h.rain || 0) / peak) * 100) / 100 : 0;
    });
  }

  return {
    nextHours: nextHours,
    peakRain: peakRain,
    firstRain: firstRain,
    hourLabel: hourLabel,
    clockLabel: clockLabel,
    rainLine: rainLine,
    rainFracs: rainFracs
  };
});
