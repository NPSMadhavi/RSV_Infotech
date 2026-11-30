import { forwardRef, useRef } from "react";
import RevealText from "./RevealText";
import { services } from "../data/content";
import { colors } from "../theme";
import { clamp, isMobile } from "../lib/math";
import { useScrollFrame } from "../hooks/useScrollFrame";
import { ICONS, PATTERNS } from "./serviceArt";
import SmartLink from "./SmartLink";
import { t as T } from "../i18n";

/* Services: the headline pins in the middle of a navy panel while eight
   staggered cards stream up past it at slightly different speeds.
   Desktop hover (or keyboard focus) slides the title out and the description in.
   Phones / touch: cards show title + description stacked, no flip. */

const THEMES = {
  blue: { card: "bg-brand-blue text-white", pat: "opacity-[.22]" },
  orange: { card: "bg-brand-orange text-ink", pat: "opacity-[.16]" },
  sky: { card: "bg-brand-sky text-ink", pat: "opacity-[.16]" },
  white: { card: "bg-brand-white text-ink", pat: "opacity-[.16]" },
};

export default function Services() {
  const section = useRef(null);
  const heading = useRef(null);
  const headingBox = useRef(null);
  const cards = useRef([]);

  useScrollFrame(() => {
    if (!section.current) return;
    const vh = innerHeight;
    const top = section.current.getBoundingClientRect().top / vh;
    heading.current?.paint?.(clamp((0.75 - top) / 0.6));
    const desktop = !isMobile();
    cards.current.forEach((c, i) => {
      if (!c) return;
      if (!desktop) {
        c.style.transform = "";
        return;
      }
      const r = c.getBoundingClientRect();
      const off = r.top + r.height / 2 - vh / 2;
      const speed = services.items[i]?.speed ?? 0;
      c.style.transform = `translateY(${(off * speed).toFixed(1)}px)`;
    });

    // Blur heading when cards stream over / across it
    const hb = headingBox.current;
    if (hb && cards.current.length > 0) {
      const hbRect = hb.getBoundingClientRect();
      const firstCard = cards.current[0];
      const lastCard = cards.current[cards.current.length - 1];

      if (firstCard && lastCard) {
        const fcRect = firstCard.getBoundingClientRect();
        const lcRect = lastCard.getBoundingClientRect();

        const entryThreshold = hbRect.bottom + 120;
        const exitThreshold = hbRect.top - 120;

        let blur = 0;
        if (fcRect.top < entryThreshold && lcRect.bottom > exitThreshold) {
          const rampIn = clamp((entryThreshold - fcRect.top) / 180);
          const rampOut = clamp((lcRect.bottom - exitThreshold) / 180);
          const factor = Math.min(rampIn, rampOut);
          blur = factor * 5;
        }

        hb.style.filter = blur > 0.1 ? `blur(${blur.toFixed(1)}px)` : "none";
        hb.style.opacity =
          blur > 0.1 ? `${(1 - (blur / 10) * 0.45).toFixed(2)}` : "1";
      }
    }
  });

  return (
    <section
      id="services"
      ref={section}
      className="relative z-[2] bg-panel text-white"
    >
      {/* pinned heading */}
      <div className="sticky top-0 z-[1] flex h-screen flex-col items-center justify-center px-gut text-center pointer-events-none">
        <div
          ref={headingBox}
          className="flex flex-col items-center text-center transition-[filter,opacity] duration-200 will-change-[filter,opacity]"
        >
          <p className="mb-[2.6vh] flex items-center gap-2.5 text-[clamp(13px,1vw,15px)] font-medium text-white/70">
            <i className="h-2 w-2 rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.6)]" />
            {services.eyebrow}
          </p>
          <RevealText
            ref={heading}
            as="h2"
            tokens={services.headline}
            final="#ffffff"
            accent={colors.darkAccent}
            ghost={colors.darkGhost}
            className="text-[9.4vw] font-medium leading-[1.04] tracking-[-.035em] md:text-[clamp(34px,4.6vw,72px)]"
          />
        </div>
      </div>

      {/* cards stream past the heading */}
      <div className="relative z-[2] -mt-[100vh] pb-[30vh] pt-[85vh] [--w:80vw] md:pb-[40vh] md:pt-[95vh] md:[--w:clamp(310px,27.5vw,420px)]">
        {services.items.map((s, i) => (
          <ServiceCard
            key={s.title}
            item={s}
            index={i}
            ref={(el) => (cards.current[i] = el)}
          />
        ))}
      </div>
    </section>
  );
}

const ServiceCard = forwardRef(function ServiceCard({ item, index }, ref) {
  const t = THEMES[item.theme];
  const pad = "p-[clamp(20px,1.8vw,28px)]";
  return (
    <article
      ref={ref}
      tabIndex={0}
      style={{ "--x": `${item.x}%` }}
      className={`group relative ml-[calc(var(--x)*.25)] w-[var(--w)] overflow-hidden rounded-md shadow-[0_30px_60px_-30px_rgba(0,0,0,.55)] outline-none will-change-transform focus-visible:ring-2 focus-visible:ring-dot md:ml-[var(--x)] flip:h-[calc(var(--w)*.7)] ${
        index === 0 ? "" : "mt-[4vh] md:mt-[calc(var(--w)*-.084)]"
      } ${t.card}`}
    >
      <svg
        viewBox="0 0 300 200"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full fill-none stroke-current [stroke-width:1] ${t.pat}`}
      >
        {PATTERNS[index % 4]}
      </svg>

      <div className="relative transition-transform duration-[650ms] ease-brand flip:absolute flip:inset-0 flip:group-hover:-translate-y-full flip:group-focus-within:-translate-y-full">
        {/* front: number, icon, title */}
        <div
          className={`relative flex flex-col flip:absolute flip:inset-x-0 flip:top-0 flip:h-full ${pad}`}
        >
          <span className="text-[13px] md:text-[15px] font-medium tracking-[.04em] opacity-70">
            {String(index + 1).padStart(2, "0")}
          </span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="mt-3.5 h-[30px] w-[30px] md:mt-4 md:h-[32px] md:w-[32px] fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
          >
            {ICONS[item.icon]}
          </svg>
          <h3 className="mt-[18px] max-w-[13em] text-[clamp(19px,1.65vw,26px)] font-medium leading-[1.15] tracking-[-.02em] flip:mt-auto">
            {item.title}
          </h3>
        </div>
        {/* back: description + link (slides in on hover) */}
        <div
          className={`relative flex flex-col gap-3.5 !pt-0 flip:absolute flip:inset-x-0 flip:top-full flip:h-full flip:justify-between flip:gap-0 flip:!pt-[clamp(20px,1.8vw,28px)] ${pad}`}
        >
          <p className="max-w-[24em] text-[clamp(15px,1.12vw,20px)] leading-[1.45]">
            {item.body}
          </p>
          <SmartLink
            href={item.page || `/services#${item.slug}`}
            className="group/link inline-flex items-center gap-1.5 self-end text-[13px] md:text-[18px] font-semibold"
          >
            {T("Explore")}
            <svg
              viewBox="0 0 12 12"
              aria-hidden="true"
              className="h-3 w-3 fill-none stroke-current transition-transform duration-300 ease-brand [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8] group-hover/link:translate-x-[3px]"
            >
              <path d="M4.5 2.5 8 6l-3.5 3.5" />
            </svg>
          </SmartLink>
        </div>
      </div>
    </article>
  );
});
