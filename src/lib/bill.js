/*
 * Dayward — Bill check. Pure, local, deterministic: parses an itemised bill and
 * flags charges worth disputing. No network, no clock, no randomness.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardBill = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ONE_OFF = [
    { re: /appendect|appendic/, many: 'appendectomies', clause: 'a person has one' },
    { re: /\bbirth\b|deliver(y|ies)|childbirth|c-?section|cesarean/, many: 'births', clause: 'a person has one' },
    { re: /colonoscop/, many: 'colonoscopies', clause: 'one per day is the guideline' },
    { re: /\bmri\b/, many: 'MRIs', clause: 'one scan is one scan' },
    { re: /ct (scan|abdomen|head|chest|pelvis)/, many: 'CT scans', clause: 'one scan is one scan' },
    { re: /x-?ray/, many: 'X-rays', clause: 'one film should be one line' },
    { re: /ultrasound|sonogram/, many: 'ultrasounds', clause: 'one scan is one scan' },
    { re: /mammogram/, many: 'mammograms', clause: 'one scan is one scan' },
    { re: /\bekg\b|\becg\b/, many: 'EKGs', clause: 'one tracing is one line' },
    { re: /stress test/, many: 'stress tests', clause: 'one test is one line' }
  ];
  var NUM = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine' };

  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function round2(n) { return Math.round(n * 100) / 100; }
  function numWord(n) { return NUM[n] || String(n); }

  function money(n) {
    var v = round2(n);
    var neg = v < 0;
    v = Math.abs(v);
    var s = v.toFixed(2).replace(/\.00$/, '');
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-$' : '$') + parts.join('.');
  }

  function parseDate(s) {
    var m = String(s || '').match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/);
    if (m) {
      var y = m[3].length === 2 ? '20' + m[3] : m[3];
      return y + '-' + ('0' + m[1]).slice(-2) + '-' + ('0' + m[2]).slice(-2);
    }
    m = String(s || '').match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
    if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    return null;
  }

  var SUMMARY = /^(total|subtotal|amount due|balance|balance due|total due|tax|patient responsibility|payments?|insurance)\b/i;
  var BAD_CODE = /^(0+|9{5,}|unk|na|n\/a|misc|none)$/i;
  var MONEY_RE = /\$?\s?-?\d[\d,]*(?:\.\d{1,2})?/g;

  function parseLine(raw, index) {
    var line = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!line) return null;
    if (!/\$\s?\d|\d\.\d{2}/.test(line)) return null;
    var date = parseDate(line);
    var work = line.replace(/\b\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\b/g, ' ').replace(/\b\d{4}-\d{2}-\d{2}\b/g, ' ');
    MONEY_RE.lastIndex = 0;
    var m, matches = [];
    while ((m = MONEY_RE.exec(work))) matches.push({ v: m[0], i: m.index });
    if (!matches.length) return null;
    var am = matches[matches.length - 1];
    var amount = Number(am.v.replace(/[^0-9.\-]/g, ''));
    if (!isFinite(amount) || amount <= 0) return null;
    var head = work.slice(0, am.i).replace(/[\s\-\u2013\u2014:|,]+$/, '').trim();
    var qty = 1;
    var qm = head.match(/(?:^|\s)(?:[x\u00d7]\s*)?(\d{1,3})$/);
    if (qm) { qty = parseInt(qm[1], 10) || 1; head = head.slice(0, head.length - qm[0].length).trim(); }
    var code = '';
    var cm = head.match(/\b([A-Z]?\d{4,5})\b/);
    if (cm) { code = cm[1]; head = head.replace(cm[0], ' '); }
    var desc = head.replace(/\s+/g, ' ').replace(/^[\s\-\u2013\u2014:|,]+|[\s\-\u2013\u2014:|,]+$/g, '').trim();
    if (!desc) desc = 'Charge';
    if (SUMMARY.test(desc)) return null;
    return { index: index, raw: line, code: code, description: desc, qty: qty, amount: round2(amount), date: date };
  }

  function parseBill(text) {
    var raw = String(text || '').split(/\r?\n/);
    var lines = [];
    for (var i = 0; i < raw.length; i++) {
      var ln = parseLine(raw[i], lines.length);
      if (ln) lines.push(ln);
    }
    var dos = null;
    for (var j = 0; j < raw.length; j++) { var d = parseDate(raw[j]); if (d) { dos = d; break; } }
    var first = '';
    for (var k = 0; k < raw.length; k++) { if (raw[k].trim()) { first = raw[k].trim(); break; } }
    var provider = first && !/\$\s?\d|\d\.\d{2}/.test(first) ? first : '';
    var total = 0;
    for (var n = 0; n < lines.length; n++) total += lines[n].amount;
    return { lines: lines, total: round2(total), provider: provider, dateOfService: dos };
  }

  function audit(text) {
    var bill = parseBill(text);
    var lines = bill.lines;
    var flags = [];
    var used = {};
    var seen = {};
    var i, j, k;

    // 1. duplicate lines — identical code, description, qty and amount
    for (i = 0; i < lines.length; i++) {
      var L = lines[i];
      var key = L.code + '|' + norm(L.description) + '|' + L.qty + '|' + L.amount.toFixed(2) + '|' + (L.date || '');
      if (seen[key] !== undefined) {
        var first = seen[key];
        flags.push({
          kind: 'duplicate', line: i, lineNo: i + 1, amount: L.amount,
          text: L.description + ' (' + (L.code || 'no code') + ') is on the bill twice — line ' + (first + 1) + ' and line ' + (i + 1) + ' are identical. Remove ' + money(L.amount) + '.'
        });
        used[i] = true;
      } else { seen[key] = i; }
    }

    // 2. same-day repeats — same description on the same date across separate lines
    var byDay = {};
    for (i = 0; i < lines.length; i++) {
      if (used[i]) continue;
      k = (lines[i].date || 'nodate') + '|' + norm(lines[i].description);
      (byDay[k] = byDay[k] || []).push(i);
    }
    Object.keys(byDay).forEach(function (key2) {
      var idx = byDay[key2];
      if (idx.length < 2) return;
      for (var n = 1; n < idx.length; n++) {
        var i2 = idx[n]; var L2 = lines[i2];
        flags.push({
          kind: 'sameday', line: i2, lineNo: i2 + 1, amount: L2.amount,
          text: L2.description + ' shows up ' + idx.length + ' times' + (L2.date ? ' on ' + L2.date : '') + ' — keep one, remove ' + money(L2.amount) + '.'
        });
        used[i2] = true;
      }
    });

    // 3. qty > 1 on a one-off procedure
    for (i = 0; i < lines.length; i++) {
      if (used[i]) continue;
      var L3 = lines[i];
      if (L3.qty <= 1) continue;
      var d3 = norm(L3.description);
      for (j = 0; j < ONE_OFF.length; j++) {
        if (ONE_OFF[j].re.test(d3)) {
          var ask = round2(L3.amount - L3.amount / L3.qty);
          flags.push({
            kind: 'oneoff', line: i, lineNo: i + 1, amount: ask,
            text: 'You billed ' + numWord(L3.qty) + ' ' + ONE_OFF[j].many + '; ' + ONE_OFF[j].clause + '. Remove ' + money(ask) + '.'
          });
          used[i] = true;
          break;
        }
      }
    }

    // 4. unknown codes and suspiciously round amounts
    for (i = 0; i < lines.length; i++) {
      if (used[i]) continue;
      var L4 = lines[i];
      var codeBad = !L4.code || BAD_CODE.test(L4.code);
      var roundAmt = L4.amount >= 500 && Math.abs(L4.amount % 500) < 0.005;
      if (codeBad) {
        flags.push({
          kind: 'unknown', line: i, lineNo: i + 1, amount: L4.amount,
          text: (L4.code ? 'Code ' + L4.code : 'No billing code') + ' on "' + L4.description + '" — ' + money(L4.amount) + ' with nothing to check it against. Ask for the itemised code; remove ' + money(L4.amount) + ' until it arrives.'
        });
        used[i] = true;
      } else if (roundAmt) {
        flags.push({
          kind: 'round', line: i, lineNo: i + 1, amount: L4.amount,
          text: L4.code + ' ' + L4.description + ' is a flat ' + money(L4.amount) + '. Ask for the itemised code and units before paying.'
        });
        used[i] = true;
      }
    }

    flags.sort(function (a, b) { return a.line - b.line; });
    var total = 0;
    for (i = 0; i < flags.length; i++) total += flags[i].amount;
    return { lines: lines, flags: flags, total: round2(total), billed: bill.total, provider: bill.provider, dateOfService: bill.dateOfService };
  }

  function letter(res, opts) {
    opts = opts || {};
    var out = [];
    out.push('To: ' + (opts.to || res.provider || 'the billing department'));
    out.push('Re: Itemised bill review' + (res.dateOfService ? ' — date of service ' + res.dateOfService : ''));
    out.push('');
    out.push('I reviewed the itemised bill and am disputing ' + money(res.total) + ' in charges:');
    out.push('');
    for (var i = 0; i < res.flags.length; i++) out.push((i + 1) + '. ' + res.flags[i].text);
    out.push('');
    out.push('Please send a corrected statement and a refund or credit of ' + money(res.total) + ' within 30 days.');
    if (opts.name) { out.push(''); out.push(opts.name); }
    return out.join('\n') + '\n';
  }

  var SAMPLE_BILL = [
    'St. Elsewhere Medical Center',
    'Date of service: 03/14/2026',
    '',
    '99284 Emergency visit L4   1  $1,250.00',
    '74177 CT abdomen           1  $2,400.00',
    '44950 Appendectomy         2  $6,248.00',
    '44950 Appendectomy         2  $6,248.00',
    '80053 Metabolic panel      1  $85.00',
    '00000 Misc facility charge 1  $1,000.00'
  ].join('\n');

  return {
    ONE_OFF: ONE_OFF,
    SAMPLE_BILL: SAMPLE_BILL,
    money: money,
    parseDate: parseDate,
    parseLine: parseLine,
    parseBill: parseBill,
    audit: audit,
    letter: letter
  };
});
