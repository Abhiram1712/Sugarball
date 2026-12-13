const CACHE_NAME = "sugarball-birthday-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/favicon.svg",
  "./css/tokens.css",
  "./css/styles.css",
  "./css/animations.css",
  "./js/config.js",
  "./js/confetti.js",
  "./js/audio.js",
  "./js/state/navigation.js",
  "./js/tutorial.js",
  "./js/cake.js",
  "./js/screens/memoriesScreen.js",
  "./js/screens/letterScreen.js",
  "./js/screens/wishJarScreen.js",
  "./js/screens/giftScreen.js",
  "./js/app.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ||
        fetch(event.request)
          .then((response) => {
            if (response && response.status === 200 && response.type === "basic") {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
            }
            return response;
          })
          .catch(() => cached)
    )
  );
});
