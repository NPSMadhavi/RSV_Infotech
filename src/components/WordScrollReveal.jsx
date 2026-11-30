import {
  forwardRef,
  memo,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import { clamp, hexToRgb } from "../lib/math";
import { wordsOf } from "../i18n";
import { colors } from "../theme";

/* Progressive word-by-word scroll reveal:
   - All unrevealed words start in muted soft light slate grey (#cbd5e1).
   - As the user scrolls down, words progressively transition into active colors:
     - Target blue (#1A58A8) for key highlighted phrases ("RSV Infotech Pte Ltd", "15 years of industry experience", "AI-powered automation")
     - Deep navy ink (#0c2648) for supporting body words
   - As the user scrolls up, words smoothly transition back to muted grey.
   - Pacing is directly synchronized 1:1 with user scroll position. */

const C_MUTED = [100, 116, 139]; // #64748b (Tailwind slate-500, strong comfortable contrast)
const C_DARK = hexToRgb(colors.ink); // [12, 38, 72]
const C_BLUE = hexToRgb("#1A58A8"); // [26, 88, 168]

const WordScrollReveal = forwardRef(function WordScrollReveal(
  {
    tokens = [],
    as: Tag = "p",
    className = "",
    fullRevealProgress = 1.0,
    windowSize = 0.055,
    highlightColor = "#1A58A8",
  },
  ref,
) {
  const words = useRef([]);
  const accentRgb = highlightColor === "#1A58A8" ? C_BLUE : hexToRgb(highlightColor);

  const paint = (p) => {
    const list = words.current;
    const n = list.length;
    if (!n) return;

    // u maps p over [0, fullRevealProgress]
    const u = clamp(p / fullRevealProgress);

    for (let i = 0; i < n; i++) {
      const w = list[i];
      if (!w?.el) continue;

      const start = (i / n) * (1 - windowSize);
      const end = start + windowSize;
      let t = clamp((u - start) / (end - start));
      t = Math.round(t * 100) / 100;

      if (t === w.last) continue;
      w.last = t;

      const active = (w.orange || w.highlight) ? accentRgb : C_DARK;
      const r = Math.round(C_MUTED[0] + (active[0] - C_MUTED[0]) * t);
      const g = Math.round(C_MUTED[1] + (active[1] - C_MUTED[1]) * t);
      const b = Math.round(C_MUTED[2] + (active[2] - C_MUTED[2]) * t);

      w.el.style.color = `rgb(${r},${g},${b})`;
    }
  };

  useImperativeHandle(ref, () => ({ paint }), [fullRevealProgress, windowSize, accentRgb]);

  // Initial paint in unrevealed state
  useLayoutEffect(() => {
    paint(0);
  }, []);

  // Split tokens into words while preserving spaces
  let wordIdx = 0;
  const nodes = [];

  tokens.forEach((chunk, chunkIdx) => {
    const parts = wordsOf(chunk.text || "");
    parts.forEach((part, partIdx) => {
      if (!part) return;
      if (/^\s+$/.test(part) || part === " ") {
        nodes.push(" ");
        return;
      }
      const i = wordIdx++;
      nodes.push(
        <span
          key={`${chunkIdx}-${partIdx}`}
          ref={(el) => {
            if (el) {
              words.current[i] = {
                el,
                orange: !!(chunk.orange || chunk.highlight),
                last: -1,
              };
            }
          }}
          className="inline-block [will-change:color]"
        >
          {part}
        </span>,
      );
    });
  });

  words.current.length = wordIdx;

  const fullText = tokens.map((t) => t.text || "").join("");

  return (
    <Tag className={className}>
      <span className="sr-only">{fullText}</span>
      <span aria-hidden="true">{nodes}</span>
    </Tag>
  );
});

export default memo(WordScrollReveal);
