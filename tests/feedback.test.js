import { test } from "node:test";
import assert from "node:assert/strict";
import { combatCue, createFeedback, summonCue } from "../src/feedback.js";
import { cleanSave, freshSave, sameProgress } from "../src/game.js";

test("cross-tab sound and haptics changes do not invalidate active combat", () => {
  const save = freshSave(1);
  assert.equal(sameProgress(save, { ...save, sound: false }), true);
  assert.equal(sameProgress(save, { ...save, haptics: false }), true);
  assert.equal(sameProgress(save, { ...save, haptics: false, gold: save.gold - 1 }), false);
});

test("feedback defaults migrate without changing an explicit opt-out", () => {
  const save = freshSave();
  assert.equal(save.sound, true);
  assert.equal(save.haptics, true);
  const { sound, haptics, ...legacy } = save;
  const migrated = cleanSave({ ...legacy, version: 4 });
  assert.equal(migrated.sound, true);
  assert.equal(migrated.haptics, true);
  const reloaded = cleanSave(JSON.parse(JSON.stringify({ ...migrated, sound: false, haptics: false })));
  assert.equal(reloaded.sound, false);
  assert.equal(reloaded.haptics, false);
  assert.equal(cleanSave({ ...legacy, sound: false }).sound, false);
});

test("cues select the strongest new combat event and highest summon rarity", () => {
  const events = [{ id: 3, type: "skill", ultimate: true }, { id: 4, type: "crit" }, { id: 5, type: "damage" }];
  assert.equal(combatCue(events, 2), "ultimate");
  assert.equal(combatCue(events, 3), "crit");
  assert.equal(combatCue(events, 4), "hit");
  assert.equal(combatCue(events, 5), undefined);
  assert.equal(summonCue([{ rarity: "Epic" }, { rarity: "Rare" }]), "Epic");
  assert.equal(summonCue([{ rarity: "Epic" }, { rarity: "Legendary" }]), "Legendary");
});

test("feedback is safe without APIs, on synchronous exceptions, and on a rejected resume", async () => {
  const on = { sound: true, haptics: true };
  for (const env of [
    {},
    { get AudioContext() { throw Error("unsupported"); }, navigator: { userAgent: "Android", vibrate() { throw Error("denied"); } } },
    { AudioContext: class {
      createGain() { return { connect() {}, gain: {} }; }
      resume() { return Promise.reject(Error("blocked")); }
    } },
  ]) {
    const fx = createFeedback(env);
    fx.unlock(on);
    fx.play("crit", on);
    fx.sync({ sound: false, haptics: false });
  }
  await new Promise((resolve) => setImmediate(resolve));
});

test("sound only synthesizes after unlock; Android vibration observes its own toggle", () => {
  let tones = 0;
  const impulses = [];
  const param = () => ({ setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  class AudioContext {
    state = "running";
    createGain() { return { gain: param(), connect() {} }; }
    createOscillator() {
      return { frequency: param(), connect() {}, start() { tones++; }, stop() {} };
    }
  }
  const navigator = { userAgent: "Android", vibrate: (pattern) => impulses.push(pattern) };
  const fx = createFeedback({ AudioContext, navigator });
  fx.play("tap", { sound: true, haptics: false });
  assert.equal(tones, 0);
  fx.unlock({ sound: true });
  fx.play("Legendary", { sound: true, haptics: false });
  assert.equal(tones, 4);
  fx.play("tap", { sound: false, haptics: true });
  assert.equal(tones, 4);
  fx.sync({ sound: false, haptics: false });
  assert.deepEqual(impulses, [7, 0]);
  createFeedback({ navigator: { ...navigator, userAgent: "Desktop" } }).play("tap", { haptics: true });
  assert.deepEqual(impulses, [7, 0]);
});
