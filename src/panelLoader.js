import { lazy } from "react";

let retries = 0;

export async function loadPanel(url, name, retry, importModule = (href) => import(/* @vite-ignore */ href)) {
  const target = new URL(url);
  // Browsers can remember failed module fetches by URL for this document.
  if (retry) target.searchParams.set("panel-retry", ++retries);
  const module = await importModule(target.href);
  return { default: module[name] };
}

export function createPanelLoader(url, name, importModule) {
  let current = lazy(() => loadPanel(url, name, false, importModule));
  return {
    get current() {
      return current;
    },
    retry() {
      const panel = lazy(async () => {
        const module = await loadPanel(url, name, true, importModule);
        current = panel;
        return module;
      });
      return panel;
    },
  };
}
