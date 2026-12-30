/*
 * Deterministic sample food log for the Dayward prototype (Tue 29 Dec 2026).
 * Generated, not real: labelled "sample" wherever it is shown. No network.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardFoodData = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return {
    nowMin: 15 * 60 + 10,
    entries: [
      { id: 'porridge', time: '07:40', name: 'Porridge + whey', g: 34, note: '40 g oats · 1 scoop', on: true },
      { id: 'yoghurt', time: '10:15', name: 'Greek yoghurt', g: 18, note: '200 g · honey', on: true },
      { id: 'wrap', time: '12:50', name: 'Chicken wrap', g: 42, note: '150 g chicken', on: true },
      { id: 'salmon', time: '19:30', name: 'Salmon + rice', g: 46, note: 'planned · 180 g fillet', on: false }
    ],
    SAMPLE_NOTE: 'Sample food log · deterministic prototype dataset'
  };
});
