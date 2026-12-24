// ══════════════════════════════════════════════════════════════════════════
// NOVYRA ROOT SERVICE WORKER — CACHE ENGINE v4.3
// Purga cachés heredados y delega/protege shell raíz + /app/ con Network-First
// ══════════════════════════════════════════════════════════════════════════

const CACHE_NAME = "novyra-v4.3";

const ROOT_PRECACHE = [
  "/",
  "/index.html",
  "/manifest.json",
  "/app/",
  "/app/index.html",
  "/app/manifest.json?v=4.3",
  "/app/css/styles.css?v=4.3",
  "/app/js/icons.js?v=4.3",
  "/app/js/features/extensions-manager.js?v=4.3",
  "/app/js/app-core.js?v=4.3",
  "/icons/icon-192.png",
  "/icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        ROOT_PRECACHE.map((url) =>
          fetch(url, { cache: "reload" }).then((res) => {
            if (res && res.ok) return cache.put(url, res);
          })
        )
      );
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/.netlify/functions/") ||
    url.pathname.endsWith(".apk")
  ) {
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const hit = (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true }));
        if (hit) return hit;
        if (req.mode === "navigate") {
          return (await caches.match("/app/index.html")) || (await caches.match("/index.html"));
        }
        return new Response("Offline — NOVYRA PWA", { status: 503 });
      })
  );
});
