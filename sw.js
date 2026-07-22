const CACHE_NAME = "karnival-bucaramanga-v2";
const APP_SHELL = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./js/app.js",
  "./images/logo.png",
  "./assets/images/optimized/burger-service-shot.jpg",
  "./assets/images/optimized/hero-smash-stack.jpg",
  "./assets/images/optimized/burger-double-premium.jpg",
  "./assets/images/optimized/burger-cheese-melt.jpg",
  "./assets/images/optimized/burger-black-plate.jpg",
  "./assets/images/optimized/burger-bacon-stack.jpg",
  "./assets/images/optimized/burger-fries-board.jpg",
  "./assets/images/optimized/smash-hand-closeup.jpg",
  "./assets/images/optimized/burger-classic-bright.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || network;
    })
  );
});
