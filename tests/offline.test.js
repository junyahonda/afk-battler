import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
import config, { heroArtPrecache } from "../vite.config.js";

function worker() {
  const listeners = {},
    entries = new Map(),
    deleted = [],
    precached = [];
  const key = (request) =>
    typeof request === "string" ? request : request.url;
  const cache = {
    addAll: async (urls) => {
      precached.push(...urls);
    },
    match: async (request, options = {}) => {
      const response = entries.get(key(request));
      // A precache fetch has no Origin; ES module and cross-origin-mode style
      // requests have one. Emulate CacheStorage's Vary matching, not just URLs.
      if (
        !options.ignoreVary &&
        response?.headers.get("vary") === "Origin" &&
        request.headers?.has("Origin")
      )
        return undefined;
      return response;
    },
    put: async (request, response) => {
      entries.set(key(request), response);
    },
  };
  let online = true,
    fetches = 0,
    claimed = false,
    skipped = false;
  const self = {
    __CACHE_NAME__: "everdawn-shell-current",
    __PRECACHE_MANIFEST__: ["/index.html", "/assets/game-v2.js"],
    location: { origin: "https://afk.example" },
    addEventListener: (name, fn) => {
      listeners[name] = fn;
    },
    skipWaiting: async () => {
      skipped = true;
    },
    clients: {
      claim: async () => {
        claimed = true;
      },
    },
  };
  vm.runInNewContext(
    readFileSync(new URL("../src/service-worker.js", import.meta.url), "utf8"),
    {
      self,
      URL,
      Response,
      caches: {
        open: async () => cache,
        keys: async () => [
          "everdawn-shell-old",
          "unrelated-data",
          "everdawn-shell-current",
        ],
        delete: async (name) => {
          deleted.push(name);
        },
      },
      fetch: async () => {
        fetches++;
        if (!online) throw Error("offline");
        return new Response("network");
      },
    },
  );
  const request = (path, mode = "cors", method = "GET", headers = {}) => {
    let response;
    listeners.fetch({
      request: {
        url: new URL(path, self.location.origin).href,
        mode,
        method,
        headers: new Headers(headers),
      },
      respondWith: (value) => {
        response = value;
      },
    });
    return response;
  };
  const lifecycle = async (name) => {
    let pending;
    listeners[name]({
      waitUntil: (value) => {
        pending = value;
      },
    });
    await pending;
  };
  return {
    entries,
    request,
    lifecycle,
    precached,
    deleted,
    offline: () => {
      online = false;
    },
    get fetches() {
      return fetches;
    },
    get claimed() {
      return claimed;
    },
    get skipped() {
      return skipped;
    },
  };
}
test("production precache includes every hero portrait, including Nyx and the starters", () => {
  const files = readdirSync(new URL("../public/art", import.meta.url)).filter(
    (file) => /^hero-\d+\.webp$/.test(file),
  );
  const precache = heroArtPrecache();
  assert.equal(precache.length, files.length);
  assert.equal(new Set(precache).size, files.length);
  for (const index of [0, 1, 2, 3, 4, 5])
    assert.ok(precache.includes(`/art/hero-${index}.webp`));
});

test("the production shell precaches battlefield artwork before the first offline reload", () => {
  let worker;
  config.plugins[0].generateBundle.call({
    emitFile: (asset) => { worker = asset.source; },
  }, {}, {});
  const manifest = JSON.parse(/^self\.__PRECACHE_MANIFEST__=(.+);$/m.exec(worker)[1]);
  assert.ok(manifest.includes("/art/evergreen-sanctum.webp"));
  assert.ok(heroArtPrecache().every((path) => manifest.includes(path)));
});

test("offline installation precaches the shell and activation only deletes older app caches", async () => {
  const w = worker();
  await w.lifecycle("install");
  assert.deepEqual(w.precached, ["/index.html", "/assets/game-v2.js"]);
  assert.ok(w.skipped);
  await w.lifecycle("activate");
  assert.deepEqual(w.deleted, ["everdawn-shell-old"]);
  assert.ok(w.claimed);
});
test("offline navigation uses cached HTML without converting missing assets into HTML", async () => {
  const w = worker();
  w.entries.set("/index.html", new Response("saved shell"));
  w.offline();
  assert.equal(await (await w.request("/", "navigate")).text(), "saved shell");
  assert.equal((await w.request("/assets/missing.js")).type, "error");
  assert.equal(w.request("https://fonts.example/font.woff2"), undefined);
  assert.equal(w.request("/save", "cors", "POST"), undefined);
});
test("viewed artwork is cached and remains available without another network request", async () => {
  const w = worker();
  await w.request("/art/hero-0.webp");
  assert.equal(w.fetches, 1);
  w.offline();
  assert.equal(await (await w.request("/art/hero-0.webp")).text(), "network");
  assert.equal(w.fetches, 1);
});
test("opening artwork in its own tab cannot replace the offline HTML shell", async () => {
  const w = worker();
  w.entries.set(
    "/index.html",
    new Response("saved shell", { headers: { "content-type": "text/html" } }),
  );
  await w.request("/art/hero-0.webp", "navigate");
  w.offline();
  assert.equal(await (await w.request("/", "navigate")).text(), "saved shell");
});
test("offline module and stylesheet requests reuse precache despite Vary: Origin", async () => {
  const w = worker();
  for (const file of ["game-v2.js", "game-v2.css"]) {
    w.entries.set(
      `https://afk.example/assets/${file}`,
      new Response("cached bundle", { headers: { Vary: "Origin" } }),
    );
  }
  w.offline();
  for (const file of ["game-v2.js", "game-v2.css"]) {
    const response = await w.request(`/assets/${file}`, "cors", "GET", {
      Origin: "https://afk.example",
    });
    assert.equal(await response.text(), "cached bundle");
  }
  assert.equal(w.fetches, 0);
});
