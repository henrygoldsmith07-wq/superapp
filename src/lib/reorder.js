/*
 * Reorder helpers for list UIs: habit drag-reorder plus keyboard Move up / Move down.
 * Pure array functions; never mutates the input list.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardReorder = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function move(list, from, to) {
    if (!Array.isArray(list)) return [];
    var out = list.slice();
    var n = out.length;
    from = Math.trunc(Number(from));
    to = Math.trunc(Number(to));
    if (!isFinite(from) || !isFinite(to) || n < 2) return out;
    if (from < 0 || from >= n) return out;
    if (to < 0) to = 0;
    if (to >= n) to = n - 1;
    if (from === to) return out;
    out.splice(to, 0, out.splice(from, 1)[0]);
    return out;
  }

  function moveBy(list, index, delta) {
    if (!Array.isArray(list)) return [];
    index = Math.trunc(Number(index));
    delta = Math.trunc(Number(delta));
    if (!isFinite(index) || !isFinite(delta)) return list.slice();
    return move(list, index, index + delta);
  }

  function moveUp(list, index) { return moveBy(list, index, -1); }
  function moveDown(list, index) { return moveBy(list, index, 1); }

  function indexById(list, id) {
    if (!Array.isArray(list)) return -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return i;
    }
    return -1;
  }

  function moveIdBy(list, id, delta) {
    if (!Array.isArray(list)) return [];
    var i = indexById(list, id);
    if (i < 0) return list.slice();
    return moveBy(list, i, delta);
  }

  return {
    move: move,
    moveBy: moveBy,
    moveUp: moveUp,
    moveDown: moveDown,
    indexById: indexById,
    moveIdBy: moveIdBy
  };
});
