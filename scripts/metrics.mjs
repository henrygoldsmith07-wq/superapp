#!/usr/bin/env node
// Dayward numbers report — the five rows of the refactor report, reproducible.
// Run: node scripts/metrics.mjs            (table)
//      node scripts/metrics.mjs --json     (machine JSON)
//
// Row definitions (fixed, so Live and Now are measured the same way):
//   1. Lines of code (without tests): physical lines in index.html, src/**/*.js,
//      src/**/*.css. vendor/, tests/, dist/, docs/ and the service worker are out.
//   2. Branches in src: decision tokens in src/**/*.js — if, for, while, case,
//      catch, ternary ?, &&, ||, ?? — counted after comments, strings, template
//      text and regex literals are stripped.
//   3. Very tangled functions: functions whose cyclomatic complexity
//      (1 + branches in their own body, nested functions excluded) is >= 20.
//   4. Branches in the worst function: the largest complexity - 1 above.
//   5. Code loaded before the first screen renders: bytes on disk of index.html,
//      every stylesheet it links and every script it loads (src + vendor),
//      de-duplicated by URL — what the browser must fetch before the menu paints.
import fs from 'node:fs';
import path from 'node:path';

const TANGLED_AT = 20;
const root = process.cwd();

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (/\.(js|mjs)$/.test(name)) out.push(p);
  }
  return out;
}

function tokenize(src) {
  const tokens = [];
  let i = 0, line = 1;
  const n = src.length;
  let lastSignificant = null;
  const REGEX_AFTER = new Set(['(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', 'return', 'typeof', 'case', 'in', 'of', '=>', '+', '-', '*', '%', '<', '>', '~', '^', 'new', 'delete', 'void', 'instanceof']);
  const push = (t, v, ln) => { tokens.push({ t, v, line: ln }); lastSignificant = v; };
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } i += 2; continue; }
    if (c === '"' || c === "'") {
      const q = c; const startLine = line; i++;
      while (i < n && src[i] !== q) { if (src[i] === '\\') i++; if (src[i] === '\n') line++; i++; }
      i++; push('str', '""', startLine); continue;
    }
    if (c === '`') {
      const startLine = line; i++;
      let depth = 0;
      while (i < n) {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === '\n') line++;
        if (src[i] === '`' && depth === 0) { i++; break; }
        if (src[i] === '$' && src[i + 1] === '{') {
          // tokenize the interpolation as code
          i += 2; let d = 1;
          while (i < n && d > 0) {
            if (src[i] === '\n') { line++; i++; continue; }
            if (src[i] === '{') { d++; i++; push('punc', '{', line); continue; }
            if (src[i] === '}') { d--; i++; if (d > 0) push('punc', '}', line); continue; }
            if (src[i] === '"' || src[i] === "'") {
              const q = src[i]; const sl = line; i++;
              while (i < n && src[i] !== q) { if (src[i] === '\\') i++; i++; }
              i++; push('str', '""', sl); continue;
            }
            if (src[i] === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
            if (src[i] === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } i += 2; continue; }
            const id = /^[A-Za-z_$][\w$]*/.exec(src.slice(i, i + 64));
            if (id) { const v = id[0]; i += v.length; push('id', v, line); continue; }
            if (/[0-9]/.test(src[i])) { const num = /^[0-9][0-9a-zA-Z_.]*/.exec(src.slice(i, i + 64)); i += num[0].length; push('num', num[0], line); continue; }
            const two = src.slice(i, i + 2);
            if (two === '&&' || two === '||' || two === '??' || two === '=>') { i += 2; push('punc', two, line); continue; }
            i++; push('punc', src[i - 1], line);
          }
          continue;
        }
        i++;
      }
      push('str', '``', startLine); continue;
    }
    if (c === '/' && REGEX_AFTER.has(lastSignificant ?? 'start')) {
      const startLine = line; i++;
      let inClass = false;
      while (i < n) {
        const ch = src[i];
        if (ch === '\\') { i += 2; continue; }
        if (ch === '[') inClass = true;
        else if (ch === ']') inClass = false;
        else if (ch === '/' && !inClass) { i++; break; }
        else if (ch === '\n') break;
        i++;
      }
      while (i < n && /[a-z]/.test(src[i])) i++;
      push('str', '/re/', startLine); continue;
    }
    const id = /^[A-Za-z_$][\w$]*/.exec(src.slice(i, i + 64));
    if (id) { const v = id[0]; i += v.length; push('id', v, line); continue; }
    if (/[0-9]/.test(c)) { const num = /^[0-9][0-9a-zA-Z_.]*/.exec(src.slice(i, i + 64)); i += num[0].length; push('num', num[0], line); continue; }
    const two = src.slice(i, i + 2);
    if (two === '&&' || two === '||' || two === '??' || two === '=>' || two === '?.') { i += 2; push('punc', two, line); continue; }
    i++; push('punc', c, line);
  }
  return tokens;
}

const BRANCH_PUNC = new Set(['?', '&&', '||', '??']);
const BRANCH_ID = new Set(['if', 'for', 'while', 'case', 'catch']);
const CONTROL = new Set(['if', 'for', 'while', 'switch', 'catch', 'with', 'function', 'return', 'typeof', 'new', 'await', 'else', 'do']);

function analyse(src) {
  const toks = tokenize(src);
  const funcs = [];
  let global = { name: '<top level>', line: 1, branches: 0, isFn: false };
  const stack = [global];
  let parenDepth = 0;
  const parenOpenAt = [];
  let pendingFn = null;       // { name, line, parenDepth }
  let pendingArrow = null;    // { name, line }

  const branch = () => { stack[stack.length - 1].branches++; };

  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i];
    const prev = toks[i - 1];
    if (tk.t === 'id' && tk.v === 'function') {
      let name = null;
      const next = toks[i + 1];
      if (next && next.t === 'id') name = next.v;
      pendingFn = { name: name || '<anonymous>', line: tk.line, parenDepth };
      continue;
    }
    if (tk.t === 'punc' && tk.v === '=>') {
      let name = '<arrow>';
      if (prev && prev.t === 'id') name = prev.v;
      pendingArrow = { name, line: tk.line };
      continue;
    }
    if (tk.t === 'punc' && tk.v === '(') { parenDepth++; parenOpenAt.push(i); }
    if (tk.t === 'punc' && tk.v === ')') {
      const openIdx = parenOpenAt.pop(); parenDepth--;
      const before = toks[openIdx - 1];
      const after = toks[i + 1];
      // object/class method shorthand: name(...) {   — excludes control keywords
      if (before && before.t === 'id' && !CONTROL.has(before.v) && after && after.t === 'punc' && after.v === '{' &&
          toks[openIdx - 2] && (toks[openIdx - 2].v === ',' || toks[openIdx - 2].v === '{' || toks[openIdx - 2].v === '}' || toks[openIdx - 2].v === ';' || toks[openIdx - 2].v === 'async' || toks[openIdx - 2].v === ':')) {
        pendingFn = { name: before.v, line: before.line, parenDepth };
      }
    }
    if (tk.t === 'punc' && tk.v === '{') {
      if (pendingFn && parenDepth === pendingFn.parenDepth) {
        const f = { name: pendingFn.name, line: pendingFn.line, branches: 0, isFn: true };
        funcs.push(f); stack.push(f); pendingFn = null;
      } else if (pendingArrow) {
        const f = { name: pendingArrow.name, line: pendingArrow.line, branches: 0, isFn: true };
        funcs.push(f); stack.push(f); pendingArrow = null;
      } else {
        stack.push({ name: null, branches: 0, isFn: false, block: true });
      }
      continue;
    }
    if (tk.t === 'punc' && tk.v === '}') { if (stack.length > 1) stack.pop(); continue; }
    if (tk.t === 'punc' && tk.v === ';') { pendingArrow = null; }
    if (tk.t === 'id' && BRANCH_ID.has(tk.v)) branch();
    else if (tk.t === 'punc' && BRANCH_PUNC.has(tk.v)) branch();
  }
  return { funcs, total: funcs.reduce((s, f) => s + f.branches, 0) + global.branches, globalBranches: global.branches };
}

const srcFiles = ['index.html', ...walk('src').map(p => p.replace(/\\/g, '/'))].filter(f => /\.(html|js|css)$/.test(f));
const jsFiles = srcFiles.filter(f => f.endsWith('.js'));
const loc = {};
for (const f of srcFiles) loc[f] = fs.readFileSync(f, 'utf8').split('\n').length - (fs.readFileSync(f, 'utf8').endsWith('\n') ? 1 : 0);

let branchTotal = 0;
const allFuncs = [];
for (const f of jsFiles) {
  const r = analyse(fs.readFileSync(f, 'utf8'));
  branchTotal += r.total;
  for (const fn of r.funcs) {
    if (fn.name === '<anonymous>' && fn.line <= 2) continue; // whole-file IIFE wrapper, not a function you can extract from
    allFuncs.push({ file: f, ...fn });
  }
}
const tangled = allFuncs.filter(f => f.branches + 1 >= TANGLED_AT);
const worst = allFuncs.slice().sort((a, b) => b.branches - a.branches)[0];

const html = fs.readFileSync('index.html', 'utf8');
const urls = new Set();
for (const m of html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)) urls.add(m[1].replace(/^\.\//, ''));
for (const m of html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)) urls.add(m[1].replace(/^\.\//, ''));
let bootBytes = Buffer.byteLength(html);
const bootParts = [['index.html', Buffer.byteLength(html)]];
for (const u of urls) {
  if (/^https?:/.test(u) || !fs.existsSync(u)) continue;
  const b = fs.statSync(u).size;
  bootBytes += b; bootParts.push([u, b]);
}

const out = {
  loc: Object.values(loc).reduce((a, b) => a + b, 0),
  locFiles: loc,
  branches: branchTotal,
  tangled: tangled.length,
  tangledThreshold: TANGLED_AT,
  worstFunction: worst ? { name: worst.name, file: worst.file, line: worst.line, branches: worst.branches } : null,
  bootBytes,
  bootKB: +(bootBytes / 1024).toFixed(1),
  bootFiles: bootParts.length,
  bootTop: bootParts.sort((a, b) => b[1] - a[1]).slice(0, 8)
};

if (process.argv.includes('--json')) { console.log(JSON.stringify(out, null, 2)); process.exit(0); }

console.log('Dayward numbers — ' + new Date().toISOString().slice(0, 10));
console.log('Lines of code (without tests)      ' + out.loc.toLocaleString('en-GB') + '   (' + srcFiles.length + ' files: index.html, src/**/*.js, src/**/*.css)');
console.log('Branches in src                    ' + out.branches.toLocaleString('en-GB') + '   (if, for, while, case, catch, ?:, &&, ||, ??)');
console.log('Very tangled functions (>= ' + TANGLED_AT + ' branches) ' + out.tangled);
console.log('Branches in the worst function     ' + (worst ? worst.branches + '   ' + worst.name + ' (' + worst.file + ':' + worst.line + ')' : 'n/a'));
console.log('Code loaded before the menu        ' + out.bootKB + ' KB   (' + out.bootFiles + ' files)');
console.log('\nHeaviest boot files:');
for (const [u, b] of out.bootTop) console.log('  ' + (b / 1024).toFixed(1).padStart(7) + ' KB  ' + u);
console.log('\nTop functions by branches:');
for (const f of allFuncs.slice().sort((a, b) => b.branches - a.branches).slice(0, 12)) console.log('  ' + String(f.branches).padStart(4) + '  ' + f.name + ' (' + f.file + ':' + f.line + ')');
