import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const base = {
  page: "campaign",
  modal: null,
  help: false,
  slot: null,
  selectedId: null,
  forgeTab: "Forge",
  forgeTier: "Common",
};

// Exercise the real hook against deterministic effect/ref and browser-history
// primitives, including asynchronous React restoration after a popstate.
function appHistory(initial = [null]) {
  const refs = [],
    dependencies = [],
    effects = [],
    entries = [...initial],
    listeners = {};
  let cursor = 0,
    position = entries.length - 1,
    reloads = 0,
    restored = null,
    route = base,
    navigation = null;
  const history = {
    get state() {
      return entries[position];
    },
    get length() {
      return entries.length;
    },
    replaceState(state) {
      entries[position] = state;
    },
    pushState(state) {
      entries.splice(++position);
      entries.push(state);
    },
    back() {
      if (position > 0) listeners.popstate({ state: entries[--position] });
    },
  };
  const effectHook = (fn, deps) => {
    const index = cursor++;
    if (
      !dependencies[index] ||
      deps.some((value, i) => value !== dependencies[index][i])
    )
      effects.push(fn);
    dependencies[index] = deps;
  };
  const context = vm.createContext({
    window: {
      history,
      location: { reload: () => { reloads++; } },
      addEventListener(type, fn) {
        listeners[type] = fn;
      },
      removeEventListener(type) {
        delete listeners[type];
      },
    },
    useRef(initial) {
      return (refs[cursor++] ??= { current: initial });
    },
    useEffect: effectHook,
    useLayoutEffect: effectHook,
  });
  const source = readFileSync(
    new URL("../src/useGameHistory.js", import.meta.url),
    "utf8",
  )
    .replace(/^import .*;\n/, "")
  .replaceAll("export function", "function");
  vm.runInContext(source, context);
  function render(next) {
    route = next;
    cursor = 0;
    navigation = context.useGameHistory(route, (next) => {
      restored = next;
    });
    while (effects.length) effects.shift()();
    if (restored) {
      const next = restored;
      restored = null;
      render(next);
    }
    return { ...route };
  }
  render(base);
  return {
    history,
    retry() {
      context.retryPanelLoad();
      assert.equal(reloads, 1);
      return appHistory(entries.slice(0, position + 1));
    },
    render: (patch) => render({ ...route, ...patch }),
    navigate: (patch) => navigation({ ...route, ...patch }),
    back() {
      history.back();
      return render(restored || route);
    },
    escape(options) {
      listeners.keydown({ key: "Escape", ...options });
      return render(restored || route);
    },
  };
}

test("fresh-tab Settings synchronously gains a history entry and Back closes it", () => {
  const app = appHistory();
  assert.equal(app.history.length, 1);
  assert.equal(app.navigate({ modal: "settings" }), true);
  assert.equal(app.history.length, 2);
  assert.equal(app.history.state.everdawn.modal, "settings");
  assert.deepEqual(app.render({ modal: "settings" }), {
    ...base,
    modal: "settings",
  });
  assert.equal(app.history.length, 2);
  assert.deepEqual(app.back(), base);
  assert.equal(app.history.state.depth, 0);
});

test("retry reloads the document, restores the panel, and preserves Android Back", () => {
  const app = appHistory();
  const forge = app.render({ page: "forge" });
  const reloaded = app.retry();
  assert.deepEqual(reloaded.history.state.everdawn, forge);
  assert.equal(reloaded.history.state.retryPanel, undefined);
  assert.equal(reloaded.history.length, 2);
  assert.deepEqual(reloaded.back(), base);
});

test("repeated Escape or Escape handled by a control does not pop the next layer", () => {
  const app = appHistory();
  app.render({ page: "formation" });
  app.render({ slot: 2 });
  app.render({ modal: "settings" });
  assert.equal(app.escape({ defaultPrevented: true }).modal, "settings");
  assert.equal(app.escape().slot, 2);
  assert.equal(app.escape({ repeat: true }).slot, 2);
  assert.equal(app.escape().slot, null);
});
test("Battle modes and Arena sections push synchronously from a fresh tab and restore with Back", () => {
  const app = appHistory();
  let length = 1;
  assert.equal(app.history.length, length);
  for (const page of ["tower", "arena", "arena-defense", "arena-shop", "guild", "guild-store"]) {
    assert.equal(app.navigate({ page }), true);
    assert.equal(app.history.length, ++length);
    assert.equal(app.history.state.everdawn.page, page);
    app.render({ page });
    assert.equal(app.history.length, length);
  }
  for (const page of ["guild", "arena-shop", "arena-defense", "arena", "tower", "campaign"])
    assert.equal(app.back().page, page);
});
test("fresh-tab Bounty Board pushes synchronously and Forge selections restore with Back", () => {
  const app = appHistory();
  assert.equal(app.history.length, 1);
  assert.equal(app.navigate({ modal: "bounties" }), true);
  assert.equal(app.history.length, 2);
  assert.equal(app.history.state.everdawn.modal, "bounties");
  app.render({ modal: "bounties" });
  assert.deepEqual(app.back(), base);
  const forge = app.render({ page: "forge" });
  assert.equal(app.navigate({ forgeTier: "Mythic" }), true);
  assert.equal(app.history.state.everdawn.forgeTier, "Mythic");
  const mythic = app.render({ forgeTier: "Mythic" });
  app.render({ forgeTier: "Celestial" });
  app.render({ forgeTab: "Shop" });
  assert.equal(app.back().forgeTier, "Celestial");
  assert.deepEqual(app.back(), mythic);
  assert.deepEqual(app.back(), forge);
});

test("Settings to guide replaces only the dialog, and Close returns directly to the game", () => {
  const app = appHistory();
  app.render({ modal: "settings" });
  app.render({ modal: null, help: true });
  assert.equal(app.history.length, 2);
  assert.deepEqual(app.render({ help: false }), base);
  assert.equal(app.history.state.depth, 0);
  app.render({ modal: "settings" });
  assert.deepEqual(app.escape(), base);
});

test("Back and Escape close Settings above a formation picker without cancelling its selection", () => {
  const app = appHistory();
  const formation = app.render({ page: "formation" });
  const picker = app.render({ slot: 2 });
  app.render({ modal: "settings" });
  assert.deepEqual(app.back(), picker);
  app.render({ modal: "settings" });
  assert.deepEqual(app.render({ modal: null }), picker);
  app.render({ modal: "settings" });
  app.render({ modal: null, help: true });
  assert.deepEqual(app.escape(), picker);
  assert.deepEqual(app.escape(), formation);
});

test("tab history and repeated dialog close/reopen do not leave stale entries", () => {
  const app = appHistory();
  const heroes = app.render({ page: "heroes" });
  app.render({ page: "forge" });
  assert.deepEqual(app.back(), heroes);
  for (let i = 0; i < 2; i++) {
    app.render({ modal: "hero", selectedId: "aurel" });
    assert.deepEqual(app.render({ modal: null, selectedId: null }), heroes);
  }
  assert.deepEqual(app.back(), base);
});

test("switching formation positions replaces the picker so cancelling or assigning fully dismisses it", () => {
  const app = appHistory();
  const formation = app.render({ page: "formation" });
  for (let attempt = 0; attempt < 2; attempt++) {
    app.render({ slot: 0 });
    app.render({ slot: 3 });
    app.render({ slot: 1 });
    assert.deepEqual(app.render({ slot: null }), formation);
    assert.equal(app.render({ modal: "hero", selectedId: "aurel" }).slot, null);
    assert.deepEqual(app.back(), formation);
  }
});
