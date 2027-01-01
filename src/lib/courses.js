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

  function unmarkRead(read, id) {
    var next = Object.assign({}, read || {});
    delete next[id];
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

  function nextUnread(strand, read) {
    var list = (strand && strand.courses) || [];
    for (var i = 0; i < list.length; i++) if (!isRead(read, list[i].id)) return list[i];
    return null;
  }

  var STRAND_LABEL = {
    more: 'More', careers: 'Careers', thinking: 'Thinking', money: 'Money', food: 'Food',
    health: 'Health', comm: 'Communication', ideoglyph: 'Ideoglyph',
    'health-and-self-improvement': 'Health & self-improvement',
    'history-meaning': 'History & meaning',
    'maths-science-computing': 'Maths, science & computing',
    'money-and-risk': 'Money & risk',
    'people-and-society': 'People & society',
    'reading-roadmaps': 'Reading roadmaps',
    'wjec-as-languages': 'WJEC AS languages'
  };

  function strandLabel(raw) {
    var k = String(raw == null ? '' : raw).trim();
    if (!k) return 'More';
    var hit = STRAND_LABEL[k.toLowerCase()] || STRAND_LABEL[strandKey(k)];
    if (hit) return hit;
    return k.replace(/[-_]+/g, ' ').replace(/\b(and)\b/gi, '&').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function strandKey(raw) {
    return String(raw == null ? 'more' : raw).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'more';
  }

  function normQuiz(q) {
    if (!q) return { q: '', options: [], answer: 0 };
    var ans = q.answer != null ? q.answer : (q.a != null ? q.a : 0);
    return { q: q.q || '', options: (q.options || []).slice(), answer: Number(ans) || 0 };
  }

  /* The canon arrives in two shapes: seed strands { id, name, courses: [{ id, title, body, quiz }] }
     and course files { id, strand, title, blurb, lessons: [{ title, body, quiz }] }.
     normalise() folds both into one list of strands whose courses carry lessons. */
  function normalise(canon) {
    var out = [], byId = {};
    function ensure(id, name, blurb) {
      if (!byId[id]) {
        byId[id] = { id: id, name: name, blurb: blurb || '', courses: [] };
        out.push(byId[id]);
      } else if (!byId[id].blurb && blurb) byId[id].blurb = blurb;
      return byId[id];
    }
    function lesson(l) {
      return { title: (l && l.title) || '', body: (l && l.body) || '', quiz: normQuiz(l && l.quiz) };
    }
    (canon || []).forEach(function (item) {
      if (!item) return;
      if (Array.isArray(item.courses)) {
        var st = ensure(item.id, item.name || strandLabel(item.id), item.blurb || '');
        item.courses.forEach(function (c) {
          if (!c || !c.id) return;
          var les = Array.isArray(c.lessons) && c.lessons.length ? c.lessons : [{ title: c.title, body: c.body || '', quiz: c.quiz }];
          st.courses.push({ id: c.id, title: c.title || '', blurb: c.blurb || '', strandId: st.id, lessons: les.map(lesson) });
        });
      } else if (Array.isArray(item.lessons) && item.id) {
        var sid = strandKey(item.strand);
        var st2 = ensure(sid, strandLabel(item.strand), '');
        st2.courses.push({ id: item.id, title: item.title || '', blurb: item.blurb || '', strandId: sid, lessons: item.lessons.map(lesson) });
      }
    });
    return out;
  }

  function courseLessons(course) {
    if (!course) return [];
    if (Array.isArray(course.lessons) && course.lessons.length) return course.lessons;
    return [{ title: course.title || '', body: course.body || '', quiz: normQuiz(course.quiz) }];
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

  return { isRead: isRead, markRead: markRead, unmarkRead: unmarkRead, strandProgress: strandProgress, totals: totals,
    findStrand: findStrand, findCourse: findCourse, nextUnread: nextUnread,
    normalise: normalise, courseLessons: courseLessons, strandLabel: strandLabel, validate: validate };
});