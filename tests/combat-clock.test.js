import test from "node:test";
import assert from "node:assert/strict";
import { createCombatClock, createCombatStore } from "../src/combatClock.js";

test("fixed combat steps scale with speed, not refresh rate", () => {
  for (const hz of [30, 60, 120]) {
    for (const speed of [1, 2, 3, 4]) {
      const clock = createCombatClock();
      let steps = 0;
      for (let frame = 0; frame <= hz; frame++) {
        clock(frame * 1000 / hz, speed, () => { steps++; });
      }
      assert.equal(steps, 10 * speed);
    }
  }
});

test("a stalled frame is bounded and a finished battle stops stepping immediately", () => {
  const clock = createCombatClock();
  let steps = 0;
  clock(100, 4, () => { steps++; });
  assert.equal(steps, 0);
  clock(10100, 4, () => { steps++; });
  assert.equal(steps, 4);
  clock(10200, 4, () => { steps++; return false; });
  assert.equal(steps, 5);
});

test("only subscribers are notified of a combat snapshot", () => {
  const combat = createCombatStore();
  const snapshots = [];
  const unsubscribe = combat.subscribe(() => snapshots.push(combat.get()));
  combat.set({ elapsed: 0.1 });
  combat.set({ elapsed: 0.2 });
  unsubscribe();
  combat.set(null);
  assert.deepEqual(snapshots, [{ elapsed: 0.1 }, { elapsed: 0.2 }]);
});
