import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');

const render = app.slice(app.indexOf('function renderCourses()'), app.indexOf('function drawDotMatrixCanvas'));

test('mainthing-courses: "how much of the canon you have read" is the one thing, strands fold behind one quiet row', () => {
  const start = html.indexOf('data-screen="courses"');
  const section = html.slice(start, html.indexOf('data-screen="learn"', start));
  assert.ok(section.includes('id="coursesPct"') && section.includes('id="coursesUnit"'), 'the read count stays in the hero');
  assert.ok(section.includes('id="coursesSteps"'), 'the one progress bar stays mounted');
  assert.ok(render.includes('<details class="c-fold" id="coursesFold"'), 'the strand list sits behind one details row');
  assert.ok(render.includes('<summary class="c-fold-sum">'), 'the fold has one quiet summary line');
  assert.ok(render.includes("All ' + strands.length + ' strands</span>"), 'the summary names the strand count only, not a second read out');
  assert.ok(!render.includes('c-ring'), 'per-strand progress rings are gone so nothing competes with the hero bar');
});

test('mainthing-courses: one overall progress bar replaces the per-strand segments', () => {
  assert.ok(render.includes("steps.innerHTML = '<i><b style=\"width:' + tot.pct + '%\"></b></i>'"), 'root renders a single bar from the total');
  assert.ok(render.includes("ssteps.innerHTML = '<i><b style=\"width:' + sp.pct + '%\"></b></i>'"), 'strand view renders a single bar from the strand');
  assert.ok(!render.includes('sp2'), 'the one-segment-per-strand loop is gone');
});

test('mainthing-courses: every strand stays mounted in the fold and the fold state survives drill-down', () => {
  assert.ok(render.includes("data-strand=\"' + s.id + '\""), 'strand rows keep data-strand for the click handler');
  assert.ok(render.includes("'<span class=\"c-mod-name\">' + escapeHtml(s.name) + '</span>'"), 'strand names stay mounted');
  assert.ok(render.includes("'<span class=\"c-mod-count\">' + p.read + '/' + p.total + '</span></button>'"), 'per-strand counts stay, muted');
  assert.ok(app.includes("ev.target.closest('.c-fold-sum')"), 'summary click tracks the fold state');
  const keep = app.split('listOpen: coursesView.listOpen').length - 1;
  assert.ok(keep >= 2, 'fold state is carried through the strand and course click handlers');
});

test('mainthing-courses: CSS block sits at the end of the stylesheet and makes the count the biggest thing', () => {
  const i = css.indexOf('/* mainthing-courses');
  assert.ok(i > 0, 'mainthing-courses block exists');
  const block = css.slice(i);
  assert.ok(!block.includes('/* clean-open'), 'mainthing-courses block is the last block in the stylesheet');
  assert.ok(block.includes('.c-anchor .anchor-num .big{font-size:76px'), 'the read count is the biggest number on the screen');
  assert.ok(block.includes('color:var(--study)'), 'the count carries the one accent');
  assert.ok(block.includes('.area-title h2{font-size:16px'), 'the screen title drops below the count');
  assert.ok(block.includes('.c-fold-sum{'), 'the folded row is styled quiet');
  assert.ok(block.includes('.c-mod-name{font-size:13.5px'), 'strand rows drop to secondary weight');
});
