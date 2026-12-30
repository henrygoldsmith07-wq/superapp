/*
 * Dayward AI subs: the local coach layer. One pure function per domain turns a plain
 * snapshot of the day into ONE sentence plus a tone. Nothing here touches the DOM, the
 * clock or the network, so every line can be unit-tested and nothing leaves the device.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardCoach = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var UNKNOWN = 'I can only read your day so far — ask about sleep, study, kcal, screen, move, mood, money or water.';

  var NO_DATA = {
    money: 'No money log in Dayward yet — nothing to read.',
    weather: 'No weather in Dayward yet — I can only read your own log.',
    hydra: 'No water log yet — nothing to read.'
  };

  var TOPICS = [
    { id: 'sleep', re: /\b(sleep|slept|sleeping|bed|bedtime|tired|nap|rest)\b/i },
    { id: 'study', re: /\b(study|studied|studying|revise|revision|cards?|decks?|exam|recall)\b/i },
    { id: 'food', re: /\b(kcal|calories?|eat|eating|ate|food|protein|meals?|hungry|diet)\b/i },
    { id: 'screen', re: /\b(screens?|phone|scroll|scrolling|instagram|youtube|tiktok|apps?)\b/i },
    { id: 'move', re: /\b(move|moved|moving|train|trained|training|workout|gym|lift|lifted|volume|prs?)\b/i },
    { id: 'money', re: /\b(money|spend|spent|spending|budget|cost|afford|bills?)\b/i },
    { id: 'hydra', re: /\b(water|hydrate|hydration|drink|drunk|thirsty)\b/i },
    { id: 'weather', re: /\b(weather|rain|raining|sunny|sun|cold|hot|temperature|degrees)\b/i },
    { id: 'energy', re: /\b(energy|energised|energized|fatigue)\b/i },
    { id: 'mood', re: /\b(mood|feel|feeling|happy|low|anxious|stressed?|stress)\b/i }
  ];

  var COACHES = {
    move: 'moveCoach', food: 'foodCoach', study: 'studyCoach', sleep: 'sleepCoach', screen: 'screenCoach',
    money: 'moneyCoach', mood: 'moodCoach', weather: 'weatherCoach', hydra: 'hydraCoach'
  };

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function num(n) { return Math.round(n).toLocaleString('en-GB'); }
  function fmtMin(min) {
    var m = Math.round(min || 0);
    var h = Math.floor(m / 60), r = m % 60;
    return h ? (h + 'h ' + (r < 10 ? '0' : '') + r + 'm') : (r + 'm');
  }
  function out(text, tone) { return { text: text, tone: tone }; }

  /* ---------- one sentence per domain ---------- */

  function moveCoach(m) {
    if (!m) return null;
    var sessions = m.sessions || 0, target = m.targetSessions || 0;
    var text = target ? (sessions + ' of ' + target + ' sessions') : (sessions + (sessions === 1 ? ' session' : ' sessions'));
    if (Number.isFinite(m.weekVolumeKg) && m.weekVolumeKg > 0) text += ' · ' + num(m.weekVolumeKg) + ' kg';
    if (m.prs > 0) text += ' · ' + m.prs + (m.prs === 1 ? ' PR' : ' PRs');
    return out(text, (m.done || (target && sessions >= target)) ? 'good' : 'nudge');
  }

  function foodCoach(f) {
    if (!f) return null;
    var kcal = Math.round(f.kcal || 0), target = Math.round(f.targetKcal || 0);
    var protein = Math.round(f.protein || 0);
    var over = target > 0 && kcal > target;
    var text = target > 0
      ? (over ? ((kcal - target) + ' kcal over ' + num(target)) : (num(kcal) + ' of ' + num(target) + ' kcal'))
      : num(kcal) + ' kcal';
    if (protein > 0) text += ' · ' + protein + ' g protein';
    var tone = over ? 'warn' : (f.targetProtein && protein < f.targetProtein ? 'nudge' : 'good');
    return out(text, tone);
  }

  function studyCoach(s) {
    if (!s) return null;
    var due = s.due || 0;
    var text = due ? (due + (due === 1 ? ' card due' : ' cards due')) : 'Nothing due';
    if (Number.isFinite(s.retentionPct)) text += ' · ' + Math.round(s.retentionPct) + '% recall';
    return out(text, due ? 'nudge' : 'good');
  }

  function sleepCoach(s) {
    if (!s) return null;
    var avg = Math.round(s.avgMin || 0), target = Math.round(s.targetMin || 450);
    var diff = avg - target;
    var text = fmtMin(avg) + ' avg · ' + (diff >= 0 ? '+' : '−') + fmtMin(Math.abs(diff)) + ' vs target';
    if (Number.isFinite(s.lightAvgMin)) text += ' · light ' + Math.round(s.lightAvgMin) + 'm';
    var tone = diff >= -15 ? 'good' : (diff >= -45 ? 'nudge' : 'warn');
    return out(text, tone);
  }

  function screenCoach(s) {
    if (!s) return null;
    var used = Math.round(s.usedMin || 0), cap = Math.round(s.capMin || 0);
    var left = cap - used;
    var text, tone;
    if (left >= 0) {
      text = fmtMin(used) + ' used · ' + left + 'm left of ' + fmtMin(cap);
      tone = left > cap * 0.25 ? 'good' : 'nudge';
    } else {
      text = Math.abs(left) + 'm over the ' + fmtMin(cap) + ' cap';
      tone = 'warn';
    }
    if (s.topApp) text += ' · ' + s.topApp;
    return out(text, tone);
  }

  function moneyCoach(m) {
    if (!m || !Number.isFinite(m.budgetLeft)) return null;
    var text = '£' + num(m.budgetLeft) + ' left';
    if (m.topCategory) text += ' · top: ' + m.topCategory;
    return out(text, m.budgetLeft > 0 ? 'good' : 'warn');
  }

  function moodCoach(m) {
    if (!m || !Number.isFinite(m.weekAvg)) return null;
    var text = 'Week avg ' + m.weekAvg.toFixed(1);
    if (m.topMover) text += ' · ' + m.topMover + ' moved it most';
    var tone = m.weekAvg >= 6.5 ? 'good' : (m.weekAvg >= 5.8 ? 'nudge' : 'warn');
    return out(text, tone);
  }

  function weatherCoach(w) {
    if (!w || !Number.isFinite(w.tempC)) return null;
    var text = Math.round(w.tempC) + '°C' + (w.condition ? ' ' + w.condition : '');
    if (Number.isFinite(w.lightMin)) text += ' · ' + Math.round(w.lightMin) + 'm daylight';
    return out(text, 'good');
  }

  function hydraCoach(h) {
    if (!h || !Number.isFinite(h.leftMl)) return null;
    var text = h.leftMl > 0
      ? (num(h.leftMl) + ' ml to go' + (h.targetMl ? ' of ' + num(h.targetMl) + ' ml' : ''))
      : 'Water target hit';
    return out(text, h.leftMl > 0 ? 'nudge' : 'good');
  }

  /* ---------- the one derived score the Today top bar asks about ---------- */

  function energyScore(c) {
    if (!c || !c.mood || !Number.isFinite(c.mood.weekAvg)) return null;
    var v = c.mood.weekAvg * 10;
    if (c.sleep) v += (c.sleep.avgMin - (c.sleep.targetMin || 450)) / 15;
    if (c.screen && c.screen.capMin) v -= Math.max(0, c.screen.usedMin - c.screen.capMin) / 10;
    if (c.food && c.food.targetKcal) v -= Math.max(0, c.food.kcal - c.food.targetKcal) / 60;
    return Math.round(clamp(v, 1, 100));
  }

  function energyAnswer(c) {
    var score = energyScore(c);
    if (score == null) return null;
    var bits = [];
    if (c.mood) bits.push('mood ' + c.mood.weekAvg.toFixed(1) + '/10');
    if (c.sleep) bits.push(fmtMin(c.sleep.avgMin) + ' sleep avg');
    if (c.screen) bits.push(fmtMin(c.screen.usedMin) + ' screen');
    var tone = score >= 65 ? 'good' : (score >= 50 ? 'nudge' : 'warn');
    return out('Energy ' + score + ': ' + bits.join(', '), tone);
  }

  /* ---------- the keyword router ---------- */

  function topicFor(question) {
    var q = String(question == null ? '' : question).toLowerCase();
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].re.test(q)) return TOPICS[i].id;
    return null;
  }

  function answerForTopic(topic, ctx) {
    if (topic === 'energy') return energyAnswer(ctx || {});
    var name = COACHES[topic];
    if (!name) return null;
    var fn = API[name];
    if (typeof fn !== 'function') return null;
    return fn((ctx || {})[topic]);
  }

  function route(question, ctx) {
    var q = String(question == null ? '' : question).trim();
    if (!q) return { topic: 'empty', text: 'Ask me about today — sleep, study, kcal, screen or move.', tone: 'nudge' };
    var topic = topicFor(q);
    if (!topic) return { topic: 'unknown', text: UNKNOWN, tone: 'nudge' };
    var answer = answerForTopic(topic, ctx);
    if (!answer) return { topic: topic, text: NO_DATA[topic] || 'Nothing logged for that yet — the coach reads it once it exists.', tone: 'nudge' };
    return { topic: topic, text: answer.text, tone: answer.tone };
  }

  var API = {
    UNKNOWN: UNKNOWN,
    TOPICS: TOPICS,
    fmtMin: fmtMin,
    moveCoach: moveCoach,
    foodCoach: foodCoach,
    studyCoach: studyCoach,
    sleepCoach: sleepCoach,
    screenCoach: screenCoach,
    moneyCoach: moneyCoach,
    moodCoach: moodCoach,
    weatherCoach: weatherCoach,
    hydraCoach: hydraCoach,
    energyScore: energyScore,
    energyAnswer: energyAnswer,
    topicFor: topicFor,
    route: route
  };
  return API;
});
