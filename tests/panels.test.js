import test from "node:test";
import assert from "node:assert/strict";
import { loadPanel } from "../src/panelLoader.js";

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
