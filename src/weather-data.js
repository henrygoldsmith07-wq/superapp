/*
 * Deterministic sample weather for the Dayward prototype (Tue 29 Dec 2026, London).
 * Generated, not real: every screen that shows it labels it "sample". No network.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWeather = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var T = [5, 5, 4, 4, 3, 3, 4, 4, 5, 5, 6, 7, 7, 8, 8, 9, 9, 8, 8, 7, 7, 6, 6, 5];
  var R = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.4, 1.2, 1.6, 1.1, 0.6, 0.2];
  var hours = [];
  for (var h = 0; h < 24; h++) {
    hours.push({ h: h, t: T[h], rain: R[h], cond: R[h] > 0 ? 'rain' : 'cloud' });
  }

  var days = [
    { dow: 'Wed', date: '30 Dec', cond: 'cloud', hi: 9, lo: 5 },
    { dow: 'Thu', date: '31 Dec', cond: 'rain', hi: 10, lo: 6 },
    { dow: 'Fri', date: '1 Jan', cond: 'sun', hi: 8, lo: 3 },
    { dow: 'Sat', date: '2 Jan', cond: 'cloud', hi: 7, lo: 3 },
    { dow: 'Sun', date: '3 Jan', cond: 'rain', hi: 8, lo: 4 },
    { dow: 'Mon', date: '4 Jan', cond: 'cloud', hi: 7, lo: 2 },
    { dow: 'Tue', date: '5 Jan', cond: 'sun', hi: 6, lo: 2 }
  ];

  return {
    place: 'London',
    date: 'Tue 29 Dec',
    nowHour: 15,
    nowMin: 10,
    cond: 'rain',
    hi: 9,
    lo: 3,
    uv: 1,
    wind: 14,
    sunrise: '08:06',
    sunset: '16:02',
    hours: hours,
    days: days,
    SAMPLE_NOTE: 'Sample weather · deterministic prototype dataset'
  };
});
