/**
 * Service Worker — الشامي ستور
 * سياسة محافظة: نخزن فقط manifest.json وأيقونات PNG،
 * بعد التحقق من status و type و origin.
 */

const CACHE_PREFIX = "alshami-pwa-";
const STATIC_CACHE = `${CACHE_PREFIX}static-v1`;

const PRECACHE_ASSETS = [
  "/manifest.json",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

function getExpectedContentType(pathname) {
  if (pathname === "/manifest.json") {
    return ["application/manifest+json", "application/json"];
  }
  if (/^\/icons\/icon-(192x192|512x512)\.png$/i.test(pathname)) {
    return ["image/png"];
  }
  return null;
}

function hasValidContentType(response, expected) {
  if (!expected || !response) return false;
  const raw = response.headers.get("content-type") || "";
  const ct = raw.split(";")[0].trim().toLowerCase();
  return expected.some((type) => ct === type);
}

function isSafeToCache(response, pathname) {
  if (!response) return false;
  if (response.status !== 200) return false;
  if (response.type !== "basic") return false;
  try {
    if (!response.url) return false;
    const finalUrl = new URL(response.url);
    if (finalUrl.origin !== self.location.origin) return false;
  } catch {
    return false;
  }
  const expected = getExpectedContentType(pathname);
  if (!expected) return false;
  if (!hasValidContentType(response, expected)) return false;
  return true;
}

async function fetchAndValidate(assetUrl) {
  try {
    const response = await fetch(assetUrl, { cache: "no-store" });
    const pathname = new URL(assetUrl, self.location.origin).pathname;
    if (!isSafeToCache(response, pathname)) return null;
    return response;
  } catch {
    return null;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      for (const url of PRECACHE_ASSETS) {
        const response = await fetchAndValidate(url);
        if (response) {
          await cache.put(url, response.clone()).catch(() => {});
        }
      }
    })()
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== STATIC_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (request.mode === "navigate") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const accept = request.headers.get("accept") || "";
  if (accept.includes("text/html")) return;
  const expected = getExpectedContentType(url.pathname);
  if (!expected) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(request);
      if (cached) {
        (async () => {
          try {
            const fresh = await fetch(request);
            if (isSafeToCache(fresh, url.pathname)) {
              await cache.put(request, fresh.clone()).catch(() => {});
            }
          } catch {}
        })();
        return cached;
      }
      try {
        const fresh = await fetch(request);
        if (isSafeToCache(fresh, url.pathname)) {
          await cache.put(request, fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch {
        return new Response("Resource unavailable offline", {
          status: 503,
          statusText: "Service Unavailable",
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    })()
  );
});
