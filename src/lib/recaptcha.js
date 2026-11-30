/* Google reCAPTCHA v3 Client Utility
   Official docs: https://developers.google.com/recaptcha/docs/v3
   - Invisible to visitors (no checkbox, no challenges)
   - Executes on submit to generate a fresh token per attempt
   - Supported actions: consultation_popup_submit, contact_page_submit */

const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || "";

let scriptPromise = null;

/**
 * Dynamically loads the official Google reCAPTCHA v3 script once.
 */
export function loadRecaptchaScript() {
  if (!SITE_KEY) {
    return Promise.resolve(null);
  }

  if (typeof window === "undefined") {
    return Promise.resolve(null);
  }

  if (window.grecaptcha && typeof window.grecaptcha.execute === "function") {
    return Promise.resolve(window.grecaptcha);
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise((resolve, reject) => {
    // Check if script tag is already in head
    const existing = document.querySelector(
      'script[src*="google.com/recaptcha/api.js"]'
    );
    if (existing) {
      if (window.grecaptcha && typeof window.grecaptcha.ready === "function") {
        window.grecaptcha.ready(() => resolve(window.grecaptcha));
      } else {
        existing.addEventListener("load", () => {
          if (
            window.grecaptcha &&
            typeof window.grecaptcha.ready === "function"
          ) {
            window.grecaptcha.ready(() => resolve(window.grecaptcha));
          } else {
            resolve(window.grecaptcha || null);
          }
        });
        existing.addEventListener("error", () => {
          scriptPromise = null;
          reject(new Error("Failed to load Google reCAPTCHA script."));
        });
      }
      return;
    }

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(SITE_KEY)}`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.grecaptcha && typeof window.grecaptcha.ready === "function") {
        window.grecaptcha.ready(() => resolve(window.grecaptcha));
      } else {
        resolve(window.grecaptcha || null);
      }
    };
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Failed to load Google reCAPTCHA script."));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

/**
 * Executes Google reCAPTCHA v3 and generates a fresh token for the given action.
 * @param {string} action - 'consultation_popup_submit' | 'contact_page_submit'
 * @returns {Promise<string|null>} Fresh reCAPTCHA token or null if not configured
 */
export async function executeRecaptcha(action) {
  if (!SITE_KEY) {
    console.warn(
      "[reCAPTCHA] VITE_RECAPTCHA_SITE_KEY is not configured. Submitting without token."
    );
    return null;
  }

  try {
    await loadRecaptchaScript();
  } catch (err) {
    console.error("[reCAPTCHA] Script load failed:", err);
    throw new Error("We couldn't verify your request. Please try again.");
  }

  if (!window.grecaptcha || typeof window.grecaptcha.execute !== "function") {
    throw new Error("We couldn't verify your request. Please try again.");
  }

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("We couldn't verify your request. Please try again."));
    }, 10000);

    window.grecaptcha.ready(() => {
      window.grecaptcha
        .execute(SITE_KEY, { action })
        .then((token) => {
          clearTimeout(timeout);
          resolve(token);
        })
        .catch((err) => {
          clearTimeout(timeout);
          console.error("[reCAPTCHA] Execute error:", err);
          reject(new Error("We couldn't verify your request. Please try again."));
        });
    });
  });
}

export function isRecaptchaConfigured() {
  return Boolean(SITE_KEY && SITE_KEY.trim().length > 0);
}
