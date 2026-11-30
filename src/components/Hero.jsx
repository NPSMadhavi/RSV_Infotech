import { useEffect, useRef } from "react";
import RevealText from "./RevealText";
import Button from "./Button";
import { useConsult } from "./ConsultModal";
import { hero } from "../data/content";
import { colors } from "../theme";
import { clamp } from "../lib/math";

export default function Hero() {
  const h1 = useRef(null);
  const consult = useConsult();

  // headline reveals letter by letter over 1.25s from load
  useEffect(() => {
    let raf, t0;
    const step = (t) => {
      t0 ??= t;
      const p = clamp((t - t0) / 1250);
      h1.current?.paint(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section id="home" className="relative h-screen min-h-[640px]">
      <div className="absolute inset-x-gut top-[20vh] flex flex-col items-center text-center md:top-[max(130px,22vh)]">
        <p
          className="fade-up flex items-center gap-2.5 text-[13px] font-medium tracking-[-.005em] text-ink-2 md:text-[clamp(13px,1vw,15px)]"
          style={{ "--d": ".25s" }}
        >
          <i className="h-2 w-2 rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.6)]" />
          {hero.eyebrow}
        </p>

        <RevealText
          ref={h1}
          as="h1"
          tokens={hero.headline}
          final={colors.ink}
          accent={colors.revealAccent}
          ghost="#ffffff"
          hlFinal={colors.accent}
          className="mt-[3.2vh] text-[6.6vw] font-normal leading-[1.25] sm:leading-[1.08] tracking-[-.045em] md:whitespace-nowrap md:text-[clamp(34px,4.9vw,76px)] md:leading-[1.03]"
        />

        <p
          className="fade-up mt-[2.1vh] max-w-[34em] text-[16px] leading-[1.45] tracking-[-.012em] text-ink-2 md:mt-[4.4vh] md:text-[clamp(15px,1.28vw,19px)]"
          style={{ "--d": "1.15s" }}
        >
          {hero.sub}
        </p>

        <Button
          href={hero.cta.href}
          onClick={consult}
          aria-haspopup="dialog"
          size="hero"
          className="fade-up mt-[4vh] md:mt-[5.4vh]"
          style={{ "--d": "1.3s" }}
        >
          {hero.cta.label}
        </Button>
      </div>
    </section>
  );
}
