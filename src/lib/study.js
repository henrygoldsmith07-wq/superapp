/*
 * Dayward - Study: an SM-2 spaced-repetition scheduler.
 *
 * Ported from Henry's revise app (src/domain/scheduling.ts, types-cards.ts):
 * the card shape (front / back), the due queue and the same again / good / easy
 * recall grades written to a review log. revise schedules with FSRS through
 * ts-fsrs; Dayward keeps that grade contract on plain SM-2 arithmetic so the
 * scheduler stays dependency-free. SM-2: again lowers ease 0.20 and resets the
 * ladder (due tomorrow); good steps 1 day, 6 days, then round(interval * ease);
 * easy raises ease 0.15 and goes 3 days on a new card, then x1.3.
 * Pure functions, UMD, no DOM: the same file drives the app and the node tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardStudy = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DAY_MS = 86400000;
  var DEFAULT_EASE = 2.5;
  var MIN_EASE = 1.3;
  var AGAIN_STEP = 1;
  var FIRST_GOOD = 1;
  var SECOND_GOOD = 6;
  var FIRST_EASY = 3;
  var EASY_BONUS = 1.3;
  var AGAIN_EASE = -0.2;
  var EASY_EASE = 0.15;

  function pad(n) { return String(n).padStart(2, '0'); }
  function toMs(iso) {
    var p = String(iso).split('-');
    return Date.UTC(+p[0], +p[1] - 1, +p[2]);
  }
  function fromMs(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function addDays(iso, days) { return fromMs(toMs(iso) + days * DAY_MS); }
  function daysBetween(from, to) { return Math.round((toMs(to) - toMs(from)) / DAY_MS); }
  function round2(v) { return Math.round(v * 100) / 100; }

  function newCard(id, deck, front, back, due) {
    return { id: id, deck: deck, front: front, back: back, ease: DEFAULT_EASE, interval: 0, reps: 0, lapses: 0, due: due };
  }

  function schedule(card, grade, today) {
    var ease = Number(card.ease) || DEFAULT_EASE;
    var interval = Math.max(0, Number(card.interval) || 0);
    var reps = Math.max(0, Number(card.reps) || 0);
    var lapses = Math.max(0, Number(card.lapses) || 0);

    if (grade === 'again') {
      ease = Math.max(MIN_EASE, ease + AGAIN_EASE);
      interval = AGAIN_STEP;
      reps = 0;
      lapses += 1;
    } else if (grade === 'easy') {
      ease = ease + EASY_EASE;
      reps += 1;
      interval = reps === 1 ? FIRST_EASY : Math.max(1, Math.round(interval * ease * EASY_BONUS));
    } else {
      reps += 1;
      if (reps === 1) interval = FIRST_GOOD;
      else if (reps === 2) interval = SECOND_GOOD;
      else interval = Math.max(1, Math.round(interval * ease));
    }

    return {
      id: card.id, deck: card.deck, front: card.front, back: card.back,
      ease: round2(ease), interval: interval, reps: reps, lapses: lapses,
      due: addDays(today, interval)
    };
  }

  function preview(card, today) {
    return {
      again: schedule(card, 'again', today).interval,
      good: schedule(card, 'good', today).interval,
      easy: schedule(card, 'easy', today).interval
    };
  }

  function isDue(card, today) { return !!card && card.due <= today; }

  /* What a grade promises, in plain words. Again brings the card back later
     in this same session, so it never reads as a bare day count. */
  function intervalText(days) {
    var d = Math.max(1, Math.round(Number(days) || 1));
    if (d === 1) return '1 day';
    if (d < 30) return d + ' days';
    if (d < 60) return '1 month';
    return Math.round(d / 30) + ' months';
  }

  function gradeOutcome(grade, days) {
    if (grade === 'again') return 'back this session';
    return 'in ' + intervalText(days);
  }

  function gradeShort(grade, days) {
    if (grade === 'again') return 'later';
    var d = Math.max(1, Math.round(Number(days) || 1));
    if (d < 30) return 'in ' + d + 'd';
    return 'in ' + Math.round(d / 30) + 'mo';
  }

  function allCards(decks) {
    var out = [];
    (decks || []).forEach(function (d) {
      (d.cards || []).forEach(function (c) {
        out.push(Object.assign({ deckId: d.id, deckName: d.name }, c));
      });
    });
    return out;
  }

  function dueQueue(decks, today) {
    return allCards(decks)
      .filter(function (c) { return isDue(c, today); })
      .sort(function (a, b) {
        if (a.due !== b.due) return a.due < b.due ? -1 : 1;
        return a.id < b.id ? -1 : 1;
      });
  }

  function dueCount(decks, today) { return dueQueue(decks, today).length; }

  function deckDue(deck, today) {
    return (deck.cards || []).filter(function (c) { return isDue(c, today); }).length;
  }

  function gradeCard(decks, cardId, grade, today) {
    var after = null;
    var next = (decks || []).map(function (d) {
      return Object.assign({}, d, {
        cards: (d.cards || []).map(function (c) {
          if (c.id !== cardId) return c;
          after = schedule(c, grade, today);
          return Object.assign({ deckId: d.id, deckName: d.name }, after);
        })
      });
    });
    return { decks: next, card: after };
  }

  /* How many cards come due on each of the next n days (today first). */
  function forecast(decks, today, n) {
    var days = [];
    var cards = allCards(decks);
    for (var i = 0; i < (n || 7); i++) {
      var day = addDays(today, i);
      var count = 0;
      for (var j = 0; j < cards.length; j++) if (i === 0 ? cards[j].due <= day : cards[j].due === day) count += 1;
      days.push({ date: day, count: count });
    }
    return days;
  }

  /* Cards that keep coming back: min lapses or more (revise calls this card
     retirement). Sorted worst first. */
  function leeches(decks, min) {
    var floor = min == null ? 3 : min;
    return allCards(decks)
      .filter(function (c) { return (Number(c.lapses) || 0) >= floor; })
      .sort(function (a, b) { return (b.lapses - a.lapses) || (a.due < b.due ? -1 : 1); });
  }

  /* Undo one grade: the review log row carries the card's pre-grade SM-2 state. */
  function undoLast(decks, entry) {
    if (!entry) return decks;
    return (decks || []).map(function (d) {
      return Object.assign({}, d, {
        cards: (d.cards || []).map(function (c) {
          if (c.id !== entry.cardId) return c;
          return Object.assign({}, c, { ease: entry.ease, interval: entry.interval, due: entry.due, reps: entry.reps, lapses: entry.lapses });
        })
      });
    });
  }

  function logEntry(card, grade, today, sec) {
    return {
      cardId: card.id, deckId: card.deck || card.deckId, grade: grade,
      at: today, sec: sec || 12, ease: card.ease, interval: card.interval, due: card.due, reps: card.reps, lapses: card.lapses
    };
  }

  function minutesOn(reviewLog, day) {
    var sec = 0;
    (reviewLog || []).forEach(function (e) { if (e.at === day) sec += (Number(e.sec) || 0); });
    return Math.round(sec / 60);
  }

  function weekMinutes(base7, reviewLog, today) {
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var day = addDays(today, -i);
      var base = base7 && base7[6 - i] != null ? base7[6 - i] : 0;
      out.push(i === 0 ? base + minutesOn(reviewLog, day) : base);
    }
    return out;
  }

  function retention(reviewLog) {
    var log = reviewLog || [];
    if (!log.length) return null;
    var kept = log.filter(function (e) { return e.grade !== 'again'; }).length;
    return { reviews: log.length, recalled: kept, pct: Math.round(kept / log.length * 100) };
  }

  /*
   * A card graded 'again' comes back later in the SAME session (Anki's
   * relearning step): the session queue keeps its id even though SM-2 has
   * already pushed the card's due date to tomorrow. A pass clears it.
   */
  function requeue(extra, cardId, grade) {
    var list = (extra || []).filter(function (id) { return id !== cardId; });
    if (grade === 'again') list.push(cardId);
    return list;
  }

  function dayOfYear(iso) {
    return Math.round((toMs(iso) - Date.UTC(+String(iso).slice(0, 4), 0, 1)) / DAY_MS) + 1;
  }

  /* One word a day from a tiny local list: the word, its meaning, an example
   * with the word blanked out, and three choices (the word + two decoys). */
  function wordOfDay(words, today) {
    if (!words || !words.length) return null;
    var i = (dayOfYear(today) - 1) % words.length;
    var w = words[i];
    var cloze = String(w.ex).replace(new RegExp(w.w, 'i'), '____');
    var decoys = [words[(i + 4) % words.length].w, words[(i + 7) % words.length].w];
    var raw = [w.w, decoys[0], decoys[1]];
    var rotated = [raw[i % 3], raw[(i + 1) % 3], raw[(i + 2) % 3]];
    return { word: w.w, pos: w.pos, def: w.def, example: w.ex, cloze: cloze, choices: rotated, answer: w.w, index: i };
  }

  function nextDue(decks, today) {
    var soonest = null;
    allCards(decks).forEach(function (c) {
      if (c.due > today && (!soonest || c.due < soonest)) soonest = c.due;
    });
    return soonest;
  }

  return {
    DEFAULT_EASE: DEFAULT_EASE, MIN_EASE: MIN_EASE,
    addDays: addDays, daysBetween: daysBetween,
    newCard: newCard, schedule: schedule, preview: preview,
    isDue: isDue, allCards: allCards, dueQueue: dueQueue, dueCount: dueCount, deckDue: deckDue,
    intervalText: intervalText, gradeOutcome: gradeOutcome, gradeShort: gradeShort,
    gradeCard: gradeCard, logEntry: logEntry,
    minutesOn: minutesOn, weekMinutes: weekMinutes, retention: retention, nextDue: nextDue, requeue: requeue, wordOfDay: wordOfDay, dayOfYear: dayOfYear,
    forecast: forecast, leeches: leeches, undoLast: undoLast
  };
});