import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');

test('health widget: lives on Today, carries the label and an honest empty state, links to the plan', () => {
  assert.match(html, /id="hwWidget"/);
  const at = html.indexOf('id="hwWidget"');
  const block = html.slice(at, at + 1200);
  assert.match(block, /computed from your inputs/i);
  assert.match(block, /id="hwScore">\u2014</);
  assert.match(block, /No health data yet/);
  assert.match(block, /id="hwOpen"[^>]*data-goto="plan"/);
});

test('coach plan screen: mounted with a today card, the week list and an empty state', () => {
  assert.match(html, /data-screen="plan"/);
  for (const id of ['planFocus', 'planMins', 'planDetail', 'planWhy', 'planProtein', 'planWeek', 'planEmpty', 'planBack']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing #' + id);
  }
  assert.match(html, /id="planEmpty"[^>]*hidden>Not enough data yet/);
});

test('health widget: never shows invented numbers when there is no recovery input', () => {
  const fn = app.slice(app.indexOf('function renderHealthWidget'), app.indexOf('function renderPlan'));
  assert.ok(fn.includes("rec ? String(rec.score) : '\\u2014'"), 'the big numeral is rec.score or an em dash');
  assert.ok(!/hwScore'\)\.textContent = '\d/.test(fn), 'no hard-coded score');
  assert.ok(app.includes('src/lib/coachplan.js') || html.includes('src/lib/coachplan.js'), 'coach plan script is wired');
});

test('week in review: card is mounted on the plan screen with its empty state and the renderer is wired', () => {
  assert.match(html, /id="reviewCard"/);
  assert.match(html, /id="revEmpty"[^>]*hidden>Not enough data yet/);
  assert.match(html, /id="revStats"/);
  assert.match(app, /function renderWeekReview\(\)/);
  assert.match(app, /CP\.weeklyReview\(inp\)/);
  assert.match(app, /renderWeekReview\(\);/);
});
