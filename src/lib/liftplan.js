/* Dayward lift plan: the plates to load for a target weight, a plan line that
   has to name numbers you can actually lift, and a plan that moves on from the
   sets you really logged. Everything reads state.sessions; nothing is invented. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardLiftplan = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var BAR_KG = 20;
  var PLATES_KG = [25, 20, 15, 10, 5, 2.5, 1.25];

  function round1(n) { return Math.round(n * 10) / 10; }

  /* Plates per side for a target weight, largest first. Reports the nearest
     loadable weight when the target cannot be made with the plates on hand. */
  function plates(targetKg, opts) {
    opts = opts || {};
    var bar = opts.barKg != null ? Number(opts.barKg) : BAR_KG;
    var avail = Array.isArray(opts.plates) ? opts.plates.slice().sort(function (a, b) { return b - a; }) : PLATES_KG;
    var target = Number(targetKg);
    if (!(target > 0)) return { ok: false, error: 'Give a weight to load.', perSide: [], totalKg: bar };
    if (target < bar) return { ok: false, error: 'The bar alone is ' + bar + ' kg.', perSide: [], totalKg: bar };
    var perSide = round1((target - bar) / 2);
    var left = perSide;
    var out = [];
    avail.forEach(function (pl) {
      while (left >= pl - 1e-9) { out.push(pl); left = round1(left - pl); }
    });
    var loaded = round1(out.reduce(function (n, x) { return n + x; }, 0));
    var total = round1(bar + loaded * 2);
    if (Math.abs(total - target) > 1e-9) {
      return { ok: false, error: target + ' kg is not loadable with these plates - nearest is ' + total + ' kg.', perSide: out, totalKg: total, targetKg: target };
    }
    return { ok: true, perSide: out, platesKg: loaded, totalKg: total, barKg: bar };
  }

  var VAGUE = /fairly|somewhat|moderate|heavy|light|hard|easy|failure|amrap|as many|few|ish|roughly|about|around|comfortably|tough/i;
  var RANGE = /\b\d+\s*(?:-|to|–)\s*\d+\b/i;

  /* A plan line has to name sets, reps and a weight in kg. Vague effort words and
     rep ranges are refused, so there is always a number to put on the bar. */
  function parsePlan(text) {
    var s = String(text || '').trim();
    if (!s) return { ok: false, error: 'Write a plan with a number you can lift, like 3 sets of 8 at 60 kg.' };
    if (VAGUE.test(s)) return { ok: false, error: 'Name the numbers instead: sets, reps and the kg you will lift.' };
    if (RANGE.test(s)) return { ok: false, error: 'Pick one rep count, not a range: 3 sets of 8 at 60 kg.' };
    var sr = /(\d+)\s*(?:sets?|x|×)?\s*(?:of\s*)?(\d{1,3})\b/i.exec(s.replace(/@/g, ' @ '));
    var kgM = /@\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:kg|kgs|kilo|kilos)\b/i.exec(s);
    var sets = sr ? parseInt(sr[1], 10) : 0;
    var reps = sr ? parseInt(sr[2], 10) : 0;
    if (!sr) {
      var repM = /(\d{1,3})\s*(?:reps?|repetitions?)?\b/i.exec(s);
      if (repM) reps = parseInt(repM[1], 10);
    }
    if (!kgM) return { ok: false, error: 'Add the weight in kg: 3 sets of 8 at 60 kg.' };
    var kg = parseFloat(kgM[1] != null ? kgM[1] : kgM[2]);
    if (!(sets > 0)) sets = 3;
    if (!(reps > 0)) return { ok: false, error: 'Add the reps you will hit, like 3 sets of 8 at 60 kg.' };
    if (!(kg >= BAR_KG)) return { ok: false, error: 'The bar is ' + BAR_KG + ' kg on its own.' };
    if (sets > 12 || reps > 50) return { ok: false, error: 'That is more than a working set: keep sets to 12 and reps to 50.' };
    return { ok: true, sets: sets, reps: reps, kg: kg };
  }

  function sameName(a, b) {
    return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
  }

  /* What you did last time for this lift, from the session log. */
  function lastTime(sessions, name) {
    var list = (Array.isArray(sessions) ? sessions : []).filter(function (s) { return s && s.date && Array.isArray(s.exercises); });
    list.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    for (var i = 0; i < list.length; i++) {
      for (var j = 0; j < list[i].exercises.length; j++) {
        var ex = list[i].exercises[j];
        if (!ex || !sameName(ex.name, name)) continue;
        var sets = Array.isArray(ex.sets) ? ex.sets.filter(function (x) { return x && x.kg > 0 && x.reps > 0; }) : [];
        if (!sets.length) continue;
        var best = sets.reduce(function (a, b) { return (b.kg > a.kg || (b.kg === a.kg && b.reps > a.reps)) ? b : a; }, sets[0]);
        return { date: list[i].date, sets: sets.length, kg: best.kg, reps: best.reps, all: sets };
      }
    }
    return null;
  }

  /* After a session: add a plate when you hit every rep, hold when you did not. */
  function advance(plan, sessions) {
    var p = plan && plan.exercise ? plan : null;
    if (!p) return null;
    var last = lastTime(sessions, p.exercise);
    if (!last) return { kg: p.kg, sets: p.sets, reps: p.reps, changed: false, reason: '', last: null };
    if (p.from && last.date <= p.from) return { kg: p.kg, sets: p.sets, reps: p.reps, changed: false, reason: '', last: last };
    var hit = last.sets >= p.sets && last.reps >= p.reps;
    var kg = hit ? round1(p.kg + 2.5) : p.kg;
    return {
      kg: kg, sets: p.sets, reps: p.reps, changed: kg !== p.kg, last: last,
      reason: hit ? ('You hit ' + last.sets + ' x ' + last.reps + ' at ' + last.kg + ' kg, so the bar goes up 2.5 kg.') : ('You got ' + last.reps + ' of ' + p.reps + ' reps, so the weight holds.')
    };
  }

  return {
    BAR_KG: BAR_KG, PLATES_KG: PLATES_KG,
    plates: plates, parsePlan: parsePlan, lastTime: lastTime, advance: advance
  };
});
