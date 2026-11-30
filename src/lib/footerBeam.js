/* Footer light beam (from the Beam Wordmark Footer): a slow diagonal shaft of light that
   drifts on its own and leans toward the pointer, a soft glow that follows the pointer, and
   the same beam painted through the "RSV INFOTECH" wordmark so it reads as one shaft.
   Drives CSS variables on the footer (--ftb, --ftpx, --ftpy, --ftg) and two SVG gradients
   on the wordmark. Runs only while the footer is on screen. Returns a cleanup function. */
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const drift = (t) => 58 + 9 * (0.7 * Math.sin(t * 0.21) + 0.3 * Math.sin(t * 0.077 + 1.3));
const beamTarget = (u) => 30 + 52 * clamp(Number.isFinite(u) ? u : 0.5, 0, 1);
const approach = (from, to, k, dt) =>
  to + (from - to) * Math.pow(1 - clamp(k, 0, 1), clamp(dt, 0, 0.1) * 60);
const ANG = (118 * Math.PI) / 180, DX = Math.sin(ANG), DY = -Math.cos(ANG);

export function startFooterBeam(root, svg) {
  const grad = svg.querySelector(".ftb-beam-g");
  const glow = svg.querySelector(".ftb-glow-g");
  const glowStop = glow.querySelector("stop");
  const base = svg.querySelector("text");
  const over = svg.querySelectorAll("text.ftb-lit");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ptr = { u: 0.5, x: 0, y: 0, inside: false };

  const set = (b, px, py, g) => {
    root.style.setProperty("--ftb", b.toFixed(2) + "%");
    root.style.setProperty("--ftpx", px.toFixed(1) + "px");
    root.style.setProperty("--ftpy", py.toFixed(1) + "px");
    root.style.setProperty("--ftg", g.toFixed(3));
    // same beam, in the wordmark's own SVG units
    over.forEach((t) => (t.style.fontSize = base.style.fontSize));
    const r = root.getBoundingClientRect(), s = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    if (!s.width || !vb) return;
    const k = vb.width / s.width, ox = s.left - r.left, oy = s.top - r.top;
    const to = (x, y) => [(x - ox) * k + vb.x, (y - oy) * k + vb.y];
    const L = Math.abs(r.width * DX) + Math.abs(r.height * DY);
    const cx = r.width / 2 + (b / 100 - 0.5) * L * DX;
    const cy = r.height / 2 + (b / 100 - 0.5) * L * DY;
    const h = 0.09 * L;
    const [x1, y1] = to(cx - h * DX, cy - h * DY), [x2, y2] = to(cx + h * DX, cy + h * DY);
    grad.setAttribute("x1", x1); grad.setAttribute("y1", y1);
    grad.setAttribute("x2", x2); grad.setAttribute("y2", y2);
    const [gx, gy] = to(px, py);
    glow.setAttribute("cx", gx); glow.setAttribute("cy", gy);
    glow.setAttribute("r", 0.22 * r.width * k);
    glowStop.setAttribute("stop-opacity", (0.8 * g).toFixed(3));
  };

  const onPointer = (e) => {
    const r = root.getBoundingClientRect();
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
    ptr.u = r.width ? ptr.x / r.width : 0.5;
    ptr.inside = e.type !== "pointerleave";
    if (reduced) set(58, ptr.x, ptr.y, ptr.inside ? 1 : 0);
  };
  ["pointermove", "pointerenter", "pointerleave"].forEach((t) => root.addEventListener(t, onPointer));

  let raf = 0, last = 0, t = 0, b = 58, px = 0, py = 0, g = 0;
  const tick = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now; t += dt;
    const idle = drift(t);
    b = approach(b, ptr.inside ? beamTarget(ptr.u) * 0.75 + idle * 0.25 : idle, 0.035, dt);
    px = approach(px, ptr.x, 0.16, dt);
    py = approach(py, ptr.y, 0.16, dt);
    g = approach(g, ptr.inside ? 1 : 0, 0.06, dt);
    set(b, px, py, g);
    raf = requestAnimationFrame(tick);
  };
  set(58, 0, 0, 0);
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (reduced) { set(58, ptr.x, ptr.y, ptr.inside ? 1 : 0); return; }
    if (e.isIntersecting) { last = performance.now(); t = last / 1000; raf = requestAnimationFrame(tick); }
  });
  io.observe(root);
  return () => {
    cancelAnimationFrame(raf); io.disconnect();
    ["pointermove", "pointerenter", "pointerleave"].forEach((t) => root.removeEventListener(t, onPointer));
  };
}

/* Background layers. Light-theme tints of the component's beam: a main shaft, a faint
   second shaft, and the pointer glow. Blurred so the edges are soft. */
export const FOOTER_BEAM_CSS = `
.ftb-sky{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.ftb-beam{position:absolute;inset:0;filter:blur(calc(1px + 1.6vw));background:linear-gradient(118deg,transparent calc(var(--ftb,58%) - 11%),rgba(61,127,224,.08) calc(var(--ftb,58%) - 5%),rgba(61,127,224,.22) var(--ftb,58%),rgba(61,127,224,.06) calc(var(--ftb,58%) + 4%),transparent calc(var(--ftb,58%) + 9%)),linear-gradient(118deg,transparent calc(var(--ftb,58%) - 34%),rgba(61,127,224,.07) calc(var(--ftb,58%) - 27%),transparent calc(var(--ftb,58%) - 20%))}
.ftb-glow{position:absolute;inset:0;opacity:var(--ftg,0);background:radial-gradient(circle 26vw at var(--ftpx,50%) var(--ftpy,50%),rgba(61,127,224,.10),transparent 70%)}
`;

/* SVG pieces for the wordmark: the beam and glow gradients, then two copies of the
   word painted with them over the resting fill. */
export const BEAM_DEFS = `<linearGradient class="ftb-beam-g" id="ftbBeam" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgb(61,127,224)" stop-opacity="0"/><stop offset=".42" stop-color="rgb(61,127,224)" stop-opacity=".55"/><stop offset=".5" stop-color="rgb(61,127,224)" stop-opacity=".7"/><stop offset=".69" stop-color="rgb(61,127,224)" stop-opacity=".2"/><stop offset=".94" stop-color="rgb(61,127,224)" stop-opacity="0"/></linearGradient><radialGradient class="ftb-glow-g" id="ftbGlow" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1"><stop offset="0" stop-color="rgb(61,127,224)" stop-opacity="0"/><stop offset=".7" stop-color="rgb(61,127,224)" stop-opacity="0"/></radialGradient>`;
