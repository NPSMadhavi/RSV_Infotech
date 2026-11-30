import {
  forwardRef,
  memo,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import { clamp, lerp, mix, hexToRgb } from "../lib/math";
import { graphemes, wordsOf } from "../i18n";

/* Letter-by-letter reveal.
   Renders each character as a span (words stay unbreakable) and exposes
   paint(p), p = 0…1. Parents call it from scroll / time loops, so the
   reveal never causes a React re-render.
   Each letter: invisible → blurred ghost → accent colour → final colour. */

const BR_CLASS = {
  always: "",
  mobile: "md:hidden",
  desktop: "hidden md:inline",
};

const RevealText = forwardRef(function RevealText(
  {
    tokens,
    as: Tag = "span",
    className = "",
    spread = 0.35,
    final,
    accent,
    ghost,
    hlFinal,
    ...rest
  },
  ref,
) {
  const chars = useRef([]);
  const colors = useRef(null);
  colors.current = {
    final: hexToRgb(final),
    accent: hexToRgb(accent),
    ghost: hexToRgb(ghost),
    hlFinal: hexToRgb(hlFinal || final),
  };

  const paint = (p) => {
    const list = chars.current,
      n = list.length,
      C = colors.current;
    for (let i = 0; i < n; i++) {
      const c = list[i];
      if (!c?.el) continue;
      let t = clamp((p * (1 + spread) - i / n) / spread);
      t = Math.round(t * 200) / 200;
      if (t === c.last) continue;
      c.last = t;
      let o, col, b;
      if (t <= 0.35) {
        const k = t / 0.35;
        o = k;
        col = C.ghost;
        b = lerp(8, 1.5, k);
      } else if (t <= 0.7) {
        const k = (t - 0.35) / 0.35;
        o = 1;
        col = mix(C.ghost, C.accent, k);
        b = lerp(1.5, 0, k);
      } else {
        const k = (t - 0.7) / 0.3;
        o = 1;
        col = mix(C.accent, c.hl ? C.hlFinal : C.final, k);
        b = 0;
      }
      c.el.style.color = `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${o.toFixed(3)})`;
      c.el.style.filter = b > 0.01 ? `blur(${b.toFixed(2)}px)` : "none";
    }
  };

  useImperativeHandle(ref, () => ({ paint }), []);
  useLayoutEffect(() => paint(0), []);

  // build words → characters
  let idx = 0;
  const nodes = [];
  tokens.forEach((tk, ti) => {
    if (tk.br) {
      nodes.push(<br key={`br${ti}`} className={BR_CLASS[tk.br]} />);
      return;
    }
    // unbreakable units: words (characters in Chinese); letters split by grapheme for Tamil etc.
    wordsOf(tk.text).forEach((part, pi) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        nodes.push(" ");
        return;
      }
      nodes.push(
        <span key={`${ti}-${pi}`} className="inline-block whitespace-nowrap">
          {graphemes(part).map((ch, ci) => {
            const i = idx++;
            return (
              <span
                key={ci}
                className="inline-block [will-change:filter,opacity]"
                ref={(el) => (chars.current[i] = { el, hl: !!tk.hl, last: -1 })}
              >
                {ch}
              </span>
            );
          })}
        </span>,
      );
    });
  });
  chars.current.length = idx;

  const label = tokens
    .filter((t) => t.text)
    .map((t) => t.text)
    .join("");
  return (
    <Tag {...rest} className={className}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">{nodes}</span>
    </Tag>
  );
});

export default memo(RevealText);
