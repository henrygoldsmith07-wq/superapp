import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const M = require('../src/lib/machines.js');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = readFileSync(join(root, 'src', 'app.js'), 'utf8');
const html = readFileSync(join(root, 'index.html'), 'utf8');

const TABLE_MACHINES = [M.overlay, M.toast, M.rest, M.breath, M.runner, M.onboard, M.checkin];

test('machines: every table machine has an initial state, valid targets and reachable states', () => {
  for (const m of TABLE_MACHINES) {
    assert.ok(m.states.includes(m.initial), m.id + ': initial not in states');
    for (const [from, events] of Object.entries(m.table)) {
      assert.ok(m.states.includes(from), m.id + ': table state ' + from + ' is not listed');
      for (const [ev, to] of Object.entries(events)) {
        assert.ok(m.states.includes(to), m.id + ': ' + from + ' —' + ev + '→ unknown state ' + to);
      }
    }
    const seen = new Set([m.initial]);
    const queue = [m.initial];
    while (queue.length) {
      const s = queue.shift();
      for (const ev of m.events(s)) {
        const n = m.next(s, ev);
        if (!seen.has(n)) { seen.add(n); queue.push(n); }
      }
    }
    assert.deepEqual([...seen].sort(), [...m.states].sort(), m.id + ': unreachable states');
  }
});

test('rest ring: reveal is only legal while running, grade only after reveal, stop always returns to idle', () => {
  assert.equal(M.rest.next('idle', 'reveal'), null);
  assert.equal(M.rest.next('idle', 'grade'), null);
  assert.equal(M.rest.next('running', 'grade'), null);
  assert.equal(M.rest.next('running', 'reveal'), 'revealed');
  assert.equal(M.rest.next('revealed', 'grade'), 'running');
  assert.equal(M.rest.next('running', 'stop'), 'idle');
  assert.equal(M.rest.next('revealed', 'stop'), 'idle');
  assert.equal(M.rest.next('idle', 'start'), 'running');
  assert.equal(M.rest.next('idle', 'expire'), null, 'a timer cannot expire when it is not running');
});

test('breath: a pattern can only change while idle; stop and finish both land back in idle', () => {
  assert.equal(M.breath.next('running', 'pick'), null, 'pattern change mid-session is refused');
  assert.equal(M.breath.next('idle', 'pick'), 'idle');
  assert.equal(M.breath.next('running', 'stop'), 'idle');
  assert.equal(M.breath.next('running', 'finish'), 'idle');
  assert.equal(M.breath.next('idle', 'finish'), null);
});

test('Move runner: logging alternates with resting, summary only closes, closed is the only entry', () => {
  assert.equal(M.runner.next('closed', 'log'), null);
  assert.equal(M.runner.next('closed', 'open'), 'logging');
  assert.equal(M.runner.next('closed', 'openFinished'), 'summary');
  assert.equal(M.runner.next('logging', 'log'), 'resting');
  assert.equal(M.runner.next('logging', 'logLast'), 'logging');
  assert.equal(M.runner.next('resting', 'restEnd'), 'logging');
  assert.equal(M.runner.next('resting', 'restEnd'), 'logging');
  assert.equal(M.runner.next('summary', 'log'), null);
  assert.equal(M.runner.next('summary', 'close'), 'closed');
  assert.equal(M.runner.next('logging', 'finish'), 'summary');
});

test('overlay and toast: one re-entry, no close from closed, toast re-show restarts', () => {
  assert.equal(M.overlay.next('closed', 'open'), 'open');
  assert.equal(M.overlay.next('open', 'open'), null, 'opening an already open overlay is refused');
  assert.equal(M.overlay.next('closed', 'close'), null);
  assert.equal(M.overlay.next('open', 'close'), 'closed');
  assert.equal(M.toast.next('hidden', 'expire'), null);
  assert.equal(M.toast.next('shown', 'show'), 'shown');
  assert.equal(M.toast.next('shown', 'expire'), 'hidden');
});

test('onboarding and check-in walk forward and back without skipping', () => {
  assert.deepEqual(['intro', 'goal', 'blockers', 'strict', 'vote'].reduce((acc, s) => acc.concat(M.onboard.next(s, 'next')), []), ['goal', 'blockers', 'strict', 'vote', null]);
  assert.equal(M.onboard.next('intro', 'back'), 'intro');
  assert.equal(M.onboard.next('goal', 'next'), 'blockers');
  assert.equal(M.onboard.next('vote', 'finish'), 'done');
  assert.equal(M.checkin.next('q0', 'next'), 'q1');
  assert.equal(M.checkin.next('q2', 'next'), 'predict');
  assert.equal(M.checkin.next('predict', 'finish'), 'done');
  assert.equal(M.checkin.next('done', 'next'), null);
});

test('router: a tab is legal only for a real tab, open week/courses/settings only from elsewhere', () => {
  assert.equal(M.router.navVisible('today'), true);
  assert.equal(M.router.navVisible('week'), false);
  assert.equal(M.router.navVisible('settings'), false);
  assert.equal(M.router.next('today', 'tab', 'move'), 'move');
  assert.equal(M.router.next('today', 'tab', 'nonsense'), null, 'setTab refuses an unknown screen');
  assert.equal(M.router.next('today', 'openWeek'), 'week');
  assert.equal(M.router.next('week', 'openWeek'), null, 'week cannot be pushed on top of itself');
  assert.equal(M.router.next('week', 'closeWeek'), 'today');
  assert.equal(M.router.next('today', 'closeWeek'), null);
  assert.equal(M.router.next('today', 'openSettings'), 'settings');
  assert.equal(M.router.next('settings', 'openSettings'), null);
  assert.equal(M.router.next('week', 'back'), 'today');
  for (const t of M.router.tabs) assert.ok(M.router.screens.includes(t));
});

test('model matches the markup: every data-tab and every .screen is a router state', () => {
  const tabs = new Set([...html.matchAll(/data-tab="([a-z-]+)"/g)].map(m => m[1]));
  for (const t of tabs) assert.ok(M.router.tabs.includes(t), 'data-tab ' + t + ' missing from the router model');
  const screens = new Set([...html.matchAll(/data-screen="([a-z-]+)"/g)].map(m => m[1]));
  for (const s of screens) assert.ok(M.router.screens.includes(s), 'screen ' + s + ' missing from the router model');
});

test('app still holds the same fields the model names (rest ring, breath, runner)', () => {
  assert.match(app, /var restState = \{ running: false, total: REST_SECONDS, endsAt: 0, revealed: false \};/);
  assert.match(app, /function startRest\(\) \{[\s\S]*?restState\.running = true;[\s\S]*?restState\.revealed = false;/);
  assert.match(app, /function endRest\(\) \{[\s\S]*?restState\.running = false;[\s\S]*?clearInterval\(restTimer\)/);
  assert.match(app, /var BRV = \{ pattern: 'box', length: 60, running: false, start: 0, plan: null, timer: 0, bound: false \};/);
  assert.match(app, /function brToggle\(\) \{[\s\S]*?clearInterval\(BRV\.timer\)/);
  assert.match(app, /function onRunnerLog\(\) \{\s*\n\s*if \(!runner \|\| runner\.summary\) return;/);
  assert.match(app, /function openRunner\(\) \{\s*\n\s*if \(!runner\) \{/);
});

test('router wiring: setTab shows the nav, the chrome-free opens hide it, DIRTY gates rendering', () => {
  assert.match(app, /function setTab\(name\) \{[\s\S]*?\$\('#nav'\)\.classList\.remove\('hidden'\)/);
  assert.match(app, /function openWeek\(\) \{[\s\S]*?\$\('#nav'\)\.classList\.add\('hidden'\)/);
  assert.match(app, /function openCourses\(\) \{[\s\S]*?\$\('#nav'\)\.classList\.add\('hidden'\)/);
  assert.match(app, /function setTab\(name\) \{[\s\S]*?if \(DIRTY\[name\]\) renderScreen\(name\)/);
});

test('the state-machine write-up and the guardrail table exist', () => {
  const doc = readFileSync(join(root, 'docs', 'STATE-MACHINES.md'), 'utf8');
  for (const id of ['overlay', 'toast', 'rest', 'breath', 'runner', 'onboard', 'checkin', 'router']) {
    assert.ok(doc.includes(id), 'docs/STATE-MACHINES.md is missing the ' + id + ' machine');
  }
  const rails = readFileSync(join(root, 'docs', 'GUARDRAILS.md'), 'utf8');
  assert.ok(/covered/i.test(rails), 'docs/GUARDRAILS.md needs a coverage figure');
});
