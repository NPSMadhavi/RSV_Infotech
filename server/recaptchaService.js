import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });

const GOOGLE_VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';
const VERIFY_TIMEOUT_MS = 8000;

/**
 * Checks whether reCAPTCHA secret key configuration is available.
 */
export function checkRecaptchaConfig() {
  dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  const isConfigured = Boolean(secretKey && secretKey.trim().length > 0);
  return {
    ready: isConfigured,
    missing: isConfigured ? [] : ['RECAPTCHA_SECRET_KEY'],
  };
}

/**
 * Verifies a Google reCAPTCHA v3 token against Google's official siteverify endpoint.
 *
 * @param {Object} options
 * @param {string} options.token - The token received from grecaptcha.execute
 * @param {string} options.expectedAction - 'consultation_popup_submit' | 'contact_page_submit'
 * @param {string} [options.remoteIp] - Client IP address
 * @returns {Promise<{ success: boolean, score?: number, action?: string, hostname?: string, reason?: string, error?: string }>}
 */
export async function verifyRecaptchaToken({ token, expectedAction, remoteIp }) {
  dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });

  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  const minScore = parseFloat(process.env.RECAPTCHA_MIN_SCORE || '0.5');
  const allowedHostnamesRaw = process.env.RECAPTCHA_ALLOWED_HOSTNAMES || '';
  const allowedHostnames = allowedHostnamesRaw
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  // 1. Missing Token Check
  if (!token || typeof token !== 'string' || token.trim().length === 0) {
    console.warn('[RECAPTCHA REJECTED] Missing CAPTCHA token.');
    return {
      success: false,
      reason: 'missing_token',
      error: "We couldn't verify your request. Please try again.",
    };
  }

  // 2. Missing Configuration Check (Fail Closed)
  if (!secretKey) {
    console.error('[RECAPTCHA ERROR] RECAPTCHA_SECRET_KEY is not configured on the server.');
    return {
      success: false,
      reason: 'missing_config',
      error: 'CAPTCHA verification service is temporarily unavailable. Missing configuration: RECAPTCHA_SECRET_KEY.',
    };
  }

  // Support mock / development testing when RECAPTCHA_SECRET_KEY is explicitly 'mock'
  if (secretKey === 'mock') {
    if (token === 'invalid_token' || token === 'low_score_token') {
      console.warn(`[RECAPTCHA MOCK] Simulating failed verification for token: ${token}`);
      return {
        success: false,
        reason: token === 'low_score_token' ? 'low_score' : 'invalid_token',
        score: token === 'low_score_token' ? 0.1 : 0.0,
        error: "We couldn't verify your request. Please try again.",
      };
    }
    console.log(`[RECAPTCHA MOCK] Simulating successful verification for action: ${expectedAction}`);
    return {
      success: true,
      score: 0.9,
      action: expectedAction,
      hostname: 'localhost',
    };
  }

  // 3. Request Google siteverify endpoint
  const params = new URLSearchParams();
  params.append('secret', secretKey);
  params.append('response', token);
  if (remoteIp && remoteIp !== 'unknown') {
    params.append('remoteip', remoteIp);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), VERIFY_TIMEOUT_MS);

  let data;
  try {
    const response = await fetch(GOOGLE_VERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.error(`[RECAPTCHA ERROR] Google siteverify returned HTTP status ${response.status}`);
      return {
        success: false,
        reason: 'google_http_error',
        error: "We couldn't verify your request. Please try again.",
      };
    }

    data = await response.json();
    console.log('[RECAPTCHA GOOGLE RESPONSE]', {
      success: data.success,
      score: data.score,
      action: data.action,
      hostname: data.hostname,
      challenge_ts: data.challenge_ts,
      errorCodes: data['error-codes'] || null,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      console.error(`[RECAPTCHA TIMEOUT] Google siteverify timed out after ${VERIFY_TIMEOUT_MS}ms.`);
    } else {
      console.error('[RECAPTCHA ERROR] Failed to connect to Google siteverify:', err.message);
    }
    // Fail closed: Do NOT bypass CAPTCHA if Google service is unreachable or times out
    return {
      success: false,
      reason: 'google_unavailable',
      error: "We couldn't verify your request. Please try again.",
    };
  }

  // 4. Validate Google response success flag
  if (!data.success) {
    console.warn('[RECAPTCHA REJECTED] Google verification failed. Error codes:', data['error-codes']);
    return {
      success: false,
      reason: 'google_verification_failed',
      errorCodes: data['error-codes'],
      error: "We couldn't verify your request. Please try again.",
    };
  }

  // 5. Action check: Must match expected action
  if (expectedAction && data.action !== expectedAction) {
    console.warn(
      `[RECAPTCHA REJECTED] Action mismatch. Expected: "${expectedAction}", got: "${data.action}"`
    );
    return {
      success: false,
      reason: 'action_mismatch',
      actionGot: data.action,
      expectedAction,
      error: "We couldn't verify your request. Please try again.",
    };
  }

  // 6. Score check: Must meet or exceed configured threshold
  const score = typeof data.score === 'number' ? data.score : 0;
  if (score < minScore) {
    console.warn(`[RECAPTCHA REJECTED] Risk score too low: ${score} (minimum required: ${minScore})`);
    return {
      success: false,
      reason: 'low_score',
      score,
      minScore,
      error: "We couldn't verify your request. Please try again.",
    };
  }

  // 7. Hostname validation (if allowed hostnames configured)
  if (allowedHostnames.length > 0 && data.hostname) {
    const returnedHost = data.hostname.toLowerCase();
    const isAllowed = allowedHostnames.includes(returnedHost);
    if (!isAllowed) {
      console.warn(
        `[RECAPTCHA REJECTED] Hostname mismatch: "${returnedHost}" not in allowed list [${allowedHostnames.join(', ')}]`
      );
      return {
        success: false,
        reason: 'hostname_mismatch',
        hostname: returnedHost,
        allowed: allowedHostnames,
        error: "We couldn't verify your request. Please try again.",
      };
    }
  }

  console.log(
    `[RECAPTCHA PASSED] Score: ${score}, Action: ${data.action}, Hostname: ${data.hostname}`
  );

  return {
    success: true,
    score,
    action: data.action,
    hostname: data.hostname,
  };
}
