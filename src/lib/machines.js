/* Dayward state machines: the smallest explicit model of each piece of state the
   app currently holds in loose booleans, classes or dataset attributes.
   See docs/STATE-MACHINES.md for the states, transitions and the illegal
   transitions the app still allows. Pure — the tests read the same tables. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardMachines = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function machine(id, initial, states, table) {
    return {
      id: id,
      initial: initial,
      states: states.slice(),
      table: table,
      can: function (state, event) { return !!(table[state] && Object.prototype.hasOwnProperty.call(table[state], event)); },
      next: function (state, event) { return this.can(state, event) ? table[state][event] : null; },
      events: function (state) { return table[state] ? Object.keys(table[state]) : []; }
    };
  }

  /* ---- 1. overlay (every sheet / full-screen panel): .open class + aria-hidden ---- */
  var overlay = machine('overlay', 'closed', ['closed', 'open'], {
    closed: { open: 'open' },
    open: { close: 'closed' }
  });

  /* ---- 2. toast (taskToast, flow toast): one timer, re-show restarts it ---- */
  var toast = machine('toast', 'hidden', ['hidden', 'shown'], {
    hidden: { show: 'shown' },
    shown: { show: 'shown', expire: 'hidden' }
  });

  /* ---- 3. rest ring (restState): idle -> running -> (revealed) -> idle ---- */
  var rest = machine('rest', 'idle', ['idle', 'running', 'revealed'], {
    idle: { start: 'running' },
    running: { reveal: 'revealed', stop: 'idle', expire: 'idle' },
    revealed: { grade: 'running', stop: 'idle', expire: 'idle' }
  });

  /* ---- 4. breath timer (BRV): idle -> running -> idle (finish logs, stop does not) ---- */
  var breath = machine('breath', 'idle', ['idle', 'running'], {
    idle: { start: 'running', pick: 'idle' },
    running: { stop: 'idle', finish: 'idle' }
  });

  /* ---- 5. Move session runner: closed -> logging <-> resting -> summary -> closed ---- */
  var runner = machine('runner', 'closed', ['closed', 'logging', 'resting', 'summary'], {
    closed: { open: 'logging', openFinished: 'summary' },
    logging: { log: 'resting', logLast: 'logging', finish: 'summary', close: 'closed' },
    resting: { restEnd: 'logging', log: 'resting', finish: 'summary', close: 'closed' },
    summary: { close: 'closed' }
  });

  /* ---- 6. onboarding: intro -> goal -> blockers -> strict -> vote -> done ---- */
  var onboard = machine('onboard', 'intro', ['intro', 'goal', 'blockers', 'strict', 'vote', 'done'], {
    intro: { next: 'goal', back: 'intro' },
    goal: { next: 'blockers', back: 'intro' },
    blockers: { next: 'strict', back: 'goal' },
    strict: { next: 'vote', back: 'blockers' },
    vote: { finish: 'done', back: 'strict' },
    done: { reopen: 'intro' }
  });

  /* ---- 7. check-in: q0 -> q1 -> q2 -> predict -> done ---- */
  var checkin = machine('checkin', 'q0', ['q0', 'q1', 'q2', 'predict', 'done'], {
    q0: { next: 'q1', back: 'q0' },
    q1: { next: 'q2', back: 'q0' },
    q2: { next: 'predict', back: 'q1' },
    predict: { finish: 'done', back: 'q2' },
    done: { reopen: 'q0' }
  });

  /* ---- 8. screen router: a tab shows the nav, a full screen owns the chrome ---- */
  var TABS = ['today', 'move', 'screen', 'sleep', 'supps', 'study', 'food', 'habits', 'money', 'breath'];
  var CHROME_FREE = ['week', 'courses', 'settings', 'teacher', 'plan', 'read'];
  var SCREENS = TABS.concat(CHROME_FREE, ['bill', 'memories', 'yearlog', 'calendar', 'medals', 'lineage', 'savelater', 'challenge', 'weather', 'reminders', 'health', 'learn']);

  var router = {
    id: 'router',
    initial: 'today',
    screens: SCREENS.slice(),
    tabs: TABS.slice(),
    chromeFree: CHROME_FREE.slice(),
    /* nav is visible exactly on tabs; full screens hide it and set it inert */
    navVisible: function (state) { return TABS.indexOf(state) >= 0; },
    can: function (state, event, payload) {
      if (SCREENS.indexOf(state) < 0) return false;
      if (event === 'tab') return TABS.indexOf(payload) >= 0;
      if (event === 'openWeek') return state !== 'week';
      if (event === 'closeWeek') return state === 'week';
      if (event === 'openCourses') return state !== 'courses';
      if (event === 'openSettings') return state !== 'settings';
      if (event === 'back') return state !== 'today';
      return false;
    },
    next: function (state, event, payload) {
      if (!this.can(state, event, payload)) return null;
      if (event === 'tab') return payload;
      if (event === 'openWeek') return 'week';
      if (event === 'closeWeek' || event === 'back') return 'today';
      if (event === 'openCourses') return 'courses';
      if (event === 'openSettings') return 'settings';
      return null;
    }
  };

  return {
    TABS: TABS,
    CHROME_FREE: CHROME_FREE,
    overlay: overlay,
    toast: toast,
    rest: rest,
    breath: breath,
    runner: runner,
    onboard: onboard,
    checkin: checkin,
    router: router
  };
});
