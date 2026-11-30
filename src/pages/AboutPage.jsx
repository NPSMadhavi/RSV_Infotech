  import { Fragment, useEffect, useMemo, useRef, useState } from "react";
  import Contact from "../components/Contact";
  import BackLink from "../components/BackLink";
  import RevealText from "../components/RevealText";
  import { colors } from "../theme";
  import { ICONS } from "../components/serviceArt";
  import { about, why, aboutPage } from "../data/content";
  import { clamp, smoothstep, prefersReducedMotion } from "../lib/math";
  import { useScrollFrame } from "../hooks/useScrollFrame";
  import { t as T, wordsOf } from "../i18n";

  /* /about
    Opening: centred "About us" label and the company statement, whose letters drop in from
    scattered, tilted positions, then four stat columns (label → number uncovered by a navy
    block wipe → description fading in word by word; numbers roll on hover/focus).
    Then "Our mission" (fills in letter by letter on scroll), the home page video growing from an
    inset rounded frame to full width, "Our core expertise" cards and the "Why choose us" points. */

  const EYEBROW =
    "flex items-center gap-2.5 text-[clamp(13px,1vw,15px)] font-medium text-ink-2";
  /* eyebrow column + content column, shared by mission, expertise and why choose us */
  const SEC_GRID =
    "grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(150px,1fr)_minmax(0,3.2fr)] md:gap-[clamp(40px,8vw,140px)]";
  const DOT = (
    <i className="h-2 w-2 rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.6)]" />
  );

  /* reveal-once helper: returns [ref, shown] */
  function useInView(threshold = 0.9) {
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

  export default function AboutPage() {
    const frame = useRef(null);
    const video = useRef(null);
    const heading = useRef(null);
    const reduce = useMemo(() => prefersReducedMotion(), []);
    const [go, setGo] = useState(reduce);
    const [whyRef, whyIn] = useInView(0.8);
    const [expRef, expIn] = useInView(0.82);
    const [cardsRef, cardsIn] = useInView(0.88);
    const misRef = useRef(null);
    const misText = useRef(null);

    // headline reveal on load (adjusted duration for smooth, elegant reading pace)
    useEffect(() => {
      let raf, t0;
      const step = (t) => {
        t0 ??= t;
        const p = reduce ? 1 : clamp((t - t0) / 1800);
        heading.current?.paint(p);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    }, [reduce]);

    // opening plays once on load (double rAF so the hidden start state paints first)
    useEffect(() => {
      if (reduce) return;
      let b;
      const a = requestAnimationFrame(
        () => (b = requestAnimationFrame(() => setGo(true))),
      );
      return () => {
        cancelAnimationFrame(a);
        cancelAnimationFrame(b);
      };
    }, [reduce]);

    // video: muted for autoplay, play only while visible
    useEffect(() => {
      const v = video.current;
      v.muted = true;
      const io = new IntersectionObserver(([e]) =>
        e.isIntersecting ? v.play().catch(() => {}) : v.pause(),
      );
      io.observe(frame.current);
      return () => io.disconnect();
    }, []);

    useScrollFrame(() => {
      const vh = innerHeight;
      // mission: letters fill in as the statement scrolls up
      if (misRef.current && misText.current) {
        const p = reduce
          ? 1
          : clamp(
              (0.85 - misRef.current.getBoundingClientRect().top / vh) / 0.55,
            );
        misText.current.paint(p);
      }
      // video: inset rounded → full width
      const el = frame.current;
      if (el) {
        const g = clamp(document.documentElement.clientWidth * 0.057, 20, 82);
        const p = reduce
          ? 1
          : smoothstep(
              clamp((vh - el.getBoundingClientRect().top) / (vh * 0.85)),
            );
        el.style.clipPath = `inset(0 ${(g * (1 - p)).toFixed(1)}px 0 ${(g * (1 - p)).toFixed(1)}px round ${(22 * (1 - p)).toFixed(1)}px)`;
        if (video.current) {
          video.current.style.transform = `scale(${(1.08 - 0.08 * p).toFixed(4)})`;
        }
      }
    });

    const rv = (show, delay = 0, extra = "") => ({
      className: `${extra} transition duration-[900ms] ease-brand motion-reduce:transition-none ${show ? "translate-y-0 opacity-100" : "translate-y-[18px] opacity-0"}`,
      style: { transitionDelay: `${delay}s` },
    });

    return (
      <main className="relative z-[1] bg-white">
        {/* opening */}
       <section className="relative overflow-hidden px-gut pb-6 pt-[110px] md:pb-[clamp(70px,11vh,120px)] md:pt-[clamp(130px,19vh,190px)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[-38vh] z-[-1] h-[92vh] w-[max(1500px,130vw)] -translate-x-1/2 rounded-b-[50%] bg-[radial-gradient(60%_72%_at_50%_38%,#9ec4f0_0%,rgba(158,196,240,.75)_34%,#dde7fa_62%,rgba(221,231,250,0)_82%)]"
          />
          <div className="mb-7 md:absolute md:left-gut md:top-[clamp(110px,15vh,150px)] md:mb-0">
            <BackLink {...aboutPage.back} />
          </div>

          <div className="flex flex-col items-start text-left md:items-center md:text-center">
            <p className={`fade-up ${EYEBROW}`}>
              {DOT}
              {aboutPage.eyebrow}
            </p>
            <RevealText
              ref={heading}
              as="h1"
              tokens={about.statement}
              final={colors.ink}
              accent={colors.revealAccent}
              ghost="#ffffff"
              className="mt-[22px] max-w-[31em] text-[19px] sm:text-[22px] font-medium leading-[1.38] tracking-[-.025em] md:text-[clamp(22px,2.3vw,36px)] md:leading-[1.32]"
            />
          </div>

          <div
            aria-label={T("Key facts")}
            className="mt-12 grid grid-cols-1 sm:grid-cols-4 gap-x-[18px] gap-y-9 md:mt-[clamp(56px,10vh,100px)] md:grid-cols-4 md:gap-[clamp(20px,3vw,48px)]"
          >
            {about.stats.map((s, k) => (
              <Stat
                key={s.label}
                k={k}
                go={go}
                label={s.label}
                text={s.text ?? `${s.count}${s.suffix}`}
                desc={aboutPage.statDesc[k]}
              />
            ))}
          </div>
        </section>

        {/* mission */}
        <section
          id="about-mission"
          aria-label={aboutPage.mission.eyebrow}
          className="relative z-[2] bg-white px-[clamp(32px,7vw,120px)] pb-[clamp(90px,14vh,150px)] pt-[clamp(40px,7vh,80px)]"
        >
          <div className={SEC_GRID}>
            <p className={EYEBROW}>
              {DOT}
              {aboutPage.mission.eyebrow}
            </p>
            <div ref={misRef}>
              <RevealText
                ref={misText}
                as="p"
                spread={0.3}
                tokens={[{ text: aboutPage.mission.text }]}
                final={colors.ink}
                accent={colors.revealAccent}
                ghost="#d6dfeb"
                className="max-w-[20em] text-[24px] font-medium leading-[1.25] tracking-[-.035em] md:text-[clamp(26px,3vw,48px)] md:leading-[1.18]"
              />
            </div>
          </div>
        </section>

        {/* home page video */}
        <section
          aria-label="RSV Infotech at work"
          className="relative z-[2] pb-[clamp(20px,4vh,40px)]"
        >
          <div
            ref={frame}
            className="relative aspect-[4/5] max-h-[98vh] w-full overflow-hidden bg-panel will-change-[clip-path] [clip-path:inset(0_var(--gut)_0_var(--gut)_round_25px)] md:aspect-video"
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
              className="absolute inset-0 block h-full w-full scale-[1.08] object-cover will-change-transform"
            />
          </div>
        </section>

        {/* core expertise: centred heading, then four cards that rise in one after another */}
        <section
          aria-labelledby="about-expertise"
          className="relative z-[2] bg-white px-gut pt-[clamp(70px,11vh,120px)]"
        >
          <div
            ref={expRef}
            className="flex flex-col items-start text-left md:items-center md:text-center"
          >
            <p {...rv(expIn, 0, EYEBROW)}>
              {DOT}
              {aboutPage.expertise.eyebrow}
            </p>
            <h2
              id="about-expertise"
              {...rv(
                expIn,
                0.06,
                "mt-[18px] text-[clamp(28px,3.4vw,54px)] font-medium leading-[1.1] tracking-[-.04em] text-ink",
              )}
            >
              {aboutPage.expertise.headline.map((t, i) =>
                t.br ? (
                  <br key={i} className="hidden md:inline" />
                ) : (
                  <span key={i}>{t.text}</span>
                ),
              )}
            </h2>
          </div>
          <ul
            ref={cardsRef}
            className="m-0 mt-[clamp(44px,8vh,80px)] grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-3 p-0 md:grid-cols-4 md:gap-[clamp(14px,1.6vw,24px)]"
          >
            {aboutPage.expertise.items.map((it, k) => (
              <ExpertiseCard key={it.title} item={it} k={k} show={cardsIn} />
            ))}
          </ul>
        </section>

        {/* why choose us: a fanned hand of three cards; the hovered card straightens and lifts */}
        <section
          ref={whyRef}
          className="relative z-[2] bg-white px-gut pb-[clamp(100px,16vh,170px)] pt-[clamp(90px,15vh,160px)]"
        >
          <div className="flex flex-col items-start gap-[18px] text-left md:items-center md:text-center">
            <p {...rv(whyIn, 0, EYEBROW)}>
              {DOT}
              {why.eyebrow}
            </p>
            <h2
              id="about-why-heading"
              {...rv(
                whyIn,
                0.05,
                "text-[clamp(28px,3vw,48px)] font-medium leading-[1.08] tracking-[-.035em]",
              )}
            >
              {aboutPage.whyHeadline.map((t, i) =>
                t.br ? (
                  <br key={i} className="hidden md:inline" />
                ) : (
                  <span key={i}>{t.text}</span>
                ),
              )}
            </h2>
          </div>
          <ul
            aria-label={why.eyebrow}
            className="m-0 mt-11 flex list-none flex-col items-center p-0 pb-[clamp(20px,3vh,40px)] md:mt-[clamp(56px,9vh,96px)] md:flex-row md:items-start md:justify-center"
          >
            {why.items.map((it, k) => (
              <FanCard
                key={it.title}
                item={it}
                card={aboutPage.whyCards[k]}
                k={k}
                total={why.items.length}
                show={whyIn}
              />
            ))}
          </ul>
        </section>

        <Contact />
      </main>
    );
  }

  /* Stat column: label fades in, a navy block sweeps across and uncovers the number,
    then the description fades in word by word. Hover/focus rolls each character up to a blue copy. */
  function Stat({ k, go, label, text, desc }) {
    const ease = "cubic-bezier(.22,.7,.2,1)";
    return (
      <div
        tabIndex={0}
        aria-label={`${text} ${label}. ${desc}`}
        className="group flex cursor-default flex-col items-start text-left outline-none md:items-center md:text-center"
      >
        <span
          className="text-[13px]  font-medium text-[#8a95a8] group-focus-visible:text-ink group-focus-visible:underline group-focus-visible:decoration-dot group-focus-visible:underline-offset-4 motion-reduce:!transition-none"
          style={{
            opacity: go ? 1 : 0,
            transition: `opacity .6s ${ease} ${1.5 + k * 0.12}s`,
          }}
        >
          {label}
        </span>
        <span
          aria-hidden="true"
          className="relative mt-3.5 inline-block text-[12vw] sm:text-[32px] font-medium leading-none tracking-[-.045em] text-ink [font-variant-numeric:tabular-nums] md:text-[clamp(36px,4vw,60px)]"
        >
          <span
            className="inline-flex motion-reduce:!transition-none"
            style={{
              opacity: go ? 1 : 0,
              transition: `opacity .01s linear ${1.85 + k * 0.14}s`,
            }}
          >
            {[...text].map((ch, i) => (
              <span key={i} className="inline-block h-[1em] overflow-hidden">
                {[0, 1].map((c) => (
                  <span
                    key={c}
                    className={`block h-[1em] transition-transform duration-500 ease-brand group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none ${c ? "text-accent" : ""}`}
                    style={{ transitionDelay: `${i * 45}ms` }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </span>
          <span
            className="absolute -inset-x-[.06em] -inset-y-[.05em] origin-top-left scale-x-0 bg-ink motion-reduce:hidden"
            style={
              go
                ? {
                    animation: `about-wipe 1.15s ${ease} ${1.55 + k * 0.14}s both`,
                  }
                : undefined
            }
          />
        </span>
        <p className="mt-4 max-w-[17em]  text-[13px] sm:text-[12px] md:text-[clamp(13.5px,1vw,15px)] leading-[1.5] text-[#6b778a]">
          {wordsOf(desc).map((w, i) =>
            w === " " ? (
              " "
            ) : (
              <Fragment key={i}>
                <span
                  className="inline-block motion-reduce:!transition-none"
                  style={{
                    opacity: go ? 1 : 0,
                    filter: go ? "none" : "blur(6px)",
                    transform: go ? "none" : "translateY(4px)",
                    transition: `opacity .6s ${ease}, filter .6s ${ease}, transform .6s ${ease}`,
                    transitionDelay: `${(2.35 + k * 0.14 + i * 0.045).toFixed(3)}s`,
                  }}
                >
                  {w}
                </span>
              </Fragment>
            ),
          )}
        </p>
      </div>
    );
  }

  /* Core expertise card: rises in (staggered), then the icon pops in. Hover lifts the card,
    tints it and turns the icon blue. */
  function ExpertiseCard({ item, k, show }) {
    const ease = "cubic-bezier(.22,.7,.2,1)";
    const d = k * 0.12;
    const [hover, setHover] = useState(false);
    // after the entrance finishes, drop the stagger delay so hover reacts instantly
    const [settled, setSettled] = useState(false);
    useEffect(() => {
      if (!show) return;
      const t = setTimeout(() => setSettled(true), (d + 1.1) * 1000);
      return () => clearTimeout(t);
    }, [show, d]);
    return (
      <li
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className="flex flex-col rounded-[22px] bg-[#f3f6fb] p-[clamp(22px,2vw,32px)] hover:bg-[#e9f0fa] motion-reduce:!transition-none"
        style={{
          opacity: show ? 1 : 0,
          transform: !show
            ? "translateY(48px)"
            : hover
              ? "translateY(-6px)"
              : "none",
          transition: settled
            ? `opacity .9s ${ease}, transform .5s ${ease}, background-color .35s ease`
            : `opacity .9s ${ease} ${d}s, transform 1s ${ease} ${d}s, background-color .35s ease`,
        }}
      >
        <span
          aria-hidden="true"
          className={`grid h-[46px] w-[46px] place-items-center rounded-full text-white motion-reduce:!transition-none ${hover ? "bg-accent" : "bg-ink"}`}
          style={{
            opacity: show ? 1 : 0,
            transform: show ? "none" : "scale(.4)",
            transition: `transform .7s cubic-bezier(.34,1.56,.64,1) ${d + 0.35}s, opacity .4s ease ${d + 0.35}s, background-color .35s ease`,
          }}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[22px] w-[22px] fill-none stroke-current transition-transform duration-500 ease-brand [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6]"
            style={{ transform: hover ? "rotate(-8deg) scale(1.08)" : "none" }}
          >
            {ICONS[item.icon]}
          </svg>
        </span>
        <h3 className="mt-7 max-w-[9em] text-[clamp(20px,1.6vw,26px)] font-medium leading-[1.18] tracking-[-.025em] text-ink md:mt-[clamp(40px,6vh,64px)]">
          {item.title}
        </h3>
        <p className="mt-3.5 text-[clamp(14px,1.05vw,16px)] leading-[1.55] text-[#5d6a7e]">
          {item.body}
        </p>
      </li>
    );
  }

  /* Why choose us card. Desktop: fanned (-8° / 0° / 8°, side cards sit lower), overlapping.
    Phone: stacked with a slight alternating tilt. Hover/focus straightens and lifts the card above
    the others. Cards deal in from below (staggered) when the section scrolls in. */
  const FAN = [
    { rd: -8, yd: 22, rm: -3 },
    { rd: 0, yd: 0, rm: 2 },
    { rd: 8, yd: 22, rm: -2 },
  ];
  const FAN_THEME = {
    blue: { card: "bg-brand-blue text-white", rule: "border-white/35" },
    orange: { card: "bg-dot text-ink", rule: "border-ink/30" },
    navy: { card: "bg-ink text-white", rule: "border-white/35" },
  };
  function FanCard({ item, card, k, total, show }) {
    const f = FAN[k] || FAN[1];
    const t = FAN_THEME[card.theme];
    const d = 0.1 + k * 0.12;
    const [settled, setSettled] = useState(false);
    useEffect(() => {
      if (!show) return;
      const id = setTimeout(() => setSettled(true), 1500);
      return () => clearTimeout(id);
    }, [show]);
    const delay = settled ? 0 : d;
    return (
      <li
        tabIndex={0}
        style={{
          "--rd": `${f.rd}deg`,
          "--yd": `${f.yd}px`,
          "--rm": `${f.rm}deg`,
          transition: `transform .9s cubic-bezier(.34,1.3,.64,1) ${delay}s, opacity .6s cubic-bezier(.22,.7,.2,1) ${delay}s, box-shadow .4s ease`,
        }}
        className={`relative -mt-1.5 flex min-h-[270px] w-[min(100%,340px)] flex-none origin-bottom cursor-default flex-col rounded-[6px] p-[clamp(22px,2vw,30px)] shadow-[0_34px_60px_-34px_rgba(10,34,66,.55),0_2px_6px_rgba(10,34,66,.08)] outline-none first:mt-0 motion-reduce:!transition-none md:-mx-[1.6vw] md:mt-0 md:aspect-[3/4] md:min-h-0 md:w-[clamp(250px,22vw,330px)] ${t.card} ${
          show
            ? "opacity-100 [transform:rotate(var(--rm))] hover:z-[5] hover:shadow-[0_44px_80px_-36px_rgba(10,34,66,.6),0_2px_6px_rgba(10,34,66,.1)] hover:[transform:translateY(-18px)_scale(1.03)] focus-visible:z-[5] focus-visible:[transform:translateY(-18px)_scale(1.03)] md:[transform:translateY(var(--yd))_rotate(var(--rd))] md:hover:[transform:translateY(-18px)_scale(1.03)] md:focus-visible:[transform:translateY(-18px)_scale(1.03)]"
            : "opacity-0 [transform:translateY(90px)]"
        }`}
      >
        <h3 className="max-w-[8em] text-[clamp(22px,2vw,30px)] font-semibold leading-[1.05] tracking-[-.035em]">
          {item.title}
        </h3>
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="mt-3.5 h-[26px] w-[26px] fill-none stroke-current opacity-[.85] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6]"
        >
          {ICONS[card.icon]}
        </svg>
        <p className="mt-4 text-[clamp(14px,1.05vw,16px)] leading-[1.5] opacity-[.88]">
          {item.body}
        </p>
        <div
          className={`mt-auto flex items-baseline justify-between gap-3 border-t pt-3.5 text-[12px] tracking-[.02em] ${t.rule}`}
        >
          <b className="font-semibold">
            {String(k + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </b>
          <span className="opacity-75">{card.tag}</span>
        </div>
      </li>
    );
  }
