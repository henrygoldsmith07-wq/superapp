/*
 * Dayward — "Ask Dayward": a tiny local router, no network and no model.
 * Keywords in, a plain sentence out, built from the same numbers the screens show.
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

  function fmtMin(mins) {
    var m = Math.max(0, Math.round(mins));
    var h = Math.floor(m / 60), r = m % 60;
    return h ? h + 'h ' + String(r).padStart(2, '0') + 'm' : r + 'm';
  }
  function fmtKg(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function normalise(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/\u2019/g, "'").replace(/\s+/g, ' ').trim();
  }
  function has(q, words) {
    for (var i = 0; i < words.length; i++) if (q.indexOf(words[i]) !== -1) return true;
    return false;
  }

  var INTENTS = [
    { id: 'supps', words: ['supp', 'vitamin', 'capsule', 'creatine', 'magnesium', 'omega', 'd3', 'stack', 'pill'] },
    { id: 'sleep', words: ['sleep', 'slept', 'bed', 'tired', 'rest', 'night', 'wake'] },
    { id: 'screen', words: ['screen', 'phone', 'scroll', 'time left', 'left', 'cap'] },
    { id: 'move', words: ['move', 'train', 'gym', 'workout', 'lift', 'exercise', 'session', 'volume', 'kg'] },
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

  function replyFallback() {
    return 'I only read your Dayward data so far. Try \u201cHow\u2019s my sleep?\u201d or \u201cScreens left today?\u201d.';
  }

  var REPLIES = {
    supps: replySupps, sleep: replySleep, screen: replyScreen, move: replyMove,
    mood: replyMood, week: replyWeek, plan: replyPlan, greeting: replyGreeting, fallback: replyFallback
  };

  function answer(question, ctx) {
    var q = normalise(question);
    var intent = 'fallback';
    if (q) {
      for (var i = 0; i < INTENTS.length; i++) {
        if (has(q, INTENTS[i].words)) { intent = INTENTS[i].id; break; }
      }
      if (intent === 'fallback' && /\b(hi|hey|hello|yo)\b/.test(q)) intent = 'greeting';
    }
    return { intent: intent, text: REPLIES[intent](ctx) };
  }

  return { answer: answer, suggestions: SUGGESTIONS, normalise: normalise, fmtMin: fmtMin };
});
