/*
 * Dayward — live weather from Open-Meteo (open-meteo/open-meteo, AGPL-3.0, free, keyless).
 * Attribution: Weather data by Open-Meteo.com (CC BY 4.0).
 * Pure: builds the forecast URL and turns the JSON into the shape src/weather-data.js uses.
 * No clock, no network, no randomness here — the caller does the fetch.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWeatherLive = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
  var ATTRIBUTION = 'Weather data by Open-Meteo.com';
  var HOURLY = 'temperature_2m,apparent_temperature,precipitation_probability,weathercode,wind_speed_10m,uv_index';
  var DAILY = 'weathercode,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max';
  var CURRENT = 'temperature_2m,apparent_temperature,weathercode,wind_speed_10m,uv_index';

  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function round1(n) { return Math.round(n * 10) / 10; }

  function buildUrl(lat, lon, opts) {
    opts = opts || {};
    var days = Math.max(1, Math.min(16, Math.round(opts.days || 7)));
    var q = [
      'latitude=' + round1(Number(lat)),
      'longitude=' + round1(Number(lon)),
      'hourly=' + HOURLY,
      'daily=' + DAILY,
      'current=' + CURRENT,
      'wind_speed_unit=kmh',
      'timezone=' + encodeURIComponent(opts.timezone || 'auto'),
      'forecast_days=' + days
    ];
    return FORECAST_URL + '?' + q.join('&');
  }

  /* WMO weather interpretation codes, plain language. */
  function wmoText(code) {
    if (code === 0) return 'Clear';
    if (code === 1) return 'Mostly clear';
    if (code === 2) return 'Partly cloudy';
    if (code === 3) return 'Overcast';
    if (code === 45 || code === 48) return 'Fog';
    if (code >= 51 && code <= 57) return 'Drizzle';
    if (code >= 61 && code <= 67) return 'Rain';
    if (code >= 71 && code <= 77) return 'Snow';
    if (code >= 80 && code <= 82) return 'Showers';
    if (code === 85 || code === 86) return 'Snow showers';
    if (code === 95) return 'Thunderstorm';
    if (code === 96 || code === 99) return 'Thunderstorm with hail';
    return 'Cloudy';
  }

  function wmoCond(code) {
    if (code === 0 || code === 1) return 'sun';
    if (code === 2) return 'cloud';
    if (code === 3) return 'cloud';
    if (code === 45 || code === 48) return 'fog';
    if (code >= 51 && code <= 67) return 'rain';
    if (code >= 71 && code <= 77) return 'snow';
    if (code >= 80 && code <= 82) return 'rain';
    if (code === 85 || code === 86) return 'snow';
    if (code >= 95) return 'storm';
    return 'cloud';
  }

  function hhmm(iso) {
    var m = /T(\d{2}:\d{2})/.exec(String(iso || ''));
    return m ? m[1] : '';
  }

  function dateLabel(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m) return { dow: '', date: '' };
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return { dow: DOW[d.getUTCDay()], date: (+m[3]) + ' ' + MONTHS[+m[2] - 1] };
  }

  function hourOf(iso) {
    var m = /T(\d{2}):/.exec(String(iso || ''));
    return m ? +m[1] : 0;
  }

  /*
   * Turn Open-Meteo's forecast JSON into Dayward's weather shape.
   * `place` is the label the caller wants to show; `nowIso` picks the day's hours
   * (defaults to the first entry's date).
   */
  function fromOpenMeteo(json, opts) {
    opts = opts || {};
    if (!json || !json.hourly || !json.daily) throw new Error('not an Open-Meteo forecast');
    var h = json.hourly, d = json.daily;
    var times = h.time || [], temps = h.temperature_2m || [], probs = h.precipitation_probability || [];
    var codes = h.weathercode || [], feels = h.apparent_temperature || [], wind = h.wind_speed_10m || [], uvh = h.uv_index || [];

    var firstIso = times[0] || '';
    var dayIso = opts.day || firstIso.slice(0, 10);

    var hours = [];
    for (var i = 0; i < times.length; i++) {
      if (String(times[i]).slice(0, 10) !== dayIso) continue;
      hours.push({
        h: hourOf(times[i]),
        t: Math.round(temps[i]),
        rain: Math.round((probs[i] || 0) / 10) / 10,
        cond: wmoCond(codes[i]),
        feels: feels[i] == null ? null : Math.round(feels[i]),
        wind: wind[i] == null ? null : Math.round(wind[i]),
        uv: uvh[i] == null ? null : round1(uvh[i])
      });
    }

    function minOf(arr, i) { return arr ? Math.round(arr[i]) : null; }
    var days = [];
    var dt = d.time || [];
    for (var k = 0; k < dt.length; k++) {
      var lab = dateLabel(dt[k]);
      days.push({
        dow: lab.dow,
        date: lab.date,
        cond: wmoCond((d.weathercode || [])[k]),
        hi: minOf(d.temperature_2m_max, k),
        lo: minOf(d.temperature_2m_min, k),
        sunrise: hhmm((d.sunrise || [])[k]),
        sunset: hhmm((d.sunset || [])[k]),
        uv: d.uv_index_max ? round1(d.uv_index_max[k] || 0) : null,
        text: wmoText((d.weathercode || [])[k])
      });
    }

    var cur = json.current || {};
    var dayIdx = 0;
    for (var j = 0; j < dt.length; j++) if (dt[j] === dayIso) { dayIdx = j; break; }
    var hi = -Infinity, lo = Infinity;
    for (var q = 0; q < hours.length; q++) {
      if (hours[q].t > hi) hi = hours[q].t;
      if (hours[q].t < lo) lo = hours[q].t;
    }
    if (!hours.length) { hi = days.length ? days[0].hi : null; lo = days.length ? days[0].lo : null; }

    return {
      source: 'live',
      attribution: ATTRIBUTION,
      place: opts.place || 'Here',
      date: days.length ? days[0].dow + ' ' + days[0].date : '',
      cond: cur.weathercode != null ? wmoCond(cur.weathercode) : (hours[Math.min(hours.length - 1, 15)] || hours[0] || {}).cond || 'cloud',
      text: cur.weathercode != null ? wmoText(cur.weathercode) : '',
      now: cur.temperature_2m == null ? null : Math.round(cur.temperature_2m),
      feels: cur.apparent_temperature == null ? null : Math.round(cur.apparent_temperature),
      wind: cur.wind_speed_10m == null ? null : Math.round(cur.wind_speed_10m),
      uv: cur.uv_index == null ? (days[dayIdx] ? days[dayIdx].uv : null) : round1(cur.uv_index),
      hi: hi === -Infinity ? null : hi,
      lo: lo === Infinity ? null : lo,
      sunrise: days[dayIdx] ? days[dayIdx].sunrise : '',
      sunset: days[dayIdx] ? days[dayIdx].sunset : '',
      hours: hours,
      days: days
    };
  }

  function isLive(wx) { return !!(wx && wx.source === 'live'); }

  /* Open-Meteo geocoding: city name in, a short list of places out. Keyless, same licence. */
  var GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

  function geocodeUrl(name, count) {
    var n = Math.max(1, Math.min(10, Math.round(count || 5)));
    return GEOCODE_URL + '?name=' + encodeURIComponent(String(name || '').trim()) + '&count=' + n + '&language=en&format=json';
  }

  function parseGeocode(json) {
    var list = (json && json.results) || [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.latitude == null || r.longitude == null) continue;
      out.push({
        name: r.name + (r.admin1 && r.admin1 !== r.name ? ', ' + r.admin1 : ''),
        lat: r.latitude,
        lon: r.longitude,
        country: r.country_code || '',
        label: r.name + (r.country_code ? ', ' + r.country_code : '')
      });
    }
    return out;
  }

  return {
    FORECAST_URL: FORECAST_URL,
    GEOCODE_URL: GEOCODE_URL,
    ATTRIBUTION: ATTRIBUTION,
    buildUrl: buildUrl,
    geocodeUrl: geocodeUrl,
    parseGeocode: parseGeocode,
    wmoText: wmoText,
    wmoCond: wmoCond,
    fromOpenMeteo: fromOpenMeteo,
    isLive: isLive
  };
});
