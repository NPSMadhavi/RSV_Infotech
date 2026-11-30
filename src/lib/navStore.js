import { useSyncExternalStore } from "react";

/* Tiny store: the About section switches the navbar CTA on once its
   statement is ~40% revealed. Nav re-renders only when the value flips. */
let on = false;
const listeners = new Set();

export const navStore = {
  set(value) {
    if (value === on) return;
    on = value;
    listeners.forEach((l) => l());
  },
};

export function useNavCtaOn() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => on,
    () => false,
  );
}
