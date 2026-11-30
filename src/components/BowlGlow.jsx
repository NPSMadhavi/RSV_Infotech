import { useEffect, useRef } from "react";
import { startBowl } from "../lib/bowl";
import { colors } from "../theme";

/* Fixed background glow behind the hero + About statement. */
export default function BowlGlow() {
  const canvas = useRef(null);
  useEffect(() => startBowl(canvas.current, colors), []);
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 bg-white"
      aria-hidden="true"
    >
      <canvas
        ref={canvas}
        width={96}
        height={60}
        className="absolute inset-0 block h-full w-full"
      />
    </div>
  );
}
