/*
 * Barcode module — EAN-13, EAN-8 and UPC-A check digits, display formatting
 * and a small offline sample table. A live lookup (Open Food Facts by barcode)
 * is not connected yet; the painted samples stand in for it.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardBarcode = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var FORMATS = { 8: 'EAN-8', 12: 'UPC-A', 13: 'EAN-13' };

  var SAMPLES = [
    { code: '5449000000996', name: 'Cola, 330 ml can', kcal: 42, protein: 0, unit: 'per 100 ml' },
    { code: '3017620422003', name: 'Chocolate hazelnut spread, 400 g', kcal: 539, protein: 6.3, unit: 'per 100 g' },
    { code: '5000159461337', name: 'Baked beans, 415 g', kcal: 79, protein: 4.7, unit: 'per 100 g' },
    { code: '96385074', name: 'Still water, 500 ml', kcal: 0, protein: 0, unit: 'per 100 ml' },
    { code: '036000291452', name: 'Oat biscuits, 300 g', kcal: 450, protein: 8, unit: 'per 100 g' }
  ];

  function normalize(raw) {
    if (raw == null) return '';
    var s = String(raw).replace(/[\s-]/g, '');
    return /^\d+$/.test(s) ? s : '';
  }

  function checkDigit(data) {
    var sum = 0, w = 3;
    for (var i = data.length - 1; i >= 0; i--) { sum += (+data.charAt(i)) * w; w = 4 - w; }
    return String((10 - (sum % 10)) % 10);
  }

  function validate(raw) {
    var code = normalize(raw);
    if (!code) return { ok: false, code: '', format: '', reason: 'characters', message: 'A barcode is digits only.' };
    if (!FORMATS[code.length]) return { ok: false, code: code, format: '', reason: 'length', message: 'EAN-8 has 8 digits, UPC-A 12 and EAN-13 13. That was ' + code.length + '.' };
    var want = checkDigit(code.slice(0, -1));
    if (want !== code.charAt(code.length - 1)) {
      return { ok: false, code: code, format: FORMATS[code.length], reason: 'check', expect: code.slice(0, -1) + want, message: 'Check digit ' + code.charAt(code.length - 1) + ' fails: ' + FORMATS[code.length] + ' ends in ' + want + ' for these digits.' };
    }
    return { ok: true, code: code, format: FORMATS[code.length], reason: '', message: FORMATS[code.length] + ' · check digit valid' };
  }

  function format(raw) {
    var code = normalize(raw);
    if (code.length === 13) return code.slice(0, 1) + ' ' + code.slice(1, 7) + ' ' + code.slice(7);
    if (code.length === 12) return code.slice(0, 1) + ' ' + code.slice(1, 6) + ' ' + code.slice(6, 11) + ' ' + code.slice(11);
    if (code.length === 8) return code.slice(0, 4) + ' ' + code.slice(4);
    return code;
  }

  function lookupSample(raw) {
    var v = validate(raw);
    if (!v.ok) return null;
    for (var i = 0; i < SAMPLES.length; i++) {
      if (SAMPLES[i].code === v.code) {
        var s = SAMPLES[i];
        return { code: s.code, name: s.name, kcal: s.kcal, protein: s.protein, unit: s.unit, format: v.format, sample: true, label: 'Sample product' };
      }
    }
    return null;
  }

  function recent(list, code) {
    var out = [];
    if (code) out.push(code);
    (list || []).forEach(function (c) { if (c && c !== code) out.push(c); });
    return out.slice(0, 5);
  }

  return { FORMATS: FORMATS, SAMPLES: SAMPLES, normalize: normalize, checkDigit: checkDigit, validate: validate, format: format, lookupSample: lookupSample, recent: recent };
});
