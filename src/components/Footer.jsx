
import { useEffect, useMemo, useRef } from "react";
import { footer, contact } from "../data/content";
import { clamp, smoothstep, prefersReducedMotion } from "../lib/math";
import { useScrollFrame } from "../hooks/useScrollFrame";
import SmartLink from "./SmartLink";
import { t as T } from "../i18n";

/* Footer: light, four columns, then a giant low-contrast "RSV INFOTECH" wordmark in its own
   full-width band, then a responsive copyright bar.
   Reveal: curtain animation with fade, scale and blur.
   Hovers: links draw an underline; social buttons get a blue fill sweep. */

export default function Footer() {
  const section = useRef(null);
  const spacer = useRef(null);
  const inner = useRef(null);
  const word = useRef(null);
  const text = useRef(null);
  const curtain = useRef(false);
  const reduce = useMemo(() => prefersReducedMotion(), []);

  // Fit the wordmark exactly to the content width
  useEffect(() => {
    const svg = word.current;
    const t = text.current;

    const fit = () => {
      if (!svg || !t) return;

      t.style.fontSize = "200px";

      const f = (200 * 1000) / t.getBBox().width;
      t.style.fontSize = `${f.toFixed(1)}px`;

      const cap = f * 0.73;

      svg.setAttribute(
        "viewBox",
        `0 ${(150 - cap).toFixed(1)} 1000 ${cap.toFixed(1)}`
      );
    };

    // Curtain only when the whole footer fits on screen
    const layout = () => {
      fit();

      const ft = section.current;
      if (!ft || !spacer.current) return;

      ft.classList.remove("curtain");

      const h = ft.offsetHeight;
      curtain.current = h <= innerHeight * 0.98;

      ft.classList.toggle("curtain", curtain.current);

      spacer.current.style.height = curtain.current
        ? `${h}px`
        : "0px";
    };

    layout();

    addEventListener("resize", layout);
    document.fonts?.ready.then(layout);

    return () => removeEventListener("resize", layout);
  }, []);

  useScrollFrame(() => {
    const vh = innerHeight;
    const ft = section.current;

    if (!ft || !spacer.current || !inner.current || !word.current)
      return;

    const h = ft.offsetHeight;

    const revealed = curtain.current
      ? clamp(
          (vh - spacer.current.getBoundingClientRect().top) / h
        )
      : clamp(
          (vh - ft.getBoundingClientRect().top) /
            (Math.min(h, vh) * 0.9)
        );

    if (curtain.current) {
      ft.style.visibility = revealed > 0 ? "visible" : "hidden";
    }

    const e = reduce ? 1 : smoothstep(clamp(revealed / 0.92));

    const el = inner.current;

    el.style.opacity = e.toFixed(3);

    el.style.transform =
      e > 0.999
        ? "none"
        : `scale(${(0.9 + 0.1 * e).toFixed(4)})`;

    el.style.filter =
      e > 0.995
        ? "none"
        : `blur(${(6 * (1 - e)).toFixed(2)}px)`;

    // Wordmark settles into its band
    word.current.style.transform =
      e > 0.999
        ? "none"
        : `translateY(${(22 * (1 - e)).toFixed(2)}%)`;
  });

  const heading =
    "mb-5 text-[12px] font-semibold uppercase tracking-[.12em] text-[#8a95a8]";

  const [phone1, phone2] = contact.details.find(
    (d) => d.links
  ).links;

  const address = contact.details.find((d) => d.href);

  const wordCls =
    "font-sans font-extrabold tracking-[-.035em]";

  return (
    <>
      <div
        ref={spacer}
        aria-hidden="true"
        className="h-0"
      />

      <footer
        id="footer"
        ref={section}
        className="relative z-[2] overflow-hidden bg-white px-gut pt-[clamp(70px,11vh,110px)] text-ink [&.curtain]:invisible [&.curtain]:fixed [&.curtain]:inset-x-0 [&.curtain]:bottom-0 [&.curtain]:z-0"
      >
        <div
          ref={inner}
          className="relative origin-bottom"
        >
          {/* Footer columns */}
          <div className="relative z-[1] grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.35fr_.9fr_1fr_1.25fr] md:gap-[clamp(28px,4vw,64px)]">

            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <img
                src="/logo.png"
                alt="RSV Infotech Pte. Ltd"
                className="block h-[34px] xs:h-[38px] md:h-[45px] w-auto"
              />

              <p className="mt-[12px] max-w-[23em] text-[15px] leading-[1.6] text-[#5d6b80]">
                {footer.blurb}
              </p>

              <div className="mt-[26px] flex gap-2.5">
                {footer.social.map((s) => (
                  <Social key={s.label} {...s} />
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <nav aria-label={T("Quick links")}>
              <h4 className={heading}>
                {T("Quick links")}
              </h4>

              <ul className="flex flex-col gap-[13px] text-[15px] leading-[1.45]">
                {footer.quickLinks.map((l) => (
                  <li key={l.label}>
                    <UL href={l.href}>
                      {l.label}
                    </UL>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Services */}
            <nav aria-label={T("Our services")}>
              <h4 className={heading}>
                {T("Our services")}
              </h4>

              <ul className="flex flex-col gap-[13px] text-[15px] leading-[1.45]">
                {footer.services.map((s) => {
                  const label =
                    typeof s === "object" ? s.label : s;

                  const href =
                    typeof s === "object"
                      ? s.href
                      : "/services";

                  return (
                    <li key={label}>
                      <UL href={href}>
                        {label}
                      </UL>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Contact */}
            <div className="col-span-2 md:col-span-1">
              <h4 className={heading}>
                {T("Contact us")}
              </h4>

              <ul className="flex flex-col gap-[13px] text-[15px] leading-[1.45]">
                <ContactRow icon="pin">
                  <UL href={address.href}>
                    {address.lines.join(" ")}
                  </UL>
                </ContactRow>

                <ContactRow icon="phone">
                  <span>
                    {phone1.text} / {phone2.text}
                  </span>
                </ContactRow>
              </ul>
            </div>
          </div>

          {/* Giant RSV Infotech Wordmark */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-[1] mt-[clamp(44px,8vh,90px)]"
          >
            <svg
              ref={word}
              viewBox="0 0 1000 160"
              className="block h-auto w-full overflow-visible will-change-transform"
            >
              <defs>
                <linearGradient
                  id="ftGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#C93636"
                    stopOpacity="0.15"
                  />

                  <stop
                    offset="45%"
                    stopColor="#FF9500"
                    stopOpacity="0.15"
                  />

                  <stop
                    offset="100%"
                    stopColor="#2166B5"
                    stopOpacity="0.15"
                  />
                </linearGradient>
              </defs>

              <text
                ref={text}
                x="500"
                y="150"
                textAnchor="middle"
                fill="url(#ftGrad)"
                className={wordCls}
              >
                {footer.wordmark}
              </text>
            </svg>
          </div>

          {/* Responsive Copyright and Legal Links */}
          <div
            className="
              relative z-10
              mt-[10px]
              sm:mt-[20px]
              flex flex-col
              gap-3
              border-t border-ink/10
              pb-[26px] pt-[22px]
              text-[13px]
              leading-[1.6]
              text-[#5d6b80]
              md:flex-row
              md:items-center
              md:justify-between
              md:gap-6
            "
          >
            {/* Copyright */}
            <p className="min-w-0 whitespace-normal">
              © {new Date().getFullYear()}{" "}
              {T(`${footer.company}. All rights reserved.`)}
            </p>

            {/* Tagline and Legal Links */}
            <div
              className="
                flex flex-wrap
                items-center
                justify-start
                gap-x-4 gap-y-2
                md:justify-end
                md:gap-x-[22px]
              "
            >
              <span>{footer.tagline}</span>

              {footer.legal.map((l) => (
                <UL key={l.label} href={l.href}>
                  {l.label}
                </UL>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

/* Link with animated underline */
function UL({ href, children }) {
  return (
    <SmartLink
      href={href}
      className="
        bg-[linear-gradient(currentColor,currentColor)]
        bg-[length:0_1px]
        bg-[position:0_100%]
        bg-no-repeat
        pb-0.5
        transition-[background-size,color]
        duration-[400ms]
        ease-brand
        hover:bg-[length:100%_1px]
        hover:text-accent
        focus-visible:bg-[length:100%_1px]
        focus-visible:text-accent
      "
    >
      {children}
    </SmartLink>
  );
}

/* Icons */
const ICONS = {
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),

  phone: (
    <path d="M5 4h3.5l1.5 4-2 1.3a10 10 0 0 0 6.7 6.7l1.3-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" />
  ),

  mail: (
    <>
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2"
      />
      <path d="m4 7 8 6 8-6" />
    </>
  ),

  linkedin: (
    <path d="M6.5 9.5v8M6.5 6.5v.01M10.5 17.5v-8M10.5 13c0-2 1.2-3.5 3.2-3.5s3 1.3 3 3.6v4.4" />
  ),

  facebook: (
    <path d="M14.5 7.5h2V4.6c-.4-.1-1.5-.1-2.6-.1-2.6 0-4.1 1.6-4.1 4.4V11H7v3h2.8v6.5h3.3V14h2.7l.4-3h-3.1V9.2c0-1 .3-1.7 1.4-1.7Z" />
  ),
};

/* Contact Row */
function ContactRow({ icon, children }) {
  return (
    <li className="grid grid-cols-[20px_1fr] items-start gap-3">
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="
          mt-0.5
          h-[18px] w-[18px]
          fill-none stroke-accent
          [stroke-linecap:round]
          [stroke-linejoin:round]
          [stroke-width:1.6]
        "
      >
        {ICONS[icon]}
      </svg>

      {children}
    </li>
  );
}

/* Social button with animated blue background */
function Social({ label, href, icon }) {
  const defaultUrls = {
    linkedin: "https://www.linkedin.com/company/rsv-infotech",
    facebook: "https://www.facebook.com/rsvinfotechsg",
  };

  const targetHref =
    href && href !== "#"
      ? href
      : defaultUrls[icon] || "#";

  const svg =
    "relative h-[19px] w-[19px] fill-none [grid-area:1/1] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7] transition-transform duration-[450ms] ease-brand";

  return (
    <a
      href={targetHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={T(`RSV Infotech on ${label}`)}
      className="
        group relative grid
        h-11 w-11
        place-items-center
        overflow-hidden
        rounded-full
        bg-[#eef3fb]
        text-ink
        focus-visible:outline
        focus-visible:outline-2
        focus-visible:outline-offset-[3px]
        focus-visible:outline-dot
      "
    >
      <span
        className="
          absolute inset-0
          -translate-x-[101%]
          rounded-full
          bg-brand-blue
          transition-transform
          duration-500
          ease-brand
          group-hover:translate-x-0
          group-focus-visible:translate-x-0
        "
      />

      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`${svg} stroke-current group-hover:-translate-y-[160%] group-focus-visible:-translate-y-[160%]`}
      >
        {ICONS[icon]}
      </svg>

      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`${svg} translate-y-[160%] stroke-white group-hover:translate-y-0 group-focus-visible:translate-y-0`}
      >
        {ICONS[icon]}
      </svg>
    </a>
  );
}
