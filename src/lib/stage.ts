import { useSyncExternalStore } from "react";

/** Values the WebGL loop reads every frame. Mutated directly so scrolling never re-renders React. */
export const stage = { hero: 0, contact: 0, scrollVelocity: 0 };

function createStore<T>(value: T) {
  const listeners = new Set<() => void>();
  return {
    set(next: T) {
      if (next === value) return;
      value = next;
      listeners.forEach((l) => l());
    },
    use: () =>
      useSyncExternalStore(
        (l) => {
          listeners.add(l);
          return () => void listeners.delete(l);
        },
        () => value,
        () => value,
      ),
  };
}

/** Index of the card nearest the cursor. */
export const picked = createStore(0);
/** Which section currently shows the canvas; null pauses rendering. */
export const activeScene = createStore<"hero" | "contact" | null>("hero");
