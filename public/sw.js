// ============================================================================
// Hangul Tutor Service Worker
// ============================================================================
//
// Strategy:
//   - Precache the app shell (index, manifest, icons) on install
//   - Cache-first for all same-origin GET requests
//   - Background update: when serving from cache, fetch fresh copy in background
//   - Offline fallback: for navigation requests, return cached index page
//
// The SW uses relative URLs (./) so it works regardless of basePath
// (scope is auto-detected from the SW's own location).

const CACHE_NAME = "hangul-tutor-v1";
const PRECACHE_URLS = [
  "./",
  "./manifest.json",
  "./icon-32.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-180.png",
];

// ---------------------------------------------------------------------------
// Install: precache app shell
// ---------------------------------------------------------------------------
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        // addAll fails atomically if any request fails — use individual adds
        Promise.all(
          PRECACHE_URLS.map((url) =>
            cache.add(url).catch((err) => {
              console.warn(`[SW] precache miss for ${url}:`, err.message);
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

// ---------------------------------------------------------------------------
// Activate: clean up old caches
// ---------------------------------------------------------------------------
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ---------------------------------------------------------------------------
// Fetch: cache-first with background update + offline fallback
// ---------------------------------------------------------------------------
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Only handle GET requests
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Only handle same-origin requests (don't intercept Google Fonts, etc.)
  if (url.origin !== self.location.origin) return;

  // Skip chrome-extension and non-http(s) requests
  if (!url.protocol.startsWith("http")) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      // Background update function: fetch fresh copy and update cache
      const fetchAndUpdate = () =>
        fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === "basic") {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return response;
          })
          .catch(() => null);

      if (cached) {
        // Serve from cache, update in background
        fetchAndUpdate();
        return cached;
      }

      // Not in cache — fetch from network
      return (
        fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === "basic") {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return response;
          })
          // Offline fallback for navigation requests
          .catch(() => {
            if (request.mode === "navigate") {
              return caches.match("./");
            }
            return new Response("Offline", {
              status: 503,
              statusText: "Service Unavailable",
              headers: { "Content-Type": "text/plain" },
            });
          })
      );
    })
  );
});

// ---------------------------------------------------------------------------
// Message handler: allow page to trigger skipWaiting for instant updates
// ---------------------------------------------------------------------------
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
