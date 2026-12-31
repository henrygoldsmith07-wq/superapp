/*
 * AI onboarding plan — turns a plain sentence ("sleep earlier, train 3x a week")
 * into a small Dayward setup through a keyless free endpoint (pollinations.ai),
 * with a deterministic keyword fallback so onboarding always completes.
 * Pure module: no DOM, no storage; fetch is injected for tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardAiPlan = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ENDPOINT = 'https://text.pollinations.ai/';
  var TIMEOUT_MS = 8000;
  var MAX_CHARS = 240;
  var FOCUS = ['move', 'screen', 'sleep', 'supps'];
  var MOVE_PICKS = ['Push day', 'Pull day', 'Leg day', 'Full body', 'Walk only'];
  var AI_NOTE = 'Your words go to pollinations.ai, a free keyless service. Dayward stores nothing there.';

  function clean(v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; }
  function uniq(list) { return list.filter(function (x, i) { return list.indexOf(x) === i; }); }

  function buildPrompt(text) {
    var goal = clean(text, MAX_CHARS);
    return [
      'Return ONLY this JSON shape, no explanation, no markdown: {"focus":["move"],"movePick":"Push day","bedtimeMin":1380,"wakeMin":420,"screenCapH":2,"habits":["Walk 20 minutes","No phone in bed"]}.',
      'Fill it for the goal: ' + (goal || 'feel better every day') + '.',
      'focus: 1 to 4 of move, screen, sleep, supps. movePick: one of ' + MOVE_PICKS.join(', ') + '.',
      'bedtimeMin and wakeMin: minutes after midnight, sleep 4 to 10 hours. screenCapH: 2 or 3. habits: 2 or 3 daily actions, each under 32 characters.'
    ].join(' ');
  }

  function firstJson(text) {
    if (typeof text !== 'string') return null;
    var s = text.replace(/```[a-zA-Z]*/g, ' ').trim();
    var a = s.indexOf('{');
    var b = s.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
  }

  function parseResponse(text) {
    var o = firstJson(text);
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    var focus = Array.isArray(o.focus) ? uniq(o.focus.filter(function (f) { return FOCUS.indexOf(f) >= 0; })).slice(0, 4) : [];
    var movePick = MOVE_PICKS.indexOf(o.movePick) >= 0 ? o.movePick : null;
    var bed = Number(o.bedtimeMin), wake = Number(o.wakeMin);
    var okSleep = isFinite(bed) && isFinite(wake) && Math.round(bed) === bed && Math.round(wake) === wake && bed >= 0 && bed < 1440 && wake >= 0 && wake < 1440;
    var span = okSleep ? ((wake - bed) % 1440 + 1440) % 1440 : 0;
    if (!(span >= 240 && span <= 600)) { okSleep = false; bed = null; wake = null; }
    var cap = Number(o.screenCapH);
    cap = cap === 2 || cap === 3 ? cap : null;
    var habits = Array.isArray(o.habits) ? uniq(o.habits.map(function (h) { return clean(String(h), 40); }).filter(function (h) { return h.length >= 3; })).slice(0, 3) : [];
    if (!focus.length && !movePick && !okSleep && !cap && !habits.length) return null;
    return { focus: focus, movePick: movePick, bedtimeMin: bed, wakeMin: wake, screenCapH: cap, habits: habits };
  }

  function fallback(text) {
    var t = String(text || '').toLowerCase();
    var focus = [];
    if (/sleep|bed|insomnia|tired|rest|wake/.test(t)) focus.push('sleep');
    if (/train|gym|workout|exercise|run|walk|lift|fit|muscle|swim|cycle|move/.test(t)) focus.push('move');
    if (/scroll|screen|phone|doom|social|instagram|tiktok|youtube/.test(t)) focus.push('screen');
    if (/supp|vitamin|magnesium|creatine|protein|water|drink/.test(t)) focus.push('supps');
    if (!focus.length) focus = ['move', 'sleep'];

    var movePick = 'Push day';
    if (/walk|step/.test(t)) movePick = 'Walk only';
    else if (/leg|squat/.test(t)) movePick = 'Leg day';
    else if (/pull|back|bicep/.test(t)) movePick = 'Pull day';
    else if (/full body|whole body/.test(t)) movePick = 'Full body';

    var bed = 1380, wake = 420;
    if (/sleep|bed|insomnia|tired|rest/.test(t)) { bed = 1350; wake = 420; }
    var screenCapH = /scroll|screen|phone|doom|social|tiktok|instagram/.test(t) ? 2 : 3;

    var habits = [];
    if (focus.indexOf('sleep') >= 0) habits.push('Lights out by 23:00');
    if (focus.indexOf('screen') >= 0) habits.push('No phone in bed');
    if (focus.indexOf('move') >= 0) habits.push('Walk 20 minutes');
    if (focus.indexOf('supps') >= 0) habits.push('Take my supplements');
    if (habits.length < 2 && habits.indexOf('Walk 20 minutes') < 0) habits.push('Walk 20 minutes');
    if (habits.length < 2 && habits.indexOf('No phone in bed') < 0) habits.push('No phone in bed');
    return { focus: focus, movePick: movePick, bedtimeMin: bed, wakeMin: wake, screenCapH: screenCapH, habits: habits.slice(0, 3) };
  }

  function applyFocus(chosen, order) {
    var keys = Array.isArray(order) && order.length ? order : FOCUS;
    var pick = Array.isArray(chosen) ? chosen : [];
    return keys.map(function (k) { return pick.indexOf(k) >= 0; });
  }

  function requestPlan(text, opts) {
    opts = opts || {};
    var fetchFn = opts.fetch || (typeof fetch === 'function' ? fetch : null);
    var fallbackPlan = fallback(text);
    if (!fetchFn) return Promise.resolve({ plan: fallbackPlan, source: 'fallback', reason: 'no-fetch' });
    var timeoutMs = opts.timeoutMs || TIMEOUT_MS;
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = null;
    var timeout = new Promise(function (resolve) {
      timer = setTimeout(function () {
        if (ctrl) { try { ctrl.abort(); } catch (e) {} }
        resolve(null);
      }, timeoutMs);
    });
    var call;
    try {
      call = fetchFn(ENDPOINT + encodeURIComponent(buildPrompt(text)), { method: 'GET', signal: ctrl ? ctrl.signal : undefined });
    } catch (e) {
      return Promise.resolve({ plan: fallbackPlan, source: 'fallback', reason: 'fetch-threw' });
    }
    var body = Promise.resolve(call).then(function (r) {
      if (!r) return { kind: 'empty' };
      var status = typeof r.status === 'number' ? r.status : 200;
      if (status === 402 || status === 429) return { kind: 'busy' };
      if (typeof r.ok === 'boolean' && !r.ok) return { kind: 'empty' };
      var text = typeof r.text === 'function' ? r.text() : (typeof r.text === 'string' ? r.text : null);
      return Promise.resolve(text).then(function (t) {
        if (typeof t === 'string' && /free limit reached|rate.?limit/i.test(t)) return { kind: 'busy' };
        return { kind: 'text', text: t };
      });
    });
    return Promise.race([body, timeout]).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res) return { plan: fallbackPlan, source: 'fallback', reason: 'timeout' };
      if (res.kind === 'busy') return { plan: fallbackPlan, source: 'fallback', reason: 'busy' };
      var parsed = res.kind === 'text' && res.text ? parseResponse(res.text) : null;
      if (parsed) return { plan: parsed, source: 'ai' };
      return { plan: fallbackPlan, source: 'fallback', reason: res.kind === 'text' ? 'unparseable' : 'error' };
    }).catch(function () {
      if (timer) clearTimeout(timer);
      var parsed = raw ? parseResponse(raw) : null;
      if (parsed) return { plan: parsed, source: 'ai' };
      return { plan: fallbackPlan, source: 'fallback', reason: raw ? 'unparseable' : 'timeout' };
    }).catch(function () {
      if (timer) clearTimeout(timer);
      return { plan: fallbackPlan, source: 'fallback', reason: 'error' };
    });
  }

  return {
    ENDPOINT: ENDPOINT, TIMEOUT_MS: TIMEOUT_MS, MAX_CHARS: MAX_CHARS, FOCUS: FOCUS,
    MOVE_PICKS: MOVE_PICKS, AI_NOTE: AI_NOTE,
    buildPrompt: buildPrompt, parseResponse: parseResponse, fallback: fallback, applyFocus: applyFocus, requestPlan: requestPlan
  };
});
