/*
 * Dayward - Courses: reads the Learning Canon (window.CANON, one entry per
 * strand) and tracks how many courses in each strand have been read.
 * Pure UMD helpers; the app passes window.CANON in.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardCourses = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function isRead(read, id) { return !!(read && read[id]); }

  function markRead(read, id, date) {
    var next = Object.assign({}, read || {});
    next[id] = date || true;
    return next;
  }

  function strandProgress(strand, read) {
    var list = (strand && strand.courses) || [];
    var done = list.filter(function (c) { return isRead(read, c.id); }).length;
    return { read: done, total: list.length, pct: list.length ? Math.round(done / list.length * 100) : 0 };
  }

  function totals(strands, read) {
    var r = 0, t = 0;
    (strands || []).forEach(function (s) {
      var p = strandProgress(s, read);
      r += p.read; t += p.total;
    });
    return { read: r, total: t, pct: t ? Math.round(r / t * 100) : 0 };
  }

  function findStrand(strands, id) {
    var list = strands || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function findCourse(strands, id) {
    var list = strands || [];
    for (var i = 0; i < list.length; i++) {
      var cs = list[i].courses || [];
      for (var j = 0; j < cs.length; j++) if (cs[j].id === id) return { strand: list[i], course: cs[j] };
    }
    return null;
  }

  function validate(strands) {
    var problems = [], seen = {};
    (strands || []).forEach(function (s, si) {
      if (!s || !s.id || !s.name) problems.push('strand ' + si + ' missing id/name');
      var cs = (s && s.courses) || [];
      if (!cs.length) problems.push('strand ' + (s && s.id) + ' has no courses');
      cs.forEach(function (c) {
        if (!c.id || !c.title || !c.body) problems.push('course missing id/title/body in ' + (s && s.id));
        if (seen[c.id]) problems.push('duplicate course id ' + c.id);
        seen[c.id] = 1;
        if (!c.quiz || !c.quiz.q || !Array.isArray(c.quiz.options) || c.quiz.options.length !== 3) problems.push('course ' + c.id + ' quiz must have 3 options');
        else if (!(c.quiz.answer >= 0 && c.quiz.answer < 3)) problems.push('course ' + c.id + ' quiz answer out of range');
      });
    });
    return problems;
  }

  return { isRead: isRead, markRead: markRead, strandProgress: strandProgress, totals: totals,
    findStrand: findStrand, findCourse: findCourse, validate: validate };
});