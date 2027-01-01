/* Dayward station rhythm: which equipment you use on which weekday, taken from
   your own logged sessions, and a superset builder that pairs a lift on a busy
   station with one on a free station so you alternate instead of waiting. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardRhythm = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  function parseIso(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  }
  function addDays(iso, n) {
    var d = parseIso(iso);
    if (!d) return '';
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function dayIndex(iso) {
    var d = parseIso(iso);
    return d ? (d.getUTCDay() + 6) % 7 : -1;
  }

  /* Which piece of kit a lift name belongs to. */
  function stationFor(name) {
    var n = String(name || '').toLowerCase();
    if (!n) return '';
    if (/smith/.test(n)) return 'Smith machine';
    if (/cable|pulldown|pushdown|rope|face pull/.test(n)) return 'Cable stack';
    if (/dumbbell|\bdb\b/.test(n)) return 'Dumbbells';
    if (/kettlebell/.test(n)) return 'Kettlebell';
    if (/band/.test(n)) return 'Bands';
    if (/barbell|deadlift|bench press|back squat|front squat|overhead press|bent row|barbell row/.test(n)) return 'Barbell';
    if (/leg press|hack squat|pec deck|leg extension|leg curl|machine|sled/.test(n)) return 'Machine';
    if (/pull-up|push-up|plank|dip|chin-up|bodyweight/.test(n)) return 'Bodyweight';
    return 'Other';
  }

  function cleanSessions(sessions) {
    return (Array.isArray(sessions) ? sessions : []).filter(function (s) {
      return s && parseIso(s.date) && Array.isArray(s.exercises) && s.exercises.length;
    });
  }

  /* stations x weekday counts: one count per session per station. */
  function rhythm(sessions) {
    var list = cleanSessions(sessions);
    var map = {}, dates = [], seenDay = {};
    list.forEach(function (s) {
      if (!seenDay[s.date]) { seenDay[s.date] = 1; dates.push(s.date); }
      var day = dayIndex(s.date);
      var here = {};
      s.exercises.forEach(function (ex) {
        var st = stationFor(ex && ex.name);
        if (!st || st === 'Other') return;
        here[st] = 1;
      });
      Object.keys(here).forEach(function (st) {
        if (!map[st]) map[st] = { name: st, days: [0, 0, 0, 0, 0, 0, 0], total: 0 };
        map[st].days[day] += 1;
        map[st].total += 1;
      });
    });
    var stations = Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return b.total - a.total || a.name.localeCompare(b.name); });
    var perDay = [0, 0, 0, 0, 0, 0, 0];
    dates.forEach(function (d) { perDay[dayIndex(d)] += 1; });
    return { sessions: list.length, days: perDay, stations: stations };
  }

  /* Who owns what on a given day: a station counts as busy when you have used it
     on two or more of your past sessions on that weekday. */
  function owners(sessions, iso) {
    var r = rhythm(sessions);
    var day = dayIndex(iso);
    var of = day >= 0 ? r.days[day] : 0;
    var busy = [], quiet = [];
    if (day >= 0) {
      r.stations.forEach(function (st) {
        var count = st.days[day];
        if (count >= 2) busy.push({ name: st.name, count: count, of: of });
        else quiet.push({ name: st.name, count: count, of: of });
      });
    }
    return { weekday: day, of: of, busy: busy, quiet: quiet, sessions: r.sessions };
  }

  function ownerNote(owner) {
    if (!owner || !owner.busy.length) return '';
    var top = owner.busy[0];
    var day = DAYS[owner.weekday] || '';
    var word = top.count === 1 ? 'session' : 'sessions';
    return top.name + ' has taken ' + top.count + ' of your ' + owner.of + ' ' + day + ' ' + word + '.';
  }

  /* Pair lifts on a busy station with lifts on a free one, so the pair alternates. */
  function supersets(exercises, busyNames) {
    var list = (Array.isArray(exercises) ? exercises : []).filter(function (e) { return e && e.name; }).map(function (e, i) {
      return { index: i, name: e.name, station: stationFor(e.name), sets: Number(e.sets) > 0 ? Number(e.sets) : 3 };
    });
    var busy = {};
    (busyNames || []).forEach(function (b) { busy[b] = 1; });
    var hot = [], cold = [];
    list.forEach(function (e) { (busy[e.station] ? hot : cold).push(e); });
    var pairs = [], used = {};
    hot.forEach(function (h) {
      if (used[h.index]) return;
      var mate = null;
      for (var i = 0; i < cold.length; i++) {
        if (!used[cold[i].index] && cold[i].station !== h.station) { mate = cold[i]; break; }
      }
      if (!mate) return;
      used[h.index] = 1; used[mate.index] = 1;
      pairs.push({ a: h, b: mate, rounds: Math.max(h.sets, mate.sets) });
    });
    var solo = list.filter(function (e) { return !used[e.index]; });
    return { pairs: pairs, solo: solo };
  }

  /* The order you work a pair: A1 B1 A2 B2, with the longer side finishing itself. */
  function rotation(pair) {
    if (!pair || !pair.a || !pair.b) return [];
    var out = [];
    var rounds = Math.max(1, Number(pair.rounds) || Math.max(pair.a.sets || 1, pair.b.sets || 1));
    for (var i = 1; i <= rounds; i++) {
      if (i <= (pair.a.sets || rounds)) out.push({ side: 'A', name: pair.a.name, round: i });
      if (i <= (pair.b.sets || rounds)) out.push({ side: 'B', name: pair.b.name, round: i });
    }
    return out;
  }

  return {
    DAYS: DAYS, dayIndex: dayIndex, addDays: addDays, stationFor: stationFor,
    rhythm: rhythm, owners: owners, ownerNote: ownerNote, supersets: supersets, rotation: rotation
  };
});
