/*
 * Dayward Data lineage — one honest line per number on screen: where it comes
 * from, how it is computed, when it last changed, and the decision it informs.
 * Pure: takes a plain snapshot, returns plain rows (no DOM, no state).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardLineage = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(min) {
    min = ((Math.round(min) % 1440) + 1440) % 1440;
    return pad(Math.floor(min / 60)) + ':' + pad(min % 60);
  }
  function duration(min) {
    min = Math.max(0, Math.round(min));
    var h = Math.floor(min / 60), m = min % 60;
    return h + 'h' + (m ? ' ' + pad(m) + 'm' : '');
  }
  function dec(n, d) { return (Math.round(n * Math.pow(10, d == null ? 1 : d)) / Math.pow(10, d == null ? 1 : d)).toFixed(d == null ? 1 : d); }
  function money(pence) { return '£' + (Math.round(pence) / 100).toFixed(2); }
  function mean(list) { return list.length ? list.reduce(function (a, b) { return a + b; }, 0) / list.length : 0; }
  function kg(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* Same sum the Move station uses: sets × reps × load, both hands counted. */
  function exerciseVolume(exercises) {
    return (exercises || []).reduce(function (s, e) {
      if (!e || !e.on) return s;
      return s + (Number(e.sets) || 0) * (Number(e.reps) || 0) * (Number(e.weightKg) || 0) * (e.perHand ? 2 : 1);
    }, 0);
  }

  function build(s) {
    s = s || {};
    var mood = s.mood || {};
    var sleep = s.sleep || {};
    var screen = s.screen || {};
    var supps = s.supps || [];
    var cards = s.cards || {};
    var spend = s.spend || {};
    var finding = s.finding || null;
    var energy = s.energy || null;
    var clockLabel = s.clock || '';
    var dayLabel = s.todayLabel || s.today || '';
    var today = 'Today · ' + clockLabel;
    var sample = 'Sample · ' + dayLabel;

    var sleepMin = sleep.wakeMin != null && sleep.bedMin != null
      ? ((sleep.wakeMin - sleep.bedMin + 1440) % 1440) || 1440 : 0;
    var suppsTaken = supps.filter(function (x) { return x && x.on; }).length;
    var suppsLeft = supps.filter(function (x) { return x && !x.on; }).map(function (x) { return x.name; });
    var volume = exerciseVolume(s.exercises);
    var trained = (s.exercises || []).filter(function (e) { return e && e.on; }).length;
    var avg30 = s.mood30 && s.mood30.length ? mean(s.mood30) : null;

    var rows = [];

    rows.push({
      id: 'mood', icon: mood.icon || 'i-steady',
      name: 'Mood',
      value: mood.score != null ? dec(mood.score, 1) : '—', unit: '/ 10',
      source: 'Your tap on Today',
      how: (mood.label ? 'Tap → ' + mood.label + ' band' : 'Tap → mood band') +
        ' · 0–10: Foggy < 5.5, Flat < 6.3, Steady < 6.9, Bright < 7.4, Wired ≤ 10',
      updated: today,
      informs: 'Which station Today leads with, and your screen curfew'
    });

    rows.push({
      id: 'sleep', icon: 'i-sleep',
      name: 'Sleep',
      value: duration(sleepMin), unit: '',
      source: 'Moon dial on Sleep',
      how: clock(sleep.wakeMin) + ' wake − ' + clock(sleep.bedMin) + ' bedtime = ' + duration(sleepMin),
      updated: today,
      informs: 'Bedtime, your wind-down steps and the Sleep target'
    });

    rows.push({
      id: 'screen', icon: 'i-screen',
      name: 'Screen',
      value: dec((screen.min || 0) / 60, 1), unit: 'h',
      source: 'Screen log on Today',
      how: (screen.min || 0) + ' min ÷ 60 = ' + dec((screen.min || 0) / 60, 1) + ' h · cap ' +
        (screen.capLabel || '3h') + (screen.capFor ? ' for ' + screen.capFor : ''),
      updated: today,
      informs: 'Whether the Screen station is done, and when screens go off'
    });

    rows.push({
      id: 'supps', icon: 'i-supps',
      name: 'Supps',
      value: String(suppsTaken), unit: '/ ' + supps.length,
      source: 'Ticks on the Supps station',
      how: suppsTaken + ' of ' + supps.length + ' ticked' +
        (supps.length ? ' (' + Math.round(suppsTaken / supps.length * 100) + '%)' : '') +
        (suppsLeft.length ? ' · ' + suppsLeft.join(', ') + ' left' : ' · all done'),
      updated: today,
      informs: 'Whether the evening stack still needs a nudge'
    });

    rows.push({
      id: 'move', icon: 'i-move',
      name: 'Move',
      value: kg(volume), unit: 'kg',
      source: 'Move session log',
      how: 'Σ sets × reps × load over ' + trained + ' exercise' + (trained === 1 ? '' : 's'),
      updated: today,
      informs: "Today's Strain in the Energy bank and next session's load"
    });

    rows.push({
      id: 'study', icon: 'i-study',
      name: 'Study',
      value: String(cards.due || 0), unit: 'due',
      source: 'Decks scheduled by SM-2',
      how: (cards.due || 0) + ' of ' + (cards.total || 0) + ' cards fall due on or before ' + dayLabel,
      updated: 'Today · after each grade',
      informs: 'What Study shows first, and the Move rest card'
    });

    rows.push({
      id: 'money', icon: 'i-money',
      name: 'Money',
      value: money(spend.total || 0), unit: '',
      source: (spend.entries || 0) + ' December entries',
      how: 'Σ ' + (spend.entries || 0) + ' entries = ' + money(spend.total || 0) +
        ' of the ' + money(spend.budget || 0) + ' budget',
      updated: 'Today · as you add one',
      informs: 'Left to spend on Money, and the daily allowance'
    });

    if (avg30 != null) {
      rows.push({
        id: 'mood30', icon: 'i-calendar',
        name: 'Mood · 30 days',
        value: dec(avg30, 1), unit: '/ 10',
        source: 'Sample year · last 30 days',
        how: 'Mean of ' + s.mood30.length + ' daily scores to ' + dayLabel,
        updated: sample,
        informs: 'The Year log anchor and its 30-day trend line'
      });
    }

    if (finding) {
      rows.push({
        id: 'pulse', icon: 'i-spark',
        name: 'Pulse finding',
        value: dec(finding.effectSize || 0, 2), unit: 'd',
        source: 'Sample year · ' + (s.historyDays || 0) + ' days',
        how: 'Top of ' + (finding.pairs || 0) + ' pairs by Cohen\'s d × days · ' + (finding.title || ''),
        updated: sample,
        informs: 'The habit Week suggests you test next'
      });
    }

    if (energy) {
      rows.push({
        id: 'energy', icon: 'i-bolt',
        name: 'Energy',
        value: String(energy.score), unit: '/ 100',
        source: 'Sleep, strain, screen, supps',
        how: '0.40 sleep + 0.25 strain + 0.20 screen + 0.15 supps = ' + energy.score,
        updated: today,
        informs: "How heavy today's plan should feel"
      });
    }

    return {
      anchor: {
        label: 'Sent off this phone',
        value: '0',
        unit: 'bytes',
        sub: rows.length + ' numbers traced: your logs on this phone and one sample year. Nothing is uploaded.'
      },
      rows: rows
    };
  }

  return {
    build: build,
    exerciseVolume: exerciseVolume,
    duration: duration,
    clock: clock
  };
});
