/* Dayward - routine builder domain logic. Pure functions, no DOM. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardRoutine = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MIN_STEPS = 3;
  var MAX_STEPS = 6;
  var AREAS = ['move', 'screen', 'sleep', 'supps'];
  var KINDS = ['morning', 'evening'];
  var LABEL_MAX = 32;
  var MIN_LEN = 0;
  var MAX_LEN = 180;
  var STEP_MIN = 5;

  function isArea(a) { return AREAS.indexOf(a) !== -1; }

  function cleanLabel(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, LABEL_MAX);
  }

  function cleanMin(n) {
    n = Math.round(Number(n));
    if (!isFinite(n)) return STEP_MIN;
    return Math.min(MAX_LEN, Math.max(MIN_LEN, n));
  }

  function uniqueId(list, base) {
    var id = base, i = 2;
    var taken = {};
    (list || []).forEach(function (s) { if (s && s.id) taken[s.id] = true; });
    while (taken[id]) { id = base + '-' + i; i++; }
    return id;
  }

  function cleanStep(step, i, list) {
    if (!step || typeof step !== 'object') return null;
    var label = cleanLabel(step.label);
    if (!label) return null;
    var id = typeof step.id === 'string' && step.id ? step.id.slice(0, 24) : uniqueId(list || [], 's' + (i + 1));
    return {
      id: id,
      label: label,
      area: isArea(step.area) ? step.area : AREAS[0],
      min: cleanMin(step.min),
      done: !!step.done
    };
  }

  function cleanList(list, fallback) {
    var out = [];
    if (Array.isArray(list)) {
      list.slice(0, MAX_STEPS).forEach(function (s, i) {
        var c = cleanStep(s, i, out);
        if (c && !out.some(function (x) { return x.id === c.id; })) out.push(c);
      });
    }
    if (Array.isArray(fallback) && (out.length === 0 || out.length < MIN_STEPS)) {
      var stopAt = out.length === 0 ? MAX_STEPS : MIN_STEPS;
      fallback.forEach(function (s, i) {
        if (out.length >= stopAt) return;
        var c = cleanStep(s, i, out);
        if (c && !out.some(function (x) { return x.id === c.id; })) out.push(c);
      });
    }
    return out;
  }

  function normalise(routines, fallback) {
    var src = routines && typeof routines === 'object' ? routines : {};
    var fb = fallback && typeof fallback === 'object' ? fallback : {};
    return {
      morning: cleanList(src.morning, fb.morning),
      evening: cleanList(src.evening, fb.evening)
    };
  }

  function totalMin(list) {
    return (list || []).reduce(function (s, x) { return s + (Number(x.min) || 0); }, 0);
  }

  function progress(list) {
    var total = (list || []).length;
    var done = (list || []).filter(function (x) { return x.done; }).length;
    return { done: done, total: total, allDone: total > 0 && done === total };
  }

  function addStep(list, step) {
    list = list || [];
    if (list.length >= MAX_STEPS) return null;
    var src = step && typeof step === 'object' ? step : {};
    var next = {
      id: uniqueId(list, typeof src.id === 'string' && src.id ? src.id.slice(0, 24) : 's' + (list.length + 1)),
      label: cleanLabel(src.label) || 'New step',
      area: isArea(src.area) ? src.area : AREAS[0],
      min: src.min == null ? STEP_MIN : cleanMin(src.min),
      done: false
    };
    return list.concat([next]);
  }

  function removeStep(list, id) {
    list = list || [];
    if (list.length <= MIN_STEPS) return null;
    if (!list.some(function (x) { return x.id === id; })) return list;
    return list.filter(function (x) { return x.id !== id; });
  }

  function moveStep(list, id, dir) {
    list = (list || []).slice();
    var i = -1;
    list.forEach(function (x, k) { if (x.id === id) i = k; });
    if (i < 0) return list;
    var j = i + (dir < 0 ? -1 : 1);
    if (j < 0 || j >= list.length) return list;
    var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    return list;
  }

  function updateStep(list, id, patch) {
    return (list || []).map(function (x) {
      if (x.id !== id) return x;
      var next = { id: x.id, label: x.label, area: x.area, min: x.min, done: x.done };
      if (patch && typeof patch === 'object') {
        if (patch.label !== undefined) { var l = cleanLabel(patch.label); if (l) next.label = l; }
        if (patch.area !== undefined && isArea(patch.area)) next.area = patch.area;
        if (patch.min !== undefined) next.min = cleanMin(patch.min);
        if (patch.done !== undefined) next.done = !!patch.done;
      }
      return next;
    });
  }

  function toggleDone(list, id) {
    var cur = (list || []).filter(function (x) { return x.id === id; })[0];
    if (!cur) return list;
    return updateStep(list, id, { done: !cur.done });
  }

  function stepMinutes(list, id, delta) {
    var cur = (list || []).filter(function (x) { return x.id === id; })[0];
    if (!cur) return list;
    return updateStep(list, id, { min: cur.min + delta });
  }

  var START_MIN = { morning: 400, evening: 1290 }; // 06:40, 21:30

  function startTimes(list, startMin) {
    var t = Number.isFinite(startMin) ? startMin : 0;
    return (list || []).map(function (s) {
      var at = ((Math.round(t) % 1440) + 1440) % 1440;
      t += Number(s.min) || 0;
      return at;
    });
  }

  function templateById(templates, id) {
    if (!Array.isArray(templates)) return null;
    for (var i = 0; i < templates.length; i++) if (templates[i] && templates[i].id === id) return templates[i];
    return null;
  }

  function applyTemplate(routines, templates, id) {
    var t = templateById(templates, id);
    if (!t) return null;
    var fresh = function (list) {
      return (list || []).map(function (s) { return { id: s.id, label: s.label, area: s.area, min: s.min, done: false }; });
    };
    return normalise({ morning: fresh(t.morning), evening: fresh(t.evening) }, routines);
  }

  function overall(routines) {
    var r = routines || {};
    var m = progress(r.morning), e = progress(r.evening);
    return { done: m.done + e.done, total: m.total + e.total };
  }

  return {
    MIN_STEPS: MIN_STEPS,
    MAX_STEPS: MAX_STEPS,
    AREAS: AREAS,
    KINDS: KINDS,
    LABEL_MAX: LABEL_MAX,
    STEP_MIN: STEP_MIN,
    isArea: isArea,
    cleanLabel: cleanLabel,
    cleanMin: cleanMin,
    normalise: normalise,
    totalMin: totalMin,
    progress: progress,
    addStep: addStep,
    removeStep: removeStep,
    moveStep: moveStep,
    updateStep: updateStep,
    toggleDone: toggleDone,
    stepMinutes: stepMinutes,
    templateById: templateById,
    applyTemplate: applyTemplate,
    overall: overall,
    START_MIN: START_MIN,
    startTimes: startTimes
  };
});
