// ══════════════════════════════════════════════════════════════════════════
// NOVYRA PWA SERVICE WORKER — CACHE ENGINE v4.3
// Estrategia: Network-First para HTML/JS/CSS con fallback offline limpio
// y purga automática de cualquier caché anterior a novyra-v4.3.
// ══════════════════════════════════════════════════════════════════════════

const CACHE_NAME = "novyra-v4.3";

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json?v=4.3",
  "./favicon.png",
  "./logo.png",
  "./css/styles.css?v=4.3",
  "./js/icons.js?v=4.3",
  "./js/lib/lucide.min.js?v=4.3",
  "./js/lib/chart.umd.min.js?v=4.3",
  "./js/lib/jspdf.umd.min.js?v=4.3",
  "./js/lib/html2canvas.min.js?v=4.3",
  "./js/lib/jspdf.plugin.autotable.min.js?v=4.3",
  "./js/config.js?v=4.3",
  "./js/state.js?v=4.3",
  "./js/security.js?v=4.3",
  "./js/features/extensions-manager.js?v=4.3",
  "./js/novi-ai.js?v=4.3",
  "./js/drive-sync.js?v=4.3",
  "./js/services/ocrService.js?v=4.3",
  "./js/services/notification-parser.js?v=4.3",
  "./js/features/accounts-credit.js?v=4.3",
  "./js/finances-debts.js?v=4.3",
  "./js/features/budget.js?v=4.3",
  "./js/features/gamification.js?v=4.3",
  "./js/features/reports.js?v=4.3",
  "./js/features/universalImporter.js?v=4.3",
  "./js/features/quickInputNLP.js?v=4.3",
  "./js/features/sharedExpenses.js?v=4.3",
  "./js/features/investments-networth.js?v=4.3",
  "./js/features/voiceExpenseLogger.js?v=4.3",
  "./js/features/subscriptionsRadar.js?v=4.3",
  "./js/features/financialPredictor.js?v=4.3",
  "./js/app-core.js?v=4.3",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_ASSETS.map((url) =>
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

function debeOmitirInterceptacion(request, url) {
  if (request.method !== "GET") return true;
  if (url.protocol !== "http:" && url.protocol !== "https:") return true;
  if (url.origin !== self.location.origin) return true;
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/.netlify/functions/") ||
    url.pathname.endsWith(".apk")
  ) {
    return true;
  }
  return false;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  if (debeOmitirInterceptacion(req, url)) return;

  const esCodigoONavegacion =
    req.mode === "navigate" ||
    /\.(html|js|css|json)$/i.test(url.pathname) ||
    url.pathname.endsWith("/");

  if (esCodigoONavegacion) {
    // Network-First para HTML, JS (?v=4.3), CSS (?v=4.3) y manifest
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.ok && networkRes.type === "basic") {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return networkRes;
        })
        .catch(async () => {
          const exact = await caches.match(req);
          if (exact) return exact;
          const noQuery = await caches.match(req, { ignoreSearch: true });
          if (noQuery) return noQuery;
          if (req.mode === "navigate") {
            const shell = await caches.match("./index.html");
            if (shell) return shell;
          }
          return new Response("Offline — NOVYRA PWA", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
        })
    );
    return;
  }

  // Imágenes e iconos locales: Stale-While-Revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.ok && networkRes.type === "basic") {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return networkRes;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
