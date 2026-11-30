import { useEffect, useRef, useState } from "react";
import { languages } from "../data/content";
import { t as T, LANG } from "../i18n";

/* Language switcher in the nav (English / 中文 / Melayu / தமிழ்).
   Saves the choice in localStorage ('rsv-lang'), fires a window 'rsv:lang' event and reloads;
   i18n/index.js then renders the whole site in that language.
   Desktop: language name + chevron. Phones: globe + short code; once the nav CTA has slid in
   (`compact`), just the globe so everything fits. Keyboard: ↑/↓/Home/End, Esc, Tab closes. */
const KEY = "rsv-lang";
const readSaved = () => {
  try {
    return localStorage.getItem(KEY) || "en";
  } catch {
    return "en";
  }
};

export default function LanguageSwitcher({ compact = false }) {
  const [lang, setLang] = useState(readSaved);
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const btn = useRef(null);
  const items = useRef([]);
  const current = languages.find((l) => l.code === lang) || languages[0];

  // close on outside click
  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => !root.current?.contains(e.target) && setOpen(false);
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [open]);

  // focus the selected language when the menu opens
  useEffect(() => {
    if (open)
      items.current[languages.indexOf(current)]?.focus({ preventScroll: true });
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (code) => {
    setLang(code);
    try {
      localStorage.setItem(KEY, code);
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new CustomEvent("rsv:lang", { detail: code }));
    if (code !== LANG) return window.location.reload(); // re-render the site in the new language
    setOpen(false);
    btn.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (e) => {
    const k = items.current.indexOf(document.activeElement);
    const n = languages.length;
    if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      btn.current?.focus();
    } else if (
      (e.key === "ArrowDown" || e.key === "ArrowUp") &&
      !open &&
      document.activeElement === btn.current
    ) {
      e.preventDefault();
      setOpen(true);
    } else if (k > -1 && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      items.current[(k + (e.key === "ArrowDown" ? 1 : -1) + n) % n].focus();
    } else if (k > -1 && (e.key === "Home" || e.key === "End")) {
      e.preventDefault();
      items.current[e.key === "Home" ? 0 : n - 1].focus();
    } else if (k > -1 && e.key === "Tab") setOpen(false);
  };

  return (
    <div
      ref={root}
      onKeyDown={onKeyDown}
      className="relative z-30 ml-2 md:ml-0"
    >
      <button
        ref={btn}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="lang-menu"
        aria-label={`${T("Language:")} ${current.label}`}
        className="group relative inline-flex h-[42px] items-center whitespace-nowrap rounded-full border border-ink/[.10] bg-white pl-[18px] pr-[46px] text-[13.5px] font-medium tracking-[-.01em] text-ink transition-all duration-300 hover:border-ink/[.10] hover:bg-[#f0f5fc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dot md:text-[14px]"
      >
        <span>{current.label}</span>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 grid place-items-center overflow-hidden rounded-full bg-dot transition-all duration-[350ms] ease-brand motion-reduce:transition-none ${
            open
              ? "right-[5px] h-8 w-8 shadow-none"
              : "right-4 h-2.5 w-2.5 shadow-[0_0_10px_rgba(254,148,0,.7)] group-hover:right-[5px] group-hover:h-8 group-hover:w-8 group-hover:shadow-none"
          }`}
        >
          <svg
            viewBox="0 0 12 12"
            className={`h-3 w-3 transition duration-300 ease-brand motion-reduce:transition-none ${
              open
                ? "translate-y-0 opacity-100"
                : "-translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
            }`}
          >
            <path
              d="M2.5 4.5 6 8l3.5-3.5"
              fill="none"
              stroke="#0a2242"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      <ul
        id="lang-menu"
        role="menu"
        aria-label={T("Choose language")}
        className={`absolute right-0 top-[calc(100%+10px)] z-50 m-0 w-[182px] list-none rounded-[18px] bg-white p-1.5 shadow-[0_26px_50px_-24px_rgba(10,34,66,.42),0_0_0_1px_rgba(12,38,72,.06)] transition-all duration-300 ease-brand motion-reduce:!transition-none origin-[90%_0] ${
          open
            ? "visible translate-y-0 scale-100 opacity-100 pointer-events-auto"
            : "invisible -translate-y-1.5 scale-[.98] opacity-0 pointer-events-none"
        }`}
      >
        {languages.map((l, i) => (
          <li
            key={l.code}
            role="none"
            style={{ transitionDelay: open ? `${0.04 + i * 0.04}s` : "0s" }}
            className={`transition-[opacity,transform] duration-300 ease-brand motion-reduce:transition-none ${open ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"}`}
          >
            <button
              ref={(el) => (items.current[i] = el)}
              type="button"
              role="menuitemradio"
              aria-checked={l.code === lang}
              lang={l.code}
              tabIndex={open ? 0 : -1}
              onClick={() => choose(l.code)}
              className="block w-full rounded-xl px-3.5 py-2.5 text-left text-[15px] font-medium text-ink-2 transition-colors duration-200 hover:bg-[#f3f6fb] hover:text-ink focus-visible:bg-[#f3f6fb] focus-visible:text-ink focus-visible:outline-none aria-[checked=true]:font-semibold aria-[checked=true]:text-accent"
            >
              {l.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
