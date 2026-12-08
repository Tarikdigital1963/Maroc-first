const CACHE_NAME = "maroc-first-v4";
const CORE_FILES = [
  "/Maroc-first/",
  "/Maroc-first/index.html",
  "/Maroc-first/manifest.webmanifest",
  "/Maroc-first/icons/maroc-first.svg",
  "/Maroc-first/qui-partage-richesse-maroc.html",
  "/Maroc-first/images/pouvoir-richesse-maroc.jpg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || caches.match("/Maroc-first/"))));
});