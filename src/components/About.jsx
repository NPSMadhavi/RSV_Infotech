import { useEffect, useRef, useState } from "react";
import WordScrollReveal from "./WordScrollReveal";
import Button from "./Button";
import { about } from "../data/content";
import { colors } from "../theme";
import { clamp, prefersReducedMotion } from "../lib/math";
import { useScrollFrame } from "../hooks/useScrollFrame";
import { navStore } from "../lib/navStore";
import { t as T } from "../i18n";

/* About: a pinned statement that reveals letter by letter with scroll,
   then the CTA, then the trust-indicator curve.
   stage: 0 hidden · 1 eyebrow · 2 + CTA · 3 + stats */
export default function About() {
  const block = useRef(null);
  const text = useRef(null);
  const [stage, setStage] = useState(0);
  const [headingDone, setHeadingDone] = useState(false);

  useScrollFrame(() => {
    const vh = innerHeight,
      q = scrollY / vh;
    // rise: eases up into place while entering
    const s = clamp((q - 0.60) / 0.75);
    if (block.current)
      block.current.style.transform = `translateY(calc(-50% + ${(0.205 * (1 - s) * (1 - s) * vh).toFixed(1)}px))`;

    // Paragraph word reveal progress:
    // Starts ONLY after heading has appeared and settled (q >= 0.90)
    // Full reveal completes by q = 2.00
    const pText = clamp((q - 0.90) / 1.10);
    text.current?.paint(pText);

    navStore.set(q > 1.3);

    // Sequence stages:
    // 0: hidden
    // 1: About Us heading enters (q >= 0.62)
    // 2: Paragraph enters in unrevealed state, then reveals words (q >= 0.85)
    // 3: CTA button appears (q >= 2.10)
    // 4: Stats curve appears (q >= 2.30)
    const nextStage =
      q >= 2.30 ? 4 : q >= 2.10 ? 3 : q >= 0.85 ? 2 : q >= 0.62 ? 1 : 0;
    setStage(nextStage);
    if (nextStage < 1) {
      setHeadingDone(false);
    }
  });

  const showParagraph = (stage >= 2 && headingDone) || (stage >= 2 && typeof window !== "undefined" && scrollY / innerHeight >= 0.95);

  return (
    <section
      id="about"
      className="pointer-events-none relative -mt-[31vh] h-[306vh]"
    >
      <div className="sticky top-0 h-screen">
        <div
          ref={block}
          className="absolute inset-x-gut top-[calc(50%+28px)] flex -translate-y-1/2 flex-col items-center text-center will-change-transform md:top-[calc(50%+36px)]"
        >
          <p
            onTransitionEnd={(e) => {
              if (e.propertyName === "opacity" && stage >= 1) {
                setHeadingDone(true);
              }
            }}
            className={`flex items-center gap-2.5 text-[13px] sm:text-[14px] md:text-[15px] font-medium tracking-[-.005em] text-ink-2 transition duration-700 ease-brand ${
              stage >= 1
                ? "translate-y-0 opacity-100"
                : "translate-y-2.5 opacity-0"
            }`}
          >
            <i className="h-2 w-2 rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.6)]" />
            {about.eyebrow}
          </p>

          <div
            className={`transition duration-700 ease-brand ${
              showParagraph
                ? "translate-y-0 opacity-100"
                : "translate-y-2.5 opacity-0 pointer-events-none"
            }`}
          >
            <WordScrollReveal
              ref={text}
              as="p"
              tokens={about.statement}
              className="mt-[3.2vh] max-w-[25em] text-[16.5px] sm:text-[22px] font-semibold leading-[1.2] tracking-[-.025em] md:text-[clamp(22px,2.95vw,45px)] md:leading-[1.15] md:tracking-[-.032em] short:mt-[2.4vh] short:max-w-[29em] short:text-[clamp(22px,2.45vw,38px)]"
            />
          </div>

         <Button
          href={about.cta.href}
          size="lg"
          className={`mt-[3.4vh] transition duration-[800ms] ease-brand md:mt-[4.2vh] short:mt-[3.4vh] ${
            stage >= 3
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0"
          }`}
          tabIndex={stage >= 3 ? 0 : -1}
        >
          {about.cta.label}
        </Button>

          <Stats show={stage >= 4} />
        </div>
      </div>
    </section>
  );
}

/* Trust indicators on a curve: the line draws left → right, each point pops
   in with a drop line to its number, numbers count up once. */
const CURVE =
  "M0 6 C41.7 12.0 62.5 20.7 125 30 C187.5 39.3 291.7 53.0 375 62 C458.3 71.0 541.7 81.7 625 84 C708.3 86.3 812.5 79.3 875 76 C937.5 72.7 958.3 67.0 1000 64";

function Stats({ show }) {
  return (
    <div
      aria-label={T("Key facts")}
      className="relative -mx-gut mt-[4vh] grid grid-cols-4 self-stretch pt-[var(--band)] [--band:56px] md:mt-[5vh] md:[--band:84px] short:mt-[3.6vh] short:[--band:64px]"
    >
      <svg
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`absolute left-0 top-0 h-[var(--band)] w-full overflow-visible transition-[clip-path] duration-[1500ms] ease-brand ${
          show
            ? "[clip-path:inset(-4px_-4px_-4px_0)]"
            : "[clip-path:inset(-4px_100%_-4px_0)]"
        }`}
      >
        <path
          d={CURVE}
          fill="none"
          stroke="rgba(12,38,72,.26)"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {about.stats.map((s, i) => (
        <Stat key={s.label} stat={s} show={show} delay={i * 0.3} />
      ))}
    </div>
  );
}

function Stat({ stat, show, delay }) {
  const n = useCountUp(stat.count, show, delay);
  const d = { transitionDelay: `${delay}s` };
  const atY = "top-[calc(var(--y)*var(--band)-var(--band))]";
  return (
    <div
      className="relative flex flex-col items-center pt-3.5 md:pt-5 short:pt-4"
      style={{ "--y": stat.y }}
    >
      <span
        style={d}
        className={`absolute left-1/2 ${atY} h-[calc(var(--band)-var(--y)*var(--band)+12px)] w-px origin-top bg-ink/[.16] transition-transform duration-[600ms] ease-brand ${show ? "scale-y-100" : "scale-y-0"}`}
      />
      <span
        style={d}
        className={`absolute left-1/2 ${atY} -ml-[4.5px] -mt-[4.5px] h-[9px] w-[9px] rounded-full bg-brand-orange shadow-[0_0_0_4px_rgba(254,148,0,.18)] transition-transform duration-500 [transition-timing-function:cubic-bezier(.3,1.6,.5,1)] ${show ? "scale-100" : "scale-0"}`}
      />
      <div
        style={d}
        className={`whitespace-nowrap border-b border-dashed border-ink/[.28] px-[.2em] pb-[5px] text-[25px] font-normal leading-none tracking-[-.035em] text-ink [font-variant-numeric:tabular-nums] transition duration-700 ease-brand md:px-[.28em] md:pb-1.5 md:text-[clamp(30px,3.1vw,48px)] short:text-[clamp(28px,2.7vw,40px)] ${
          show ? "translate-y-0 opacity-100" : "translate-y-2.5 opacity-0"
        }`}
      >
        {stat.text ?? `${n}${stat.suffix}`}
      </div>
      <div
        style={d}
        className={`mt-2 px-1 text-center text-[11px] leading-[1.25] text-ink-2 transition-opacity duration-700 ease-brand md:px-0 md:text-[clamp(12.5px,.95vw,14px)] md:leading-normal ${show ? "opacity-100" : "opacity-0"}`}
      >
        {stat.label}
      </div>
    </div>
  );
}

/* counts 0 → target once, the first time `run` turns true */
function useCountUp(target, run, delay) {
  const [n, setN] = useState(target ?? 0);
  const done = useRef(false);
  useEffect(() => {
    if (!run || done.current || target == null || prefersReducedMotion())
      return;
    let raf;
    const t = setTimeout(
      () => {
        done.current = true;
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / 1300);
          setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        setN(0);
        raf = requestAnimationFrame(step);
      },
      350 + delay * 1000,
    );
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [run, target, delay]);
  return n;
}
