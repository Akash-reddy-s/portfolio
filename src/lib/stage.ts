import { useSyncExternalStore } from "react";

/** Values the WebGL loop reads every frame. Mutated directly so scrolling never re-renders React. */
export const stage = {
  hero: 0,
  contact: 0,
  scrollVelocity: 0,
  /** Set true to scatter the hero ring once. */
  burst: false,
  /** Work section: 0 is the intro swarm, 1 to 4 are the projects. */
  work: 0,
  /** Drag rotation of the current system. */
  yaw: 0,
  pitch: 0,
  /** Set to a loop phase (0..1) to jump the running system there, with a shockwave. */
  jump: null as number | null,
  /** Which cluster the RAG query lands in. */
  query: 0,
  /** Threat model on show: 0 random forest, 1 SVM, 2 neural network. */
  model: 0,
};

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
export const activeScene = createStore<"hero" | "work" | "contact" | null>("hero");
/** Work chapter on screen, 0 to 4. */
export const chapter = createStore(0);
/** Phase of the running system's loop, as an index into its beats. */
export const beat = createStore(0);
/** Mirrors stage.model for the UI, since the loop also advances it. */
export const model = createStore(0);
