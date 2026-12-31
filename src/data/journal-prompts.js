/*
 * Journal prompts — 30 short prompts across six categories, shown in the day-note sheet.
 * Pure data + tiny helpers; rendering lives in app.js.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardJournalPrompts = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CATEGORIES = ['Mood', 'Sleep', 'Screen', 'Move', 'Grateful', 'Plans'];

  var PROMPTS = [
    { id: 'j1', category: 'Mood', text: 'What lifted your mood today, even a little?' },
    { id: 'j2', category: 'Mood', text: 'Where did you feel most like yourself today?' },
    { id: 'j3', category: 'Mood', text: 'What would you tell yesterday\u2019s version of you?' },
    { id: 'j4', category: 'Mood', text: 'What drained you most today, and what would you cut?' },
    { id: 'j5', category: 'Mood', text: 'Name the feeling under the surface. What is it really?' },
    { id: 'j6', category: 'Sleep', text: 'What time did the lights go out, and what kept them on?' },
    { id: 'j7', category: 'Sleep', text: 'What would make tomorrow\u2019s wake-up easier?' },
    { id: 'j8', category: 'Sleep', text: 'How did the first ten minutes after waking feel?' },
    { id: 'j9', category: 'Sleep', text: 'What did you do in the hour before bed?' },
    { id: 'j10', category: 'Sleep', text: 'What is one thing to try tonight instead of scrolling?' },
    { id: 'j11', category: 'Screen', text: 'What did you open your phone for that you did not need?' },
    { id: 'j12', category: 'Screen', text: 'Which app took the most time today, and why?' },
    { id: 'j13', category: 'Screen', text: 'What did you miss while looking at a screen?' },
    { id: 'j14', category: 'Screen', text: 'What would you do if the phone stayed in the other room?' },
    { id: 'j15', category: 'Screen', text: 'Which notification could you turn off tonight?' },
    { id: 'j16', category: 'Move', text: 'What moved today, and how did it feel?' },
    { id: 'j17', category: 'Move', text: 'What is the smallest thing you could do tomorrow?' },
    { id: 'j18', category: 'Move', text: 'When did your body feel strongest this week?' },
    { id: 'j19', category: 'Move', text: 'What would make a 20-minute walk easy to start?' },
    { id: 'j20', category: 'Move', text: 'What did you skip today, and was it worth it?' },
    { id: 'j21', category: 'Grateful', text: 'Name three ordinary things that went right today.' },
    { id: 'j22', category: 'Grateful', text: 'Who made today easier, and how?' },
    { id: 'j23', category: 'Grateful', text: 'What do you have today that you once hoped for?' },
    { id: 'j24', category: 'Grateful', text: 'What is one thing worth remembering about today?' },
    { id: 'j25', category: 'Grateful', text: 'What did your body do for you today?' },
    { id: 'j26', category: 'Plans', text: 'What is the one thing tomorrow needs from you?' },
    { id: 'j27', category: 'Plans', text: 'What are you avoiding, and what is the first step?' },
    { id: 'j28', category: 'Plans', text: 'What would make this week feel like a win by Friday?' },
    { id: 'j29', category: 'Plans', text: 'What did you learn today that changes tomorrow?' },
    { id: 'j30', category: 'Plans', text: 'What is one thing to let go of before the week ends?' }
  ];

  function byCategory(cat) {
    return PROMPTS.filter(function (p) { return p.category === cat; });
  }

  function pick(cat, n) {
    var list = cat ? byCategory(cat) : PROMPTS;
    if (!list.length) return null;
    var i = ((n || 0) % list.length + list.length) % list.length;
    return list[i];
  }

  return { CATEGORIES: CATEGORIES, PROMPTS: PROMPTS, byCategory: byCategory, pick: pick };
});
