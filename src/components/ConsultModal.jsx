import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import ContactForm from "./ContactForm";
import { consultModal } from "../data/content";
import { t as T } from "../i18n";

/* "Free IT consultation" pop-up with the contact form.
   Wrap the app in <ConsultProvider>; any CTA calls `const consult = useConsult()` and passes
   `onClick={consult}` — the link keeps its href (/contact), so modifier-clicks and no-JS still work.
   Desktop: centred dialog that grows out of the pressed button. Phones: bottom sheet.
   Esc, the backdrop and the close button close it; focus stays inside and returns to the button. */

const ConsultContext = createContext(() => {});
export const useConsult = () => useContext(ConsultContext);

export function ConsultProvider({ children }) {
  const [state, setState] = useState({
    mounted: false,
    open: false,
    origin: null,
    key: 0,
  });
  const opener = useRef(null);

  const consult = useCallback((e) => {
    if (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let "open in new tab" through
      e.preventDefault();
      opener.current = e.currentTarget;
    }
    setState((s) => ({
      mounted: true,
      open: false,
      origin: e?.clientX ? { x: e.clientX, y: e.clientY } : null,
      key: s.open ? s.key : s.key + 1,
    }));
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setState((s) => ({ ...s, open: true }))),
    );
  }, []);

  const close = useCallback(() => {
    setState((s) => ({ ...s, open: false }));
    setTimeout(() => {
      setState((s) => (s.open ? s : { ...s, mounted: false }));
      opener.current?.focus({ preventScroll: true });
    }, 420);
  }, []);

  return (
    <ConsultContext.Provider value={consult}>
      {children}
      {state.mounted &&
        createPortal(
          <Dialog
            key={state.key}
            open={state.open}
            origin={state.origin}
            onClose={close}
          />,
          document.body,
        )}
    </ConsultContext.Provider>
  );
}

function Dialog({ open, origin, onClose }) {
  const dlg = useRef(null);
  const [tfOrigin, setTfOrigin] = useState("50% 50%");
  const [formSent, setFormSent] = useState(false);

  // grow out of the pressed button (desktop)
  useEffect(() => {
    if (!origin || innerWidth <= 640 || !dlg.current) return;
    const r = dlg.current.getBoundingClientRect();
    setTfOrigin(`${origin.x - r.left}px ${origin.y - r.top}px`);
  }, [origin]);

  // lock page scroll while open
  useEffect(() => {
    const html = document.documentElement;
    const sw = innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    if (sw) document.body.style.paddingRight = `${sw}px`;
    return () => {
      html.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, []);

  // Esc closes; Tab stays inside the dialog
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab" && dlg.current) {
        const f = [
          ...dlg.current.querySelectorAll(
            "a[href],button:not([disabled]),input,textarea",
          ),
        ].filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const m = consultModal;
  return (
    <div className="fixed inset-0 z-[200] grid place-items-end justify-items-center p-0 sm:place-items-center sm:p-6">
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 bg-[rgba(10,34,66,.5)] backdrop-blur-[6px] transition-opacity duration-[400ms] ease-brand ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={dlg}
        role="dialog"
        aria-modal="true"
        aria-labelledby="consult-title"
        aria-describedby="consult-sub"
        style={{ transformOrigin: tfOrigin }}
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_50px_100px_-40px_rgba(10,34,66,.6)] transition-transform duration-[550ms] ease-brand motion-reduce:transition-none sm:max-h-[calc(100dvh-48px)] sm:w-[min(100%,620px)] sm:rounded-[26px] sm:[transition:opacity_.3s_cubic-bezier(.22,.7,.2,1),transform_.6s_cubic-bezier(.34,1.25,.64,1)] ${
          open
            ? "translate-y-0 sm:scale-100 sm:opacity-100"
            : "translate-y-full sm:translate-y-[26px] sm:scale-[.95] sm:opacity-0"
        }`}
      >
        {/* soft blue glow, as on the page heroes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-180px] h-[300px] w-[760px] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(158,196,240,.55),rgba(221,231,250,.35)_55%,rgba(221,231,250,0)_75%)]"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label={T("Close")}
          className="group absolute right-3 top-3 z-[10] grid h-10 w-10 place-items-center rounded-full bg-white shadow-[0_6px_18px_-10px_rgba(12,38,72,.45),inset_0_0_0_1px_rgba(12,38,72,.08)] outline-none transition-[background,transform] duration-300 ease-brand hover:rotate-90 hover:bg-ink focus-visible:rotate-90 focus-visible:bg-ink sm:right-4 sm:top-4"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-4 w-4 fill-none stroke-ink transition-[stroke] duration-300 [stroke-linecap:round] [stroke-width:2] group-hover:stroke-white group-focus-visible:stroke-white"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        {/* Scrollable content with custom scrollbar neatly inside the popup card */}
        <div className="custom-scrollbar my-2 mr-1.5 overflow-y-auto overflow-x-hidden overscroll-contain px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-7 sm:my-3 sm:mr-2.5 sm:px-[clamp(26px,3vw,40px)] sm:pb-[clamp(26px,3vw,40px)] sm:pt-8">
          <span
            aria-hidden="true"
            className="relative mx-auto -mt-3.5 mb-3.5 block h-1 w-[42px] rounded bg-ink/[.18] sm:hidden"
          />
          <div className="relative">
            {!formSent && (
              <>
                <p className="flex items-center gap-2.5 text-[14px] font-medium text-ink-2">
                  <i className="h-2 w-2 rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.6)]" />
                  {m.eyebrow}
                </p>
                <h2
                  id="consult-title"
                  className="mt-3.5 pr-11 text-[clamp(26px,2.6vw,36px)] font-medium leading-[1.08] tracking-[-.035em] text-ink"
                >
                  {m.title}
                </h2>
                <p
                  id="consult-sub"
                  className="mt-2.5 text-[15px] leading-[1.55] text-ink-2"
                >
                  {m.sub}
                </p>
              </>
            )}
            <ContactForm
              layout="modal"
              source="consultation_popup"
              idPrefix="cm-"
              onClose={onClose}
              autoFocus
              onStatusChange={(st) => setFormSent(st === "sent")}
              className={formSent ? "" : "mt-6"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
