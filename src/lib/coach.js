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

  var UNKNOWN = 'I only read your own log — ask about sleep, food, screen, move or mood.';

  var NO_DATA = {
    money: "You haven't logged any money yet — nothing to read.",
    weather: 'Dayward has no weather yet — I only read your log.',
    hydra: "You haven't logged any water yet — nothing to read."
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
    var hit = !!(m.done || (target && sessions >= target));
    var left = target ? Math.max(0, target - sessions) : 0;
    var head;
    if (!target) head = sessions + (sessions === 1 ? ' session' : ' sessions');
    else if (left === 0) head = 'All ' + target + ' sessions done this week';
    else if (hit) head = sessions + ' of ' + target + ' sessions this week';
    else head = sessions + ' of ' + target + ' sessions — ' + left + ' more to go';
    var tail = [];
    if (Number.isFinite(m.weekVolumeKg) && m.weekVolumeKg > 0) tail.push(num(m.weekVolumeKg) + ' kg');
    if (m.prs > 0) tail.push(m.prs + (m.prs === 1 ? ' PR' : ' PRs'));
    return out(head + (tail.length ? ' · ' + tail.join(' · ') : ''), (hit || !target) ? 'good' : 'nudge');
  }

  function foodCoach(f) {
    if (!f) return null;
    var kcal = Math.round(f.kcal || 0), target = Math.round(f.targetKcal || 0);
    var protein = Math.round(f.protein || 0);
    var over = target > 0 && kcal > target;
    var short = f.targetProtein ? Math.max(0, Math.round(f.targetProtein) - protein) : 0;
    var text, tone;
    if (over) {
      text = (kcal - target) + ' kcal over your ' + num(target) + ' target — keep the next meal light';
      tone = 'warn';
    } else if (short > 0) {
      text = num(kcal) + (target > 0 ? ' of ' + num(target) : '') + ' kcal · ' + protein + ' g protein — ' + short + ' g short, top up next meal';
      tone = 'nudge';
    } else {
      text = num(kcal) + (target > 0 ? ' of ' + num(target) : '') + ' kcal';
      if (protein > 0) text += ' · ' + protein + ' g protein';
      tone = 'good';
    }
    return out(text, tone);
  }

  function studyCoach(s) {
    if (!s) return null;
    var due = s.due || 0;
    var text = due ? (due + (due === 1 ? ' card due' : ' cards due')) : 'Nothing due today';
    if (Number.isFinite(s.retentionPct)) text += ' · ' + Math.round(s.retentionPct) + '% recall';
    if (due) text += ' — clear them today';
    return out(text, due ? 'nudge' : 'good');
  }

  function sleepCoach(s) {
    if (!s) return null;
    var avg = Math.round(s.avgMin || 0), target = Math.round(s.targetMin || 450);
    var diff = avg - target;
    var gap = Math.abs(diff);
    var text = fmtMin(avg) + ' average · ' + (diff >= 0 ? fmtMin(gap) + ' over' : fmtMin(gap) + ' short of') + ' ' + fmtMin(target);
    var tone = diff >= -15 ? 'good' : (diff >= -45 ? 'nudge' : 'warn');
    if (Number.isFinite(s.lightAvgMin)) text += ' · ' + Math.round(s.lightAvgMin) + 'm light';
    if (diff < -15) text += ' — lights out ' + fmtMin(gap) + ' earlier';
    return out(text, tone);
  }

  function screenCoach(s) {
    if (!s) return null;
    var used = Math.round(s.usedMin || 0), cap = Math.round(s.capMin || 0);
    var left = cap - used;
    var text, tone;
    if (left >= 0) {
      text = fmtMin(used) + ' used · ' + fmtMin(left) + ' left of your ' + fmtMin(cap) + ' cap';
      tone = left > cap * 0.25 ? 'good' : 'nudge';
      if (s.topApp) text += ' · ' + s.topApp;
      if (tone === 'nudge') text += ' — put the phone down';
    } else {
      text = fmtMin(Math.abs(left)) + ' over your ' + fmtMin(cap) + ' cap';
      if (s.topApp) text += ' · ' + s.topApp;
      text += ' — take a screen break';
      tone = 'warn';
    }
    return out(text, tone);
  }

  function moneyCoach(m) {
    if (!m || !Number.isFinite(m.budgetLeft)) return null;
    var left = Math.round(m.budgetLeft);
    var text = left > 0 ? '£' + num(left) + ' left'
      : (left === 0 ? '£0 left' : '£' + num(Math.abs(left)) + ' over budget');
    if (m.topCategory) text += ' · ' + m.topCategory + ' is your top spend';
    if (left <= 0) text += ' — pause spending today';
    return out(text, left > 0 ? 'good' : 'warn');
  }

  function moodCoach(m) {
    if (!m || !Number.isFinite(m.weekAvg)) return null;
    var tone = m.weekAvg >= 6.5 ? 'good' : (m.weekAvg >= 5.8 ? 'nudge' : 'warn');
    var text = 'Mood ' + m.weekAvg.toFixed(1) + ' this week';
    if (m.topMover) {
      text += ' · ' + m.topMover + ' moves it most';
      if (tone !== 'good') text += ' — start there';
    }
    return out(text, tone);
  }

  function weatherCoach(w) {
    if (!w || !Number.isFinite(w.tempC)) return null;
    var text = Math.round(w.tempC) + '°C' + (w.condition ? ' ' + w.condition : '');
    if (!Number.isFinite(w.lightMin)) return out(text, 'good');
    var light = Math.round(w.lightMin);
    text += ' · ' + light + 'm daylight';
    if (light < 20) return out(text + ' — get outside before 10:00', 'nudge');
    return out(text, 'good');
  }

  function hydraCoach(h) {
    if (!h || !Number.isFinite(h.leftMl)) return null;
    if (h.leftMl > 0) {
      return out(num(h.leftMl) + ' ml to go' + (h.targetMl ? ' of ' + num(h.targetMl) + ' ml' : '') + ' — have a glass now', 'nudge');
    }
    return out('Water target hit' + (h.targetMl ? ' · ' + num(h.targetMl) + ' ml' : ''), 'good');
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
    var tone = score >= 65 ? 'good' : (score >= 50 ? 'nudge' : 'warn');
    var bits = ['mood ' + c.mood.weekAvg.toFixed(1)];
    var sleepTarget = c.sleep ? (c.sleep.targetMin || 450) : 0;
    if (c.sleep && c.sleep.avgMin < sleepTarget) bits.push('sleep ' + fmtMin(sleepTarget - c.sleep.avgMin) + ' short');
    if (c.screen && c.screen.capMin && c.screen.usedMin > c.screen.capMin) bits.push('screen ' + fmtMin(c.screen.usedMin - c.screen.capMin) + ' over cap');
    if (c.food && c.food.targetKcal && c.food.kcal > c.food.targetKcal) bits.push(num(c.food.kcal - c.food.targetKcal) + ' kcal over target');
    if (bits.length === 1) bits.push('all else on target');
    return out('Energy ' + score + ' — ' + bits.join(', ') + '.', tone);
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
    if (!q) return { topic: 'empty', text: 'Ask about today — sleep, study, food, screen or move.', tone: 'nudge' };
    var topic = topicFor(q);
    if (!topic) return { topic: 'unknown', text: UNKNOWN, tone: 'nudge' };
    var answer = answerForTopic(topic, ctx);
    if (!answer) return { topic: topic, text: NO_DATA[topic] || 'Nothing logged for that yet — log it and ask again.', tone: 'nudge' };
    return { topic: topic, text: answer.text, tone: answer.tone };
  }

  /* ---------- per-station coach tips: one curated list per Today station, rotated daily ---------- */

  var STATION_TIPS = {
    move: [
      'Warm up with the empty bar: a light first set plus 5 minutes of easy movement raises muscle temperature before the working sets.',
      'Leave one or two reps in reserve on the last set — the first sets supply most of the growth stimulus with far less fatigue.',
      'Rest about two minutes between heavy sets: trials show more total reps and more muscle growth than a 60-second rest.',
      'Add 2.5 kg only when you hit the top of your rep range on every set; small jumps are how weekly PRs keep coming.',
      'Spread protein across the day — 25–40 g per meal beats cramming it all into one shake after training.',
      'A brisk 10-minute walk after a meal helps steady blood sugar, and it counts toward the 150 minutes a week the NHS advises.'
    ],
    suppsAM: [
      'Creatine works by saturation: 3–5 g every single day matters more than the time you take it — with a meal it absorbs a little better.',
      'Skip the loading phase: 3–5 g a day fills muscle stores in about 3–4 weeks without the stomach upset of a 20 g-a-day ramp.',
      'Vitamin D is fat-soluble: take D3 with a meal that has some fat in it — absorption is measurably better than on an empty stomach.',
      'One missed creatine dose barely dents muscle stores — they fall slowly, so just take the next one as normal.',
      'UK advice says everyone should consider 10 µg (400 IU) of vitamin D a day in autumn and winter; sunlight is too weak to make it.',
      'Creatine is one of the most studied supplements in sport: 500+ trials back it for strength and muscle, with a strong safety record at 3–5 g a day.'
    ],
    screen: [
      'The 20-20-20 rule: every 20 minutes, look at something 20 feet away for 20 seconds to ease eye strain.',
      'Every interruption costs around 20 minutes to fully get your focus back — turn off the notifications you do not need.',
      'Charge the phone outside the bedroom tonight: an alarm across the room beats willpower at bedtime.',
      'Decide your cap before you open the app — a limit set in advance is what stops a short scroll stretching into an hour.',
      'Grayscale mode takes the reward out of the feed: a study found it cut daily phone time by around 40 minutes.',
      'iOS Screen Time and Android Digital Wellbeing can lock an app when its timer runs out — give the cap teeth.'
    ],
    study: [
      'Say the answer out loud before you flip the card — active recall is what makes the fact stick, not re-reading.',
      'One fact per card: if a card takes longer than about 10 seconds, split it into two.',
      'Spacing works best just before you would forget — Again brings the card back in minutes, Easy pushes it out to days.',
      'Sleep after a study session consolidates it: memory is moved into longer-term storage during the night.',
      'Interleave two topics in one session — it feels harder now but makes the memories stick longer.',
      'The testing effect is real: one recall attempt strengthens a memory more than three re-reads.'
    ],
    suppsPM: [
      'Magnesium glycinate is gentle on the stomach; magnesium oxide is poorly absorbed and more likely to loosen your bowels.',
      'Zinc, calcium and magnesium compete for absorption — take magnesium apart from a large calcium or zinc dose.',
      'Food counts: pumpkin seeds, spinach and dark chocolate are among the richest sources of magnesium.',
      'Take magnesium about an hour before bed with a glass of water — the routine cue is what makes the habit stick.',
      'UK adults need about 300 mg of magnesium a day — a 300 mg tablet plus a normal diet comfortably covers it.',
      'If you miss an evening dose, skip it — doubling up gains nothing and a double dose may upset your stomach.'
    ],
    sleep: [
      'Keep your wake time fixed, even after a late night — a steady ring time is the strongest signal to your body clock.',
      'Most people sleep best in a bedroom around 16–19°C: your core temperature has to fall before you can nod off.',
      'Caffeine half-life is about 5 hours — the 13:30 coffee is still about 30% in your system at 23:00.',
      'Sunlight in the first hour after waking anchors your body clock, making lights-out at 23:00 easier.',
      'Alcohol helps you fall asleep but cuts REM and wakes you in the second half of the night — a nightcap is a bad trade.',
      'Keep the bed for sleep: if you are still awake after 20 minutes, get up until you feel drowsy — the standard CBT-I advice.'
    ]
  };

  var STATION_LABELS = {
    move: 'Move', suppsAM: 'Supps', screen: 'Screen', study: 'Study', suppsPM: 'Supps', sleep: 'Sleep'
  };

  function tipDay(date) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date == null ? '' : date));
    if (!m) return 0;
    var ms = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    return Math.floor(ms / 86400000);
  }

  function tipKeyHash(station) {
    var h = 0, s = String(station == null ? '' : station);
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }

  function tipList(station) {
    var list = STATION_TIPS[station];
    return Array.isArray(list) ? list : [];
  }

  /* Pick one tip from any list, deterministic per station and per day. A list of one
     always returns that tip; an empty or missing list returns null. Stepping to the next
     tip (or the one before) wraps around so the sheet can browse the whole cycle. */
  function rotateTips(list, station, date, step) {
    if (!Array.isArray(list) || !list.length) return null;
    var n = list.length;
    var offset = n > 1 ? (tipKeyHash(station) % n) : 0;
    var delta = Number(step) || 0;
    var index = (((tipDay(date) + offset + delta) % n) + n) % n;
    return { text: list[index], index: index, count: n };
  }

  function tipFor(station, date, step) {
    var res = rotateTips(tipList(station), station, date, step || 0);
    if (!res) return null;
    res.station = station;
    res.label = STATION_LABELS[station] || String(station == null ? '' : station);
    return res;
  }

  var API = {
    UNKNOWN: UNKNOWN,
    TOPICS: TOPICS,
    STATION_TIPS: STATION_TIPS,
    STATION_LABELS: STATION_LABELS,
    tipDay: tipDay,
    tipList: tipList,
    rotateTips: rotateTips,
    tipFor: tipFor,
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
