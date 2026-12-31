/*
 * Dayward connections: one card per health / screen-time source. Pure capability
 * matrix and status logic. Browsers cannot read health or screen-time data: only the
 * native shell with the right permission can, and file exports work everywhere.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardConnections = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SOURCES = [
    {
      id: 'apple-health', name: 'Apple Health', reads: 'Sleep, steps, heart rate, workouts',
      platform: 'ios', plugin: '@capacitor-community/health', pluginName: 'Health',
      method: 'requestAuthorization', scope: ['sleep', 'steps', 'heartRate', 'workouts'],
      permission: 'HealthKit read access', importName: 'Apple Health CSV export', live: true,
      note: 'iPhone app only'
    },
    {
      id: 'health-connect', name: 'Google Health Connect', reads: 'Sleep, steps, heart rate, workouts',
      platform: 'android', plugin: 'health-connect', pluginName: 'HealthConnect',
      method: 'requestPermission', scope: ['sleep', 'steps', 'heartRate', 'workouts'],
      permission: 'Health Connect read permissions', importName: 'Google Takeout CSV', live: true,
      note: 'Android app only'
    },
    {
      id: 'android-screen', name: 'Android Screen Time', reads: 'App usage and screen time',
      platform: 'android', plugin: 'usage-stats', pluginName: 'UsageStats',
      method: 'requestPermission', scope: ['usage'],
      permission: 'Usage Access (Digital Wellbeing)', importName: null, live: true,
      note: 'Android app only'
    },
    {
      id: 'fitbit', name: 'Fitbit', reads: 'Sleep, steps, heart rate',
      platform: 'cloud', plugin: null, pluginName: null, method: null, scope: [],
      permission: 'Fitbit account export', importName: 'Fitbit CSV export', live: false,
      note: 'No live connection here: export and import'
    },
    {
      id: 'garmin', name: 'Garmin', reads: 'Sleep, steps, heart rate, workouts',
      platform: 'cloud', plugin: null, pluginName: null, method: null, scope: [],
      permission: 'Garmin Connect export', importName: 'Garmin Connect CSV export', live: false,
      note: 'No live connection here: export and import'
    }
  ];

  function sourceById(id) {
    for (var i = 0; i < SOURCES.length; i++) if (SOURCES[i].id === id) return SOURCES[i];
    return null;
  }

  /* env: { native, platform, plugins: {pluginName: true}, saved: {status, syncedAt} } */
  function statusOf(src, env) {
    env = env || {};
    var saved = env.saved || null;
    if (saved && saved.status === 'connected') return 'connected';
    if (saved && saved.status === 'denied') return 'denied';
    if (saved && saved.status === 'error') return 'error';
    if (!env.native) return 'web';
    if (!src.live) return 'not-supported';
    if (src.platform !== env.platform) return 'not-supported';
    if (env.plugins && !env.plugins[src.pluginName]) return 'not-supported';
    return 'ready';
  }

  function statusText(status) {
    if (status === 'connected') return 'Connected';
    if (status === 'denied') return 'Permission denied';
    if (status === 'error') return 'Could not connect';
    if (status === 'web') return 'Not available in browser';
    if (status === 'not-supported') return 'Not supported here';
    if (status === 'requesting') return 'Requesting permission';
    return 'Ready to connect';
  }

  function canConnect(src, env) { return statusOf(src, env) === 'ready'; }

  function lastSyncText(saved) {
    if (!saved || !saved.syncedAt) return '';
    var p = String(saved.syncedAt).split('-');
    if (p.length !== 3) return '';
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return 'Last synced ' + (+p[2]) + ' ' + (months[+p[1] - 1] || '') + ' ' + p[0];
  }

  function webTruth() {
    return 'A browser or PWA cannot read screen time or health data. Only the native app with permission can \u2014 on the web, import an export file instead.';
  }

  return {
    SOURCES: SOURCES, sourceById: sourceById, statusOf: statusOf, statusText: statusText,
    canConnect: canConnect, lastSyncText: lastSyncText, webTruth: webTruth
  };
});
