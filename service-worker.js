const CACHE_NAME = "garden-logic-puzzle-v2";
const APP_FILES = ["login.html", "login.css", "login.js", "MainPage.html", "MainPage.css", "MainPage.js", "about.html", "about.css", "about.js", "app.js", "manifest.json", "logo.png", "background_body.gif", "gambar_gerak.gif"];
self.addEventListener("install", event => { event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES))); self.skipWaiting(); });
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => { event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request))); });
