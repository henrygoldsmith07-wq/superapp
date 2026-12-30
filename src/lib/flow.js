/*
 * Flow — dictation cleanup for Dayward. Pure functions, no DOM, no deps.
 * clean(text, {strictness:'off'|'light'|'full', vocabulary:[...]})
 * parseCommand(text) -> {kind:'task'|'water'|'mood'|null, ...}
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardFlow = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var NUM_ONE = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
  var NUM_TEN = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  var NUM_BIG = { hundred: 100, thousand: 1000 };
  var FILLERS_LIGHT = ['um', 'uh', 'erm', 'uhm', 'hmm', 'er'];
  var FILLERS_FULL = FILLERS_LIGHT.concat(['like', 'you know', 'i mean', 'basically', 'actually', 'literally', 'sort of', 'kind of']);

  function normSpace(s) {
    return String(s).replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function spokenPunctuation(s) {
    s = s.replace(/\bnew\s+paragraph\b/gi, '\n\n');
    s = s.replace(/\bnew\s+line\b/gi, '\n');
    s = s.replace(/\bfull\s+stop\b/gi, '.');
    s = s.replace(/\bcomma\b/gi, ',');
    s = s.replace(/\bquestion\s+mark\b/gi, '?');
    s = s.replace(/\bexclamation\s+mark\b/gi, '!');
    return s;
  }

  function escRe(s) { return String(s).replace(/[.*+?^$()|[\]\\{}]/g, '\\$&'); }

  function stripFillers(s, list) {
    for (var k = 0; k < list.length; k++) {
      var phrase = escRe(list[k]).replace(/\s+/g, '\\s+');
      var re = new RegExp('(^|[\\s,;:])(?:' + phrase + ')(?=[\\s,.;:!?]|$)', 'gi');
      var prev;
      do { prev = s; s = s.replace(re, '$1'); } while (s !== prev);
    }
    return s.replace(/\s+([,.;:!?])/g, '$1');
  }

  function collapseRepeats(s) {
    var prev;
    do {
      prev = s;
      s = s.replace(/\b([A-Za-z']+)(\s+\1\b)+/gi, '$1');
      s = s.replace(/\b((?:[A-Za-z']+\s+){1,2}[A-Za-z']+)(?:\s+\1\b)+/gi, '$1');
    } while (s !== prev);
    return s;
  }

  function numberInfo(token) {
    var t = String(token).toLowerCase();
    if (Object.prototype.hasOwnProperty.call(NUM_ONE, t)) return { v: NUM_ONE[t], kind: 'one' };
    if (Object.prototype.hasOwnProperty.call(NUM_TEN, t)) return { v: NUM_TEN[t], kind: 'ten' };
    if (Object.prototype.hasOwnProperty.call(NUM_BIG, t)) return { v: NUM_BIG[t], kind: 'big' };
    return null;
  }

  function wordsToNumbers(text) {
    var words = text.split(/( +)/);
    var out = [];
    var i = 0;
    while (i < words.length) {
      if (i % 2 === 1) { out.push(words[i]); i++; continue; }
      var m0 = words[i].match(/^([A-Za-z]+)([^A-Za-z]*)$/);
      if (!m0 || !numberInfo(m0[1])) { out.push(words[i]); i++; continue; }
      var total = 0, current = 0, used = 0, j = i, tail = '';
      while (j < words.length) {
        var wm = words[j].match(/^([A-Za-z]+)([^A-Za-z]*)$/);
        if (!wm) break;
        var info = numberInfo(wm[1]);
        if (!info) {
          var nextWord = (j + 2 < words.length) ? words[j + 2].match(/^([A-Za-z]+)/) : null;
          if (wm[1].toLowerCase() === 'and' && used > 0 && nextWord && numberInfo(nextWord[1])) { j += 2; continue; }
          break;
        }
        if (info.kind === 'one' || info.kind === 'ten') current += info.v;
        else if (info.v === 100) current = (current || 1) * 100;
        else { total += (current || 1) * 1000; current = 0; }
        used++;
        tail = wm[2] || '';
        j += 2;
      }
      out.push(String(total + current) + tail);
      i = j - 1;
    }
    return out.join('');
  }

  function applyVocab(s, vocab) {
    (vocab || []).forEach(function (term) {
      var t = String(term == null ? '' : term).trim();
      if (!t) return;
      var re = new RegExp('\\b' + escRe(t).replace(/\s+/g, '\\s+') + '\\b', 'gi');
      s = s.replace(re, function () { return t; });
    });
    return s;
  }

  function capitalise(s) {
    s = s.replace(/(^|[.!?]\s+|\n+)([a-z])/g, function (m, p, c) { return p + c.toUpperCase(); });
    s = s.replace(/([.!?] ?)([a-z])/g, function (m, p, c) { return p + c.toUpperCase(); });
    s = s.replace(/\bi'(m|ve|ll|d)\b/g, function (m, t) { return "I'" + t; });
    s = s.replace(/\bi\b/g, 'I');
    return s;
  }

  function clean(text, opts) {
    opts = opts || {};
    var strictness = opts.strictness || 'full';
    var s = String(text == null ? '' : text);
    if (strictness === 'off') return normSpace(s);
    s = spokenPunctuation(s);
    s = stripFillers(s, strictness === 'light' ? FILLERS_LIGHT : FILLERS_FULL);
    s = collapseRepeats(s);
    s = wordsToNumbers(s);
    s = applyVocab(s, opts.vocabulary);
    s = normSpace(s);
    s = capitalise(s);
    s = normSpace(s);
    s = s.replace(/\s+([,.;:!?])/g, '$1');
    s = s.replace(/([.!?,;:])\1+/g, '$1');
    return s;
  }

  function moodFromScore(score) {
    var sc = Math.max(0, Math.min(10, Math.round(Number(score) || 0)));
    if (sc <= 2) return 'foggy';
    if (sc <= 4) return 'flat';
    if (sc <= 6) return 'steady';
    if (sc <= 8) return 'bright';
    return 'wired';
  }

  function parseCommand(text) {
    var s = normSpace(String(text == null ? '' : text));
    var m;
    m = s.match(/^(?:new|add)\s+(?:task|todo)\s*[:,]?\s+(.+)$/i);
    if (m) return { kind: 'task', text: m[1].charAt(0).toUpperCase() + m[1].slice(1) };
    m = s.match(/^(?:log|add|drank|i\s+drank)\s+(?:water\s+)?(\d{1,5})\s*(?:ml|millilit(?:re|er)s?)?\s*(?:of\s+)?(?:water)?$/i);
    if (m && /^[^\d]*(?:log|add|drank)\s+(?:water\s+)?\d/i.test(s)) {
      var ml = Math.max(1, Math.min(5000, parseInt(m[1], 10)));
      return { kind: 'water', ml: ml };
    }
    m = s.match(/^mood\s+(?:at\s+|is\s+)?(\d{1,2})(?:\s*(?:\/|out\s+of)\s*10)?$/i);
    if (m) {
      var score = Math.max(0, Math.min(10, parseInt(m[1], 10)));
      return { kind: 'mood', score: score, mood: moodFromScore(score) };
    }
    return { kind: null };
  }

  return {
    clean: clean,
    parseCommand: parseCommand,
    moodFromScore: moodFromScore,
    wordsToNumbers: wordsToNumbers,
    FILLERS_LIGHT: FILLERS_LIGHT,
    FILLERS_FULL: FILLERS_FULL
  };
});
