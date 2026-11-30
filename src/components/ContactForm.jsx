import { useEffect, useRef, useState } from "react";
import { contact, contactPage } from "../data/content";
import { t as T, LANG } from "../i18n";
import { executeRecaptcha, loadRecaptchaScript } from "../lib/recaptcha";
import InternationalPhoneInput from "./InternationalPhoneInput";

/* Consultation form, used on /contact and in the pop-up (ConsultModal).
   Validates in the browser, then submits to POST /api/contact/submit.
   Handles:
   - Server-side email notifications (admin enquiry + customer confirmation)
   - Loading indicator with disabled button ("Sending...")
   - Distinct, production-ready success states for modal vs contact page
   - Spam protection with hidden honeypot
   - Clear error messages with preserved inputs on failure */

const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || "/api/contact/submit";

const FIELD_KEYS = ["name", "email", "phone", "message"];

const RULES = {
  name: (v) => Boolean((v || "").trim()) || "Please enter your name.",
  email: (v) => {
    const val = (v || "").trim();
    if (!val) return "Please enter your email address.";
    const emailRegex =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    return emailRegex.test(val) || "Please enter a valid email address.";
  },
  phone: (v, meta) => {
    const val = (v || "").trim();
    if (!val) return true;
    if (meta && typeof meta.isValid === "boolean") {
      return (
        meta.isValid || "Please enter a valid phone number, or leave it blank."
      );
    }
    return true;
  },
  message: (v) => Boolean((v || "").trim()) || "Please enter your message.",
};

const Arrow = ({ size = "h-4 w-4" }) => (
  <svg
    viewBox="0 0 12 12"
    className={`${size} -translate-x-1 opacity-0 transition duration-300 delay-[50ms] ease-brand group-hover:translate-x-0 group-hover:opacity-100`}
  >
    <path
      d="M4.5 2.5 8 6l-3.5 3.5"
      fill="none"
      stroke="#0c2648"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function ContactForm({
  layout = "page",
  source,
  idPrefix = "",
  onClose,
  autoFocus = false,
  className = "",
  onStatusChange,
}) {
  const f = contactPage.form;
  const modal = layout === "modal";
  const effectiveSource =
    source || (modal ? "consultation_popup" : "contact_page");

  // Guarantee canonical, language-independent field IDs
  const formFields = f.fields.map((field, idx) => ({
    ...field,
    id: FIELD_KEYS[idx] || field.id,
  }));

  const empty = { name: "", email: "", phone: "", message: "" };
  const initialPhoneMeta = {
    raw: "",
    e164: "",
    isValid: true,
    country: "SG",
    callingCode: "+65",
  };

  const [values, setValues] = useState(empty);
  const [phoneMeta, setPhoneMeta] = useState(initialPhoneMeta);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState({});
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | error | sent
  const [errorMessage, setErrorMessage] = useState("");
  const inputs = useRef({});
  const doneRef = useRef(null);
  const phone = contact.details.find((d) => d.links)?.links[0];

  const updateStatus = (next) => {
    setStatus(next);
    onStatusChange?.(next);
  };

  const check = (id, v = values[id], meta = phoneMeta) => {
    const ruleFn = RULES[id];
    if (!ruleFn) return true;
    const r0 = ruleFn(v, meta);
    const r = r0 === true ? true : T(r0);
    setErrors((e) => ({ ...e, [id]: r === true ? "" : r }));
    return r === true;
  };

  const handlePhoneChange = (meta) => {
    setPhoneMeta(meta);
    setValues((s) => ({ ...s, phone: meta.raw }));
    if (tried || errors.phone) {
      const r0 = RULES.phone(meta.raw, meta);
      const r = r0 === true ? true : T(r0);
      setErrors((e) => ({ ...e, phone: r === true ? "" : r }));
    }
  };

  const handlePhoneBlur = () => {
    if (tried || values.phone) {
      check("phone", values.phone, phoneMeta);
    }
  };

  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  // Load Google reCAPTCHA v3 script on form mount
  useEffect(() => {
    loadRecaptchaScript().catch(() => {});
  }, []);

  useEffect(() => {
    if (autoFocus) {
      setTimeout(() => inputs.current.name?.focus({ preventScroll: true }), 60);
    }
  }, [autoFocus]);

  const recaptchaAction =
    effectiveSource === "consultation_popup"
      ? "consultation_popup_submit"
      : "contact_page_submit";

  const submit = async (e) => {
    e.preventDefault();
    setTried(true);
    setErrorMessage("");

    // Client-side validation check
    const bad = formFields
      .map((x) => x.id)
      .filter((id) => !check(id, values[id], phoneMeta));
    if (bad.length) return inputs.current[bad[0]]?.focus();

    updateStatus("sending");

    // Generate fresh Google reCAPTCHA v3 token immediately before submission
    let recaptchaToken = "";
    try {
      recaptchaToken = (await executeRecaptcha(recaptchaAction)) || "";
    } catch (captchaErr) {
      console.error("[reCAPTCHA error]", captchaErr);
      updateStatus("error");
      setErrorMessage(
        T("Unable to send your message. Please try again.")
      );
      return;
    }

    const data = {
      name: (values.name || "").trim(),
      email: (values.email || "").trim(),
      phone: (phoneMeta.e164 || (values.phone || "")).trim(),
      message: (values.message || "").trim(),
      source: effectiveSource,
      locale: LANG || "en",
      recaptchaToken,
      recaptchaAction,
      _hp: honeypot.trim(),
    };

    try {
      const r = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      });

      const json = await r.json().catch(() => ({}));

      if (!r.ok || !json.success) {
        throw new Error(
          json.error ||
            T("Unable to send your message. Please try again."),
        );
      }

      setValues(empty);
      setPhoneMeta(initialPhoneMeta);
      setHoneypot("");
      updateStatus("sent");
    } catch (err) {
      updateStatus("error");
      setErrorMessage(
        T("Unable to send your message. Please try again."),
      );
    }
  };

  const fieldCls = (bad) =>
    `mt-2 block w-full appearance-none rounded-xl border px-4 text-[16px] text-ink transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-[#8a95a8] focus:bg-white focus:outline-none md:text-[15px] ${
      modal ? "bg-[#f7f9fc]" : "bg-white"
    } ${
      bad
        ? "border-[#c0392b] focus:shadow-[0_0_0_4px_rgba(192,57,43,.14)]"
        : "border-ink/[.14] hover:border-ink/[.28] focus:border-accent focus:shadow-[0_0_0_4px_rgba(27,88,168,.14)]"
    }`;

  /* Success UI: Separate layout for Popup Modal vs Contact Page */
  if (status === "sent") {
    if (modal) {
      // Consultation Popup Success State - Centered content without previous modal header
      return (
        <div
          ref={doneRef}
          tabIndex={-1}
          aria-live="polite"
          className={`animate-[rise-in_.6s_cubic-bezier(.22,.7,.2,1)_both] flex flex-col items-center justify-center py-6 text-center outline-none sm:py-10 ${className}`}
        >
          {/* Green circular checkmark */}
          <span className="grid h-[56px] w-[56px] place-items-center rounded-full bg-[#10b981]/15 text-[#10b981] shadow-[0_0_0_6px_rgba(16,185,129,.1)]">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-7 w-7 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.5]"
            >
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </span>

          <h3 className="mt-5 text-center text-[clamp(22px,2.2vw,28px)] font-medium tracking-[-.03em] text-ink">
            {T("Message Sent Successfully!")}
          </h3>

          <p className="mt-3 max-w-[34em] text-center text-[15px] leading-[1.6] text-ink-2">
            {T(
              "Your message has been sent successfully. Our team will get back to you soon.",
            )}
          </p>

          <button
            type="button"
            onClick={onClose}
            className="group relative mt-6 inline-flex h-[46px] items-center whitespace-nowrap rounded-full bg-ink pl-6 pr-12 text-[14px] font-medium text-white transition-all duration-300 hover:bg-[#102a4e]"
          >
            {T("Done")}
            <span className="absolute right-4 top-1/2 -mt-[5px] grid h-2.5 w-2.5 place-items-center rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.7)] transition-[width,height,margin,right] duration-[450ms] ease-brand group-hover:right-[5px] group-hover:-mt-4 group-hover:h-8 group-hover:w-8">
              <Arrow size="h-3 w-3" />
            </span>
          </button>
        </div>
      );
    }

    // Contact Page In-Place Success Card - Centered content
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        aria-live="polite"
        className={`animate-[rise-in_.6s_cubic-bezier(.22,.7,.2,1)_both] flex flex-col items-center justify-center py-6 text-center outline-none sm:py-10 ${className}`}
      >
        {/* Green circular checkmark */}
        <span className="grid h-[56px] w-[56px] place-items-center rounded-full bg-[#10b981]/15 text-[#10b981] shadow-[0_0_0_6px_rgba(16,185,129,.1)]">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-7 w-7 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.5]"
          >
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>

        <h3 className="mt-5 text-center text-[clamp(22px,2.2vw,28px)] font-medium tracking-[-.03em] text-ink">
          {T("Message Sent Successfully!")}
        </h3>

        <p className="mt-3 max-w-[34em] text-center text-[15px] leading-[1.6] text-ink-2">
          {T(
            "Your message has been sent successfully. Our team will get back to you soon.",
          )}
        </p>

        <button
          type="button"
          onClick={() => {
            setValues(empty);
            setPhoneMeta(initialPhoneMeta);
            setErrors({});
            setTried(false);
            setErrorMessage("");
            updateStatus("idle");
          }}
          className="group relative mt-6 inline-flex h-[46px] items-center whitespace-nowrap rounded-full bg-ink pl-6 pr-12 text-[14px] font-medium text-white transition-all duration-300 hover:bg-[#102a4e]"
        >
          {T("Send Another Message")}
          <span className="absolute right-4 top-1/2 -mt-[5px] grid h-2.5 w-2.5 place-items-center rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.7)] transition-[width,height,margin,right] duration-[450ms] ease-brand group-hover:right-[5px] group-hover:-mt-4 group-hover:h-8 group-hover:w-8">
            <Arrow size="h-3 w-3" />
          </span>
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className={`grid gap-4 ${modal ? "md:grid-cols-2" : "gap-[18px]"} ${className}`}
    >
      {/* Hidden honeypot field to quietly catch bots */}
      <input
        type="text"
        name="_hp"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        style={{ display: "none" }}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      {formFields.map((x) => {
        const bad = !!errors[x.id];
        const id = `${idPrefix}${x.id}`;
        const half = modal && (x.id === "name" || x.id === "email");
        const common = {
          id,
          name: x.id,
          ref: (el) => (inputs.current[x.id] = el),
          value: values[x.id] || "",
          placeholder: x.placeholder,
          required: !x.optional,
          "aria-invalid": bad,
          "aria-describedby": `${id}-error`,
          onChange: (e) => {
            const v = e.target.value;
            setValues((s) => ({ ...s, [x.id]: v }));
            if (bad) check(x.id, v);
          },
          onBlur: (e) =>
            (tried || e.target.value) && check(x.id, e.target.value),
        };
        return (
          <div key={x.id} className={half ? "" : "md:col-span-2"}>
            <label
              htmlFor={id}
              className="block text-[14px] font-medium text-ink"
            >
              {x.label}
              {!x.optional ? (
                <span
                  className="ml-1 font-bold text-[#b42318]"
                  aria-hidden="true"
                >
                  *
                </span>
              ) : (
                <span className="font-normal text-[#8a95a8]">
                  {" "}
                  {T("(Optional)")}
                </span>
              )}
            </label>
            {x.id === "phone" ? (
              <div className="mt-2">
                <InternationalPhoneInput
                  id={id}
                  name={x.id}
                  value={values.phone}
                  onChange={handlePhoneChange}
                  onBlur={handlePhoneBlur}
                  error={bad}
                  modal={modal}
                  disabled={status === "sending"}
                  defaultCountry="SG"
                  inputRef={(el) => (inputs.current[x.id] = el)}
                />
              </div>
            ) : x.type === "textarea" ? (
              <textarea
                {...common}
                rows={modal ? 4 : 5}
                className={`${fieldCls(bad)} resize-y py-3.5 leading-[1.5] ${modal ? "min-h-[120px]" : "min-h-[140px]"}`}
              />
            ) : (
              <input
                {...common}
                type={x.type}
                autoComplete={x.autoComplete}
                className={`${fieldCls(bad)} ${modal ? "h-[50px]" : "h-[52px]"}`}
              />
            )}
            <p
              id={`${id}-error`}
              aria-live="polite"
              className="mt-1.5 text-[13px] text-[#b42318] empty:hidden"
            >
              {errors[x.id]}
            </p>
          </div>
        );
      })}

      {status === "error" && (
        <div
          role="alert"
          className="rounded-xl border border-[#fecdca] bg-[#fef3f2] p-4 text-[14px] leading-[1.5] text-[#b42318] md:col-span-2"
        >
          <div className="flex items-start gap-2.5">
            <svg
              className="mt-0.5 h-4 w-4 flex-none fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2]"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>
              <p className="font-medium">
                {errorMessage ||
                  T(
                    "Unable to send your message. Please try again.",
                  )}
              </p>
              <p className="mt-1 text-[13px] text-[#7a271a]">
                {T("Or contact us directly at")}{" "}
                <a
                  className="font-semibold underline"
                  href={`mailto:${contact.email}`}
                >
                  {contact.email}
                </a>
              </p>
            </div>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="group relative mt-1 inline-flex h-[62px] w-full items-center justify-center whitespace-nowrap rounded-full bg-ink pl-7 pr-[62px] text-[17px] font-medium tracking-[-.01em] text-white disabled:cursor-not-allowed disabled:opacity-75 md:col-span-2"
      >
        {status === "sending" ? (
          <span className="inline-flex items-center gap-2.5">
            <svg
              className="h-5 w-5 animate-spin text-white"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
            <span>{T("Sending...")}</span>
          </span>
        ) : (
          f.submit
        )}
        <span
          aria-hidden="true"
          className="absolute right-6 top-1/2 -mt-[7px] grid h-3.5 w-3.5 place-items-center rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.7)] transition-[width,height,margin,right,box-shadow] duration-[450ms] ease-brand group-hover:right-[7px] group-hover:-mt-6 group-hover:h-12 group-hover:w-12 group-hover:shadow-none"
        >
          <Arrow />
        </span>
      </button>

      {modal ? (
        <p className="flex flex-wrap justify-between gap-x-3.5 gap-y-1.5 border-t border-ink/10 pt-4 text-[13px] leading-[1.5] text-[#6b778a] md:col-span-2">
          <span>
            {T("Protected by Google reCAPTCHA v3.")}{" "}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="underline transition-colors hover:text-ink"
            >
              {T("Privacy")}
            </a>{" "}
            &amp;{" "}
            <a
              href="https://policies.google.com/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="underline transition-colors hover:text-ink"
            >
              {T("Terms")}
            </a>
            .
          </span>
          <span>
            {T("Prefer to talk?")}{" "}
            <span className="font-medium text-ink">{phone?.text}</span>
          </span>
        </p>
      ) : (
        <p className="text-[13px] leading-[1.5] text-[#6b778a]">
          {T("Protected by Google reCAPTCHA v3.")}{" "}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="underline transition-colors hover:text-ink"
          >
            {T("Privacy")}
          </a>{" "}
          &amp;{" "}
          <a
            href="https://policies.google.com/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="underline transition-colors hover:text-ink"
          >
            {T("Terms")}
          </a>
          .
        </p>
      )}
    </form>
  );
}
