(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWhatsNew = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  var APP_VERSION = '2027.01.01';
  var COOLDOWN_DAYS = 60;
  var RELEASES = [
    { version: '2027.01.01', title: 'What is new', items: [
      'Deep links: dayward://today and app-icon shortcuts for eight tabs',
      'Mobile shell spacing: the nav clears the home bar and inputs no longer zoom on focus',
      'Larger touch targets on every control'
    ] }
  ];

  function parseVersion(v) {
    var p = String(v || '').split('.');
    return { year: Number(p[0]) || 0, major: Number(p[1]) || 0, minor: Number(p[2]) || 0 };
  }
  function isMajorUpdate(prev, next) {
    if (!prev) return true;
    if (prev === next) return false;
    var a = parseVersion(prev), b = parseVersion(next);
    return a.year !== b.year || a.major !== b.major;
  }
  function shouldShowWhatsNew(state, current) {
    var cur = current || APP_VERSION;
    var seen = state && state.whatsNewSeen;
    if (!seen) return true;
    return seen !== cur && isMajorUpdate(seen, cur);
  }
  function daysBetween(from, to) {
    var a = Date.parse(from), b = Date.parse(to);
    if (isNaN(a) || isNaN(b)) return null;
    return Math.round((b - a) / 86400000);
  }
  function shouldAskForReview(state, today) {
    state = state || {};
    if (state.rated) return false;
    if (!state.reviewAskedAt) return true;
    var d = daysBetween(state.reviewAskedAt, today);
    if (d === null) return true;
    return d >= COOLDOWN_DAYS;
  }
  function recordReviewAsk(state, today) {
    state = state || {};
    state.reviewAskedAt = today;
    return state;
  }
  function recordRating(state, rating, today) {
    state = state || {};
    var n = Math.max(1, Math.min(5, Math.round(Number(rating) || 0)));
    state.rating = n;
    state.ratedAt = today;
    return state;
  }
  return {
    APP_VERSION: APP_VERSION, COOLDOWN_DAYS: COOLDOWN_DAYS, RELEASES: RELEASES,
    parseVersion: parseVersion, isMajorUpdate: isMajorUpdate, shouldShowWhatsNew: shouldShowWhatsNew,
    shouldAskForReview: shouldAskForReview, recordReviewAsk: recordReviewAsk, recordRating: recordRating
  };
}));
