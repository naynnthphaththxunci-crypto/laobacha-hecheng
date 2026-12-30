(function () {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;

  function scoped(path) {
    return new URL(path, location.href).href;
  }

  function collectUrls() {
    var urls = [scoped('./'), scoped('./index.html'), location.href.split('#')[0]];
    var entries = performance.getEntriesByType('resource');
    for (var i = 0; i < entries.length; i++) {
      var name = entries[i].name;
      if (name.indexOf(location.origin) === 0) urls.push(name);
    }
    return urls;
  }

  function persistCache() {
    return navigator.serviceWorker.ready.then(function (registration) {
      var worker = registration.active || navigator.serviceWorker.controller;
      if (!worker) return;
      worker.postMessage({ type: 'CACHE_URLS', urls: collectUrls() });
    }).catch(function () {});
  }

  function watchBootThenCache() {
    var boot = document.getElementById('boot');
    if (boot && !boot.classList.contains('is-done')) {
      setTimeout(watchBootThenCache, 400);
      return;
    }
    persistCache();
    setTimeout(persistCache, 5000);
    setTimeout(persistCache, 15000);
  }

  navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).then(function (registration) {
    if (registration.waiting) registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    registration.addEventListener('updatefound', function () {
      var worker = registration.installing;
      if (!worker) return;
      worker.addEventListener('statechange', function () {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          worker.postMessage({ type: 'SKIP_WAITING' });
        }
      });
    });
    return navigator.serviceWorker.ready;
  }).then(function () {
    watchBootThenCache();
  }).catch(function () {});

  window.addEventListener('pageshow', function () {
    persistCache();
  });
})();
