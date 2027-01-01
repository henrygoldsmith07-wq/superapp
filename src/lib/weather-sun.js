/*
 * Dayward — sunrise/sunset helpers for the Today line. Pure: parse a clock
 * time, daylight span, countdown to sunset and the display copy. No clock,
 * no network, no randomness.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWeatherSun = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAY = 1440;

  function parseHM(s) {
    if (typeof s !== 'string') return NaN;
    var m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
    if (!m) return NaN;
    var h = +m[1], min = +m[2];
    if (h > 23 || min > 59) return NaN;
    return h * 60 + min;
  }

  /* daylight minutes; set <= rise means the span crosses midnight */
  function spanMin(rise, set) {
    var a = parseHM(rise), b = parseHM(set);
    if (!isFinite(a) || !isFinite(b)) return NaN;
    var d = b - a;
    if (d <= 0) d += DAY;
    return d;
  }

  function dur(mins) {
    if (!isFinite(mins)) return '--';
    var t = Math.max(0, Math.round(mins));
    return Math.floor(t / 60) + 'h ' + ('0' + (t % 60)).slice(-2) + 'm';
  }

  function minutesUntilSunset(nowHour, nowMin, set) {
    var setMin = parseHM(set);
    if (!isFinite(setMin)) return NaN;
    var h = ((Math.round(nowHour) % 24) + 24) % 24;
    var now = h * 60 + Math.max(0, Math.min(59, Math.round(nowMin) || 0));
    return setMin - now;
  }

  function countdown(until) {
    if (!isFinite(until)) return '';
    if (until > 0) {
      if (until >= 60) return 'Sunset in ' + Math.floor(until / 60) + 'h ' + ('0' + (until % 60)).slice(-2) + 'm';
      return 'Sunset in ' + until + 'm';
    }
    if (until === 0) return 'Sunset now';
    return 'After sunset';
  }

  /* 0 at sunrise, 1 at sunset, clamped; works across midnight too */
  function dayFrac(wx) {
    var a = parseHM(wx.sunrise), b = parseHM(wx.sunset);
    if (!isFinite(a) || !isFinite(b)) return 0;
    var d = b - a;
    if (d <= 0) d += DAY;
    var now = (Math.round(wx.nowHour) || 0) * 60 + (Math.round(wx.nowMin) || 0);
    if (b < a && now < a) now += DAY;
    return Math.max(0, Math.min(1, (now - a) / d));
  }

  function copy(wx) {
    if (!wx) return { rise: '', set: '', daylight: '', countdown: '', line: '', sample: 'sample' };
    var d = spanMin(wx.sunrise, wx.sunset);
    var until = minutesUntilSunset(wx.nowHour, wx.nowMin, wx.sunset);
    return {
      rise: wx.sunrise,
      set: wx.sunset,
      daylightMin: d,
      daylight: dur(d) + ' daylight',
      until: until,
      countdown: countdown(until),
      line: wx.sunrise + ' \u2192 ' + wx.sunset + ' \u00b7 ' + dur(d) + ' daylight',
      sample: 'sample'
    };
  }

  return {
    parseHM: parseHM,
    spanMin: spanMin,
    dur: dur,
    minutesUntilSunset: minutesUntilSunset,
    countdown: countdown,
    dayFrac: dayFrac,
    copy: copy
  };
});
