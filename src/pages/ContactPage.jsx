import { useEffect, useRef, useState } from "react";
import BackLink from "../components/BackLink";
import RevealText from "../components/RevealText";
import ContactForm from "../components/ContactForm";
import { contact, contactPage } from "../data/content";
import { colors } from "../theme";
import { clamp } from "../lib/math";
import { t as T } from "../i18n";

/* /contact
   Left-aligned heading (letters reveal on load) over the home hero's soft blue glow.
   Left: consultation form card. Right: direct phone / email / hours, then a stylised map
   with the office card and a Google Maps "Get Directions" link.

   The form is components/ContactForm.jsx (shared with the consultation pop-up). */

const ICONS = {
  phone: (
    <path d="M5 4h3.5l1.5 4-2 1.3a10 10 0 0 0 6.7 6.7l1.3-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" />
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
};
const Icon = ({ name, className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={`h-5 w-5 flex-none fill-none stroke-accent [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7] ${className}`}
  >
    {ICONS[name]}
  </svg>
);

/* load-in rise, delayed per element */
const rise = (go, d) => ({
  className: `transition-[opacity,transform] duration-[900ms] ease-brand motion-reduce:!transition-none ${go ? "translate-y-0 opacity-100" : "translate-y-[26px] opacity-0"}`,
  style: { transitionDelay: `${d}s` },
});

export default function ContactPage() {
  const heading = useRef(null);
  const [go, setGo] = useState(false);
  const [formSent, setFormSent] = useState(false);

  // heading letters reveal over ~1.1s; everything else rises in
  useEffect(() => {
    let raf, t0;
    const step = (t) => {
      t0 ??= t;
      if (!go) setGo(true);
      const p = clamp((t - t0 - 150) / 1100);
      heading.current?.paint(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const phones = contact.details.find((d) => d.links)?.links ?? [];

  return (
    <main className="relative z-[1] bg-white">
      <section
        aria-labelledby="contact-heading"
        className="relative overflow-hidden px-gut pb-[clamp(90px,14vh,150px)] pt-[120px] md:pt-[clamp(130px,19vh,190px)]"
      >
        {/* the home hero's soft blue bowl, as a static glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-38vh] z-0 h-[92vh] w-[max(1500px,130vw)] -translate-x-1/2 rounded-b-[50%] bg-[radial-gradient(60%_72%_at_50%_38%,#9ec4f0_0%,rgba(158,196,240,.75)_34%,#dde7fa_62%,rgba(221,231,250,0)_82%)]"
        />
        <div className="relative z-[1] mb-7 md:absolute md:left-gut md:top-[clamp(110px,15vh,150px)] md:mb-0">
          <BackLink {...contactPage.back} />
        </div>
        <div className="relative">
          <div className="flex flex-col items-start text-left md:items-center md:text-center">
            <p
              {...rise(go, 0.05)}
              className={`${rise(go, 0.05).className} flex items-center gap-2.5 text-[clamp(13px,1vw,15px)] font-medium text-ink-2`}
            >
              <i className="h-2 w-2 rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.6)]" />
              {contactPage.eyebrow}
            </p>
            <div id="contact-heading">
              <RevealText
                ref={heading}
                as="h1"
                tokens={contactPage.headline}
                final={colors.ink}
                accent={colors.revealAccent}
                ghost="#ffffff"
                className="mt-[18px] max-w-[15em] text-[8.6vw] font-medium leading-[1.04] tracking-[-.04em] md:text-[clamp(32px,4vw,62px)]"
              />
            </div>
            <p
              style={rise(go, 0.5).style}
              className={`${rise(go, 0.5).className} mt-5 max-w-[38em] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-ink-2`}
            >
              {contactPage.sub}
            </p>
          </div>

          <div className="mt-[clamp(68px,7vh,92px)] grid grid-cols-1 items-start gap-12 md:grid-cols-2 md:items-stretch md:gap-[clamp(28px,4vw,64px)]">
            <div
              id="consultation"
              style={rise(go, 0.35).style}
              className={`${rise(go, 0.35).className} h-full`}
            >
              <div
                className={`h-full rounded-[22px] bg-[#f3f6fb] p-[clamp(24px,2.6vw,40px)] ${
                  formSent ? "flex flex-col justify-center" : ""
                }`}
              >
                {!formSent && (
                  <h2 className="text-[clamp(22px,1.9vw,30px)] font-medium leading-[1.15] tracking-[-.03em] text-ink">
                    {contactPage.form.title}
                  </h2>
                )}
                <ContactForm
                  layout="page"
                  source="contact_page"
                  idPrefix="ct-"
                  onStatusChange={(st) => setFormSent(st === "sent")}
                  className={formSent ? "" : "mt-[clamp(22px,3vh,30px)]"}
                />
              </div>
            </div>

            <div className="flex h-full flex-col">
              <h2
                style={rise(go, 0.4).style}
                className={`${rise(go, 0.4).className} flex-none text-[clamp(22px,1.9vw,30px)] font-medium leading-[1.15] tracking-[-.03em] text-ink`}
              >
                {contactPage.direct.title}
              </h2>
              <ul className="mt-5 grid flex-none list-none gap-3.5 p-0">
                {[
                  ...phones.map((ph) => ({
                    icon: "phone",
                    text: ph.text,
                  })),
                  
                  { icon: "clock", text: contactPage.direct.hours },
                ].map((r, k) => (
                  <li
                    key={r.text}
                    style={rise(go, 0.45 + k * 0.08).style}
                    className={rise(go, 0.45 + k * 0.08).className}
                  >
                    {r.href ? (
                      <a
                        href={r.href}
                        className="inline-flex items-center gap-3 text-[clamp(15px,1.1vw,17px)] text-ink transition-colors hover:text-accent"
                      >
                        <Icon name={r.icon} />
                        {r.text}
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-3 text-[clamp(15px,1.1vw,17px)] text-ink">
                        <Icon name={r.icon} />
                        {r.text}
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              <div
                style={rise(go, 0.6).style}
                className={`${rise(go, 0.6).className} relative mt-[clamp(26px,4vh,36px)] min-h-[420px] flex-1 overflow-hidden rounded-[22px] bg-[#e9eff7]`}
              >
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.7492143035784!2d103.8963865!3d1.3264203!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31da172584e1c141%3A0x305ee06e7f26c745!2sRSV%20Infotech%20Pte.%20Ltd.!5e0!3m2!1sen!2sin!4v1795064961860!5m2!1sen!2sin"
                  title="RSV Infotech Pte. Ltd. Google Map"
                  className="absolute inset-0 h-full w-full border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
                {/* <div className="pointer-events-auto absolute bottom-5 left-1/2 w-[calc(100%-64px)] max-w-[600px] -translate-x-1/2 rounded-2xl bg-white p-4 md:p-5 shadow-[0_20px_40px_-25px_rgba(10,34,66,.4)]">
                  <h3 className="text-[clamp(18px,1.4vw,21px)] font-medium tracking-[-.025em] text-ink">
                    {contactPage.office.title}
                  </h3>
                  <address className="mt-2 flex gap-2 text-[14px] md:text-[16px] not-italic leading-[1.4] text-ink-2">
                    <Icon name="pin" className="mt-0.5" />
                    <span>{contactPage.office.address}</span>
                  </address>
                </div> */}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
