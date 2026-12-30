/* Dayward — Excuse check: fact-checks an excuse against today's log.
 * Pure logic; Today passes the live values in ctx so the copy always matches the data.
 * 26 patterns route to the day's data checks; every reply is a coach line, never an insult. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardExcuse = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fmtMin(mins) {
    var m = Math.max(0, Math.round(mins));
    var h = Math.floor(m / 60), r = m % 60;
    return h ? (h + 'h ' + String(r).padStart(2, '0') + 'm') : (r + 'm');
  }
  function fmtKg(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  var RULES = [
    { key: 'supps', re: /\b(magnesium|supps?|supplements?|vitamins?|creatine|omega|pills?|capsules?|tablets?|stack)\b/ },
    { key: 'kids', re: /\b(kids?|children|child|baby|toddler|school run|nursery|daycare|drop-?off|pick-?up|parent\w*)\b/ },
    { key: 'travel', re: /\b(travel\w*|trip|flight|airport|hotel|holiday|vacation|road ?trip|flying|abroad|train journey)\b/ },
    { key: 'chores', re: /\b(chores?|cleaning|cleaned|tidying|tidy|cooking|shopping|groceries|errands?|washing up|vacuum\w*|dishes)\b/ },
    { key: 'money', re: /\b(no money|broke|expensive|can'?t afford|couldn'?t afford|cost|pricey|membership|gym fee)\b/ },
    { key: 'restday', re: /\b(rest day|recovery day|day off|planned rest|deload)\b/ },
    { key: 'hungry', re: /\b(hungry|starving|haven'?t eaten|skipped (lunch|breakfast|dinner)|no (lunch|breakfast|dinner))\b/ },
    { key: 'slump', re: /\b(slump|sluggish|drained|low energy|no energy|running on empty|afternoon dip)\b/ },
    { key: 'rest', re: /\b(sick|ill|unwell|flu|fever|period|cramps|migraine|headache|nauseous|caught a cold|man flu)\b/ },
    { key: 'sore', re: /\b(sore|soreness|aching|aches?|hurt\w*|pain\w*|injur\w*|twinge|stiff|doms)\b/ },
    { key: 'did', re: /\b(i did it|i finished|i trained|i took (it|them)|already done|done already|i showed up|i went for a (run|walk)|i went to the gym)\b/ },
    { key: 'drink', re: /\b(hangover|hangovers|hungover|drunk|drinking|beers?|wine|booze|alcohol|pub|night out)\b/ },
    { key: 'wake', re: /\b(overslept|oversleep|alarm|slept in|woke up late|early start)\b/ },
    { key: 'timeofday', re: /\b(this morning|this afternoon|this evening|tonight|too early|too late|early morning|late evening|afternoon|midday|lunchtime|before work|after work|at night|first thing)\b/ },
    { key: 'weather', re: /\b(rain\w*|raining|rainy|cold|freez\w*|hot|heat|heatwave|wind\w*|snow\w*|weather|storm\w*)\b/ },
    { key: 'motivation', re: /\b(cba|can'?t be bothered|couldn'?t be bothered|not bothered|lazy|motivation|motivated|don'?t feel like|didn'?t feel like|no mood|can'?t face)\b/ },
    { key: 'kit', re: /\b(laundry|kit|clothes|trainers|shoes|leggings|gym gear|towel|shorts)\b/ },
    { key: 'commute', re: /\b(traffic|commute|delayed|the train|the bus|bus was|tube|roadworks?|stuck in)\b/ },
    { key: 'social', re: /\b(friends|party|birthday|dinner|date night|drinks|seeing people|plans|catch-up|catch up)\b/ },
    { key: 'bored', re: /\b(bored|boring|dull|same routine|treadmill sucks|bland)\b/ },
    { key: 'forgot', re: /\b(forgot|forgotten|forget|didn'?t remember|slipped my mind)\b/ },
    { key: 'rough', re: /\b(rough day|bad day|rough|stress\w*|overwhelm\w*|anxious|anxiety|burnt out|burned out|feeling low|low mood)\b/ },
    { key: 'sleep', re: /\b(sleep|slept|sleeping|sleepy|tired|exhaust\w*|knackered|insomnia|bed|bedtime|wake|woke|nap|rest|rested|hangover)\b/ },
    { key: 'screen', re: /\b(phone|screens?|scrolling|scrolled|scroll|insta\w*|tiktok|youtube|doom\w*|distracted|games?|gaming|tv|netflix|binge\w*)\b/ },
    { key: 'move', re: /\b(gym|work\s?out|worked out|working out|train\w*|lift\w*|legs?|push|pull|exercis\w*|ran|run|walk\w*|cardio|session|move|moved|moving|steps?|active)\b/ },
    { key: 'time', re: /\b(busy|work|working|meeting\w*|deadline|late|school|class|essay|exam\w*|stuck|no time)\b/ }
  ];

  var SUPP_NAMES = { creatine: 'creatine', d3: 'vitamin D3', omega: 'omega-3', mag: 'magnesium' };

  function matchRule(text) {
    for (var i = 0; i < RULES.length; i++) if (RULES[i].re.test(text)) return RULES[i].key;
    return null;
  }
  function firstMissing(supps) {
    var order = ['mag', 'omega', 'd3', 'creatine'];
    for (var i = 0; i < order.length; i++) if (supps[order[i]] === false) return order[i];
    return null;
  }
  function suppLine(pick, ctx) {
    return pick === 'mag' ? (' Take it at ' + (ctx.magTime || '21:00') + '.') : ' Go take it.';
  }

  function check(text, ctx) {
    ctx = ctx || {};
    var norm = String(text == null ? '' : text).trim().toLowerCase().replace(/[\u2019']/g, "'");
    if (!norm) return null;
    var key = matchRule(norm);
    var sleep = Number(ctx.sleepMin) || 0;
    var short = sleep > 0 && sleep < 420;
    var screen = Number(ctx.screenMin) || 0;
    var capMin = Number(ctx.capMin) || 180;
    var capLabel = ctx.capLabel || (Math.round(capMin / 60) + 'h');
    var supps = ctx.supps || {};
    var move = ctx.moveTitle || 'Move';
    var logged = move + ' is logged';

    if (key === 'sleep') {
      if (short) return { real: true, fact: 'Sleep log: ' + fmtMin(sleep) + ' — real. Bed by ' + (ctx.lights || '22:30') + ' tonight.' };
      return { real: false, fact: 'Your sleep log says ' + fmtMin(sleep) + '. Nice try.' };
    }
    if (key === 'move') {
      if (ctx.moveDone) {
        var vol = Number(ctx.volumeKg) > 0 ? ', ' + fmtKg(ctx.volumeKg) + ' kg lifted' : '';
        return { real: false, fact: move + ' is already logged' + vol + '. Nice try.' };
      }
      return { real: true, fact: 'Move log is empty today. Fair — 10 minutes counts.' };
    }
    if (key === 'screen') {
      var over = screen - capMin;
      if (over > 0) return { real: true, fact: 'Screen log: ' + fmtMin(screen) + ' — over your ' + capLabel + ' cap. Real.' };
      return { real: false, fact: fmtMin(screen) + ' on screen — ' + fmtMin(-over) + ' under your ' + capLabel + ' cap. Nice try.' };
    }
    if (key === 'supps') {
      var pick = null;
      if (/\bmagnesium\b/.test(norm)) pick = 'mag';
      else if (/\bcreatine\b/.test(norm)) pick = 'creatine';
      else if (/\bomega\b/.test(norm)) pick = 'omega';
      else if (/\bvitamin d3?\b/.test(norm)) pick = 'd3';
      if (!pick) pick = firstMissing(supps);
      if (pick && supps[pick] === false) return { real: true, fact: 'Fair — ' + SUPP_NAMES[pick] + ' is still open.' + suppLine(pick, ctx) };
      if (pick) return { real: false, fact: cap(SUPP_NAMES[pick]) + ' is already logged today. Nice try.' };
      return { real: false, fact: 'Supp log: all 4 taken today. Nice try.' };
    }
    if (key === 'time') {
      if (ctx.moveDone) return { real: false, fact: 'Busy or not, ' + move + ' is logged. Nice try.' };
      return { real: true, fact: 'Nothing logged yet. Fair — the day is not over.' };
    }
    if (key === 'drink') {
      if (short) return { real: true, fact: 'Sleep log: ' + fmtMin(sleep) + ' after a night out. Fair — water, then bed.' };
      return { real: false, fact: 'Sleep log: ' + fmtMin(sleep) + '. The night out cost you nothing.' };
    }
    if (key === 'wake') {
      if (short) return { real: true, fact: 'Sleep log: ' + fmtMin(sleep) + '. Fair — set two alarms tonight.' };
      return { real: false, fact: 'Sleep log says ' + fmtMin(sleep) + '. Alarm was not the issue.' };
    }
    if (key === 'weather') {
      if (ctx.moveDone) return { real: false, fact: logged + '. Weather was not the blocker.' };
      return { real: true, fact: 'Fair — 10 minutes outside still counts, rain or not.' };
    }
    if (key === 'sore') {
      return { real: true, fact: 'Fair — sore means go lighter. Walk 10 minutes.' };
    }
    if (key === 'rest') {
      return { real: true, fact: 'That one is real. Rest up and come back tomorrow.' };
    }
    if (key === 'motivation') {
      if (ctx.moveDone) return { real: false, fact: logged + '. Motivation is optional. Nice try.' };
      return { real: true, fact: 'Fair — motivation follows action. Ten minutes, then decide.' };
    }
    if (key === 'kit') {
      if (ctx.moveDone) return { real: false, fact: logged + '. Laundry was not the blocker.' };
      return { real: true, fact: 'Fair — bodyweight at home counts. Ten minutes.' };
    }
    if (key === 'commute') {
      if (ctx.moveDone) return { real: false, fact: logged + '. Traffic was not the blocker.' };
      return { real: true, fact: 'Fair — the day is not over. Ten minutes when home.' };
    }
    if (key === 'social') {
      if (ctx.moveDone) return { real: false, fact: logged + '. The catch-up cost you nothing.' };
      return { real: true, fact: 'Fair — enjoy the evening. Ten minutes tomorrow.' };
    }
    if (key === 'bored') {
      if (ctx.moveDone) return { real: false, fact: logged + '. Boring, and done. Nice try.' };
      return { real: true, fact: 'Fair — change the exercise, not the habit. Pick one.' };
    }
    if (key === 'forgot') {
      var miss = firstMissing(supps);
      if (miss) return { real: true, fact: 'Fair — ' + SUPP_NAMES[miss] + ' is still open.' + suppLine(miss, ctx) };
      return { real: false, fact: 'Nothing forgotten — all four are logged. Nice try.' };
    }
    if (key === 'rough') {
      return { real: true, fact: 'That one is real. Go gently today.' };
    }
    if (key === 'did') {
      if (ctx.moveDone) return { real: true, fact: 'Then you are done — the log backs you up.' };
      return { real: false, fact: 'Log says nothing yet. Go make it true.' };
    }
    if (key === 'timeofday') {
      if (ctx.moveDone) return { real: false, fact: logged + '. Time of day is no excuse.' };
      return { real: true, fact: 'Fair — the day is not over. Ten minutes fits.' };
    }
    if (key === 'kids') {
      if (ctx.moveDone) return { real: false, fact: logged + '. The kids were not the blocker.' };
      return { real: true, fact: 'Fair — kids come first. Ten minutes once they rest.' };
    }
    if (key === 'travel') {
      if (ctx.moveDone) return { real: false, fact: logged + '. Travel was not the blocker.' };
      return { real: true, fact: 'Fair — hotel-room push-ups count. Ten minutes.' };
    }
    if (key === 'chores') {
      if (ctx.moveDone) return { real: false, fact: logged + '. Chores were not the blocker.' };
      return { real: true, fact: 'Fair — chores count as steps. Ten minutes after.' };
    }
    if (key === 'money') {
      if (ctx.moveDone) return { real: false, fact: logged + '. Cost was not the blocker.' };
      return { real: true, fact: 'Fair — bodyweight at home is free. Ten minutes.' };
    }
    if (key === 'restday') {
      if (ctx.moveDone) return { real: false, fact: logged + ', rest day or not. Nice try.' };
      return { real: true, fact: 'Fair — planned rest counts. Back at it tomorrow.' };
    }
    if (key === 'hungry') {
      if (ctx.moveDone) return { real: false, fact: logged + '. Lunch was not the blocker.' };
      return { real: true, fact: 'Fair — eat first, then ten minutes. Fuel helps.' };
    }
    if (key === 'slump') {
      if (short) return { real: true, fact: 'Sleep log: ' + fmtMin(sleep) + '. Fair — an early night tonight.' };
      return { real: false, fact: 'Sleep log: ' + fmtMin(sleep) + '. Ten minutes will wake you.' };
    }
    return { real: false, fact: 'No log backs that up. Still counts — get moving.' };
  }

  function tally(excuses, monthPrefix) {
    var total = 0, real = 0;
    (excuses || []).forEach(function (e) {
      if (!e || typeof e.date !== 'string' || e.date.slice(0, 7) !== monthPrefix) return;
      total++;
      if (e.real) real++;
    });
    return { total: total, real: real };
  }

  return { check: check, tally: tally, fmtMin: fmtMin };
});
