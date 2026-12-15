import { defineConfig } from "vite";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

export function heroArtPrecache() {
  return readdirSync(new URL("./public/art", import.meta.url))
    .filter((file) => /^hero-\d+\.webp$/.test(file))
    .sort(
      (a, b) =>
        Number(a.match(/hero-(\d+)\.webp/)[1]) -
        Number(b.match(/hero-(\d+)\.webp/)[1]),
    )
    .map((file) => `/art/${file}`);
}

export default defineConfig({
  plugins: [
    {
      name: "everdawn-offline-shell",
      generateBundle(_, bundle) {
        const source = readFileSync(
          new URL("./src/service-worker.js", import.meta.url),
          "utf8",
        );
        const assets = Object.keys(bundle)
          .filter((file) => /\.(js|css)$/.test(file))
          .map((file) => `/${file}`);
        const manifest = [
          "/",
          "/index.html",
          "/icon.svg",
          "/manifest.webmanifest",
          "/art/evergreen-sanctum.webp",
          ...heroArtPrecache(),
          ...assets,
        ];
        const revision = createHash("sha256")
          .update(
            source +
              JSON.stringify(manifest) +
              readFileSync(new URL("./index.html", import.meta.url)),
          )
          .digest("hex")
          .slice(0, 16);
        this.emitFile({
          type: "asset",
          fileName: "sw.js",
          source: `self.__CACHE_NAME__=${JSON.stringify(`everdawn-shell-${revision}`)};\nself.__PRECACHE_MANIFEST__=${JSON.stringify(manifest)};\n${source}`,
        });
      },
    },
  ],
});
