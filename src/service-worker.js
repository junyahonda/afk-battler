// Manifest and cache name are injected by the production build, never guessed.
const CACHE = self.__CACHE_NAME__;
const PRECACHE = self.__PRECACHE_MANIFEST__;
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("everdawn-shell-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request,
    url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const navigation =
    request.mode === "navigate" && ["/", "/index.html"].includes(url.pathname);
  const asset =
    /^\/(assets|art)\//.test(url.pathname) ||
    ["/icon.svg", "/manifest.webmanifest"].includes(url.pathname);
  if (!navigation && !asset) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      // Public same-origin static files do not vary by Origin. Module requests
      // send Origin while precache requests may not (Vite serves Vary: Origin).
      const cached = await cache.match(navigation ? "/index.html" : request, {
        ignoreVary: true,
      });
      if (!navigation && cached) return cached;
      try {
        const response = await fetch(request);
        if (
          response.ok &&
          (!navigation ||
            response.headers.get("content-type")?.includes("text/html"))
        ) {
          await cache.put(
            navigation ? "/index.html" : request,
            response.clone(),
          );
        }
        if (response.ok) return response;
        return cached || response;
      } catch {
        return cached || Response.error();
      }
    })(),
  );
});
