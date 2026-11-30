import { useEffect, useRef, useState } from "react";
import RevealText from "./RevealText";
import { why } from "../data/content";
import { colors } from "../theme";
import { clamp, smoothstep, isMobile, prefersReducedMotion } from "../lib/math";
import { useScrollFrame } from "../hooks/useScrollFrame";

/* Why choose us.
   Desktop: the video enters full-bleed, flush against the Services panel,
   then shrinks into its column (corners rounding) as the section reaches the top;
   the headline reveals and the accordion fades in as it settles. Reverses on scroll up.
   Phones: headline + accordion first, video below doing the same full-width → settled move. */
export default function WhyChooseUs() {
  const section = useRef(null);
  const media = useRef(null);
  const video = useRef(null);
  const heading = useRef(null);
  const [inView, setInView] = useState(false);
  const [open, setOpen] = useState(0);

  // muted must be set as a property for autoplay in React; play only while visible
  useEffect(() => {
    const v = video.current;
    v.muted = true;
    const io = new IntersectionObserver(([e]) =>
      e.isIntersecting ? v.play().catch(() => {}) : v.pause(),
    );
    io.observe(media.current);
    return () => io.disconnect();
  }, []);

  useScrollFrame(() => {
    const el = media.current,
      sec = section.current;
    if (!el || !sec) return;
    const vh = innerHeight;
    const secRect = sec.getBoundingClientRect();
    const wt = secRect.top / vh;
    const mobile = isMobile();

    // we: 0 = full-bleed · 1 = settled in its column
    const we = prefersReducedMotion()
      ? 1
      : mobile
        ? smoothstep(clamp((1.02 - el.getBoundingClientRect().top / vh) / 0.32))
        : smoothstep(clamp((0.52 - wt) / 0.48));

    const col = el.parentElement.getBoundingClientRect();
    const pw = el.offsetWidth;
    const lift = mobile ? 0 : col.top - secRect.top; // desktop: start flush with the section's top edge
    const s0 = document.documentElement.clientWidth / pw; // clientWidth excludes the scrollbar
    const sc = s0 + (1 - s0) * we;
    el.style.transform = `translate(${(-col.left * (1 - we)).toFixed(1)}px, ${(-lift * (1 - we)).toFixed(1)}px) scale(${sc.toFixed(4)})`;
    el.style.borderRadius = `${((22 * we) / sc).toFixed(2)}px`;

    heading.current?.paint(
      mobile ? clamp((0.8 - wt) / 0.45) : clamp((we - 0.45) / 0.5),
    );
    setInView(mobile ? wt < 0.72 : we > 0.8);
  });

  return (
    <section
      id="why"
      ref={section}
      className="relative z-[2] grid grid-cols-1 items-start gap-11 overflow-hidden bg-white px-gut pb-20 pt-[90px] md:grid-cols-[52%_1fr] md:gap-[clamp(40px,5vw,96px)] md:pb-[clamp(90px,15vh,160px)] md:pt-[clamp(90px,16vh,170px)]"
    >
      {/* video column */}
      <div className="relative z-[3]">
        <div
          ref={media}
          className="relative aspect-video w-full origin-top-left overflow-hidden rounded-[22px] bg-panel will-change-transform"
        >
          <video
            ref={video}
            src={why.video.src}
            poster={why.video.poster}
            autoPlay
            loop
            playsInline
            preload="metadata"
            aria-label={why.video.label}
            className="absolute inset-0 block h-full w-full object-cover"
          />
        </div>
      </div>

      {/* text column (first on phones) */}
      <div className="relative z-[1] order-first md:order-none md:pt-[clamp(0px,2vh,30px)]">
        <p className="mb-3.5 flex items-center gap-[9px] text-[14px] font-normal tracking-[-.01em] text-muted md:mb-4 md:text-[clamp(14px,1.15vw,18px)]">
          <i className="h-[7px] w-[7px] rounded-full bg-dot" />
          {why.eyebrow}
        </p>
        <h2 className="text-[8.2vw] font-medium leading-[1.08] tracking-[-.035em] text-ink md:text-[clamp(32px,3.5vw,56px)]">
          <RevealText
            ref={heading}
            tokens={why.headline}
            final={colors.ink}
            accent={colors.revealAccent}
            ghost="#ffffff"
            hlFinal={colors.accent}
          />
        </h2>

        <div className="mt-9 md:mt-[38px]">
          {why.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.title}
                style={{ transitionDelay: `${0.35 + i * 0.1}s` }}
                className={`border-b border-ink/[.12] transition duration-[800ms] ease-brand ${inView ? "translate-y-0 opacity-100" : "translate-y-3.5 opacity-0"}`}
              >
                <button
                  id={`why-h${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`why-p${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className={`flex w-full items-center justify-between gap-5 rounded pt-[clamp(18px,2.4vh,24px)] text-left text-[clamp(19px,1.6vw,25px)] tracking-[-.02em] transition-colors duration-300 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                    isOpen
                      ? "pb-2.5 font-medium text-ink"
                      : "pb-[clamp(18px,2.4vh,24px)] font-normal text-[#5d6b80]"
                  }`}
                >
                  <span>{item.title}</span>
                  <svg
                    viewBox="0 0 12 12"
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 flex-none fill-current transition-transform duration-[450ms] ease-brand ${isOpen ? "rotate-180" : ""}`}
                  >
                    <path d="M2.5 4.5h7L6 8.5z" />
                  </svg>
                </button>
                <div
                  id={`why-p${i}`}
                  role="region"
                  aria-labelledby={`why-h${i}`}
                  className={`grid transition-[grid-template-rows] duration-[550ms] ease-brand ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden">
                    <p
                      className={`max-w-[34em] pb-[clamp(18px,2.4vh,24px)] text-[clamp(14.5px,1.08vw,16.5px)] leading-[1.55] text-muted transition-opacity duration-[400ms] ${
                        isOpen ? "opacity-100 delay-[120ms]" : "opacity-0"
                      }`}
                    >
                      {item.body}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
