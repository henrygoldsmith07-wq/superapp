import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const css = readFileSync(join(root, 'src', 'styles.css'), 'utf8');
const NL = String.fromCharCode(10);

function openDivs(text) {
  const out = [];
  for (const line of text.split(NL)) {
    if (line.includes('<!--')) continue;
    const opens = (line.match(/<div(\s|>)/g) || []).length;
    const closes = (line.match(/<\/div>/g) || []).length;
    out.push([opens, closes]);
  }
  return out;
}

function ruleBody(sel) {
  const at = css.indexOf(sel);
  assert.ok(at >= 0, 'rule missing: ' + sel);
  return css.slice(at, css.indexOf('}', at));
}

test('index.html closes every div: the bottom nav is not swallowed by a sheet', () => {
  let depth = 0;
  for (const [o, c] of openDivs(html)) depth += o - c;
  assert.equal(depth, 0, 'index.html leaves ' + depth + ' unclosed <div> — the nav ends up inside a hidden sheet');
  const start = html.indexOf('<div class="sheet" id="learnSheet"');
  const nav = html.indexOf('<!-- bottom nav -->');
  assert.ok(start > 0 && nav > start, 'learn sheet and bottom nav markers must exist in order');
  const between = html.slice(start, nav);
  let seg = 0;
  for (const [o, c] of openDivs(between)) seg += o - c;
  assert.equal(seg, 0, 'the learn sheet must close before the bottom nav');
});

test('Food screen: the day card is a flat surface, not a gradient', () => {
  const body = ruleBody('.fday{');
  assert.ok(!/gradient/.test(body), '.fday must not use a gradient');
  assert.ok(/background:var\(--surface-2\)/.test(body), '.fday must use the surface token');
});

test('Tap targets on Food, Habits and Weather are at least 44px', () => {
  for (const sel of ['.fseg-btn{', '.fday-meal{', '.fg-add{', '.empty-act{', '.heat-pick{', '.fbtn{', '.fg-in{', '.back-btn{']) {
    const body = ruleBody(sel);
    assert.ok(/min-height:44px/.test(body), sel + ' must set min-height:44px');
    assert.ok(!/height:34px|height:26px|min-height:36px/.test(body), sel + ' still has a short height');
  }
  assert.ok(/min-height:44px/.test(ruleBody('.fg-budget input{')), 'the grocery budget input must be 44px tall');
});

test('Selected states on Food carry readable text in both themes', () => {
  const body = ruleBody('.fseg-btn.on{');
  assert.ok(!/color:#FFF\b/.test(body), '.fseg-btn.on must use the text token, not hard white');
  assert.ok(/color:var\(--t-strong\)/.test(body), '.fseg-btn.on must use --t-strong');
  assert.ok(!/#FFB3A4/.test(ruleBody('.fg-add{')), '.fg-add must not use the light-theme-invisible pink');
  assert.ok(!/#FFB3A4/.test(ruleBody('.fbtn{')), '.fbtn must not use the light-theme-invisible pink');
});

test('the 44px tap-target override covers the Move, Sleep, Week, Settings and Money controls', () => {
  const at = css.indexOf('44px tap targets: pass 2');
  assert.ok(at > 0, 'the pass 2 tap-target block is missing');
  const block = css.slice(at);
  const sels = ['.icon-btn', '.dg-next', '.note-btn', '.st-main', '.test-date', '.test-log-btn', '.step-btn', '.list-row', '.wi-range', '.ec-date', '.acct-input', '.acct-btn', '.acct-prov', '.bk-clear', '.merchant-input', '.fc-order', '.fc-scan', '.fq-add', '.fq-toggle', '.wt-btn', '.switch', '.heat-pick'];
  for (const sel of sels) assert.ok(block.includes(sel), 'tap-target override lost for ' + sel);
  assert.ok(block.includes('min-height:44px'), 'the override block lost its 44px rule');
});

test('the card system is flat: no 180deg card gradients', () => {
  for (const bad of ['linear-gradient(180deg,#131A28,#0F1521)', 'linear-gradient(180deg,#1A1E30,#131727)', 'linear-gradient(180deg,#151D2C,#111824)', 'linear-gradient(180deg,var(--card-top),var(--card-bot))', 'linear-gradient(180deg,var(--card-hi-top),var(--card-hi-bot))', 'linear-gradient(180deg,#FFE08F,#FFD166)', 'linear-gradient(90deg,rgba(var(--sun-rgb),.75),var(--sun))']) {
    assert.ok(!css.includes(bad), 'card gradient is back: ' + bad);
  }
  assert.ok(ruleBody('.bk-btn{').includes('background:#FFD166'), '.bk-btn must be a flat sun fill');
  assert.ok(ruleBody('.coach{').includes('background:#151D2C'), '.coach must be a flat surface');
  assert.ok(ruleBody('.wx-entry{').includes('background:#131A28'), '.wx-entry must be a flat surface');
});
