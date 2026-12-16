const STEP_MS = 100;
export const COMBAT_STEP = STEP_MS / 1000;

export function createCombatClock() {
  let previous = null;
  let accumulated = 0;
  return (now, speed, step) => {
    if (previous !== null) accumulated += Math.min(100, now - previous) * speed;
    previous = now;
    while (accumulated >= STEP_MS - 1e-8) {
      accumulated = Math.max(0, accumulated - STEP_MS);
      if (step() === false) break;
    }
  };
}

export function createCombatStore() {
  const listeners = new Set();
  let battle = null;
  return {
    get: () => battle,
    set(next) {
      battle = next;
      for (const listener of listeners) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
