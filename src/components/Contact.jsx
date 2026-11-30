import { Fragment, useRef, useState } from "react";
import RevealText from "./RevealText";
import { contact } from "../data/content";
import { colors } from "../theme";
import { clamp } from "../lib/math";
import { useScrollFrame } from "../hooks/useScrollFrame";
import SmartLink from "./SmartLink";
import { useConsult } from "./ConsultModal";
import { t as T } from "../i18n";

/* Contact: navy panel (same as Services) with a soft brand-blue glow.
   Big uppercase headline reveals letter by letter, email + copy button,
   three detail columns, and a slowly rotating "Let's talk" badge. */
export default function Contact() {
  const section = useRef(null);
  const heading = useRef(null);
  const [inView, setInView] = useState(false);

  useScrollFrame(() => {
    if (!section.current) return;
    const top = section.current.getBoundingClientRect().top / innerHeight;
    heading.current?.paint?.(clamp((0.85 - top) / 0.5));
    if (top < 0.78) setInView(true);
  });

  // staggered fade-up for everything except the headline
  // `extra` = the element's own layout classes (kept alongside the fade classes)
  const rv = (delay = 0, extra = "") => ({
    className: `${extra} transition duration-[900ms] ease-brand ${inView ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`,
    style: { transitionDelay: `${delay}s` },
  });

  return (
    <section
      id="contact"
      ref={section}
      className="relative z-[2] grid grid-cols-1 items-center gap-14 overflow-hidden bg-panel px-gut pb-[88px] pt-24 text-white md:grid-cols-[1fr_auto] md:gap-[clamp(40px,5vw,90px)] md:pb-[clamp(90px,14vh,150px)] md:pt-[clamp(100px,17vh,180px)]"
    >
      {/* soft brand glow + hairline so the panel sits in the same light as the rest of the site */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[40%] -bottom-[10%] aspect-square w-[140vw] rounded-full bg-[radial-gradient(closest-side,rgba(47,116,208,.38),rgba(27,88,168,.12)_55%,transparent)] md:-right-[12%] md:bottom-auto md:top-1/2 md:w-[min(1100px,90vw)] md:-translate-y-1/2"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.12),transparent)]"
      />

      <div className="relative z-[1]">
        <p {...rv(0)}>
          <span className="flex items-center gap-2.5 text-[clamp(13px,1vw,15px)] font-medium text-white/70">
            <i className="h-2 w-2 rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.6)]" />
            {contact.eyebrow}
          </span>
        </p>

        <RevealText
          ref={heading}
          as="h2"
          tokens={contact.headline}
          final="#ffffff"
          accent={colors.darkAccent}
          ghost={colors.darkGhost}
          hlFinal={colors.orange}
          className="mt-[3vh] text-[9.4vw] font-medium leading-[1.04] tracking-[-.035em] md:text-[clamp(34px,4.6vw,72px)]"
        />

        <div className="mt-11 grid max-w-[820px] grid-cols-1 md:mt-[clamp(44px,8vh,80px)] md:grid-cols-[1.25fr_1fr_1fr] ">
          {contact.details.map((d, i) => (
            <div key={d.label} {...rv(0.25 + i * 0.08)}>
              <div className="relative pb-[18px] pt-4 md:pb-0 md:pt-[18px]
              before:absolute before:left-0 before:top-0
              before:h-px before:w-[80%]
              before:bg-white/[.16]">
                <span className="mb-2.5 block text-[12px] sm:text-[13px]  font-semibold uppercase tracking-[.09em] text-white/50">
                  {d.label}
                </span>
                <Detail d={d} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        {...rv(
          0.2,
          "relative z-[1] justify-self-center md:justify-self-auto md:-translate-x-[100px]",
        )}
      >
        <Badge />
      </div>
    </section>
  );
}

const linkCls = "transition-colors duration-200 hover:text-[#ffb44a]";
const textCls = "text-[16px] sm:text-[19px] md:text-[18px] leading-[1.5] text-white";

function Detail({ d }) {
  const lines = (arr) =>
    arr.map((l, i) => (
      <Fragment key={i}>
        {i > 0 && <br />}
        {l}
      </Fragment>
    ));
  if (d.links)
    return (
      <p className={textCls}>
        {d.links.map((l, i) => (
          <Fragment key={i}>
            {i > 0 && <br />}
            <span>{l.text || l}</span>
          </Fragment>
        ))}
      </p>
    );
  if (d.href)
    return (
      <a
        href={d.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${textCls} ${linkCls}`}
      >
        {lines(d.lines)}
      </a>
    );
  return <p className={textCls}>{lines(d.lines)}</p>;
}

function Badge() {
  const b = contact.badge;
  const consult = useConsult();
  return (
    <SmartLink
      href={b.href}
      onClick={consult}
      aria-haspopup="dialog"
      aria-label={`${b.title.join(" ")} — ${T("request a free IT consultation")}`}
      className="group relative grid aspect-square w-[min(72vw,300px)] place-items-center rounded-full bg-brand-blue text-white shadow-[0_30px_80px_-30px_rgba(27,88,168,.9),inset_0_0_0_1px_rgba(255,255,255,.1)] transition-all duration-[450ms] ease-brand hover:scale-[1.04] hover:bg-[#FFFFFF] hover:text-brand-blue hover:shadow-[0_30px_80px_-20px_rgba(0,0,0,.35),0_0_0_1px_rgba(255,255,255,.2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-dot md:w-[min(74vw,280px)]"
    >
      {/* rotating ring of text */}
      <svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full animate-spin-slow motion-reduce:animate-none"
      >
        <defs>
          <path
            id="ringPath"
            d="M100 100m-77 0a77 77 0 1 1 154 0a77 77 0 1 1-154 0"
          />
        </defs>
        <text className="fill-current text-[11.6px] font-semibold tracking-[.12em] transition-colors duration-[450ms]">
          <textPath href="#ringPath" textLength="481" lengthAdjust="spacing">
            {b.ring.map((t) => (
              <Fragment key={t}>
                {t} <tspan className="fill-dot">•</tspan>{" "}
              </Fragment>
            ))}
          </textPath>
        </text>
      </svg>

      <span
        aria-hidden="true"
        className="flex flex-col items-center text-center transition-colors duration-[450ms]"
      >
        <b className="text-[clamp(38px,3.4vw,42px)] font-semibold uppercase leading-[.88] tracking-[-.045em] transition-colors duration-[450ms]">
          {b.title[0]}
          <br />
          {b.title[1]}
        </b>
        <svg
          viewBox="0 0 24 24"
          className="mt-[clamp(10px,1.2vw,16px)] h-auto w-[clamp(22px,2vw,30px)] fill-none stroke-current transition-all duration-300 ease-brand group-hover:translate-x-[3px] group-hover:-translate-y-[3px] group-hover:!stroke-[#FF9500] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]"
        >
          <path d="M7 17 17 7M9 7h8v8" />
        </svg>
      </span>
    </SmartLink>
  );
}
