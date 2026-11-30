import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Button from "./Button";
import { nav } from "../data/content";
import { useNavCtaOn } from "../lib/navStore";
import { useLocation } from "react-router-dom";
import SmartLink from "./SmartLink";
import { useConsult } from "./ConsultModal";
import LanguageSwitcher from "./LanguageSwitcher";
import { t as T } from "../i18n";

/* Floating white pill navbar. The CTA is hidden at first; once the About
   statement is ~40% revealed it pops in as a dot, becomes a circle, then
   stretches left into the full pill. */
export default function Nav() {
  const { pathname } = useLocation();
  const home = pathname === "/";
  // on the home page the CTA pops in during the About reveal; elsewhere it's always shown
  const on = useNavCtaOn() || !home;
  const btnRef = useRef(null);
  const consult = useConsult();
  const [ctaW, setCtaW] = useState(240);
  const activeHref = pathname;
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // Lock page scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // the wrapper animates to the button's natural width, so any label length works
  useLayoutEffect(() => {
    const measure = () => btnRef.current && setCtaW(btnRef.current.offsetWidth);
    measure();
    addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => removeEventListener("resize", measure);
  }, []);

  return (
    <>
      <header className="fixed inset-x-gut top-3 z-50 flex h-[54px] -translate-y-2 animate-navin items-center rounded-full bg-white pl-[18px] pr-2.5 opacity-0 shadow-[0_1px_0_rgba(12,38,72,.04),0_10px_30px_-18px_rgba(12,38,72,.28)] md:top-5 md:h-[62px] md:pl-6">
        <SmartLink
          href="/"
          aria-label="RSV Infotech home"
          className="flex items-center"
        >
          <img
            src="/logo.png"
            alt="RSV Infotech Pte. Ltd"
            className="block h-[30px] w-auto xs:h-[34px] md:h-[40px]"
          />
        </SmartLink>

        {/* Centered Desktop Navigation Links (>= 1200px) */}
        <nav
          className="nav-desktop-only absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-[31px]"
          aria-label="Main"
        >
          {nav.links.map((l) => {
            const isActive = activeHref === l.href;
            return (
              <SmartLink
                key={l.label}
                href={l.href}
                aria-current={isActive ? "page" : undefined}
                className={`group relative inline-flex flex-col items-center pb-1 pt-1 text-[14px] tracking-[-.005em] transition-colors duration-200 ${
                  isActive
                    ? "font-semibold text-accent opacity-100"
                    : "font-medium text-ink opacity-[.92] hover:text-accent hover:opacity-100"
                }`}
              >
                <span>{l.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 right-0 h-[1.3px] rounded-full bg-accent transition-all duration-300 ease-brand ${
                    isActive
                      ? "scale-x-100 opacity-100"
                      : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-40"
                  }`}
                />
              </SmartLink>
            );
          })}
        </nav>

        {/* Desktop Right Side: Language Switcher + Consultation CTA (>= 1200px) */}
        <div className="nav-desktop-only ml-auto hidden items-center">
          <LanguageSwitcher compact={on} />
          <div
            style={on ? { width: ctaW } : undefined}
            className={`flex h-[42px] origin-right justify-end overflow-hidden rounded-full [transition:transform_.35s_var(--ease),width_.65s_var(--ease)_.22s,margin_.35s_var(--ease)] ${
              on ? "ml-2 scale-100 md:ml-2.5" : "-ml-[42px] w-[42px] scale-0"
            }`}
          >
            <Button
              ref={btnRef}
              href={nav.cta.href}
              onClick={consult}
              aria-haspopup="dialog"
              size="nav"
              className="flex-none"
              tabIndex={on ? 0 : -1}
            >
              <span
                className={`transition-opacity delay-[450ms] duration-[400ms] ${on ? "opacity-100" : "opacity-0"}`}
              >
                <span className="hidden xs:inline">{nav.cta.label}</span>
                <span className="xs:hidden">{nav.cta.short}</span>
              </span>
            </Button>
          </div>
        </div>

        {/* Hamburger Button (< 1200px / on zoom) */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? T("Close menu") : T("Open menu")}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          className="nav-mobile-only ml-auto flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/[.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dot"
        >
          <span className="sr-only">
            {mobileOpen ? T("Close menu") : T("Open menu")}
          </span>
          <div
            className="relative flex h-3.5 w-[18px] flex-col justify-between"
            aria-hidden="true"
          >
            <span
              className={`h-[1.8px] w-full rounded-full bg-ink transition-all duration-300 ease-brand motion-reduce:transition-none ${
                mobileOpen ? "translate-y-[6px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[1.8px] w-full rounded-full bg-ink transition-all duration-300 ease-brand motion-reduce:transition-none ${
                mobileOpen ? "scale-x-0 opacity-0" : ""
              }`}
            />
            <span
              className={`h-[1.8px] w-full rounded-full bg-ink transition-all duration-300 ease-brand motion-reduce:transition-none ${
                mobileOpen ? "-translate-y-[6px] -rotate-45" : ""
              }`}
            />
          </div>
        </button>
      </header>

      {/* Mobile Navigation Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`nav-mobile-backdrop fixed inset-0 z-40 bg-[rgba(10,34,66,.25)] backdrop-blur-[3px] transition-opacity duration-300 ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Mobile Navigation Menu Panel */}
      <div
        id="mobile-nav-menu"
        role="dialog"
        aria-modal="true"
        aria-label={T("Main Navigation")}
        className={`nav-mobile-drawer fixed inset-x-gut top-[66px] md:top-[76px] z-50 flex flex-col rounded-[26px] bg-white p-5 shadow-[0_20px_50px_-15px_rgba(10,34,66,.25),0_0_0_1px_rgba(12,38,72,.06)] transition-all duration-300 ease-brand motion-reduce:transition-none sm:left-auto sm:right-gut sm:w-[360px] ${
          mobileOpen
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-2 scale-[0.98] opacity-0 pointer-events-none"
        }`}
      >
        <nav className="flex flex-col gap-1" aria-label="Mobile">
          {nav.links.map((l) => {
            const isActive = activeHref === l.href;
            return (
              <SmartLink
                key={l.label}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-[16px] transition-colors ${
                  isActive
                    ? "bg-accent/[.07] font-semibold text-accent"
                    : "font-medium text-ink/90 hover:bg-ink/[.04] hover:text-ink"
                }`}
              >
                <span>{l.label}</span>
                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                )}
              </SmartLink>
            );
          })}
        </nav>

        <div className="my-3 h-px w-full bg-ink/[.08]" />

        <div className="relative z-30 flex items-center justify-between px-2 py-1">
          <span className="text-[14px] font-medium text-ink-2">
            {T("Language")}
          </span>
          <LanguageSwitcher compact={false} />
        </div>

        <div className="relative z-10 mt-3">
          <Button
            href={nav.cta.href}
            onClick={(e) => {
              setMobileOpen(false);
              consult(e);
            }}
            aria-haspopup="dialog"
            size="md"
            className="w-full justify-center"
          >
            <span>{nav.cta.label}</span>
          </Button>
        </div>
      </div>
    </>
  );
}
