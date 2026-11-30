/* ============================================================
   BRAND TOKENS — RSV Infotech
   Logo: blue #1b58a8 · orange #fe9400 · red #be3232
   Rule: blue carries the system, orange is the single accent,
   red stays inside the logo only.
   Shared by tailwind.config.js and the canvas / WebGL code.
   ============================================================ */
export const colors = {
  blue: "#1b58a8",
  orange: "#fe9400",
  red: "#be3232", // logo only — do not use in UI

  ink: "#0c2648", // headline navy
  ink2: "#2a4670", // secondary text
  muted: "#6b778a", // body grey (why-choose-us)
  accent: "#1b58a8", // highlighted words
  dot: "#fe9400", // button dot / arrow circle
  panel: "#0a2242", // dark sections
  bowlCore: "#9ec4f0", // glow centre
  bowlRim: "#dde7fa", // glow rim
  revealAccent: "#2f74d0", // letters on their way to ink
  darkGhost: "#4d6488", // dark headline, first colour
  darkAccent: "#ffb44a", // dark headline, middle colour
};

export const ease = "cubic-bezier(.22,.7,.2,1)";
