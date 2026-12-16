// Manifest and cache name are injected by the production build, never guessed.
const CACHE = self.__CACHE_NAME__;
const PRECACHE = self.__PRECACHE_MANIFEST__;
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE.map((path) =>
        new Request(new URL(path, self.location.origin), { cache: "reload" }),
      ))),
  );
});
// The page asks a waiting worker to take over, then reloads onto the new build.
self.addEventListener("message", (event) => {
  if (event.data === "skip-waiting") self.skipWaiting();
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
      // Retry fetches get a fresh browser module identity, not a new asset version.
      const assetRequest = url.searchParams.has("panel-retry") && url.pathname.startsWith("/assets/")
        ? url.origin + url.pathname
        : request;
      const cached = await cache.match(navigation ? "/index.html" : assetRequest, {
        ignoreVary: true,
      });
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && !navigation) {
          try {
            await cache.put(assetRequest, response.clone());
          } catch {
            // A full cache must not discard a successful network response.
          }
        }
        return response;
      } catch {
        return Response.error();
      }
    })(),
  );
});
