/*
 * Guardrail scans for the miss classes that shipped in the 1–2 Jan 2027 passes
 * (see docs/GUARDRAILS.md). Pure functions over source text; wired into
 * scripts/check.mjs so every push runs them.
 */

/* Blank out JS comments, strings and regex literals (preserving newlines) so brace depth is honest. */
function stripJs(src) {
  let out = '';
  let i = 0;
  let prev = '';
  const n = src.length;
  const regexStart = () => !/[A-Za-z0-9_$)\]}]/.test(prev);
  while (i < n) {
    const c = src[i], nx = src[i + 1];
    if (c === '/' && nx === '/') { while (i < n && src[i] !== '\n') { out += ' '; i++; } continue; }
    if (c === '/' && nx === '*') {
      out += '  '; i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { out += src[i] === '\n' ? '\n' : ' '; i++; }
      out += '  '; i += 2; continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      const q = c; out += ' '; i++;
      while (i < n) {
        if (src[i] === '\\') { out += '  '; i += 2; continue; }
        const ch = src[i]; out += ch === '\n' ? '\n' : ' '; i++;
        if (ch === q) break;
      }
      prev = 'x'; continue;
    }
    if (c === '/' && regexStart()) {
      out += ' '; i++;
      let inClass = false;
      while (i < n) {
        const ch = src[i];
        if (ch === '\\') { out += '  '; i += 2; continue; }
        if (ch === '\n') { out += '\n'; i++; break; }
        out += ' '; i++;
        if (ch === '[') inClass = true;
        else if (ch === ']') inClass = false;
        else if (ch === '/' && !inClass) break;
      }
      prev = 'x'; continue;
    }
    out += c;
    if (!/\s/.test(c)) prev = c;
    i++;
  }
  return out;
}

function braceLines(app) {
  const lines = stripJs(app).split('\n');
  const raw = app.split('\n');
  const before = [];
  const after = [];
  let d = 0;
  for (const line of lines) {
    before.push(d);
    for (const ch of line) { if (ch === '{') d++; else if (ch === '}') d--; }
    after.push(d);
  }
  return { lines, raw, before, after };
}

/* Listeners bound on a static id: $('#x').addEventListener('click' — every binding
 * site, with its 1-based line number. */
export function listenerBindings(app) {
  const out = [];
  const re = /\$\((['"])#([A-Za-z0-9_-]+)\1\)\.addEventListener\((['"])([A-Za-z]+)\3/g;
  let m;
  while ((m = re.exec(app))) out.push({ id: m[2], event: m[4], line: app.slice(0, m.index).split('\n').length });
  return out;
}

export function duplicateListenerBindings(app) {
  const seen = new Map();
  for (const b of listenerBindings(app)) {
    const k = b.id + '.' + b.event;
    if (!seen.has(k)) seen.set(k, []);
    seen.get(k).push(b.line);
  }
  return [...seen].filter(([, lines]) => lines.length > 1).map(([k, lines]) => ({ key: k, lines }));
}

/* Listener binding inside a re-runnable render function stacks one handler per
 * call when it targets static markup from index.html (the #excuseForm submit bug:
 * bound in setTab and again at init). Nodes rebuilt by innerHTML are fresh each
 * time, so only ids that exist in index.html are reported. */
export function listenersInRenderers(app, staticIds) {
  const { lines, raw, before, after } = braceLines(app);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const head = /^\s*function ([A-Za-z_$][\w$]*)\s*\(/.exec(lines[i]);
    if (!head) continue;
    const name = head[1];
    if (!/^(render|setTab|open)/.test(name)) continue;
    const startDepth = before[i];
    let end = i;
    for (let j = i; j < lines.length; j++) { if (after[j] === startDepth) { end = j; break; } }
    const body = raw.slice(i + 1, end);
    for (let j = i + 1; j < end; j++) {
      const m = /\.addEventListener\(/.exec(raw[j]);
      if (!m) continue;
      const beforeDot = raw[j].slice(0, m.index).trim();
      let id = null;
      const direct = /\$\((['"])#([A-Za-z0-9_-]+)\1\)$/.exec(beforeDot);
      if (direct) id = direct[2];
      else {
        const varName = /([A-Za-z_$][\w$]*)$/.exec(beforeDot);
        if (varName) {
          const src = body.join('\n');
          const esc = varName[1].replace(/\$/g, '\\$');
          const decl = new RegExp(`(?:var|let|const)\\s+${esc}\\s*=\\s*\\$\\(['"]#?([A-Za-z0-9_-]+)`).exec(src);
          if (decl) id = decl[1];
        }
      }
      if (id && staticIds.has(id)) out.push({ fn: name, line: j + 1, id });
    }
  }
  return out;
}

/* Duplicate declarations in the outer IIFE scope: the class that shipped three
 * runner copies and two DIRTY maps (later declaration wins, earlier one is dead
 * but its listeners still run). */
export function duplicateDeclarations(app) {
  const { lines, before } = braceLines(app);
  const seen = new Map();
  lines.forEach((line, i) => {
    if (before[i] !== 1) return;
    let m = /^\s*function ([A-Za-z_$][\w$]*)\s*\(/.exec(line);
    let key = m ? 'function ' + m[1] : null;
    if (!key) { m = /^\s*(?:var|let|const) ([A-Za-z_$][\w$]*)\s*(?:=|;|,)/.exec(line); if (m) key = 'var ' + m[1]; }
    if (!key) return;
    if (!seen.has(key)) seen.set(key, []);
    seen.get(key).push(i + 1);
  });
  return [...seen].filter(([, ls]) => ls.length > 1).map(([k, ls]) => ({ key: k, lines: ls }));
}

/* One DIRTY map, every tab + every screen render path listed, every key a real screen. */
export function dirtyCoverage(app, html) {
  const maps = app.match(/var DIRTY = \{[^}]*\}/g) || [];
  if (maps.length !== 1) return ['expected exactly one var DIRTY map, found ' + maps.length];
  const keys = new Set([...maps[0].matchAll(/([a-z]+):\s*true/g)].map((m) => m[1]));
  const screens = new Set([...html.matchAll(/data-screen="([a-z-]+)"/g)].map((m) => m[1]));
  const tabs = new Set([...html.matchAll(/data-tab="([a-z-]+)"/g)].map((m) => m[1]));
  const problems = [];
  for (const t of tabs) if (!keys.has(t)) problems.push('tab ' + t + ' missing from DIRTY');
  for (const k of keys) if (!screens.has(k)) problems.push('DIRTY key ' + k + ' has no .screen');
  return problems;
}

/* @media-aware exact duplicate CSS rule count (selector + body identical in the same context). */
export function duplicateCssRules(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0;
  const ctx = [];
  const seen = new Map();
  let dups = 0;
  function parse(stop) {
    let buf = '';
    while (i < text.length) {
      const c = text[i];
      if (c === '{') {
        const sel = buf.trim().replace(/\s+/g, ' ');
        buf = '';
        i++;
        if (sel.startsWith('@')) { ctx.push(sel); parse(true); ctx.pop(); continue; }
        let body = '';
        let depth = 1;
        while (i < text.length && depth > 0) {
          const ch = text[i];
          if (ch === '{') depth++;
          if (ch === '}') { depth--; if (depth === 0) { i++; break; } }
          body += ch; i++;
        }
        body = body.trim().replace(/\s+/g, ' ');
        if (body) {
          const key = ctx.join(' >> ') + ' | ' + sel + ' | ' + body;
          if (seen.has(key)) dups++; else seen.set(key, 1);
        }
        continue;
      }
      if (c === '}') { if (stop) { i++; return; } i++; continue; }
      buf += c; i++;
    }
  }
  parse(false);
  return dups;
}

/* A `.screen.<name>` rule that sets display without gating on .active overrides
 * the base `.screen{display:none}` (the Breath screen stayed laid out and
 * swallowed taps). */
export function screenDisplayOverrides(css) {
  const out = [];
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(text))) {
    const selList = m[1].trim().split(',');
    for (const raw of selList) {
      const sel = raw.trim();
      if (!/^\.screen\.[a-z][a-z-]*$/.test(sel) || sel === '.screen.active') continue;
      if (/(^|;)\s*display\s*:/.test(m[2])) out.push(sel + ' sets display without .active');
    }
  }
  return out;
}

/* The same script or stylesheet URL loaded twice in index.html. */
export function duplicateTags(html) {
  const urls = [];
  for (const m of html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)) urls.push(m[1]);
  for (const m of html.matchAll(/<link[^>]*\shref="([^"]+)"/g)) if (/stylesheet|icon|manifest/.test(m[0])) urls.push(m[1]);
  const seen = new Map();
  for (const u of urls) seen.set(u, (seen.get(u) || 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([u]) => u);
}

/* Unbalanced structural HTML (an unclosed learn-sheet div once hid the nav). */
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
export function htmlTagBalance(html) {
  const text = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '');
  const stack = [];
  const issues = [];
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
  let m;
  while ((m = re.exec(text))) {
    const close = m[1] === '/';
    const tag = m[2].toLowerCase();
    const selfclose = /\/\s*$/.test(m[3]);
    if (VOID.has(tag) || selfclose) continue;
    if (!close) { stack.push(tag); continue; }
    if (!stack.length || stack[stack.length - 1] !== tag) { issues.push('</' + tag + '> closes <' + (stack[stack.length - 1] || 'nothing') + '>'); if (stack.lastIndexOf(tag) >= 0) stack.length = stack.lastIndexOf(tag); continue; }
    stack.pop();
  }
  for (const t of stack) issues.push('unclosed <' + t + '>');
  return issues;
}

/* Files index.html and sw.js promise to ship, as repo-relative paths. */
export function shellFiles(html, sw) {
  const urls = [];
  for (const m of html.matchAll(/<(?:script|link)[^>]+(?:src|href)="(\.\/[^"]+)"/g)) urls.push(m[1]);
  for (const m of sw.matchAll(/'(\.\/[^']+)'/g)) urls.push(m[1]);
  const out = [];
  for (const u of new Set(urls)) {
    const rel = u.replace(/^\.\//, '').split('?')[0];
    if (rel === '' || rel === 'index.html') continue;
    out.push(rel);
  }
  return out;
}
