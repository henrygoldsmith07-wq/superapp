(function () {
  function apply(url) {
    var r = window.DaywardDeepLink && window.DaywardDeepLink.parse(url);
    if (r) { try { location.hash = '#' + r; } catch (e) {} }
    return r;
  }
  window.addEventListener('load', function () {
    apply(location.href);
    var C = window.Capacitor;
    if (C && C.Plugins && C.Plugins.App && C.Plugins.App.addListener) {
      C.Plugins.App.addListener('appUrlOpen', function (data) { apply(data && data.url); });
    }
  });
})();
