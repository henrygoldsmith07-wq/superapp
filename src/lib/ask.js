/*
 * Dayward — "Ask Dayward": a tiny local router, no network and no model.
 * Keywords in, a plain sentence out, built from the same numbers the screens show.
 * Anything it can't place gets an honest "Ask me anything" fallback: the closest
 * metric it CAN read, example questions, and the boundary of what it can't do.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardAsk = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SUGGESTIONS = [
    { id: 'sleep', label: "How's my sleep?", q: "How's my sleep this week?" },
    { id: 'screen', label: 'Screens left?', q: 'How much screen time is left today?' },
    { id: 'mood', label: 'Mood this week?', q: 'How was my mood this week?' },
    { id: 'move', label: 'Move this week?', q: 'How is Move going this week?' }
  ];

  var TOPIC_INFO = {
    sleep: { id: 'sleep', label: 'Sleep', chip: "How's my sleep?", route: 'Sleep', q: "How's my sleep this week?" },
    screen: { id: 'screen', label: 'Screen', chip: 'Screens left?', route: 'Screen', q: 'How much screen time is left today?' },
    mood: { id: 'mood', label: 'Mood', chip: 'Mood this week?', route: 'Mood', q: 'How was my mood this week?' },
    move: { id: 'move', label: 'Move', chip: 'Move this week?', route: 'Move', q: 'How is Move going this week?' },
    supps: { id: 'supps', label: 'Supps', chip: 'Supps today?', route: 'Supps', q: 'Did I take my supps?' },
    week: { id: 'week', label: 'Week', chip: 'My week?', route: 'Week', q: 'How is my week going?' },
    plan: { id: 'plan', label: 'Today', chip: 'What now?', route: 'Today', q: 'What should I do now?' }
  };

  var BOUNDARY = 'Boundary: local coach \u2014 it reads only what Dayward logs on this phone. It can\u2019t browse the web, hold a general chat or give medical advice.';
  var BOUNDARY_SHORT = 'Reads only what Dayward logs on this phone \u00b7 no web, no general chat, no advice.';
  var EMPTY_TEXT = 'Ask me anything about today \u2014 I read Sleep, Screen, Mood, Move, Supps and your Week from this device.';

  var LOW_CONFIDENCE = 0.35;
  var CONFIDENT = 0.8;

  var STOP = ['a', 'an', 'the', 'is', 'are', 'was', 'were', 'am', 'do', 'does', 'did', 'i', 'my', 'me', 'you', 'your',
    'to', 'of', 'in', 'on', 'at', 'for', 'and', 'or', 'it', 'this', 'that', 'these', 'those', 'what', 'how', 'why',
    'when', 'where', 'who', 'which', 'can', 'could', 'should', 'would', 'will', 'have', 'has', 'had', 'get', 'got',
    'about', 'with', 'from', 'be', 'been', 'being', 'not', 'so', 'if', 'then', 'there', 'here', 'up', 'out', 'just',
    'some', 'any', 'much', 'many', 'please', 'tell', 'going', 'was', 'were'];

  function fmtMin(mins) {
    var m = Math.max(0, Math.round(mins));
    var h = Math.floor(m / 60), r = m % 60;
    return h ? h + 'h ' + String(r).padStart(2, '0') + 'm' : r + 'm';
  }
  function fmtKg(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function normalise(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/\u2019/g, "'").replace(/\s+/g, ' ').trim();
  }

  var INTENTS = [
    { id: 'supps', words: ['supp', 'vitamin', 'capsule', 'creatine', 'magnesium', 'omega', 'd3', 'stack', 'pill'] },
    { id: 'sleep', words: ['sleep', 'slept', 'bed', 'tired', 'rest', 'night', 'wake'] },
    { id: 'screen', words: ['screen', 'phone', 'scroll', 'time left', 'left', 'cap'] },
    { id: 'move', words: ['move', 'train', 'gym', 'workout', 'lift', 'exercise', 'session', 'volume', 'kg', 'walk', 'steps'] },
    { id: 'mood', words: ['mood', 'feel', 'happy', 'wired', 'bright', 'steady', 'foggy', 'flat'] },
    { id: 'week', words: ['week', 'summary', 'overview', 'progress', 'doing'] },
    { id: 'plan', words: ['now', 'next', 'plan', 'today', 'should i', 'what do i'] }
  ];

  function replySupps(ctx) {
    var s = ctx.supps;
    var left = s.total - s.taken;
    var line = left === 0
      ? 'All ' + s.total + ' taken today.'
      : s.taken + ' of ' + s.total + ' taken today \u2014 ' + (s.missing.length ? s.missing.join(' and ') + (s.missing.length > 1 ? ' are' : ' is') + ' still open.' : '');
    return line + ' Full stack on ' + s.fullDays + ' of ' + s.days + ' days this week.';
  }

  function replySleep(ctx) {
    var s = ctx.sleep;
    return 'Sleep averaged ' + fmtMin(s.avg) + ' a night this week \u2014 ' + s.nights7 + ' of 7 nights at 7h+, ' + s.score + ' sleep score. Last night ' + fmtMin(s.today) + '; tonight\u2019s plan ' + s.bed + ' \u2192 ' + s.wake + '.';
  }

  function replyScreen(ctx) {
    var s = ctx.screen;
    var cap = s.cap % 60 === 0 ? (s.cap / 60) + 'h' : fmtMin(s.cap);
    var today = fmtMin(s.today);
    var gap = Math.abs(s.left);
    var line = s.left >= 0
      ? today + ' on screens today \u2014 ' + fmtMin(s.left) + ' left of your ' + cap + ' cap.'
      : today + ' on screens today \u2014 ' + fmtMin(gap) + ' over your ' + cap + ' cap.';
    return line + ' This week: ' + fmtMin(s.avg) + ' a day, ' + s.under + ' of 7 days under ' + cap + '.';
  }

  function replyMove(ctx) {
    var m = ctx.move;
    var today = m.done
      ? 'Today\u2019s ' + m.todayTitle + ' is done \u2014 ' + fmtKg(m.todayVolume) + ' kg.'
      : 'Today: ' + m.todayTitle + ' \u2014 ' + m.exercises + ' exercise' + (m.exercises === 1 ? '' : 's') + ', ' + fmtKg(m.todayVolume) + ' kg to go.';
    return m.sessions + ' session' + (m.sessions === 1 ? '' : 's') + ' and ' + fmtKg(m.volume) + ' kg this week. ' + today;
  }

  function replyMood(ctx) {
    var m = ctx.mood;
    var d = m.delta;
    var move = Math.abs(d) < 0.05 ? 'level with last week' : (d > 0 ? 'up ' + d.toFixed(1) : 'down ' + Math.abs(d).toFixed(1)) + ' on last week';
    return 'Mood averaged ' + m.weekAvg.toFixed(1) + ' this week \u2014 ' + move + '. Today you\u2019re ' + m.label + ': ' + m.readout;
  }

  function replyWeek(ctx) {
    return 'This week: ' + ctx.week.sessions + ' sessions \u00b7 ' + fmtMin(ctx.sleep.avg) + ' sleep \u00b7 ' + fmtMin(ctx.screen.avg) + ' screen a day \u00b7 full stack ' + ctx.week.fullDays + ' of 7 \u00b7 mood ' + ctx.week.mood.toFixed(1) + '.';
  }

  function replyPlan(ctx) {
    return 'You\u2019re ' + ctx.mood.label + ' today: ' + ctx.mood.readout + ' Next up: ' + ctx.move.todayTitle + ' \u2014 ' + ctx.move.exercises + ' exercise' + (ctx.move.exercises === 1 ? '' : 's') + ' on Move.';
  }

  function replyGreeting() {
    return 'Hi \u2014 I read your Dayward data. Ask about sleep, screens, mood, Move or Supps.';
  }

  var REPLIES = {
    supps: replySupps, sleep: replySleep, screen: replyScreen, move: replyMove,
    mood: replyMood, week: replyWeek, plan: replyPlan, greeting: replyGreeting
  };

  /* ---------- matching: exact words score 1, typos score under 0.8 ---------- */

  function stem(w) {
    if (w.length > 5 && w.slice(-3) === 'ing') w = w.slice(0, -3);
    return w.length > 3 && w.charAt(w.length - 1) === 's' && w.slice(-2) !== 'ss' ? w.slice(0, -1) : w;
  }
  function pairs(w) {
    var s = '^' + w + '$', out = [];
    for (var i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
    return out;
  }
  function dice(a, b) {
    var A = pairs(a), B = pairs(b), used = B.slice(), hits = 0;
    for (var i = 0; i < A.length; i++) {
      var j = used.indexOf(A[i]);
      if (j !== -1) { hits++; used.splice(j, 1); }
    }
    return (2 * hits) / (A.length + B.length);
  }
  function tokenScore(tok, kw) {
    var a = stem(tok), b = stem(kw);
    if (a === b) return 1;
    if (a.length >= 4 && b.length >= 4 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return 0.7;
    var d = dice(a, b);
    return d >= 0.55 ? Math.round(d * 0.8 * 100) / 100 : 0;
  }
  function tokensOf(q) {
    var raw = q.replace(/[^a-z0-9']+/g, ' ').split(' '), out = [];
    for (var i = 0; i < raw.length; i++) {
      var w = raw[i];
      if (w.length < 2 || STOP.indexOf(w) !== -1) continue;
      var s = stem(w);
      if (out.indexOf(s) === -1) out.push(s);
    }
    return out;
  }
  function isGibberish(q) {
    var letters = q.replace(/[^a-z]/g, '');
    if (!letters.length) return true;
    if (letters.length >= 4 && !/[aeiouy]/.test(letters)) return true;
    if (/(asdf|sdfg|dfgh|qwer|wert|zxcv|xcvb|hjkl|aaaa|bbbb|cccc)/.test(letters)) return true;
    if (letters.length >= 5) {
      var seen = {};
      for (var i = 0; i < letters.length; i++) seen[letters.charAt(i)] = 1;
      if (Object.keys(seen).length <= 2) return true;
    }
    return false;
  }

  function classify(question) {
    var q = normalise(question);
    if (!q) return { intent: 'empty', reason: 'empty', confidence: 0, nearest: null };
    if (/^(hi|hey|hello|yo)\b/.test(q) && q.split(' ').length <= 2) return { intent: 'greeting', reason: null, confidence: 1, nearest: null };
    var toks = tokensOf(q), bestId = null, bestScore = 0;
    for (var i = 0; i < INTENTS.length; i++) {
      var it = INTENTS[i], score = 0;
      for (var w = 0; w < it.words.length; w++) {
        var kw = it.words[w];
        if (kw.indexOf(' ') !== -1) { if (q.indexOf(kw) !== -1) score = 1; continue; }
        for (var t = 0; t < toks.length; t++) {
          var s = tokenScore(toks[t], kw);
          if (s > score) score = s;
        }
      }
      if (score > bestScore) { bestScore = score; bestId = it.id; }
    }
    if (bestScore >= CONFIDENT) return { intent: bestId, reason: null, confidence: Math.round(bestScore * 100) / 100, nearest: bestId };
    if (bestScore >= LOW_CONFIDENCE) return { intent: 'fallback', reason: 'low-confidence', confidence: Math.round(bestScore * 100) / 100, nearest: bestId };
    return { intent: 'fallback', reason: isGibberish(q) ? 'gibberish' : 'off-topic', confidence: 0, nearest: null };
  }

  /* ---------- the fallback: closest metric it CAN read, examples, boundary ---------- */

  function summaryFor(id, ctx) {
    ctx = ctx || {};
    try {
      if (id === 'sleep' && ctx.sleep) return fmtMin(ctx.sleep.avg) + ' a night this week';
      if (id === 'screen' && ctx.screen) {
        var s = ctx.screen, cap = s.cap % 60 === 0 ? (s.cap / 60) + 'h' : fmtMin(s.cap);
        return s.left >= 0
          ? fmtMin(s.left) + ' left of your ' + cap + ' cap today'
          : fmtMin(Math.abs(s.left)) + ' over your ' + cap + ' cap today';
      }
      if (id === 'mood' && ctx.mood) return ctx.mood.weekAvg.toFixed(1) + ' this week';
      if (id === 'move' && ctx.move) return ctx.move.sessions + ' session' + (ctx.move.sessions === 1 ? '' : 's') + ' and ' + fmtKg(ctx.move.volume) + ' kg this week';
      if (id === 'supps' && ctx.supps) return ctx.supps.taken + ' of ' + ctx.supps.total + ' taken today';
      if (id === 'week' && ctx.week && ctx.sleep && ctx.screen) return ctx.week.sessions + ' sessions \u00b7 ' + fmtMin(ctx.sleep.avg) + ' sleep \u00b7 ' + fmtMin(ctx.screen.avg) + ' screen a day \u00b7 mood ' + ctx.week.mood.toFixed(1);
      if (id === 'plan' && ctx.mood && ctx.move) return ctx.mood.label + ' today \u00b7 next up ' + ctx.move.todayTitle;
    } catch (e) { /* fall through to the label-only line */ }
    return '';
  }

  function fallback(question, ctx, c) {
    c = c || classify(question);
    if (c.intent === 'empty') {
      return {
        intent: 'empty', reason: 'empty', fallback: true, confidence: 0, tone: 'nudge',
        text: EMPTY_TEXT, boundary: BOUNDARY_SHORT, nearest: null,
        examples: SUGGESTIONS.slice(0, 4)
      };
    }
    var id = c.nearest || 'week';
    var info = TOPIC_INFO[id] || TOPIC_INFO.week;
    var sum = summaryFor(info.id, ctx);
    var tail = sum ? ': ' + sum : '';
    var line;
    if (c.reason === 'low-confidence') {
      line = 'Not sure what you meant \u2014 closest I can read is ' + info.label + tail + '.';
    } else if (c.reason === 'gibberish') {
      line = 'I didn\u2019t catch that \u2014 closest I can read is ' + info.label + tail + '.';
    } else {
      line = 'I can\u2019t answer that, but here\u2019s what I can read about ' + info.label + ' from today\u2019s numbers' + tail + '.';
    }
    var examples = [{ id: info.id, label: info.chip, q: info.q }];
    for (var i = 0; i < SUGGESTIONS.length && examples.length < 3; i++) {
      if (SUGGESTIONS[i].id !== info.id) examples.push(SUGGESTIONS[i]);
    }
    return {
      intent: 'fallback', reason: c.reason || 'off-topic', fallback: true,
      confidence: c.confidence || 0, tone: 'nudge',
      text: line, boundary: BOUNDARY,
      nearest: { id: info.id, label: info.label, route: info.route, q: info.q },
      examples: examples
    };
  }

  function answer(question, ctx) {
    ctx = ctx || {};
    var c = classify(question);
    if (c.intent === 'empty' || c.intent === 'fallback') return fallback(question, ctx, c);
    var fn = REPLIES[c.intent];
    return {
      intent: c.intent, text: fn ? fn(ctx) : EMPTY_TEXT, tone: 'nudge',
      fallback: false, reason: null, confidence: c.confidence,
      nearest: null, boundary: null, examples: []
    };
  }

  function nearestTopic(question) {
    var c = classify(question);
    var id = c.nearest || (c.intent === 'empty' ? null : 'week');
    return id ? TOPIC_INFO[id] : null;
  }

  return {
    answer: answer,
    fallback: fallback,
    classify: classify,
    nearestTopic: nearestTopic,
    summaryFor: summaryFor,
    suggestions: SUGGESTIONS,
    topics: TOPIC_INFO,
    TOPIC_INFO: TOPIC_INFO,
    BOUNDARY: BOUNDARY,
    BOUNDARY_SHORT: BOUNDARY_SHORT,
    EMPTY_TEXT: EMPTY_TEXT,
    normalise: normalise,
    fmtMin: fmtMin
  };
});
