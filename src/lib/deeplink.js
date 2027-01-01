(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardDeepLink = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  var ROUTES = ['today', 'move', 'screen', 'sleep', 'supps', 'study', 'food', 'habits', 'money', 'breath'];
  function parse(url) {
    if (!url) return null;
    var s = String(url).trim().toLowerCase();
    var hash = s.indexOf('#');
    if (hash >= 0) s = s.slice(hash + 1);
    else if (s.indexOf('dayward://') === 0) s = s.slice(10);
    else if (s.indexOf('://') >= 0) s = s.slice(s.indexOf('://') + 3);
    s = s.replace(/^\/+/, '').split(/[?#]/)[0];
    var parts = s.split('/').filter(Boolean);
    for (var i = 0; i < parts.length; i++) if (ROUTES.indexOf(parts[i]) >= 0) return parts[i];
    return null;
  }
  return { parse: parse, routes: ROUTES.slice() };
}));
