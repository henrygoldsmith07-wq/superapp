/*
 * Dayward — keyboard shortcuts: one pure planner the shell and the tests share.
 * 1–9 jump to tabs, W toggles the week, / opens the palette, ? the cheatsheet.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardKeys = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TABS = ['today', 'move', 'screen', 'sleep', 'supps', 'study', 'money'];

  var TAB_LABELS = {
    today: 'Today',
    move: 'Move',
    screen: 'Screen',
    sleep: 'Sleep',
    supps: 'Supps',
    study: 'Study',
    money: 'Money'
  };

  var COMMANDS = TABS.map(function (tab, i) {
    return { id: tab, label: TAB_LABELS[tab], hint: String(i + 1), group: 'Tabs', action: { type: 'tab', tab: tab } };
  }).concat([
    { id: 'week', label: 'Week — last 7 days', hint: 'W', group: 'Screens', action: { type: 'week' } },
    { id: 'yearlog', label: 'Year log', group: 'Screens', action: { type: 'yearlog' } },
    { id: 'calendar', label: 'Calendar', group: 'Screens', action: { type: 'calendar' } },
    { id: 'reminders', label: 'Reminders — today\u2019s schedule', group: 'Screens', action: { type: 'reminders' } },
    { id: 'settings', label: 'Settings and backup', group: 'Screens', action: { type: 'settings' } },
    { id: 'ask', label: 'Ask Dayward', group: 'Actions', action: { type: 'ask' } },
    { id: 'shortcuts', label: 'Keyboard shortcuts', hint: '?', group: 'Actions', action: { type: 'cheatsheet' } }
  ]);

  var SHORTCUTS = [
    { keys: ['1', '–', '7'], label: 'Tabs: Today, Move, Screen, Sleep, Supps, Study, Money' },
    { keys: ['W'], label: 'Week — last 7 days' },
    { keys: ['/'], label: 'Open the palette' },
    { keys: ['?'], label: 'This cheatsheet' },
    { keys: ['Esc'], label: 'Close the palette or this cheatsheet' }
  ];

  function normalise(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function match(query) {
    var needle = normalise(query);
    if (!needle) return COMMANDS.slice();
    return COMMANDS.filter(function (c) {
      return normalise(c.label + ' ' + c.group + ' ' + c.id).indexOf(needle) !== -1;
    });
  }

  /*
   * plan(ev, ctx) -> action or null.
   * ev:  { key, ctrlKey, metaKey, altKey }
   * ctx: { typing: true when focus is in an input/textarea/select/contenteditable,
   *        modal:  true when a dialog is open }
   * Shortcuts never fire while typing, inside a dialog, or with a modifier held
   * (so Ctrl+W still closes the tab).
   */
  function plan(ev, ctx) {
    if (!ev || typeof ev.key !== 'string' || !ev.key) return null;
    if (ctx && (ctx.typing || ctx.modal)) return null;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return null;
    var key = ev.key;
    if (key.length === 1 && key >= '1' && key <= '9') {
      var idx = key.charCodeAt(0) - 49;
      if (idx < TABS.length) return { type: 'tab', tab: TABS[idx] };
      return null;
    }
    var low = key.toLowerCase();
    if (low === 'w') return { type: 'week' };
    if (key === '/') return { type: 'palette' };
    if (key === '?') return { type: 'cheatsheet' };
    return null;
  }

  return {
    TABS: TABS,
    COMMANDS: COMMANDS,
    SHORTCUTS: SHORTCUTS,
    match: match,
    plan: plan
  };
});
