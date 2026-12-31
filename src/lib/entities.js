/*
 * Entity model — every metric (food, money, sleep, study, habits…) is one
 * entity with an id, label, unit, value, last update and an availability
 * flag, borrowed from Home Assistant's sensor/entity shape so dashboards and
 * Connections read every number the same way. Pure logic.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardEntities = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function entity(spec) {
    spec = spec || {};
    var value = spec.value;
    var ok = value !== null && value !== undefined && isFinite(Number(value));
    return {
      id: clean(spec.id) || 'entity',
      domain: clean(spec.domain) || 'metric',
      name: clean(spec.name) || clean(spec.id),
      unit: clean(spec.unit),
      value: ok ? Number(value) : null,
      lastUpdated: /^\d{4}-\d{2}-\d{2}/.test(spec.lastUpdated || '') ? spec.lastUpdated : '',
      available: spec.available !== undefined ? !!spec.available : ok,
      state: !ok ? 'unavailable' : (Number(value) === 0 ? 'zero' : 'ok')
    };
  }

  function fromMap(rows) {
    return Object.keys(rows || {}).map(function (id) {
      var r = rows[id] || {};
      return entity({ id: id, domain: r.domain, name: r.name, unit: r.unit, value: r.value, lastUpdated: r.lastUpdated, available: r.available });
    });
  }

  function unavailable(list) {
    return (Array.isArray(list) ? list : []).filter(function (e) { return !e || !e.available; });
  }

  function byDomain(list, domain) {
    return (Array.isArray(list) ? list : []).filter(function (e) { return e && e.domain === domain; });
  }

  function format(e) {
    if (!e || !e.available || e.value === null) return '—';
    var v = Math.round(e.value * 10) / 10;
    return v + (e.unit ? ' ' + e.unit : '');
  }

  function summary(list) {
    var arr = Array.isArray(list) ? list : [];
    var ok = arr.filter(function (e) { return e && e.available; }).length;
    return { total: arr.length, available: ok, unavailable: arr.length - ok };
  }

  return { entity: entity, fromMap: fromMap, unavailable: unavailable, byDomain: byDomain, format: format, summary: summary };
});
