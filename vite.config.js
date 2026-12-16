import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const coreAssets = [
  "/icon.svg",
  "/manifest.webmanifest",
  "/art/evergreen-sanctum.webp",
  ...Array.from({ length: 6 }, (_, index) => `/art/hero-${index}.webp`),
];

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
          "/index.html",
          ...coreAssets,
          ...assets,
        ];
        const revision = createHash("sha256")
          .update(
            source +
              JSON.stringify(manifest) +
              readFileSync(new URL("./index.html", import.meta.url)),
          )
          .update(Buffer.concat(coreAssets.map((path) => readFileSync(new URL(`./public${path}`, import.meta.url)))))
          .digest("hex")
          .slice(0, 16);
        this.emitFile({
          type: "asset",
          fileName: "sw.js",
          source: `self.__CACHE_NAME__=${JSON.stringify(`everdawn-shell-${revision}`)};\nself.__PRECACHE_MANIFEST__=${JSON.stringify(manifest)};\n${source}`,
        });
      },
    },
    {
      name: "everdawn-panel-urls",
      resolveId(id) {
        if (id === "virtual:panel-urls") return "\0" + id;
      },
      load(id) {
        if (id !== "\0virtual:panel-urls") return;
        return Object.entries({
          shopForgeUrl: "ShopForge",
          bountyBoardUrl: "BountyBoard",
          battleModesUrl: "BattleModes",
        }).map(([name, file]) => {
          const path = `/src/${file}.jsx`;
          const href = this.environment.mode === "dev"
            ? `new URL(${JSON.stringify(path)}, import.meta.url).href`
            : `import.meta.ROLLUP_FILE_URL_${this.emitFile({
                type: "chunk",
                id: fileURLToPath(new URL(`.${path}`, import.meta.url)),
                preserveSignature: "strict",
              })}`;
          return `export const ${name} = ${href};`;
        }).join("\n");
      },
    },
  ],
});
