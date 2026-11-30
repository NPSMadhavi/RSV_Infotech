import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import gsap from "gsap";
import BackLink from "../components/BackLink";
import RevealText from "../components/RevealText";
import Button from "../components/Button";
import { useConsult } from "../components/ConsultModal";
import { contact, serviceDetails } from "../data/content";
import { colors } from "../theme";
import { clamp, prefersReducedMotion } from "../lib/math";
import { useScrollFrame } from "../hooks/useScrollFrame";
import { t as T } from "../i18n";
import {
  SVG_ICONS,
  SHIELD_HTML,
  NEURAL_HTML,
  NETWORK_HTML,
  TILE_ART,
} from "../data/serviceArt.generated";
import Home from "./Home";

/* /services/:slug — individual service page (content: serviceDetails in data/content.en.js)
   Variants per service: approach.visual.kind "code" | "monitor" (caption optional),
   approach.visual.kind also "cloud" | "voice"; offerings.cols 4 | 3 (heading optional);
   process (optional): kind "steps" (numbered rail) | "grid" (outlined cards)
   1. Hero: back link, centred label + title (letters reveal on load), lead
   2. Approach: code-window visual (lines draw in) beside a statement that fills in as it scrolls
   3. Offerings: centred heading + card grid that rises in, staggered
   4. Process: sticky heading + numbered steps; a rail fills with scroll and lights each step
   5. CTA band: navy panel with the consultation button and phone number */

const EYEBROW =
  "flex items-center gap-2.5 text-[clamp(13px,1vw,15px)] font-medium";
const DOT = (
  <i className="h-2 w-2 rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.6)]" />
);
const H2 =
  "mt-[18px] text-[clamp(28px,3.4vw,54px)] font-medium leading-[1.08] tracking-[-.04em] text-ink";
const EASE = "cubic-bezier(.22,.7,.2,1)";
const STROKE =
  "fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round]";

const ICONS = {
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
    </>
  ),
  mobile: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </>
  ),
  db: (
    <>
      <ellipse cx="12" cy="5.5" rx="7" ry="2.8" />
      <path d="M5 5.5v13c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-13M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" />
    </>
  ),
  api: (
    <>
      <rect x="3" y="4" width="18" height="6" rx="1.5" />
      <rect x="3" y="14" width="18" height="6" rx="1.5" />
      <path d="M7 7h.01M7 17h.01" />
    </>
  ),
  branch: (
    <>
      <circle cx="6" cy="5" r="2" />
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="7" r="2" />
      <path d="M6 7v10M18 9c0 4.5-6 4-11 8.5" />
    </>
  ),
  shield: (
    <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6Zm-3 9 2 2 4-4" />
  ),
  chart: <path d="M4 20h16M7 16v-5M12 16V6M17 16v-8" />,
  cloud: (
    <path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.2 4.5 4.5 0 0 0 7 18Z" />
  ),
  phone: (
    <path d="M5 4h3.5l1.5 4-2 1.3a10 10 0 0 0 6.7 6.7l1.3-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" />
  ),
  gauge: <path d="M4 15a8 8 0 1 1 16 0M12 15l4-5M4 19h16" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  wrench: (
    <path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.4 2.4-2.6-.6-.6-2.6Z" />
  ),
  bulb: (
    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" />
  ),
  headset: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2M19 19c0 1.5-2 2.5-5 2.5" />
      <rect x="3" y="13" width="4" height="6" rx="1.5" />
      <rect x="17" y="13" width="4" height="6" rx="1.5" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
};

/* monitoring visual: heartbeat path + 5 status rows of 24 uptime ticks (orange = incident) */
const BEAT = (() => {
  const pts = [];
  for (let x = 0; x <= 540; x += 120)
    [0, 0, 0, -6, 14, -22, 8, 0].forEach((dy, k) =>
      pts.push(`${x + 40 + k * 9},${27 + dy}`),
    );
  return `M0,27 L${pts.join(" L")} L600,27`;
})();
const MON_ROWS = [46, 34, 58, 40, 28];
const MON_WARN = new Set(["1-15", "3-6"]);

/* code window rows: [indent, [width %, colour] …] */
const CODE = [
  [
    0,
    [
      [16, "#7fb0ff"],
      [30, "#fe9400"],
      [8, "rgba(255,255,255,.35)"],
    ],
  ],
  [
    1,
    [
      [12, "#7fb0ff"],
      [22, "#c3d1f5"],
      [26, "#9ee0b8"],
    ],
  ],
  [
    1,
    [
      [18, "#fe9400"],
      [34, "rgba(255,255,255,.35)"],
    ],
  ],
  [
    2,
    [
      [10, "#7fb0ff"],
      [28, "#c3d1f5"],
      [14, "#ffcb8f"],
    ],
  ],
  [2, [[36, "#9ee0b8"]]],
  [1, [[8, "rgba(255,255,255,.35)"]]],
  [0, []],
  [
    0,
    [
      [20, "rgba(255,255,255,.14)"],
      [40, "rgba(255,255,255,.14)"],
    ],
  ],
  [
    0,
    [
      [14, "#7fb0ff"],
      [24, "#fe9400"],
      [18, "#c3d1f5"],
    ],
  ],
  [
    1,
    [
      [30, "rgba(255,255,255,.35)"],
      [16, "#ffcb8f"],
    ],
  ],
  [0, [[6, "rgba(255,255,255,.35)"]]],
];

/* reveal-once: [ref, shown] */
function useInView(threshold) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useScrollFrame(() => {
    if (
      !shown &&
      ref.current &&
      ref.current.getBoundingClientRect().top < innerHeight * threshold
    )
      setShown(true);
  });
  return [ref, shown];
}

const DETAIL_IMAGE_MAP = {
  "custom-software-development": "/08_Custom_Software_Development.png",
  "managed-it-services": "/07_Managed_IT_Services.png",
  "cloud-computing-hosting": "/06_Cloud_Computing_and_Hosting.png",
  "voip-ip-telephony": "/05_VoIP_and_IP_Telephony.png",
  "it-security": "/04_IT_Security.png",
  "data-backup-recovery": "/03_Data_Backup_and_Recovery.png",
  "backup-recovery": "/03_Data_Backup_and_Recovery.png",
  "ai-powered-business-automation": "/02_AI_Powered_Business_Automation.png",
  "firewall-vpn-solutions": "/01_Firewall_and_VPN_Solutions.png",
};

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const d = serviceDetails[slug];
  if (!d) return <Home />;
  return <ServiceDetail key={slug} d={d} slug={slug} />;
}

function ServiceDetail({ d, slug }) {
  const consult = useConsult();
  const reduce = useMemo(() => prefersReducedMotion(), []);
  const heading = useRef(null);
  const imageTiltRef = useRef(null);
  const [go, setGo] = useState(false);
  const statementWrap = useRef(null);
  const statement = useRef(null);
  const [approachRef, approachIn] = useInView(0.85);
  const [offHeadRef, offHeadIn] = useInView(0.82);
  const [gridRef, gridIn] = useInView(0.88);
  const [settled, setSettled] = useState(false);
  const [procRef, procIn] = useInView(0.8);
  const list = useRef(null);
  const fill = useRef(null);
  const stepEls = useRef([]);
  const [reached, setReached] = useState(reduce ? 99 : 0);
  const [bandRef, bandIn] = useInView(0.88);
  const root = useRef(null);
  const phone = contact.details.find((x) => x.links)?.links[0];

  // tab title and SEO metadata
  useEffect(() => {
    const prev = document.title;
    document.title = d.meta.title;

    let metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc ? metaDesc.getAttribute("content") : null;
    if (d.meta.description) {
      if (!metaDesc) {
        metaDesc = document.createElement("meta");
        metaDesc.setAttribute("name", "description");
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute("content", d.meta.description);
    }

    let canonical = document.querySelector('link[rel="canonical"]');
    const prevCanonical = canonical ? canonical.getAttribute("href") : null;
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://myrsv.com";
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${origin}/services/${slug}`);

    return () => {
      document.title = prev;
      if (metaDesc && prevDesc !== null) metaDesc.setAttribute("content", prevDesc);
      if (canonical && prevCanonical !== null)
        canonical.setAttribute("href", prevCanonical);
    };
  }, [d, slug]);

  // title letters reveal over ~1.1s; everything else rises in
  useEffect(() => {
    let raf, t0;
    const step = (t) => {
      t0 ??= t;
      setGo(true);
      const p = clamp((t - t0 - 150) / 1100);
      heading.current?.paint(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!gridIn) return;
    const id = setTimeout(() => setSettled(true), 1500);
    return () => clearTimeout(id);
  }, [gridIn]);

  // GSAP 3D Image Hover Tilt (Exact ServiceCard Settings)
  useEffect(() => {
    const el = imageTiltRef.current;
    if (!el) return;

    const isFinePointer =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer || prefersReducedMotion()) return;

    gsap.set(el, {
      transformPerspective: 1000,
    });

    const setRotationX = gsap.quickTo(el, "rotationX", {
      duration: 0.8,
      ease: "power3.out",
    });
    const setRotationY = gsap.quickTo(el, "rotationY", {
      duration: 0.8,
      ease: "power3.out",
    });

    const handlePointerMove = (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const normX = (e.clientX - rect.left) / rect.width;
      const normY = (e.clientY - rect.top) / rect.height;

      const xPos = (normX - 0.5) * 2;
      const yPos = (normY - 0.5) * 2;

      setRotationX(-yPos * 12);
      setRotationY(xPos * 12);
    };

    const handlePointerLeave = () => {
      setRotationX(0);
      setRotationY(0);
    };

    el.addEventListener("pointermove", handlePointerMove);
    el.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
      gsap.killTweensOf(el);
    };
  }, [slug]);

  useScrollFrame(() => {
    const vh = innerHeight;
    root.current?.querySelectorAll("[data-rv]:not(.in)").forEach((el) => {
      if (el && el.getBoundingClientRect().top < vh * 0.85) el.classList.add("in");
    });
    if (statementWrap.current && statement.current)
      statement.current.paint(
        reduce
          ? 1
          : clamp(
              (0.85 - statementWrap.current.getBoundingClientRect().top / vh) /
                0.5,
            ),
      );
    if (list.current && fill.current) {
      const r = list.current.getBoundingClientRect();
      const line = vh * 0.62;
      fill.current.style.transform = `scaleY(${clamp((line - r.top) / r.height).toFixed(4)})`;
      if (!reduce) {
        const n = stepEls.current.filter(
          (el) => el && el.getBoundingClientRect().top + 22 < line,
        ).length;
        setReached((c) => (c === n ? c : n));
      }
    }
  });

  const rise = (dl) => ({
    className: `transition-[opacity,transform] duration-[900ms] ease-brand motion-reduce:!transition-none ${go ? "translate-y-0 opacity-100" : "translate-y-[26px] opacity-0"}`,
    style: { transitionDelay: `${dl}s` },
  });
  const show = (on, dl = 0) => ({
    className: `transition-[opacity,transform] duration-[900ms] ease-brand motion-reduce:!transition-none ${on ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`,
    style: { transitionDelay: `${dl}s` },
  });

  return (
    <main ref={root} className="sdx relative z-[1] bg-white">
      {/* 1. hero */}
      <section className="relative overflow-hidden px-gut pb-[clamp(70px,11vh,120px)] pt-[120px] md:pt-[clamp(170px,19vh,190px)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-38vh] z-0 h-[92vh] w-[max(1500px,130vw)] -translate-x-1/2 rounded-b-[50%] bg-[radial-gradient(60%_72%_at_50%_38%,#9ec4f0_0%,rgba(158,196,240,.75)_34%,#dde7fa_62%,rgba(221,231,250,0)_82%)]"
        />
        <div className="relative mb-7 md:absolute md:left-gut md:top-[clamp(110px,15vh,150px)] md:z-[1] md:mb-0">
          <BackLink {...d.back} />
        </div>
        <div className="relative flex flex-col items-start text-left md:items-center md:text-center">
          <RevealText
            ref={heading}
            as="h1"
            tokens={[{ text: d.title }]}
            final={colors.ink}
            accent={colors.revealAccent}
            ghost="#ffffff"
            className="text-[8vw] font-medium leading-[1.05] md:text-[clamp(34px,3.8vw,62px)]"
          />
          <p
            style={rise(0.5).style}
            className={`${rise(0.5).className} mt-[22px] max-w-[45em] text-[clamp(14.5px,1.2vw,18px)] leading-[1.6] text-ink-2`}
          >
            {d.lead}
          </p>
        </div>
      </section>

      {/* 2. approach */}
      <section
        ref={approachRef}
        aria-label={d.approach.eyebrow}
        className={`sdi px-gut pb-[clamp(90px,14vh,150px)] pt-[clamp(30px,6vh,70px)] ${approachIn ? "in" : ""}`}
      >
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-[clamp(40px,6vw,110px)]">
          <div
            className={`relative order-2 m-0 md:order-1 transition-[opacity,transform] duration-[1000ms] ease-brand motion-reduce:!transition-none ${
              approachIn
                ? "translate-y-0 scale-100 opacity-100"
                : "translate-y-10 scale-[.97] opacity-0"
            }`}
          >
            <figure
              ref={imageTiltRef}
              className="relative m-0 overflow-hidden rounded-[24px] bg-[#0c2648] p-0 shadow-[0_40px_80px_-46px_rgba(10,34,66,.7)] will-change-transform cursor-pointer"
            >
              <img
                src={
                  DETAIL_IMAGE_MAP[slug] ||
                  "/08_Custom_Software_Development.png"
                }
                alt={d.title}
                className="h-full w-full object-cover rounded-[24px] pointer-events-none select-none"
              />
            </figure>
          </div>
          <div className="order-1 md:order-2">
            <p className={`${EYEBROW} text-ink-2`}>
              {DOT}
              {d.approach.eyebrow}
            </p>
            <div ref={statementWrap}>
              <RevealText
                ref={statement}
                as="p"
                spread={0.3}
                tokens={[{ text: d.approach.text }]}
                final={colors.ink}
                accent={colors.revealAccent}
                ghost="#d6dfeb"
                className="mt-5 text-[20px] font-medium leading-[1.38] tracking-[-.025em] md:text-[clamp(20px,1.9vw,30px)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* key figures (optional) */}
      {d.stats && (
        <section className="sds" data-rv aria-label={T("Key figures")}>
          <div className="sds-in">
            {d.stats.map((x, k) => (
              <div key={x.label} style={{ "--rd": `${k * 0.1}s` }}>
                <b>{x.value}</b>
                <span>{x.label}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. offerings */}
      <section
        {...(d.offerings.title
          ? { "aria-labelledby": "sd-offerings" }
          : { "aria-label": d.offerings.label })}
        className="px-gut pb-[clamp(100px,16vh,170px)]"
      >
        {d.offerings.title && (
          <div
            ref={offHeadRef}
            className="flex flex-col items-start text-left md:items-center md:text-center"
          >
            <p
              {...show(offHeadIn)}
              className={`${show(offHeadIn).className} ${EYEBROW} text-ink-2`}
            >
              {DOT}
              {d.offerings.eyebrow}
            </p>
            <h2
              id="sd-offerings"
              style={show(offHeadIn, 0.06).style}
              className={`${show(offHeadIn, 0.06).className} ${H2}`}
            >
              {d.offerings.title}
            </h2>
          </div>
        )}
        <ul
          ref={gridRef}
          className={`m-0 grid list-none grid-cols-1 gap-3 p-0 md:gap-[clamp(14px,1.6vw,24px)] ${d.offerings.title ? "mt-[clamp(44px,8vh,80px)]" : ""} ${d.offerings.cols === 3 ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-4"}`}
        >
          {d.offerings.items.map((it, k) => {
            const c = d.offerings.cols || 4;
            const dl = (k % c) * 0.1 + Math.floor(k / c) * 0.08;
            return (
              <li
                key={it.title}
                className={`group flex flex-col rounded-[22px] bg-[#f3f6fb] p-[clamp(22px,2vw,30px)] hover:bg-[#e9f0fa] motion-reduce:!transition-none ${gridIn ? "opacity-100" : "translate-y-12 opacity-0"} ${settled ? "hover:-translate-y-1.5" : ""}`}
                style={{
                  transition: settled
                    ? `opacity .9s ${EASE}, transform .5s ${EASE}, background-color .35s ease`
                    : `opacity .9s ${EASE} ${dl}s, transform 1s ${EASE} ${dl}s, background-color .35s ease`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="grid h-[46px] w-[46px] place-items-center rounded-full bg-ink text-white transition-colors duration-[350ms] group-hover:bg-accent"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className={`h-[21px] w-[21px] ${STROKE} [stroke-width:1.6] transition-transform duration-500 ease-brand group-hover:-rotate-[8deg] group-hover:scale-[1.08]`}
                  >
                    {ICONS[it.icon] ?? (
                      <g
                        dangerouslySetInnerHTML={{ __html: SVG_ICONS[it.icon] }}
                      />
                    )}
                  </svg>
                </span>
                <h3 className="mt-[clamp(28px,4.5vh,48px)] text-[clamp(18px,1.4vw,22px)] font-medium leading-[1.2] tracking-[-.025em] text-ink">
                  {it.title}
                </h3>
                <p className="mt-3 text-[clamp(14px,1vw,15.5px)] leading-[1.55] text-[#5d6a7e]">
                  {it.body}
                </p>
                {it.bullets && (
                  <ul className="m-0 mt-4 grid list-none gap-[9px] border-t border-ink/[.08] p-0 pt-3.5">
                    {it.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex gap-[9px] text-[14px] leading-[1.45] text-ink-2"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                          className={`mt-0.5 h-4 w-4 flex-none text-accent ${STROKE} [stroke-width:2.2]`}
                        >
                          <path d="m5 12.5 4.5 4.5L19 7.5" />
                        </svg>
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* 4. capabilities (optional) */}
      {d.capabilities && (
        <section
          {...(d.capabilities.title
            ? { "aria-labelledby": "sd-capabilities" }
            : { "aria-label": d.capabilities.label || T("Additional Service Capabilities") })}
          className="px-gut pb-[clamp(90px,14vh,150px)]"
        >
          {d.capabilities.title && (
            <div className="flex flex-col items-start text-left md:items-center md:text-center">
              {d.capabilities.eyebrow && (
                <p className={`${EYEBROW} text-ink-2`}>
                  {DOT}
                  {d.capabilities.eyebrow}
                </p>
              )}
              <h2 id="sd-capabilities" className={H2}>
                {d.capabilities.title}
              </h2>
            </div>
          )}
          <ul
            className={`m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-3 md:gap-[clamp(14px,1.6vw,24px)] ${
              d.capabilities.title ? "mt-[clamp(44px,8vh,80px)]" : ""
            }`}
          >
            {d.capabilities.items.map((it) => (
              <li
                key={it.title}
                className="group flex flex-col rounded-[22px] bg-[#f3f6fb] p-[clamp(22px,2vw,30px)] transition-all duration-300 hover:bg-[#e9f0fa] hover:-translate-y-1.5"
              >
                <span
                  aria-hidden="true"
                  className="grid h-[46px] w-[46px] place-items-center rounded-full bg-ink text-white transition-colors duration-[350ms] group-hover:bg-accent"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className={`h-[21px] w-[21px] ${STROKE} [stroke-width:1.6] transition-transform duration-500 ease-brand group-hover:-rotate-[8deg] group-hover:scale-[1.08]`}
                  >
                    {ICONS[it.icon] ?? (
                      <g
                        dangerouslySetInnerHTML={{ __html: SVG_ICONS[it.icon] }}
                      />
                    )}
                  </svg>
                </span>
                <h3 className="mt-[clamp(28px,4.5vh,48px)] text-[clamp(18px,1.4vw,22px)] font-medium leading-[1.2] tracking-[-.025em] text-ink">
                  {it.title}
                </h3>
                <p className="mt-3 text-[clamp(14px,1vw,15.5px)] leading-[1.55] text-[#5d6a7e]">
                  {it.body}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* illustrated tiles (optional) */}
      {d.tiles && (
        <section
          className="sdt"
          data-rv
          aria-label={T("Security capabilities")}
        >
          <ul className="sdt-grid">
            {d.tiles.map((x, k) => (
              <li key={x.title} style={{ "--rd": `${k * 0.12}s` }}>
                <svg
                  className="art"
                  viewBox="0 0 400 300"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: TILE_ART[x.art] }}
                />
                <div className="sdt-cap">
                  <h3>{x.title}</h3>
                  <p>{x.sub}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* chips (optional) */}
      {d.chips && (
        <section className="sdk" data-rv aria-labelledby="sd-chips">
          <h2 id="sd-chips">{d.chips.title}</h2>
          <ul>
            {d.chips.items.map((x, k) => (
              <li key={x.label} style={{ "--rd": `${k * 0.08}s` }}>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: SVG_ICONS[x.icon] }}
                />
                {x.label}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* why checklist (optional) */}
      {d.why && (
        <section
          className="sdw px-gut pb-[clamp(90px,14vh,150px)]"
          data-rv
          aria-labelledby="sd-why"
        >
          <div className="grid grid-cols-1 items-start gap-9 md:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] md:gap-[clamp(40px,7vw,120px)]">
            <div className="md:sticky md:top-[clamp(110px,16vh,150px)]">
              <p className={`${EYEBROW} text-ink-2`}>
                {DOT}
                {d.why.eyebrow}
              </p>
              <h2 id="sd-why" className={H2}>
                {d.why.title}
              </h2>
            </div>
            <ul>
              {d.why.items.map((x, k) => (
                <li key={x} style={{ "--rd": `${k * 0.08}s` }}>
                  <span aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 4. process (optional) */}
      {d.process && (
        <>
          <section
            ref={procRef}
            aria-labelledby="sd-process"
            className="px-gut pb-[clamp(100px,16vh,170px)]"
          >
            <div className="grid grid-cols-1 items-start gap-9 md:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] md:gap-[clamp(40px,7vw,120px)]">
              <div className="md:sticky md:top-[clamp(110px,16vh,150px)]">
                <p
                  {...show(procIn)}
                  className={`${show(procIn).className} ${EYEBROW} text-ink-2`}
                >
                  {DOT}
                  {d.process.eyebrow}
                </p>
                <h2
                  id="sd-process"
                  style={show(procIn, 0.06).style}
                  className={`${show(procIn, 0.06).className} ${H2}`}
                >
                  {d.process.title}
                </h2>
                {d.process.sub && (
                  <p
                    style={show(procIn, 0.12).style}
                    className={`${show(procIn, 0.12).className} mt-4 max-w-[24em] text-[clamp(15px,1.1vw,17px)] leading-[1.55] text-ink-2`}
                  >
                    {d.process.sub}
                  </p>
                )}
              </div>
              {d.process.kind === "grid" ? (
                <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2 md:gap-[clamp(14px,1.6vw,22px)]">
                  {d.process.steps.map((st, k) => (
                    <li
                      key={st.title}
                      className={`group relative rounded-[20px] border border-ink/[.12] bg-white p-[clamp(22px,2vw,30px)] hover:border-accent/45 hover:shadow-[0_24px_46px_-30px_rgba(10,34,66,.4)] motion-reduce:!transition-none ${procIn ? "translate-y-0 opacity-100" : "translate-y-9 opacity-0"}`}
                      style={{
                        transition: `opacity .9s ${EASE} ${0.1 + k * 0.1}s, transform 1s ${EASE} ${0.1 + k * 0.1}s, border-color .3s, box-shadow .3s`,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="grid h-[42px] w-[42px] place-items-center rounded-xl bg-[#e9f0fa] text-accent transition-colors duration-300 group-hover:bg-ink group-hover:text-white"
                      >
                        {ICONS[st.icon] ? (
                          <svg
                            viewBox="0 0 24 24"
                            className={`h-5 w-5 ${STROKE} [stroke-width:1.7]`}
                          >
                            {ICONS[st.icon]}
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            className={`h-5 w-5 ${STROKE} [stroke-width:1.7]`}
                            dangerouslySetInnerHTML={{ __html: SVG_ICONS[st.icon] }}
                          />
                        )}
                      </span>
                      <h3 className="mt-[22px] text-[clamp(18px,1.4vw,22px)] font-medium tracking-[-.025em] text-ink">
                        {st.title}
                      </h3>
                      <p className="mt-2.5 text-[clamp(14px,1vw,15.5px)] leading-[1.55] text-[#5d6a7e]">
                        {st.body}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div ref={list} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[22px] left-[21px] top-[22px] w-0.5 overflow-hidden rounded bg-ink/10"
                  >
                    <span
                      ref={fill}
                      className="absolute inset-0 origin-top scale-y-0 bg-gradient-to-b from-accent to-dot"
                    />
                  </span>
                  <ol className="m-0 list-none p-0">
                    {d.process.steps.map((st, k) => {
                      const on = k < reached;
                      return (
                        <li
                          key={st.title}
                          ref={(el) => (stepEls.current[k] = el)}
                          className="relative grid grid-cols-[44px_1fr] gap-[clamp(18px,2vw,28px)] pb-[clamp(30px,5vh,52px)] last:pb-0"
                        >
                          <span
                            aria-hidden="true"
                            className={`relative z-[1] grid h-11 w-11 place-items-center rounded-full text-[15px] font-semibold transition-[background,color,box-shadow,transform] duration-[450ms] ease-brand motion-reduce:!transition-none ${
                              on
                                ? "scale-[1.06] bg-ink text-white shadow-[0_0_0_6px_#fff,0_0_0_9px_rgba(254,148,0,.35)]"
                                : "bg-[#e6edf7] text-accent shadow-[0_0_0_6px_#fff]"
                            }`}
                          >
                            {k + 1}
                          </span>
                          <div>
                            <h3
                              className={`pt-[9px] text-[clamp(20px,1.7vw,26px)] font-medium leading-[1.2] tracking-[-.025em] transition-colors duration-[450ms] ${on ? "text-ink" : "text-[#9aa6b8]"}`}
                            >
                              <span className="sr-only">
                                {T(`Step ${k + 1}:`)}{" "}
                              </span>
                              {st.title}
                            </h3>
                            <p
                              className={`mt-2.5 max-w-[36em] text-[clamp(15px,1.1vw,17px)] leading-[1.6] text-ink-2 transition-[opacity,transform] duration-[600ms] ease-brand motion-reduce:!transition-none ${on ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-[.35]"}`}
                            >
                              {st.body}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* client quotes (optional) */}
      {d.quotes && (
        <section className="sdq" data-rv aria-labelledby="sd-quotes">
          <div className="sdq-head">
            <p className={`${EYEBROW} text-ink-2`}>
              {DOT}
              {d.quotes.eyebrow}
            </p>
            <h2 id="sd-quotes" className={H2}>
              {d.quotes.title}
            </h2>
          </div>
          <ul className="sdq-grid">
            {d.quotes.items.map((x, k) => (
              <li key={x.name} style={{ "--rd": `${k * 0.12}s` }}>
                <figure style={{ margin: 0, display: "contents" }}>
                  <span className="qm" aria-hidden="true">
                    “
                  </span>
                  <blockquote>{x.quote}</blockquote>
                  <figcaption>
                    <span className="av" aria-hidden="true">
                      {x.name[0]}
                    </span>
                    <span>
                      <b>{x.name}</b>
                      <small>{x.role}</small>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 5. CTA band */}
      <section
        ref={bandRef}
        aria-labelledby="sd-band"
        className="px-gut pb-[clamp(90px,14vh,150px)]"
      >
        <div
          className={`relative flex flex-col items-start overflow-hidden rounded-[22px] bg-ink px-[clamp(24px,6vw,96px)] py-[clamp(56px,9vh,104px)] text-left transition-[opacity,transform] duration-[1000ms] ease-brand motion-reduce:!transition-none md:items-center md:rounded-[28px] md:text-center ${bandIn ? "translate-y-0 scale-100 opacity-100" : "translate-y-10 scale-[.97] opacity-0"}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[-55%] h-[110%] w-[120%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(47,116,208,.55),rgba(47,116,208,0))]"
          />
          <p className={`relative ${EYEBROW} text-[#c3d1f5]`}>
            {DOT}
            {d.band.eyebrow}
          </p>
          <h2
            id="sd-band"
            className="relative mt-[18px] max-w-[16em] text-[clamp(28px,3.6vw,56px)] font-medium leading-[1.06] tracking-[-.04em] text-white"
          >
            {d.band.title}
          </h2>
          <p className="relative mt-[18px] max-w-[34em] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-[#b9c8e2]">
            {d.band.sub}
          </p>
          <div className="relative mt-[clamp(28px,4vh,40px)] flex flex-wrap items-center justify-start gap-x-[26px] gap-y-4 md:justify-center">
            <Button
              href="/contact"
              onClick={consult}
              aria-haspopup="dialog"
              size="lg"
              className="!bg-white !text-ink hover:!bg-[#dde7fa]"
            >
              {d.band.cta}
            </Button>
            <span className="text-[15px] text-[#c3d1f5]">
              {d.band.call}{" "}
              <a
                href={phone?.href || "tel:+6562297788"}
                className="font-medium text-white hover:underline transition-colors"
              >
                {phone?.text || "+65 6229 7788"}
              </a>
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}

/* cloud visual: a cloud linked to three servers, data dashes flowing down the links */
function CloudVisual({ show }) {
  const t = (d) => ({
    transition: `opacity .6s ${EASE} ${d}s, transform .7s ${EASE} ${d}s`,
    opacity: show ? 1 : 0,
    transform: show ? "none" : "translateY(12px)",
    transformBox: "fill-box",
  });
  return (
    <div className="px-[18px] pb-[22px] pt-[18px]">
      <svg viewBox="0 -24 500 244" className="block h-auto w-full">
        <path
          d="M190 96h120a34 34 0 0 0 4-67.8A48 48 0 0 0 222 18a40 40 0 0 0-32 78Z"
          className="fill-[rgba(127,176,255,.12)] stroke-[#7fb0ff] [stroke-width:2] motion-reduce:!transition-none"
          style={{
            strokeDasharray: 420,
            strokeDashoffset: show ? 0 : 420,
            transition: `stroke-dashoffset 1.6s ${EASE} .2s`,
          }}
        />
        {[20, 190, 360].map((x, k) => {
          const d = `M250 96 C250 120 ${x + 60} 120 ${x + 60} 150`;
          return (
            <g key={x}>
              <path
                d={d}
                className="fill-none stroke-white/[.18] [stroke-width:2]"
              />
              <path
                d={d}
                className="animate-[flow_1.1s_linear_infinite] fill-none stroke-dot [stroke-dasharray:6_14] [stroke-linecap:round] [stroke-width:2.5] motion-reduce:animate-none"
                style={{ opacity: show ? 1 : 0, transition: "opacity .6s .9s" }}
              />
              <g style={t(0.5 + k * 0.15)}>
                <rect
                  x={x}
                  y="150"
                  width="120"
                  height="58"
                  rx="10"
                  className="fill-ink stroke-white/[.22] [stroke-width:1.5]"
                />
                <circle cx={x + 18} cy="170" r="4" className="fill-[#9ee0b8]" />
                <rect
                  x={x + 30}
                  y="166"
                  width="74"
                  height="8"
                  rx="4"
                  className="fill-white/[.12]"
                />
                <rect
                  x={x + 18}
                  y="186"
                  width="86"
                  height="8"
                  rx="4"
                  className="fill-white/[.12]"
                />
                <rect
                  x={x + 18}
                  y="186"
                  width={[52, 70, 38][k]}
                  height="8"
                  rx="4"
                  className="fill-[#7fb0ff] motion-reduce:!transition-none"
                  style={{
                    transformBox: "fill-box",
                    transformOrigin: "0 50%",
                    transform: show ? "none" : "scaleX(0)",
                    transition: `transform 1s ${EASE} ${1 + k * 0.15}s`,
                  }}
                />
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* voice visual: live call card with an animated waveform */
const WAVE = Array.from(
  { length: 44 },
  (_, k) =>
    20 + Math.floor(70 * Math.abs(Math.sin(k * 0.55) * Math.cos(k * 0.17))),
);
function VoiceVisual({ show }) {
  return (
    <div className="grid gap-[18px] px-5 pb-6 pt-5">
      <div className="flex items-center gap-3.5">
        <span className="relative grid h-[46px] w-[46px] flex-none place-items-center rounded-full bg-[#2f74d0] after:absolute after:-inset-1.5 after:animate-[ring_1.8s_ease-out_infinite] after:rounded-full after:border-2 after:border-[rgba(158,224,184,.6)] after:content-[''] motion-reduce:after:animate-none">
          <svg
            viewBox="0 0 24 24"
            className={`h-5 w-5 text-white ${STROKE} [stroke-width:1.8]`}
          >
            {ICONS.phone}
          </svg>
        </span>
        <span className="grid flex-1 gap-2">
          <i className="block h-2 rounded bg-white/30" />
          <i className="block h-2 w-2/5 rounded bg-[#9ee0b8] opacity-80" />
        </span>
      </div>
      <div className="flex h-[84px] items-center gap-1 rounded-xl bg-white/[.04] px-1">
        {WAVE.map((h, n) => (
          <i
            key={n}
            className={`flex-1 rounded-[3px] bg-gradient-to-b from-[#7fb0ff] to-[#2f74d0] motion-reduce:!animate-none motion-reduce:!transition-none ${show ? "animate-[talk_1.3s_ease-in-out_infinite_alternate]" : ""}`}
            style={{
              height: `${h}%`,
              transform: show ? undefined : "scaleY(.15)",
              transition: `transform .6s ${EASE} ${n * 0.015}s`,
              animationDelay: `${1 + n * 0.04}s`,
            }}
          />
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2.5">
        <i className="h-[34px] rounded-[10px] bg-white/[.07]" />
        <i className="h-[34px] rounded-[10px] bg-white/[.07]" />
        <i className="h-[34px] rounded-[10px] bg-white/[.07]" />
        <i className="h-[34px] rounded-[10px] bg-[#be3232]" />
      </div>
    </div>
  );
}
