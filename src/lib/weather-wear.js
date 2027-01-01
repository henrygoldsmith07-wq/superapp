/*
 * Dayward — what to wear. One plain line from the sample weather: the
 * temperature band, the first rain hour, wind, UV and the high/low swing.
 * Pure: no clock, no network, no randomness.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./weather.js'));
  else root.DaywardWeatherWear = factory(root.DaywardWeatherLib);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (WL) {
  'use strict';

  var CAP = 40;

  function coverFor(hi) {
    if (hi <= 3) return 'warm coat';
    if (hi <= 10) return 'coat';
    if (hi <= 16) return 'jacket';
    return 'tee';
  }

  function fmtHour(h) { return (h < 10 ? '0' : '') + h + ':00'; }

  function wear(wx) {
    wx = wx || {};
    var hours = wx.hours || [];
    var hi = typeof wx.hi === 'number' ? wx.hi : 10;
    var lo = typeof wx.lo === 'number' ? wx.lo : hi;
    var wind = wx.wind || 0;
    var uv = wx.uv || 0;
    var rain = WL ? WL.firstRain(hours) : -1;
    var cover = coverFor(hi);
    var swing = hi - lo >= 8;
    var text, icon, parts;

    if (rain >= 0) {
      icon = 'i-w-rain';
      text = 'Rain from ' + (WL ? WL.fmtHour(rain) : fmtHour(rain)) + ' — ' + cover + ' + umbrella';
      parts = ['rain@' + (WL ? WL.fmtHour(rain) : fmtHour(rain)), 'cover:' + cover];
    } else if (uv >= 6) {
      icon = 'i-w-sun';
      text = 'Sunny and dry — ' + cover + ' + sunscreen';
      parts = ['uv:' + uv, 'cover:' + cover];
    } else if (wind >= 20) {
      icon = 'i-w-cloud';
      text = 'Windy and dry — ' + cover + ' + windproof';
      parts = ['wind:' + wind, 'cover:' + cover];
    } else {
      icon = wx.cond === 'sun' ? 'i-w-sun' : 'i-w-cloud';
      text = Math.round(hi) + '° and dry — ' + cover + (swing ? ' + layer' : '');
      parts = swing ? ['swing:' + (hi - lo), 'cover:' + cover] : ['dry', 'cover:' + cover];
    }

    return { text: text, icon: icon, parts: parts };
  }

  return { wear: wear, coverFor: coverFor, CAP: CAP };
});
