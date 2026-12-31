/*
 * Dayward — data sources: the honest capability matrix for phone and watch data.
 * Pure: the caller passes `env` (which shell we are in) and gets back what a source
 * can actually do here. Nothing is invented — no sample numbers, no fake syncs.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardSources = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var LIST = [
    {
      id: 'apple-health',
      name: 'Apple Health',
      platform: 'ios',
      reads: 'Steps, workouts, sleep and heart rate from HealthKit',
      plugin: '@capacitor-community/health',
      permission: 'HealthKit read: steps, sleep analysis, workouts, heart rate',
      importLabel: 'export.xml',
      importHint: 'Apple Health → profile → Export all health data → unzip → export.xml',
      why: 'HealthKit is the only door to this data on iPhone; a browser has none.'
    },
    {
      id: 'health-connect',
      name: 'Google Health Connect',
      platform: 'android',
      reads: 'Steps, sleep, heart rate and workouts through Health Connect',
      plugin: '@capacitor-community/health-connect',
      permission: 'Health Connect read: steps, sleep, heart rate, exercise',
      importLabel: 'Takeout CSV',
      importHint: 'Google Takeout → Fit / Health Connect → CSV',
      why: 'Android shares health data only through Health Connect, and only after the permission is granted.'
    },
    {
      id: 'android-screen',
      name: 'Android Screen Time',
      platform: 'android',
      reads: 'Daily app usage totals from Digital Wellbeing (Usage Access)',
      plugin: 'UsageStats',
      permission: 'Usage Access (Settings → Special app access → Usage access)',
      importLabel: 'Digital Wellbeing CSV',
      importHint: 'Digital Wellbeing → Manage data → export, or a Takeout usage export',
      why: 'Only the native shell with Usage Access can read screen time; a browser cannot.'
    },
    {
      id: 'fitbit',
      name: 'Fitbit',
      platform: 'any',
      reads: 'Steps, sleep, heart rate and exercise from Fitbit',
      plugin: null,
      permission: 'No consumer API without an OAuth app and a server',
      importLabel: 'Fitbit CSV',
      importHint: 'Fitbit → Account → Download your data (CSV)',
      why: 'Fitbit has no on-device API; the export is the only honest route.'
    },
    {
      id: 'garmin',
      name: 'Garmin',
      platform: 'any',
      reads: 'Steps, sleep, heart rate and activities from Garmin Connect',
      plugin: null,
      permission: 'Garmin Health API is partner-only; no on-device read',
      importLabel: 'Garmin CSV',
      importHint: 'Garmin Connect → Account → Export your data (CSV)',
      why: 'Garmin opens its API to partners, not to a local app; the export is the route.'
    }
  ];

  var LABELS = {
    connected: 'Connected',
    denied: 'Permission denied',
    available: 'Not connected',
    'needs-app': 'Needs the native app',
    'other-platform': 'Not on this platform',
    'import-only': 'File import only',
    imported: 'Imported from file'
  };

  function byId(id) {
    for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i];
    return null;
  }

  // env: { native: boolean, platform: 'ios'|'android'|'web', plugins: { [pluginName]: truthy } }
  function capability(source, env) {
    var e = env || {};
    var plat = e.platform || 'web';
    if (!source.plugin) {
      return { status: 'import-only', action: 'import', note: (e.native ? source.why : 'A browser cannot read ' + source.name + '. ') + ' Import a ' + source.importLabel + ' export instead.' };
    }
    if (!e.native) {
      return { status: 'needs-app', action: 'import', note: 'A browser cannot read ' + source.name + '. Import a ' + source.importLabel + ' export instead.' };
    }
    if (source.platform !== 'any' && source.platform !== plat) {
      return { status: 'other-platform', action: 'import', note: source.name + ' only runs on ' + source.platform + ' — import a ' + source.importLabel + ' export instead.' };
    }
    if (!e.plugins || !e.plugins[source.plugin]) {
      return { status: 'needs-app', action: 'import', note: 'The ' + source.plugin + ' plugin is not in this build. Import a ' + source.importLabel + ' export instead.' };
    }
    return { status: 'available', action: 'connect', note: source.permission };
  }

  function label(status) { return LABELS[status] || LABELS.available; }

  // Outcome of a native permission request.
  function afterRequest(outcome) {
    if (outcome === 'granted' || outcome === 'connect' || outcome === true) return 'connected';
    if (outcome === 'denied' || outcome === 'deny' || outcome === false) return 'denied';
    if (outcome === 'unsupported' || outcome === 'missing') return 'needs-app';
    return 'denied';
  }

  function stamp(iso, nowIso) {
    if (!iso) return 'Never synced';
    var then = Date.parse(iso);
    var now = Date.parse(nowIso || iso);
    if (!Number.isFinite(then) || !Number.isFinite(now)) return 'Never synced';
    var mins = Math.max(0, Math.round((now - then) / 60000));
    if (mins < 1) return 'Synced just now';
    if (mins < 60) return 'Synced ' + mins + ' min ago';
    var h = Math.round(mins / 60);
    if (h < 48) return 'Synced ' + h + ' h ago';
    return 'Synced ' + Math.round(h / 24) + ' d ago';
  }

  // Which source an uploaded file belongs to, from its name alone.
  function detectImport(name) {
    var n = String(name || '').toLowerCase();
    if (!n) return null;
    if (/export\.xml$/.test(n) || /apple[_-]?health/.test(n)) return 'apple-health';
    if (/takeout|healthconnect|health[_-]?connect/.test(n)) return 'health-connect';
    if (/digital[_-]?wellbeing|usage[_-]?stats|screentime|screen[_-]?time/.test(n)) return 'android-screen';
    if (/fitbit/.test(n)) return 'fitbit';
    if (/garmin/.test(n)) return 'garmin';
    return null;
  }

  var ACCEPT = '.xml,.csv,.json,.zip';

  // Stored connection map: keep only known ids with known statuses.
  function normalise(map) {
    var out = {};
    if (!map || typeof map !== 'object') return out;
    LIST.forEach(function (s) {
      var c = map[s.id];
      if (!c || typeof c !== 'object') return;
      var st = c.status;
      if (st !== 'connected' && st !== 'denied' && st !== 'imported') return;
      out[s.id] = { status: st, lastSync: typeof c.lastSync === 'string' ? c.lastSync : null };
    });
    return out;
  }

  function connectedCount(map) {
    var n = 0;
    LIST.forEach(function (s) { if (map && map[s.id] && (map[s.id].status === 'connected' || map[s.id].status === 'imported')) n++; });
    return n;
  }

  return {
    LIST: LIST,
    LABELS: LABELS,
    ACCEPT: ACCEPT,
    byId: byId,
    capability: capability,
    label: label,
    afterRequest: afterRequest,
    stamp: stamp,
    detectImport: detectImport,
    normalise: normalise,
    connectedCount: connectedCount
  };
});
