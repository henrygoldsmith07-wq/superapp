/*
 * Dayward - Learn recap: rolls up what the user has actually learned
 * (lessons read, topics covered, cards reviewed, weak spot) into plain facts.
 * Pure UMD, no DOM: the app and the node tests share this file.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./learn.js'));
  else root.DaywardRecap = factory(root.DaywardLearn);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (L) {
  'use strict';

  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  function learnRecap(state, demo, today) {
    var s = state || {};
    var lessonById = {};
    ((L && L.LESSONS) || []).forEach(function (l) { lessonById[l.id] = l; });
    var learned = (s.learned && typeof s.learned === 'object' && !Array.isArray(s.learned)) ? s.learned : {};
    var dates = Object.keys(learned).filter(function (d) { return DATE_RE.test(d) && learned[d]; }).sort();
    var day = today || (demo && demo.TODAY) || dates[dates.length - 1] || null;

    var topicMap = {};
    var recent = null;
    dates.forEach(function (d) {
      var l = lessonById[learned[d]];
      if (!l) return;
      var label = (L && L.SECTOR_LABEL && L.SECTOR_LABEL[l.sector]) || l.sector;
      var t = topicMap[l.sector] || (topicMap[l.sector] = { sector: l.sector, label: label, count: 0 });
      t.count += 1;
      recent = { date: d, id: l.id, title: l.title, sector: l.sector, label: label };
    });
    var topics = Object.keys(topicMap).map(function (k) { return topicMap[k]; })
      .sort(function (a, b) { return (b.count - a.count) || (a.label < b.label ? -1 : 1); });

    var log = (s.reviewLog == null && demo && demo.study) ? demo.study.reviewLog : s.reviewLog;
    log = (log || []).filter(function (e) { return e && typeof e === 'object'; });
    var again = 0, good = 0, easy = 0;
    var seen = {};
    var byDeck = {};
    log.forEach(function (e) {
      if (e.cardId) seen[e.cardId] = true;
      var g = String(e.grade || '').toLowerCase();
      var deckId = e.deckId || (e.cardId ? String(e.cardId).split('-')[0] : '');
      var dk = byDeck[deckId] || (byDeck[deckId] = { deckId: deckId, reviews: 0, misses: 0, lastMiss: '' });
      dk.reviews += 1;
      if (g === 'again') {
        again += 1; dk.misses += 1;
        if (String(e.at || '') > dk.lastMiss) dk.lastMiss = String(e.at || '');
      } else if (g === 'easy') easy += 1;
      else if (g === 'good') good += 1;
    });
    var reviews = log.length;
    var distinct = Object.keys(seen).length;
    var recallPct = (good + easy) ? Math.round(100 * (good + easy) / (good + easy + again)) : null;

    var decks = (s.decks == null && demo && demo.study) ? demo.study.decks : s.decks;
    var deckName = {};
    (decks || []).forEach(function (d) { if (d && d.id) deckName[d.id] = d.name || d.id; });

    var weak = null;
    Object.keys(byDeck).map(function (k) { return byDeck[k]; })
      .filter(function (d) { return d.misses > 0; })
      .sort(function (a, b) { return (b.misses - a.misses) || (a.lastMiss < b.lastMiss ? 1 : -1); })
      .forEach(function (d) { if (!weak) weak = d; });
    var weakSpot = null;
    if (weak) {
      var full = deckName[weak.deckId] || weak.deckId;
      weakSpot = {
        deckId: weak.deckId,
        deck: full,
        topic: String(full).split('\u00b7')[0].trim(),
        misses: weak.misses,
        reviews: weak.reviews
      };
    }

    var read = dates.length;
    return {
      today: day,
      hasData: read > 0 || reviews > 0,
      lessons: {
        read: read,
        streak: (L && L.streak && day) ? L.streak(learned, day) : 0,
        topics: topics,
        topicCount: topics.length,
        recent: recent
      },
      cards: { reviewed: reviews, distinct: distinct, again: again, good: good, easy: easy, recallPct: recallPct },
      weakSpot: weakSpot,
      total: read + distinct
    };
  }

  return { learnRecap: learnRecap };
});
