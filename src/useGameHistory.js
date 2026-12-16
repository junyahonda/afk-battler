import { useLayoutEffect, useRef } from "react";

// Keep each tab, dialog and formation picker inside the browser's Back stack.
// Writes happen in layout effects, and callers can use the returned writer to
// push a dialog synchronously inside the same input event that opens it.
export function useGameHistory(route, restore) {
  const current = useRef(route),
    restoreRef = useRef(restore),
    previous = useRef(null),
    popped = useRef(null);
  current.current = route;
  restoreRef.current = restore;
  const signature = JSON.stringify(route);

  const writeRoute = (next) => {
    const nextSignature = JSON.stringify(next);
    if (popped.current === nextSignature) {
      popped.current = null;
      return false;
    }
    const prev = previous.current;
    if (JSON.stringify(prev) === nextSignature) return false;
    previous.current = next;
    const previousDialog = prev && (prev.modal || prev.help),
      nextDialog = next.modal || next.help;
    const closedLayer =
      prev &&
      next.page === prev.page &&
      ((previousDialog && !nextDialog && next.slot === prev.slot) ||
        (!previousDialog &&
          !nextDialog &&
          prev.slot !== null &&
          next.slot === null));
    if (closedLayer && window.history.state?.depth > 0) {
      window.history.back();
    } else if (
      prev &&
      next.page === prev.page &&
      ((previousDialog && nextDialog && next.slot === prev.slot) ||
        (!previousDialog &&
          !nextDialog &&
          prev.slot !== null &&
          next.slot !== null))
    ) {
      window.history.replaceState(
        { everdawn: next, depth: window.history.state?.depth || 0 },
        "",
      );
    } else {
      window.history.pushState(
        { everdawn: next, depth: (window.history.state?.depth || 0) + 1 },
        "",
      );
    }
    return true;
  };

  useLayoutEffect(() => {
    const base = {
      page: "campaign",
      modal: null,
      help: false,
      slot: null,
      selectedId: null,
      forgeTab: "Forge",
      forgeTier: "Common",
    };
    window.history.replaceState({ everdawn: base, depth: 0 }, "");
    previous.current = base;
    const onPop = (event) => {
      if (!event.state?.everdawn) return;
      const next = event.state.everdawn;
      const nextSignature = JSON.stringify(next);
      popped.current =
        nextSignature === JSON.stringify(current.current)
          ? null
          : nextSignature;
      previous.current = next;
      restoreRef.current(next);
    };
    window.addEventListener("popstate", onPop);
    const onKey = (event) => {
      if (
        event.key === "Escape" &&
        !event.repeat &&
        !event.defaultPrevented &&
        (current.current.modal ||
          current.current.help ||
          current.current.slot !== null)
      )
        window.history.back();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useLayoutEffect(() => {
    writeRoute(current.current);
  }, [signature]);

  return writeRoute;
}
