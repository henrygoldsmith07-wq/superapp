/*
 * Dayward — Teacher mode: quiz first, then the why.
 * Pulls real questions out of the Learning Canon (window.CANON): either a
 * strand of courses with a quiz, or a strand of courses with lessons inside.
 * The pure helpers pick a deterministic daily set, mark an answer and score
 * the run, so the app and the node tests share one implementation.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardTeacher = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function quizOf(o) {
    if (!o || !o.quiz) return null;
    var q = o.quiz.q != null ? o.quiz.q : o.quiz.question;
    var opts = o.quiz.options;
    var ans = o.quiz.answer != null ? o.quiz.answer : o.quiz.a;
    if (!q || !Array.isArray(opts) || opts.length !== 3) return null;
    if (typeof ans !== 'number' || ans < 0 || ans > 2) return null;
    return { question: String(q), options: opts.slice(), answer: ans };
  }

  /* Flatten the Learning Canon into quiz items: one question, three options
     and the idea that explains the answer. Both canon shapes are handled:
     strand.courses[].quiz and strand.courses[].lessons[].quiz. */
  function extract(canon) {
    var out = [], seen = {};
    (canon || []).forEach(function (strand) {
      if (!strand || typeof strand !== 'object') return;
      var strandName = strand.field || strand.name || strand.title || strand.strand || '';
      function add(o, titleFallback) {
        var z = quizOf(o);
        if (!z) return;
        var id = String(o.id || (strandName + '-' + out.length));
        if (seen[id]) return;
        seen[id] = 1;
        out.push({
          id: id, strand: strandName, title: String(o.title || titleFallback || ''),
          body: String(o.body || ''), question: z.question,
          options: z.options, answer: z.answer
        });
      }
      if (Array.isArray(strand.courses)) {
        strand.courses.forEach(function (c) {
          if (Array.isArray(c.lessons)) c.lessons.forEach(function (l) { add(l, c.title); });
          else add(c, '');
        });
      }
      if (Array.isArray(strand.lessons)) {
        strand.lessons.forEach(function (l) { add(l, strand.title); });
      }
    });
    return out;
  }

  function validate(list) {
    var problems = [], seen = {};
    (list || []).forEach(function (it) {
      if (!it || !it.id) { problems.push('item missing id'); return; }
      if (seen[it.id]) problems.push('duplicate id ' + it.id);
      seen[it.id] = 1;
      if (!it.question) problems.push('missing question in ' + it.id);
      if (!it.body) problems.push('missing explanation in ' + it.id);
      if (!Array.isArray(it.options) || it.options.length !== 3) problems.push('needs 3 options in ' + it.id);
      else if (!(it.answer >= 0 && it.answer < 3)) problems.push('answer out of range in ' + it.id);
    });
    return problems;
  }

  /* A deterministic daily set, spread across strands so one run does not
     come from a single subject. Salt changes the draw for another run. */
  function pick(list, today, count, salt) {
    var n = Math.max(1, count || 4);
    var pool = (list || []).slice();
    var r = rng(hashStr(String(today || '') + ':' + (salt || 0)));
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    var out = [], used = {};
    for (var k = 0; k < pool.length && out.length < n; k++) {
      if (!used[pool[k].strand]) { used[pool[k].strand] = 1; out.push(pool[k]); }
    }
    for (var m = 0; m < pool.length && out.length < n; m++) {
      if (out.indexOf(pool[m]) === -1) out.push(pool[m]);
    }
    return out;
  }

  function grade(item, pickIdx) {
    return { correct: pickIdx === item.answer, picked: pickIdx, answer: item.answer };
  }

  function score(items, picks) {
    var answered = 0, correct = 0;
    (items || []).forEach(function (it) {
      if (picks && picks[it.id] != null) {
        answered += 1;
        if (picks[it.id] === it.answer) correct += 1;
      }
    });
    var total = (items || []).length;
    return { answered: answered, correct: correct, total: total, pct: total ? Math.round(correct / total * 100) : 0 };
  }

  return { extract: extract, validate: validate, pick: pick, grade: grade, score: score };
});
