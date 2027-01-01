/*
 * Dayward — weather-based nudges. Pure: turns the sample forecast into up to
 * three short, plain reminders — rain around a planned run, high UV, a sunset
 * that is close. No clock, no network, no randomness.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./weather.js'), require('./weather-sun.js'));
  else root.DaywardWeatherNudges = factory(root.DaywardWeatherLib, root.DaywardWeatherSun);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (WL, WS) {
  'use strict';

  var CAP = 40;
  var ORDER = { rain: 0, uv: 1, sunset: 2 };

  function hhmm(min) {
    var m = ((Math.round(min) % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), r = m % 60;
    return (h < 10 ? '0' : '') + h + ':' + (r < 10 ? '0' : '') + r;
  }

  function nudges(wx, opts) {
    wx = wx || {};
    opts = opts || {};
    var out = [];
    var nowMin = (Number(wx.nowHour) || 0) * 60 + (Number(wx.nowMin) || 0);
    var hours = wx.hours || [];
    var rainH = WL ? WL.firstRain(hours) : -1;

    if (rainH >= 0) {
      var rainMin = rainH * 60;
      var runAt = typeof opts.runAt === 'number' ? opts.runAt : null;
      var rainText;
      if (runAt != null && runAt > nowMin) {
        if (rainMin <= runAt) rainText = 'Rain from ' + hhmm(rainMin) + ' — run before it';
        else if (rainMin <= runAt + 60) rainText = 'Rain at ' + hhmm(rainMin) + ' during your run — go earlier';
        else rainText = 'Rain from ' + hhmm(rainMin) + ' — fine for the run';
      } else {
        rainText = 'Rain from ' + hhmm(rainMin) + ' — walk before it';
      }
      out.push({ key: 'rain', icon: 'i-w-rain', text: rainText });
    }

    var uv = Number(wx.uv) || 0;
    if (uv >= 6) out.push({ key: 'uv', icon: 'i-w-sun', text: 'UV ' + uv + ' — sunscreen and shade' });

    if (WS && wx.sunset) {
      var setMin = WS.parseHM(wx.sunset);
      var until = setMin - nowMin;
      if (until > 0 && until <= 60) out.push({ key: 'sunset', icon: 'i-w-sun', text: 'Sunset in ' + Math.round(until) + 'm — walk now' });
    }

    out.sort(function (a, b) { return ORDER[a.key] - ORDER[b.key]; });
    return out;
  }

  return { nudges: nudges, hhmm: hhmm, CAP: CAP };
});
