/*
 * Maxx 2027 — Henry's checklist (x.com/justdinesh1r/status/2138768411337302347) as a one-tap habit pack.
 * Each item keeps the post's own heading and cadence; days is the weekly target the habit model uses.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardHabitPacks = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CADENCE_DAYS = { daily: 7, nightly: 7, routine: 7, weekly: 1, never: 7, avoid: 7, limit: 7 };

  var MAXX_2027 = {
    id: 'maxx-2027',
    name: 'Maxx 2027',
    groups: [
      { heading: 'Skin', icon: 'i-sun', items: [
        { name: 'Simple skincare routine', cadence: 'daily' },
        { name: 'SPF 30-50 every morning', cadence: 'daily' },
        { name: 'Moisturise', cadence: 'daily' },
        { name: 'Clean face before bed', cadence: 'daily' },
        { name: 'Exfoliate', cadence: 'weekly' },
        { name: 'Hands off spots', cadence: 'never' },
      ] },
      { heading: 'Hair', icon: 'i-sun', items: [
        { name: 'Trim', cadence: 'weekly' },
        { name: 'Clean scalp', cadence: 'daily' },
        { name: 'No heat styling', cadence: 'avoid' },
      ] },
      { heading: 'Face', icon: 'i-sun', items: [
        { name: 'Clean facial hair', cadence: 'daily' },
        { name: 'Tidy eyebrows', cadence: 'weekly' },
        { name: 'Lip care', cadence: 'weekly' },
        { name: 'Grooming routine', cadence: 'routine' },
      ] },
      { heading: 'Teeth and hygiene', icon: 'i-supps', items: [
        { name: 'Brush teeth twice', cadence: 'daily' },
        { name: 'Floss', cadence: 'daily' },
        { name: 'Clean tongue', cadence: 'daily' },
        { name: 'Fresh breath', cadence: 'daily' },
        { name: 'Clean clothes', cadence: 'daily' },
      ] },
      { heading: 'Body', icon: 'i-move', items: [
        { name: 'Lift weights', cadence: 'daily' },
        { name: 'Walk 10k steps', cadence: 'daily' },
        { name: 'Protein', cadence: 'daily' },
        { name: 'Hydration', cadence: 'daily' },
        { name: 'Posture', cadence: 'daily' },
        { name: 'Sleep 7-9 hours', cadence: 'nightly' },
      ] },
      { heading: 'Style', icon: 'i-spark', items: [
        { name: 'Clothes that fit', cadence: 'weekly' },
        { name: 'Wardrobe of basics', cadence: 'weekly' },
        { name: 'Colours that suit your skin', cadence: 'weekly' },
        { name: 'Clean shoes', cadence: 'weekly' },
        { name: 'Skip the trend', cadence: 'never' },
      ] },
      { heading: 'Lifestyle', icon: 'i-sun', items: [
        { name: 'Sunlight', cadence: 'daily' },
        { name: 'Whole foods', cadence: 'daily' },
        { name: 'Limit alcohol', cadence: 'limit' },
        { name: 'No smoking', cadence: 'limit' },
        { name: 'Manage stress', cadence: 'daily' },
        { name: 'Stay active', cadence: 'daily' },
        { name: 'Consistent, not obsessive', cadence: 'daily' },
      ] },
    ],
  };

  var PACKS = [MAXX_2027];

  function items(pack) {
    var out = [];
    if (!pack || !pack.groups) return out;
    pack.groups.forEach(function (g) {
      g.items.forEach(function (it) {
        out.push({ name: it.name, cadence: it.cadence, group: g.heading, icon: g.icon, days: CADENCE_DAYS[it.cadence] || 7 });
      });
    });
    return out;
  }

  function byId(id) {
    return PACKS.filter(function (p) { return p.id === id; })[0] || null;
  }

  function count(pack) {
    return items(pack).length;
  }

  return { PACKS: PACKS, items: items, byId: byId, count: count, CADENCE_DAYS: CADENCE_DAYS };
});
