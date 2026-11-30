import { useEffect, useRef } from "react";

/* One shared scroll/resize listener, batched to one call per animation frame.
   Every scroll-driven section registers a callback here and writes styles
   straight to the DOM (refs), so scrolling never triggers React re-renders. */

const subscribers = new Set();
let queued = false;

function run() {
  queued = false;
  subscribers.forEach((fn) => {
    try {
      fn();
    } catch (e) {
      // guard against transient frames during navigation/unmount
    }
  });
}
function schedule() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(run);
  }
}
if (typeof window !== "undefined") {
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
}

export function useScrollFrame(callback) {
  const ref = useRef(callback);
  ref.current = callback;
  useEffect(() => {
    const fn = () => {
      try {
        ref.current?.();
      } catch (e) {
        // guard against transient frames during mount/unmount
      }
    };
    subscribers.add(fn);
    fn();
    // fonts change text metrics → re-measure once they land
    document.fonts?.ready?.then(schedule);
    return () => subscribers.delete(fn);
  }, []);
}
