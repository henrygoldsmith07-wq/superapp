/*
 * Leftovers module — what is in the fridge after cooking: the cooked date,
 * the use-by date, which one to eat first (soonest use-by), and marking
 * each one eaten or discarded. Pure logic; the list lives in
 * state.leftovers in dayward.v1.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardLeftovers = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var KEEP_DAYS = 3;   /* cooked on day 0 -> eat by the end of day 3 */
  var SOON_DAYS = 1;   /* a day or less left = eat soon */
  var MAX_ITEMS = 60;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoOk(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v); }

  function isoAdd(iso, days) {
    var p = String(iso || '').split('-');
    var t = Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1);
    var d = new Date(t + (Number(days) || 0) * 86400000);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }

  /* whole days from a to b (positive when b is later) */
  function dayDiff(a, b) {
    var pa = String(a || '').split('-'), pb = String(b || '').split('-');
    var ta = Date.UTC(+pa[0], (+pa[1] || 1) - 1, +pa[2] || 1);
    var tb = Date.UTC(+pb[0], (+pb[1] || 1) - 1, +pb[2] || 1);
    return Math.round((tb - ta) / 86400000);
  }

  function slug(name) {
    return String(name || 'leftover').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28) || 'leftover';
  }

  function cleanId(v) { return String(v == null ? '' : v).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48); }

  function clampInt(v, lo, hi, fallback) {
    var n = Number(v);
    if (!isFinite(n)) return fallback;
    return Math.max(lo, Math.min(hi, Math.round(n)));
  }

  /* One entry per cooked meal. Rows are re-built so callers never share objects. */
  function normalise(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [], seen = {};
    raw.forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      var name = String(r.name || '').trim().slice(0, 80);
      var cookedOn = String(r.cookedOn || '').slice(0, 10);
      if (!name || !isoOk(cookedOn)) return;
      var status = r.status === 'eaten' || r.status === 'discarded' ? r.status : 'active';
      var base = cleanId(r.id) || (slug(name) + '-' + cookedOn.replace(/-/g, ''));
      var id = base, n = 2;
      while (seen[id]) { id = base + '-' + n; n++; }
      seen[id] = true;
      out.push({
        id: id,
        name: name,
        recipeId: r.recipeId ? String(r.recipeId).slice(0, 40) : '',
        cookedOn: cookedOn,
        useBy: isoOk(String(r.useBy || '')) ? String(r.useBy) : isoAdd(cookedOn, KEEP_DAYS),
        portions: clampInt(r.portions, 1, 12, 1),
        kcal: clampInt(r.kcal, 0, 5000, 0),
        protein: clampInt(r.protein, 0, 500, 0),
        status: status,
        doneOn: status === 'active' ? '' : String(r.doneOn || '').slice(0, 10)
      });
    });
    return out.slice(0, MAX_ITEMS);
  }

  /* Cooked today (or on item.cookedOn) -> a fridge row. Cooking the same meal
     again on the same day adds a portion instead of a second row. */
  function add(list, item, today) {
    var out = normalise(list);
    item = item || {};
    var name = String(item.name || '').trim().slice(0, 80);
    var cookedOn = String(item.cookedOn || today || '').slice(0, 10);
    if (!name || !isoOk(cookedOn)) return out;
    var keep = clampInt(item.keepDays, 0, 14, KEEP_DAYS);
    var useBy = isoOk(String(item.useBy || '')) ? String(item.useBy) : isoAdd(cookedOn, keep);
    for (var i = 0; i < out.length; i++) {
      var x = out[i];
      if (x.status === 'active' && x.cookedOn === cookedOn && x.name.toLowerCase() === name.toLowerCase()) {
        x.portions = clampInt(x.portions + 1, 1, 12, 1);
        if (useBy < x.useBy) x.useBy = useBy;
        return out;
      }
    }
    out.unshift({
      id: slug(name) + '-' + cookedOn.replace(/-/g, ''),
      name: name,
      recipeId: item.recipeId ? String(item.recipeId).slice(0, 40) : '',
      cookedOn: cookedOn,
      useBy: useBy,
      portions: 1,
      kcal: clampInt(item.kcal, 0, 5000, 0),
      protein: clampInt(item.protein, 0, 500, 0),
      status: 'active',
      doneOn: ''
    });
    /* a second meal with the same slug on the same day gets a numbered id */
    if (out.length > 1 && out[1].id === out[0].id) out[0].id = out[0].id + '-2';
    return normalise(out);
  }

  /* Build a fridge row from a planned meal (DaywardFood.planFor().meals[i]). */
  function fromMeal(meal, today) {
    if (!meal) return null;
    return {
      name: meal.name,
      recipeId: meal.id || '',
      cookedOn: today,
      useBy: isoAdd(today, KEEP_DAYS),
      kcal: clampInt(meal.kcal, 0, 5000, 0),
      protein: clampInt(meal.protein, 0, 500, 0)
    };
  }

  function daysLeft(useBy, today) { return dayDiff(today, useBy); }

  function urgency(item, today) {
    var d = daysLeft(item && item.useBy, today);
    if (d < 0) return 'overdue';
    if (d === 0) return 'today';
    if (d <= SOON_DAYS) return 'soon';
    return 'ok';
  }

  function label(item, today) {
    var d = daysLeft(item && item.useBy, today);
    if (d < 0) return 'Overdue by ' + Math.abs(d) + (Math.abs(d) === 1 ? ' day' : ' days');
    if (d === 0) return 'Use today';
    if (d === 1) return '1 day left';
    return d + ' days left';
  }

  function active(list) {
    return normalise(list).filter(function (x) { return x.status === 'active'; });
  }

  /* Eat-first order: soonest use-by first, then the one cooked longest ago, then name. */
  function eatFirst(list, today) {
    return active(list).sort(function (a, b) {
      if (a.useBy !== b.useBy) return a.useBy < b.useBy ? -1 : 1;
      if (a.cookedOn !== b.cookedOn) return a.cookedOn < b.cookedOn ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }

  function nextUp(list, today) {
    var q = eatFirst(list, today);
    return q.length ? q[0] : null;
  }

  function finish(list, id, how, today) {
    var out = normalise(list), changed = false;
    out.forEach(function (x) {
      if (x.id === id && x.status === 'active') {
        x.status = how;
        x.doneOn = isoOk(String(today || '')) ? today : '';
        changed = true;
      }
    });
    return { list: out, changed: changed };
  }

  function markEaten(list, id, today) { return finish(list, id, 'eaten', today).list; }
  function markDiscarded(list, id, today) { return finish(list, id, 'discarded', today).list; }

  function summary(list, today) {
    var s = { active: 0, overdue: 0, today: 0, soon: 0, ok: 0, eaten: 0, discarded: 0, portions: 0 };
    normalise(list).forEach(function (x) {
      if (x.status === 'eaten') { s.eaten++; return; }
      if (x.status === 'discarded') { s.discarded++; return; }
      s.active++;
      s.portions += x.portions;
      var u = urgency(x, today);
      if (u === 'overdue') s.overdue++;
      else if (u === 'today') s.today++;
      else if (u === 'soon') s.soon++;
      else s.ok++;
    });
    return s;
  }

  return {
    KEEP_DAYS: KEEP_DAYS, MAX_ITEMS: MAX_ITEMS,
    isoAdd: isoAdd, dayDiff: dayDiff, normalise: normalise, add: add, fromMeal: fromMeal,
    daysLeft: daysLeft, urgency: urgency, label: label, active: active,
    eatFirst: eatFirst, nextUp: nextUp, markEaten: markEaten, markDiscarded: markDiscarded,
    summary: summary
  };
});
