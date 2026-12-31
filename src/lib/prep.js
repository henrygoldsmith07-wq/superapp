/*
 * Meal prep Sunday — pick recipes, assign each to a day in the week ahead,
 * and turn the selection into one ordered kitchen timeline with a checklist.
 * Pure UMD so tests can require it without a DOM.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardPrep = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var START_MIN = 14 * 60;
  var PORTION_MIN = 5;
  var MAX_SERVINGS = 8;

  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  function isoShift(iso, days) {
    var d = new Date(String(iso) + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function dayOfWeek(iso) {
    return new Date(String(iso) + 'T12:00:00Z').getUTCDay();
  }

  function nextSunday(iso) {
    var dow = dayOfWeek(iso);
    return isoShift(iso, (7 - dow) % 7);
  }

  function planDates(prepDate) {
    var out = [];
    for (var i = 0; i < 7; i++) out.push(isoShift(prepDate, i + 1));
    return out;
  }

  function recipeById(id, recipes) {
    var list = recipes || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function cleanTasks(raw) {
    var out = {};
    Object.keys(raw || {}).forEach(function (k) {
      if (typeof raw[k] === 'boolean') out[k] = raw[k];
    });
    return out;
  }

  function normalise(saved, todayISO) {
    var today = todayISO || new Date().toISOString().slice(0, 10);
    var prepDate = nextSunday(today);
    var out = { prepDate: prepDate, items: [], tasks: {} };
    if (!saved || typeof saved !== 'object') return out;
    if (typeof saved.prepDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.prepDate)) {
      out.prepDate = saved.prepDate < today ? nextSunday(today) : saved.prepDate;
    }
    var seen = {};
    (Array.isArray(saved.items) ? saved.items : []).forEach(function (it) {
      if (!it || typeof it.id !== 'string' || !it.id || seen[it.id]) return;
      seen[it.id] = true;
      out.items.push({
        id: it.id,
        day: clamp(Math.round(Number(it.day) || 0), 0, 6),
        servings: clamp(Math.round(Number(it.servings) || 1), 1, MAX_SERVINGS)
      });
    });
    out.tasks = cleanTasks(saved.tasks);
    return out;
  }

  function itemFor(plan, id) {
    var items = (plan && plan.items) || [];
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }

  function isSelected(plan, id) { return !!itemFor(plan, id); }

  function withItems(plan, items) {
    return { prepDate: plan.prepDate, items: items, tasks: Object.assign({}, plan.tasks || {}) };
  }

  function removeTasks(plan, recipeId) {
    var tasks = {};
    Object.keys(plan.tasks || {}).forEach(function (k) {
      if (k.indexOf(recipeId + ':') !== 0) tasks[k] = plan.tasks[k];
    });
    return tasks;
  }

  function toggleRecipe(plan, recipe) {
    if (!plan || !recipe || !recipe.id) return plan;
    if (itemFor(plan, recipe.id)) {
      var kept = plan.items.filter(function (it) { return it.id !== recipe.id; });
      return { prepDate: plan.prepDate, items: kept, tasks: removeTasks(plan, recipe.id) };
    }
    var next = plan.items.concat([{
      id: recipe.id,
      day: 0,
      servings: clamp(Math.round(Number(recipe.servings) || 1), 1, MAX_SERVINGS)
    }]);
    return withItems(plan, next);
  }

  function removeRecipe(plan, id) {
    if (!plan) return plan;
    return {
      prepDate: plan.prepDate,
      items: plan.items.filter(function (it) { return it.id !== id; }),
      tasks: removeTasks(plan, id)
    };
  }

  function setDay(plan, id, day) {
    if (!plan) return plan;
    return withItems(plan, plan.items.map(function (it) {
      return it.id === id ? { id: it.id, day: clamp(Math.round(Number(day) || 0), 0, 6), servings: it.servings } : it;
    }));
  }

  function setServings(plan, id, servings) {
    if (!plan) return plan;
    return withItems(plan, plan.items.map(function (it) {
      return it.id === id ? { id: it.id, day: it.day, servings: clamp(Math.round(Number(servings) || 1), 1, MAX_SERVINGS) } : it;
    }));
  }

  function toggleTask(plan, key) {
    if (!plan || !key) return plan;
    var tasks = Object.assign({}, plan.tasks || {});
    tasks[key] = !tasks[key];
    return { prepDate: plan.prepDate, items: plan.items, tasks: tasks };
  }

  function reset(todayISO) {
    return normalise(null, todayISO);
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function clockOf(mins) {
    var m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60);
  }

  function durationLabel(mins) {
    var m = Math.max(0, Math.round(Number(mins) || 0));
    if (m < 60) return m + 'm';
    var h = Math.floor(m / 60);
    var rest = m % 60;
    return rest ? h + 'h ' + rest + 'm' : h + 'h';
  }

  function stepsFor(prep, time, servings) {
    return [
      { key: 'prep', label: 'Prep', detail: 'Chop, measure and set out', min: Math.max(0, Math.round(prep || 0)), done: false },
      { key: 'cook', label: 'Cook', detail: 'Follow the recipe', min: Math.max(0, Math.round(time || 0)), done: false },
      { key: 'portion', label: 'Portion', detail: 'Into ' + servings + ' container' + (servings === 1 ? '' : 's'), min: PORTION_MIN, done: false }
    ];
  }

  function build(plan, recipes) {
    var p = normalise(plan, plan && plan.prepDate ? plan.prepDate : new Date().toISOString().slice(0, 10));
    var dates = planDates(p.prepDate);
    var items = [];
    var week = dates.map(function (date, i) {
      return { date: date, index: i, label: DAY_LABELS[i], meals: [] };
    });
    p.items.forEach(function (it) {
      var r = recipeById(it.id, recipes);
      if (!r) return;
      var totalMin = Math.max(0, r.prep || 0) + Math.max(0, r.time || 0) + PORTION_MIN;
      var dayLabel = DAY_LABELS[it.day] || DAY_LABELS[0];
      var entry = {
        id: it.id, recipeId: it.id, name: r.name, slot: r.slot, slotLabel: r.slot ? r.slot.charAt(0).toUpperCase() + r.slot.slice(1) : '',
        day: it.day, dayLabel: dayLabel, date: dates[it.day], servings: it.servings,
        prepMin: Math.max(0, r.prep || 0), cookMin: Math.max(0, r.time || 0),
        totalMin: totalMin, kcal: r.kcal, protein: r.protein, cost: r.cost,
        ingredients: (r.ingredients || []).slice(), steps: null
      };
      items.push(entry);
      if (week[it.day]) week[it.day].meals.push({ id: r.id, name: r.name, slotLabel: entry.slotLabel, servings: it.servings });
    });
    items.sort(function (a, b) { return b.totalMin - a.totalMin || a.name.localeCompare(b.name); });
    var cursor = START_MIN;
    var timeline = items.map(function (entry) {
      entry.startMin = cursor;
      entry.endMin = cursor + entry.totalMin;
      entry.startLabel = clockOf(entry.startMin);
      entry.endLabel = clockOf(entry.endMin);
      cursor = entry.endMin;
      entry.steps = stepsFor(entry.prepMin, entry.cookMin, entry.servings).map(function (s) {
        var key = entry.id + ':' + s.key;
        return { key: key, label: s.label, detail: s.detail, min: s.min, done: !!p.tasks[key] };
      });
      return entry;
    });
    var totalTasks = 0, doneTasks = 0, portions = 0;
    var ingredientMap = {}, ingredientOrder = [];
    timeline.forEach(function (entry) {
      portions += entry.servings;
      entry.steps.forEach(function (s) {
        totalTasks++;
        if (s.done) doneTasks++;
      });
      entry.ingredients.forEach(function (name) {
        var key = name.toLowerCase();
        if (!ingredientMap[key]) {
          ingredientMap[key] = { name: name, uses: 0, recipes: [] };
          ingredientOrder.push(key);
        }
        ingredientMap[key].uses++;
        if (ingredientMap[key].recipes.indexOf(entry.name) === -1) ingredientMap[key].recipes.push(entry.name);
      });
    });
    var ingredients = ingredientOrder.map(function (k) { return ingredientMap[k]; })
      .sort(function (a, b) { return b.uses - a.uses || a.name.localeCompare(b.name); });
    return {
      prepDate: p.prepDate, dates: dates, items: items, timeline: timeline, week: week,
      ingredients: ingredients, totalMin: timeline.reduce(function (s, e) { return s + e.totalMin; }, 0),
      portions: portions, totalTasks: totalTasks, doneTasks: doneTasks,
      startMin: START_MIN, endMin: timeline.length ? timeline[timeline.length - 1].endMin : START_MIN,
      startLabel: clockOf(START_MIN), endLabel: clockOf(timeline.length ? timeline[timeline.length - 1].endMin : START_MIN)
    };
  }

  return {
    DAY_LABELS: DAY_LABELS, START_MIN: START_MIN, PORTION_MIN: PORTION_MIN, MAX_SERVINGS: MAX_SERVINGS,
    isoShift: isoShift, dayOfWeek: dayOfWeek, nextSunday: nextSunday, planDates: planDates,
    normalise: normalise, isSelected: isSelected, itemFor: itemFor,
    toggleRecipe: toggleRecipe, removeRecipe: removeRecipe, setDay: setDay, setServings: setServings,
    toggleTask: toggleTask, reset: reset, clockOf: clockOf, durationLabel: durationLabel, build: build
  };
});
