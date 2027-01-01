/*
 * Dayward - FSRS: the Free Spaced Repetition Scheduler as an option beside SM-2.
 *
 * Ported from open-spaced-repetition/fsrs.js (MIT, (c) Open Spaced Repetition).
 * The weights are the shipped FSRS-4.5 defaults (17 parameters) from that repo;
 * the state machine, initial stability/difficulty, next interval, difficulty
 * mean reversion, recall stability and forget stability follow src/index.ts
 * line for line, in camelCase with plain objects.
 *
 * Pure UMD helpers, no DOM: the same file drives the app and the node tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardFSRS = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAY_MS = 86400000;
  var MINUTE_MS = 60000;

  var State = { New: 0, Learning: 1, Review: 2, Relearning: 3 };
  var Rating = { Again: 1, Hard: 2, Good: 3, Easy: 4 };

  var DEFAULT_W = [
    0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05,
    0.34, 1.26, 0.29, 2.61
  ];

  function defaults() {
    return { requestRetention: 0.9, maximumInterval: 36500, w: DEFAULT_W.slice() };
  }

  function clamp(x, lo, hi) { return Math.min(Math.max(x, lo), hi); }

  function newCard(now) {
    var t = now ? now.getTime() : Date.now();
    return {
      state: State.New,
      stability: 0,
      difficulty: 0,
      elapsedDays: 0,
      scheduledDays: 0,
      reps: 0,
      lapses: 0,
      due: new Date(t),
      lastReview: new Date(t)
    };
  }

  function initStability(w, r) { return Math.max(w[r - 1], 0.1); }

  function initDifficulty(w, r) { return clamp(w[4] - w[5] * (r - 3), 1, 10); }

  function nextInterval(w, p, s) {
    var interval = s * 9 * (1 / p.requestRetention - 1);
    return Math.min(Math.max(Math.round(interval), 1), p.maximumInterval);
  }

  function meanReversion(w, init, current) { return w[7] * init + (1 - w[7]) * current; }

  function nextDifficulty(w, d, r) {
    var nextD = d - w[6] * (r - 3);
    return clamp(meanReversion(w, w[4], nextD), 1, 10);
  }

  function nextRecallStability(w, d, s, r, rating) {
    var hardPenalty = rating === Rating.Hard ? w[15] : 1;
    var easyBonus = rating === Rating.Easy ? w[16] : 1;
    return s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) *
      (Math.exp((1 - r) * w[10]) - 1) * hardPenalty * easyBonus);
  }

  function nextForgetStability(w, d, s, r) {
    return w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp((1 - r) * w[14]);
  }

  function retrievability(stability, elapsedDays) {
    if (!(stability > 0)) return 0;
    return Math.pow(1 + elapsedDays / (9 * stability), -1);
  }

  function updateState(state, cards) {
    if (state === State.New) {
      cards.again.state = State.Learning;
      cards.hard.state = State.Learning;
      cards.good.state = State.Learning;
      cards.easy.state = State.Review;
    } else if (state === State.Learning || state === State.Relearning) {
      cards.again.state = state;
      cards.hard.state = state;
      cards.good.state = State.Review;
      cards.easy.state = State.Review;
    } else if (state === State.Review) {
      cards.again.state = State.Relearning;
      cards.hard.state = State.Review;
      cards.good.state = State.Review;
      cards.easy.state = State.Review;
      cards.again.lapses += 1;
    }
  }

  function scheduleCards(now, cards, hardInterval, goodInterval, easyInterval) {
    var t = now.getTime();
    cards.again.scheduledDays = 0;
    cards.hard.scheduledDays = hardInterval;
    cards.good.scheduledDays = goodInterval;
    cards.easy.scheduledDays = easyInterval;

    cards.again.due = new Date(t + 5 * MINUTE_MS);
    cards.hard.due = new Date(t + (hardInterval > 0 ? hardInterval : 10 / 1440) * DAY_MS);
    cards.good.due = new Date(t + goodInterval * DAY_MS);
    cards.easy.due = new Date(t + easyInterval * DAY_MS);
  }

  function repeat(card, now, params) {
    var p = params || defaults();
    var w = p.w || DEFAULT_W;
    var t = now || new Date();
    var c = {
      state: card.state, stability: card.stability, difficulty: card.difficulty,
      elapsedDays: card.elapsedDays, scheduledDays: card.scheduledDays,
      reps: card.reps, lapses: card.lapses,
      due: new Date(card.due ? card.due.getTime() : t.getTime()),
      lastReview: new Date(card.lastReview ? card.lastReview.getTime() : t.getTime())
    };
    c.elapsedDays = c.state === State.New ? 0 : (t.getTime() - c.lastReview.getTime()) / DAY_MS;
    if (c.elapsedDays < 0) c.elapsedDays = 0;
    c.lastReview = new Date(t.getTime());
    c.reps += 1;

    var cards = { again: clone(c), hard: clone(c), good: clone(c), easy: clone(c) };
    updateState(c.state, cards);

    if (c.state === State.New) {
      cards.again.difficulty = initDifficulty(w, Rating.Again);
      cards.again.stability = initStability(w, Rating.Again);
      cards.hard.difficulty = initDifficulty(w, Rating.Hard);
      cards.hard.stability = initStability(w, Rating.Hard);
      cards.good.difficulty = initDifficulty(w, Rating.Good);
      cards.good.stability = initStability(w, Rating.Good);
      cards.easy.difficulty = initDifficulty(w, Rating.Easy);
      cards.easy.stability = initStability(w, Rating.Easy);

      cards.again.due = new Date(t.getTime() + MINUTE_MS);
      cards.hard.due = new Date(t.getTime() + 5 * MINUTE_MS);
      cards.good.due = new Date(t.getTime() + 10 * MINUTE_MS);
      var easyIntervalNew = nextInterval(w, p, cards.easy.stability);
      cards.easy.scheduledDays = easyIntervalNew;
      cards.easy.due = new Date(t.getTime() + easyIntervalNew * DAY_MS);
    } else if (c.state === State.Learning || c.state === State.Relearning) {
      var goodIntervalLearn = nextInterval(w, p, cards.good.stability);
      var easyIntervalLearn = Math.max(nextInterval(w, p, cards.easy.stability), goodIntervalLearn + 1);
      scheduleCards(t, cards, 0, goodIntervalLearn, easyIntervalLearn);
    } else if (c.state === State.Review) {
      var r = retrievability(c.stability, c.elapsedDays);
      var lastD = c.difficulty;
      var lastS = c.stability;
      cards.again.difficulty = nextDifficulty(w, lastD, Rating.Again);
      cards.again.stability = nextForgetStability(w, lastD, lastS, r);
      cards.hard.difficulty = nextDifficulty(w, lastD, Rating.Hard);
      cards.hard.stability = nextRecallStability(w, lastD, lastS, r, Rating.Hard);
      cards.good.difficulty = nextDifficulty(w, lastD, Rating.Good);
      cards.good.stability = nextRecallStability(w, lastD, lastS, r, Rating.Good);
      cards.easy.difficulty = nextDifficulty(w, lastD, Rating.Easy);
      cards.easy.stability = nextRecallStability(w, lastD, lastS, r, Rating.Easy);

      var hardInterval = nextInterval(w, p, cards.hard.stability);
      var goodInterval = nextInterval(w, p, cards.good.stability);
      hardInterval = Math.min(hardInterval, goodInterval);
      goodInterval = Math.max(goodInterval, hardInterval + 1);
      var easyInterval = Math.max(nextInterval(w, p, cards.easy.stability), goodInterval + 1);
      scheduleCards(t, cards, hardInterval, goodInterval, easyInterval);
    }

    return {
      again: { card: cards.again, rating: Rating.Again, elapsedDays: c.elapsedDays },
      hard: { card: cards.hard, rating: Rating.Hard, elapsedDays: c.elapsedDays },
      good: { card: cards.good, rating: Rating.Good, elapsedDays: c.elapsedDays },
      easy: { card: cards.easy, rating: Rating.Easy, elapsedDays: c.elapsedDays }
    };
  }

  function clone(card) {
    return {
      state: card.state, stability: card.stability, difficulty: card.difficulty,
      elapsedDays: card.elapsedDays, scheduledDays: card.scheduledDays,
      reps: card.reps, lapses: card.lapses,
      due: new Date(card.due.getTime()), lastReview: new Date(card.lastReview.getTime())
    };
  }

  function dueCount(cards, now) {
    var t = now ? now.getTime() : Date.now();
    var n = 0;
    for (var i = 0; i < (cards || []).length; i++) {
      var d = cards[i] && cards[i].due;
      if (!d) continue;
      if ((d instanceof Date ? d.getTime() : new Date(d).getTime()) <= t) n += 1;
    }
    return n;
  }

  /* Move an SM-2 card (ease + interval in days) onto the FSRS state. */
  function fromSm2(card, now) {
    var t = now ? now.getTime() : Date.now();
    var interval = card && card.interval > 0 ? card.interval : 0;
    var ease = card && card.ease ? card.ease : 2.5;
    var fs = {
      state: interval > 0 ? State.Review : State.New,
      stability: interval > 0 ? interval : 0,
      difficulty: clamp(10 - (ease - 1.3) * 4, 1, 10),
      elapsedDays: interval > 0 ? interval : 0,
      scheduledDays: interval,
      reps: card && card.reps ? card.reps : 0,
      lapses: card && card.lapses ? card.lapses : 0,
      due: card && card.due ? new Date(card.due) : new Date(t),
      lastReview: card && card.lastReview ? new Date(card.lastReview) : new Date(t)
    };
    return fs;
  }

  /* Return new decks with every card carrying its FSRS state (from SM-2 when new). */
  function migrateDecks(decks, now) {
    return (decks || []).map(function (d) {
      return Object.assign({}, d, {
        cards: (d.cards || []).map(function (c) {
          return c.fsrs ? c : Object.assign({}, c, { fsrs: fromSm2(c, now) });
        })
      });
    });
  }

  /* Days with at least one card due, for today and the next days-1 days. */
  function forecast(cards, today, days) {
    var start = today instanceof Date ? today.getTime() : new Date(today).getTime();
    var n = days || 14;
    var out = [];
    for (var i = 0; i < n; i++) {
      var dayStart = start + i * DAY_MS;
      var dayEnd = dayStart + DAY_MS;
      var count = 0;
      (cards || []).forEach(function (c) {
        if (!c || !c.due) return;
        var due = c.due instanceof Date ? c.due.getTime() : new Date(c.due).getTime();
        if (i === 0 ? due < dayEnd : (due >= dayStart && due < dayEnd)) count += 1;
      });
      out.push({ day: i, due: count });
    }
    return out;
  }

  /* Average probability a card is still remembered today (0-100), or null if no reviewed card. */
  function predictedRetention(cards, today) {
    var t = today instanceof Date ? today.getTime() : new Date(today).getTime();
    var sum = 0, n = 0;
    (cards || []).forEach(function (c) {
      if (!c || !(c.stability > 0)) return;
      var last = c.lastReview ? (c.lastReview instanceof Date ? c.lastReview.getTime() : new Date(c.lastReview).getTime()) : t;
      var elapsed = Math.max(0, (t - last) / DAY_MS);
      sum += retrievability(c.stability, elapsed);
      n += 1;
    });
    return n ? Math.round(sum / n * 100) : null;
  }

  return {
    State: State, Rating: Rating, DEFAULT_W: DEFAULT_W,
    defaults: defaults, newCard: newCard, repeat: repeat,
    retrievability: retrievability, nextInterval: nextInterval,
    dueCount: dueCount, fromSm2: fromSm2, migrateDecks: migrateDecks,
    dueCount: dueCount, fromSm2: fromSm2, migrateDecks: migrateDecks, forecast: forecast, predictedRetention: predictedRetention,
    ATTRIBUTION: 'FSRS algorithm ported from open-spaced-repetition/fsrs.js (MIT)'
  };
});
