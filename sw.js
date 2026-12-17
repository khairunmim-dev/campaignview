const CACHE = "campaign-report-v6";
const FILES = [
  "index.html",
  "style.css",
  "script.js",
  "firebase-config.js",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "hero.webp",
  "walk.webp",
  "logo.webp"
];
const CDN = "https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js";

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      // Excel library is cached best-effort: if the CDN is unreachable,
      // the tool itself must still install and work offline.
      return cache.addAll(FILES).then(function () {
        return cache.add(CDN).catch(function () {});
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

// Network-first so design/code updates show immediately when online,
// with the cached copy as the offline fallback.
self.addEventListener("fetch", function (event) {
  event.respondWith(
    fetch(event.request).then(function (response) {
      const copy = response.clone();
      caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
      return response;
    }).catch(function () {
      return caches.match(event.request);
    })
  );
});
