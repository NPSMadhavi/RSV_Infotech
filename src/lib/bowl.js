import { clamp, smoothstep as ss, lerp, mix, hexToRgb } from "./math";

/* Bowl glow: a 96×60 canvas redrawn every frame, stretched to the viewport
   so the browser's bilinear upscaling makes it perfectly soft.
   Shape = signed distance to a curved polyline, rounded at the bottom.
   Scroll keys (q = scrollY / innerHeight) were fitted to the reference motion. */

const KQ = [0, 0.03, 0.08, 0.18, 0.4, 0.66, 0.87, 1.15, 1.43, 1.8];
const KT = [0.3, 0.45, 0.65, 0.8, 0.95, 1.05, 1.05, 1.1, 1.3, 2.4]; // tip  (bottom of the bowl)
const KH = [0.34, 0.38, 0.38, 0.38, 0.38, 0.46, 0.66, 0.9, 1.6, 3.0]; // half (wall spread)
const KS = [0.22, 0.26, 0.22, 0.22, 0.19, 0.16, 0.13, 0.1, 0.1, 0.1]; // soft (edge feather)

const interp = (K, q) => {
  if (q <= KQ[0]) return K[0];
  for (let i = 1; i < KQ.length; i++)
    if (q <= KQ[i])
      return lerp(K[i - 1], K[i], (q - KQ[i - 1]) / (KQ[i] - KQ[i - 1]));
  return K[K.length - 1];
};

export function startBowl(canvas, colors) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width,
    H = canvas.height;
  const img = ctx.createImageData(W, H),
    px = img.data;
  const C = {
    core: hexToRgb(colors.bowlCore),
    rim: hexToRgb(colors.bowlRim),
    white: [255, 255, 255],
  };

  const N = 48,
    RND = 0.25;
  const ptsX = new Float32Array(N),
    ptsY = new Float32Array(N);
  const START = { tip: -0.3, half: 0.3, soft: 0.1 };
  const cur = { ...START };
  const tgt = { tip: 0.3, half: 0.34, soft: 0.22 };

  function draw(tip, half, soft) {
    const aspect = innerWidth / innerHeight;
    if (tip > 0.001) {
      for (let k = 0; k < N; k++) {
        const yy = -0.3 + ((tip + 0.3) * k) / (N - 1);
        ptsY[k] = yy;
        ptsX[k] = half * aspect * Math.pow(Math.max(0, 1 - yy / tip), 0.72);
      }
    }
    const rnd = RND * clamp(tip / 0.15);
    let o = 0;
    for (let j = 0; j < H; j++) {
      const py = (j + 0.5) / H;
      for (let i = 0; i < W; i++) {
        const pxv = Math.abs((i + 0.5) / W - 0.5) * aspect;
        let sd;
        if (tip <= 0.001) sd = py - tip;
        else {
          let best = 1e9;
          for (let k = 0; k < N - 1; k++) {
            const ax = ptsX[k],
              ay = ptsY[k],
              bx = ptsX[k + 1] - ax,
              by = ptsY[k + 1] - ay;
            const wx = pxv - ax,
              wy = py - ay,
              l2 = bx * bx + by * by;
            const h = l2 > 0 ? clamp((wx * bx + wy * by) / l2) : 0;
            const dx = wx - bx * h,
              dy = wy - by * h,
              d = dx * dx + dy * dy;
            if (d < best) best = d;
          }
          sd = Math.sqrt(best);
          if (py < tip && pxv < half * aspect * Math.pow(1 - py / tip, 0.72))
            sd = -sd;
        }
        sd -= rnd;
        const g = 1 - ss((sd + soft) / (2 * soft));
        const col =
          g < 0.38
            ? mix(C.white, C.rim, ss(g / 0.38))
            : mix(C.rim, C.core, ss((g - 0.38) / 0.62));
        px[o] = col[0];
        px[o + 1] = col[1];
        px[o + 2] = col[2];
        px[o + 3] = 255;
        o += 4;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  let raf,
    t0 = null;
  function frame(t) {
    if (t0 === null) t0 = t;
    const e = t - t0;
    const q = scrollY / innerHeight;
    tgt.tip = interp(KT, q);
    tgt.half = interp(KH, q);
    tgt.soft = interp(KS, q);

    if (e < 1300) {
      // intro: drops in from the top edge and blooms into the bowl
      const k = ss((e - 250) / 1050);
      for (const key in cur) cur[key] = lerp(START[key], tgt[key], k);
    } else {
      for (const key in cur) cur[key] += (tgt[key] - cur[key]) * 0.12;
    }
    // idle breathing
    const tip = cur.tip + Math.sin(t * 0.00033 + 1.3) * 0.02;
    const half = cur.half + Math.sin(t * 0.0005) * 0.015;
    draw(tip, half, cur.soft);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
