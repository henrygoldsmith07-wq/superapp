/*
 * Dayward - Podcasts: the listening queue on Today.
 * Pure UMD helpers. A podcast is { id, name, host, episodes: [{ id, title, min, played }] }
 * with the newest episode first. State lives in state.podcasts (dayward.v1).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardPodcasts = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MAX_PODCASTS = 12;
  var MAX_EPISODES = 24;

  function seed() {
    return [
      {
        id: 'huberman-lab', name: 'Huberman Lab', host: 'Andrew Huberman',
        episodes: [
          { id: 'hl-1', title: 'Sleep toolkit: light, caffeine and the 10am window', min: 122, played: false },
          { id: 'hl-2', title: 'Why morning light sets your body clock', min: 96, played: false },
          { id: 'hl-3', title: 'The science of deep work', min: 141, played: true }
        ]
      },
      {
        id: 'the-rest-is-history', name: 'The Rest Is History', host: 'Tom Holland & Dominic Sandbrook',
        episodes: [
          { id: 'rih-1', title: 'The real fall of Rome', min: 58, played: false },
          { id: 'rih-2', title: 'Napoleon in Egypt', min: 61, played: true }
        ]
      },
      {
        id: 'search-engine', name: 'Search Engine', host: 'PJ Vogt',
        episodes: [
          { id: 'se-1', title: 'Why is the sky blue, actually?', min: 42, played: true }
        ]
      }
    ];
  }

  function str(v, max) {
    return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';
  }

  function slug(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'podcast';
  }

  function normalise(list) {
    var out = [];
    var seen = {};
    (Array.isArray(list) ? list : []).forEach(function (p) {
      if (!p || typeof p !== 'object') return;
      var name = str(p.name, 60);
      if (!name) return;
      var id = slug(p.id || name);
      while (seen[id]) id = id + '-x';
      seen[id] = 1;
      var eps = [];
      var epSeen = {};
      (Array.isArray(p.episodes) ? p.episodes : []).forEach(function (e) {
        if (!e || typeof e !== 'object') return;
        var title = str(e.title, 90);
        if (!title) return;
        var eid = slug(e.id || title);
        while (epSeen[eid]) eid = eid + '-x';
        epSeen[eid] = 1;
        eps.push({ id: eid, title: title, min: Number.isFinite(e.min) && e.min > 0 ? Math.round(e.min) : 0, played: !!e.played });
      });
      out.push({ id: id, name: name, host: str(p.host, 60) || 'Independent', episodes: eps.slice(0, MAX_EPISODES) });
    });
    return out.slice(0, MAX_PODCASTS);
  }

  function find(list, id) {
    var l = list || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }

  function unplayed(pod) {
    return ((pod && pod.episodes) || []).filter(function (e) { return !e.played; }).length;
  }

  function total(list) {
    return (list || []).reduce(function (n, p) { return n + unplayed(p); }, 0);
  }

  function latest(pod) {
    var eps = (pod && pod.episodes) || [];
    return eps.length ? eps[0] : null;
  }

  function nextEpisode(pod) {
    var eps = (pod && pod.episodes) || [];
    for (var i = 0; i < eps.length; i++) if (!eps[i].played) return eps[i];
    return null;
  }

  function add(list, input) {
    var cur = (list || []).slice();
    if (cur.length >= MAX_PODCASTS) return cur;
    var name = str(input && input.name, 60);
    if (!name) return cur;
    var base = slug(name), id = base, n = 2;
    while (find(cur, id)) { id = base + '-' + n; n += 1; }
    var episodeTitle = str(input && input.episodeTitle, 90);
    var episodes = [];
    if (episodeTitle) {
      episodes.push({ id: base + '-1', title: episodeTitle, min: Number.isFinite(input.min) && input.min > 0 ? Math.round(input.min) : 0, played: false });
    }
    cur.push({ id: id, name: name, host: str(input && input.host, 60) || 'Independent', episodes: episodes });
    return cur;
  }

  function remove(list, id) {
    return (list || []).filter(function (p) { return p.id !== id; });
  }

  function markListened(list, podId, episodeId) {
    var podIdFound = false;
    var marked = null;
    var next = (list || []).map(function (p) {
      if (p.id !== podId) return p;
      podIdFound = true;
      var eps = (p.episodes || []).map(function (e) { return Object.assign({}, e); });
      var target = null;
      if (episodeId) {
        for (var i = 0; i < eps.length; i++) if (eps[i].id === episodeId && !eps[i].played) { target = eps[i]; break; }
      } else {
        for (var j = 0; j < eps.length; j++) if (!eps[j].played) { target = eps[j]; break; }
      }
      if (target) { target.played = true; marked = target; }
      return Object.assign({}, p, { episodes: eps });
    });
    if (!podIdFound) return { list: list || [], episode: null, remaining: 0 };
    var after = find(next, podId);
    return { list: next, episode: marked, remaining: unplayed(after) };
  }

  function countLabel(n) {
    if (!n) return 'Caught up';
    return n + ' new';
  }

  function summary(list) {
    return { podcasts: (list || []).length, unplayed: total(list) };
  }

  function fmtMin(min) {
    var m = Math.round(Number(min) || 0);
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + 'h' + (r ? ' ' + r + 'm' : '');
  }

  return {
    MAX_PODCASTS: MAX_PODCASTS, MAX_EPISODES: MAX_EPISODES,
    seed: seed, slug: slug, normalise: normalise, find: find,
    unplayed: unplayed, total: total, latest: latest, nextEpisode: nextEpisode,
    add: add, remove: remove, markListened: markListened,
    countLabel: countLabel, summary: summary, fmtMin: fmtMin
  };
});
