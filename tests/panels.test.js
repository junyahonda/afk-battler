import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToReadableStream } from "react-dom/server";
import { createPanelLoader, loadPanel } from "../src/panelLoader.js";

test("a failed module import retries at a fresh URL in the same document", async () => {
  const source = "https://afk.example/assets/panel-a123.js";
  const failed = new Set();
  const panel = () => null;
  let online = false;
  const importModule = async (url) => {
    if (!online) failed.add(url);
    if (failed.has(url)) throw new Error("Module fetch failed");
    const target = new URL(url);
    assert.equal(target.origin + target.pathname, source);
    assert.ok(target.searchParams.has("panel-retry"));
    return { EquipmentPicker: panel };
  };
  await assert.rejects(loadPanel(source, "EquipmentPicker", false, importModule));
  await assert.rejects(loadPanel(source, "EquipmentPicker", true, importModule));
  online = true;
  assert.deepEqual(await loadPanel(source, "EquipmentPicker", true, importModule), { default: panel });
});

test("only a successful retry replaces the lazy panel used on future mounts", async () => {
  const source = "https://afk.example/assets/BattleModes-a123.js";
  const imports = [];
  const loader = createPanelLoader(source, "TowerPanel", async (url) => {
    imports.push(url);
    if (imports.length < 3) throw new Error("Module fetch failed");
    return { TowerPanel: () => createElement("h2", null, "Rift Tower") };
  });
  const render = async (Panel) => {
    const stream = await renderToReadableStream(createElement(Panel), { onError() {} });
    return new Response(stream).text();
  };
  const initial = loader.current;
  await assert.rejects(render(initial), /Module fetch failed/);
  await assert.rejects(render(loader.retry()), /Module fetch failed/);
  assert.equal(loader.current, initial);

  const recovered = loader.retry();
  assert.equal(loader.current, initial);
  assert.equal(await render(recovered), "<h2>Rift Tower</h2>");
  assert.equal(loader.current, recovered);
  assert.equal(await render(loader.current), "<h2>Rift Tower</h2>");
  assert.equal(imports.length, 3);
});
