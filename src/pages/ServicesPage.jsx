import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import BackLink from "../components/BackLink";
import SmartLink from "../components/SmartLink";
import RevealText from "../components/RevealText";
import Contact from "../components/Contact";
import { ICONS, PATTERNS } from "../components/serviceArt";
import { services, servicesPage } from "../data/content";
import { colors } from "../theme";
import { clamp } from "../lib/math";
import { useScrollFrame } from "../hooks/useScrollFrame";
import { t as T, LANG } from "../i18n";

/* /services — back link + right-aligned headline over the home page's soft blue glow,
   then a numbered list: service name (left) and description (right).
   Desktop: hovering a row darkens it and a floating preview card (orange arrow button)
   slides to that service and follows the pointer vertically, parked in the gap between
   the name and the description. Touch: the row nearest mid-screen is highlighted. */

const TILE = {
  t1: "bg-[linear-gradient(140deg,#2f74d0,#1b58a8_50%,#0a2242)] text-white",
  t2: "bg-[linear-gradient(140deg,#123a6e,#0a2242)] text-white",
  t3: "bg-[linear-gradient(140deg,#dbe8fb,#9ec4f0)] text-ink",
};

const SERVICE_PREVIEW_IMAGES = {
  "custom-software": "/08_Custom_Software_Development.png",
  "managed-it": "/07_Managed_IT_Services.png",
  "cloud": "/06_Cloud_Computing_and_Hosting.png",
  "voip": "/05_VoIP_and_IP_Telephony.png",
  "it-security": "/04_IT_Security.png",
  "backup-recovery": "/03_Data_Backup_and_Recovery.png",
  "ai-automation": "/02_AI_Powered_Business_Automation.png",
  "firewall-vpn": "/01_Firewall_and_VPN_Solutions.png",
};

export default function ServicesPage() {
  const heading = useRef(null);
  const list = useRef(null);
  const float = useRef(null);
  const rows = useRef([]);
  const { hash } = useLocation();
  const [active, setActiveState] = useState(-1);
  const activeRef = useRef(-1);
  const setActive = (i) => {
    activeRef.current = i;
    setActiveState(i);
  };
  const anim = useRef({
    tgt: { x: 0, y: 0 },
    pos: { x: 0, y: 0 },
    vis: 0,
    show: false,
    raf: 0,
  });
  const [hoverable] = useState(
    () => typeof window !== "undefined" && matchMedia("(hover: hover)").matches,
  );

  // headline reveal on load
  useEffect(() => {
    let raf, t0;
    const step = (t) => {
      t0 ??= t;
      const p = clamp((t - t0) / 1100);
      heading.current?.paint(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // arriving with /services#slug → highlight that row
  useEffect(() => {
    const i = services.items.findIndex((s) => `#${s.slug}` === hash);
    if (i >= 0) setActive(i);
  }, [hash]);

  // touch screens: the row nearest the middle of the screen is active
  useScrollFrame(() => {
    if (hoverable) return;
    const vh = innerHeight;
    let best = -1,
      bd = 1e9;
    rows.current.forEach((r, i) => {
      if (!r) return;
      const b = r.getBoundingClientRect();
      const d = Math.abs(b.top + b.height / 2 - vh * 0.5);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    setActive(bd < vh * 0.3 ? best : -1);
  });

  /* ---------- floating preview (desktop) ---------- */
  // follow the pointer, but keep the card in the gap between the service name and its description
  const aim = (x, y) => {
    const a = anim.current,
      lr = list.current.getBoundingClientRect(),
      el = float.current,
      w = el.offsetWidth;
    let lo = 0,
      hi = lr.width * 0.58 - w;
    const r = rows.current[activeRef.current];
    if (r) {
      lo =
        r.querySelector("[data-lab]").getBoundingClientRect().right -
        lr.left +
        26;
      hi =
        r.querySelector("[data-txt]").getBoundingClientRect().left -
        lr.left -
        w -
        44;
    }
    a.tgt.x = Math.min(Math.max(x - lr.left + 36, lo), hi);
    a.tgt.y = y - lr.top - el.offsetHeight / 2;
  };
  const tick = () => {
    const a = anim.current,
      el = float.current;
    if (!el) return;
    a.pos.x += (a.tgt.x - a.pos.x) * 0.16;
    a.pos.y += (a.tgt.y - a.pos.y) * 0.16;
    a.vis += ((a.show ? 1 : 0) - a.vis) * 0.16;
    el.style.opacity = a.vis.toFixed(3);
    el.style.transform = `translate(${a.pos.x.toFixed(1)}px, ${a.pos.y.toFixed(1)}px) scale(${(0.7 + 0.3 * a.vis).toFixed(3)}) rotate(${((a.tgt.x - a.pos.x) * 0.03).toFixed(2)}deg)`;
    a.raf =
      a.show || a.vis > 0.01 || Math.abs(a.tgt.y - a.pos.y) > 0.5
        ? requestAnimationFrame(tick)
        : 0;
  };
  const run = () => {
    if (!anim.current.raf) anim.current.raf = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(anim.current.raf), []);

  const enter = (i) => (e) => {
    const a = anim.current;
    setActive(i);
    aim(e.clientX, e.clientY);
    if (!a.show) {
      a.pos.x = a.tgt.x;
      a.pos.y = a.tgt.y + 30;
    }
    a.show = true;
    run();
  };
  const focus = (i) => () => {
    setActive(i);
    const b = rows.current[i]
      .querySelector("[data-lab]")
      .getBoundingClientRect();
    aim(b.right, b.top + b.height / 2);
    anim.current.show = true;
    run();
  };
  const leave = () => {
    anim.current.show = false;
    setActive(-1);
    run();
  };

  return (
    <main className="relative z-[1] bg-white">
      {/* hero */}
      <section className="relative overflow-hidden px-gut pt-[120px] md:pt-[clamp(130px,19vh,190px)]">
        {/* the home hero's soft blue bowl, as a static glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-38vh] z-0 h-[92vh] w-[max(1500px,130vw)] -translate-x-1/2 rounded-b-[50%] bg-[radial-gradient(60%_72%_at_50%_38%,#9ec4f0_0%,rgba(158,196,240,.75)_34%,#dde7fa_62%,rgba(221,231,250,0)_82%)]"
        />
        <div className="relative z-[1] mb-7 md:absolute md:left-gut md:top-[clamp(110px,15vh,150px)] md:mb-0">
          <BackLink {...servicesPage.back} />
        </div>
        <div className="relative flex flex-col items-start text-left md:items-center md:text-center">
          <p className="fade-up flex items-center gap-2.5 text-[clamp(13px,1vw,15px)] font-medium text-ink-2">
            <i className="h-2 w-2 rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.6)]" />
            {servicesPage.eyebrow}
          </p>
          <RevealText
            id="services-page-heading"
            ref={heading}
            as="h1"
            tokens={servicesPage.headline}
            final={colors.ink}
            accent={colors.revealAccent}
            ghost="#ffffff"
            className="services-page-heading mt-[18px] text-[8.4vw] font-medium leading-[1.02] tracking-[-.04em] md:text-[clamp(34px,3.8vw,62px)]"
          />
        </div>
        {/* divider with the slowly turning orange asterisk */}
        <div
          aria-hidden="true"
          className="fade-up relative mt-8 box-content h-4 border-b border-ink/[.12] pb-[clamp(30px,5vh,48px)] md:mt-[clamp(40px,7vh,72px)]"
          style={{ "--d": ".5s" }}
        >
          <span className="absolute right-0 top-1/2 w-[clamp(26px,2.2vw,34px)] -translate-y-[62%] md:left-1/2 md:right-auto md:-translate-x-1/2">
            <svg
              viewBox="0 0 24 24"
              className="block h-auto w-full animate-[spin_14s_linear_infinite] fill-dot motion-reduce:animate-none"
            >
              <path d="M10.6 1h2.8l-.5 8.3 7-4.6 1.4 2.4-7.5 3.7 7.5 3.7-1.4 2.4-7-4.6.5 8.3h-2.8l.5-8.3-7 4.6-1.4-2.4 7.5-3.7-7.5-3.7 1.4-2.4 7 4.6z" />
            </svg>
          </span>
        </div>
      </section>

      {/* hover list */}
      <section
        ref={list}
        aria-label={T("Our services")}
        onPointerMove={
          hoverable ? (e) => (aim(e.clientX, e.clientY), run()) : undefined
        }
        onPointerLeave={hoverable ? leave : undefined}
        className="relative px-gut pb-[clamp(110px,18vh,190px)]"
      >
        {services.items.map((s, i) => {
          const on = active === i;
          return (
            <SmartLink
              key={s.slug}
              id={s.slug}
              ref={(el) => (rows.current[i] = el)}
              href={s.page || "#contact"}
              aria-label={`${s.title}${LANG === "zh" ? "：" : ": "}${s.body} ${T("Enquire now.")}`}
              onPointerEnter={hoverable ? enter(i) : undefined}
              onFocus={hoverable ? focus(i) : undefined}
              onBlur={hoverable ? leave : undefined}
              className="relative grid scroll-mt-[120px] grid-cols-[auto_1fr] items-center gap-x-3.5 gap-y-1.5 border-b border-ink/10 py-6 outline-none focus-visible:rounded-md focus-visible:shadow-[inset_0_0_0_2px_#fe9400] md:grid-cols-[6%_1fr_minmax(300px,34%)] md:gap-6 md:py-[clamp(26px,4.2vh,40px)]"
            >
              <span
                className={`text-[13px] md:text-[15px] font-semibold transition-colors duration-[350ms] ${on ? "text-ink" : "text-[#b4bdcc]"}`}
              >
                {String(i + 1).padStart(2, "0")}.
              </span>
              <span
                data-lab
                className={`justify-self-start text-[20px] font-semibold leading-[1.1] tracking-[-.03em] transition-colors duration-[350ms] md:text-[clamp(20px,1.9vw,30px)] ${on ? "text-ink" : "text-[#c3cad7]"}`}
              >
                {s.title}
              </span>
              <span
                data-txt
                className={`col-span-2 mt-1.5 block max-w-[30em] text-[clamp(14px,1.05vw,16px)] leading-[1.55] transition-colors duration-[350ms] md:col-span-1 md:mt-0 ${on ? "text-ink-2" : "text-muted"}`}
              >
                {s.body}
              </span>
            </SmartLink>
          );
        })}

        {/* floating preview: follows the pointer, slides between services (hidden on touch) */}
        <div
          ref={float}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-[5] hidden aspect-[16/10.5] w-[clamp(180px,15vw,250px)] opacity-0 will-change-[transform,opacity] [@media(hover:hover)]:block"
        >
          <div className="absolute inset-0 overflow-hidden rounded-[10px] shadow-[0_30px_60px_-24px_rgba(10,34,66,.55)]">
            <div
              className="absolute inset-0 transition-transform duration-[600ms] ease-brand"
              style={{
                transform: `translateY(${-100 * Math.max(active, 0)}%)`,
              }}
            >
              {services.items.map((s, i) => (
                <div
                  key={s.slug}
                  className="relative h-full w-full overflow-hidden bg-[#0c2648]"
                >
                  <img
                    src={SERVICE_PREVIEW_IMAGES[s.slug] || `/0${8 - i}_Custom_Software_Development.png`}
                    alt={s.title}
                    className="h-full w-full object-cover"
                    loading="eager"
                  />
                </div>
              ))}
            </div>
          </div>
          <span className="absolute right-[-30px] top-1/2 -mt-[30px] grid h-[60px] w-[60px] place-items-center rounded-full bg-dot shadow-[0_12px_26px_-10px_rgba(254,148,0,.75)]">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 fill-none stroke-ink [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2]"
            >
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </span>
        </div>
      </section>

      <Contact />
    </main>
  );
}
