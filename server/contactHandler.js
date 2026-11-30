import { sendEnquiryEmails, checkEmailConfig } from './emailService.js';
import { verifyRecaptchaToken, checkRecaptchaConfig } from './recaptchaService.js';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

// Simple in-memory rate limiter: IP -> array of timestamps
const rateLimits = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

// Clean up old rate limit entries every 15 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of rateLimits.entries()) {
    const valid = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (valid.length === 0) {
      rateLimits.delete(ip);
    } else {
      rateLimits.set(ip, valid);
    }
  }
}, 15 * 60 * 1000);

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || req.ip || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const timestamps = rateLimits.get(ip) || [];
  const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }

  recent.push(now);
  rateLimits.set(ip, recent);
  return true;
}

/**
 * Validates request data
 */
export function validateContactSubmission(data) {
  const errors = {};

  // Name validation
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  } else if (/[\r\n]/.test(name)) {
    errors.name = 'Name cannot contain line breaks.';
  }

  // Email validation
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!emailRegex.test(email) || email.length > 254) {
    errors.email = 'Please enter a valid email address.';
  } else if (/[\r\n]/.test(email)) {
    errors.email = 'Email cannot contain line breaks.';
  }

  // Phone validation (optional)
  const phone = typeof data.phone === 'string' ? data.phone.trim() : '';
  if (phone) {
    const phoneRegex = /^[+()\d\s-]{7,25}$/;
    if (!phoneRegex.test(phone) || /[\r\n]/.test(phone)) {
      errors.phone = 'Please enter a valid phone number, or leave it blank.';
    } else {
      try {
        const parsed = parsePhoneNumberFromString(phone);
        if (parsed && !parsed.isValid()) {
          errors.phone = 'Please enter a valid phone number, or leave it blank.';
        }
      } catch {
        // Fall back to regex validation
      }
    }
  }

  // Message validation
  const message = typeof data.message === 'string' ? data.message.trim() : '';
  if (!message) {
    errors.message = 'Please enter your message.';
  } else if (message.length > 5000) {
    errors.message = 'Message must be 5000 characters or fewer.';
  }

  // Source
  const validSources = ['consultation_popup', 'contact_page'];
  const source = validSources.includes(data.source) ? data.source : 'contact_page';

  // Locale (optional)
  const validLocales = ['en', 'zh', 'ms', 'ta'];
  const locale = validLocales.includes(data.locale) ? data.locale : 'en';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name,
      email,
      phone,
      message,
      source,
      locale,
    },
  };
}

/**
 * Contact Submission Controller
 * Handles incoming POST /api/contact/submit
 */
export async function handleContactSubmission(req, res) {
  // Check HTTP method
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: false, error: 'Method not allowed. Use POST.' }));
  }

  // Rate Limiting
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    res.writeHead(429, { 'Content-Type': 'application/json' });
    return res.end(
      JSON.stringify({
        success: false,
        error: 'Too many submissions. Please wait a few minutes before trying again.',
      })
    );
  }

  try {
    let body = req.body;
    if (!body && typeof req.on === 'function') {
      body = await new Promise((resolve) => {
        let data = '';
        req.on('data', (chunk) => {
          data += chunk;
          if (data.length > 100000) {
            req.destroy();
            resolve({});
          }
        });
        req.on('end', () => {
          try {
            resolve(data ? JSON.parse(data) : {});
          } catch {
            resolve({});
          }
        });
        req.on('error', () => resolve({}));
      });
    }
    body = body || {};

    // Spam Protection: Honeypot check
    // If hidden honeypot field is filled, silently return success to waste bot's time without sending email
    if (body._hp || body.website) {
      console.warn(`[SPAM] Honeypot triggered from IP ${ip}`);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(
        JSON.stringify({
          success: true,
          message: 'Thank you for your enquiry. We will contact you soon.',
        })
      );
    }

    // Validation
    const { valid, errors, sanitized } = validateContactSubmission(body);
    if (!valid) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(
        JSON.stringify({
          success: false,
          error: 'Validation failed. Please check the form fields.',
          errors,
        })
      );
    }

    // Identify expected CAPTCHA action based on source
    const expectedAction =
      sanitized.source === 'consultation_popup'
        ? 'consultation_popup_submit'
        : 'contact_page_submit';

    // Verify reCAPTCHA v3 configuration (Fail closed if not configured)
    const recaptchaConfig = checkRecaptchaConfig();
    if (!recaptchaConfig.ready) {
      console.error(
        `[RECAPTCHA ERROR] Server missing required environment variables: ${recaptchaConfig.missing.join(', ')}`
      );
      res.writeHead(503, { 'Content-Type': 'application/json' });
      return res.end(
        JSON.stringify({
          success: false,
          error: `CAPTCHA service is temporarily unavailable. Missing configuration: ${recaptchaConfig.missing.join(', ')}. Please configure reCAPTCHA environment variables.`,
        })
      );
    }

    // Verify reCAPTCHA v3 Token with Google
    const recaptchaResult = await verifyRecaptchaToken({
      token: body.recaptchaToken,
      expectedAction,
      remoteIp: ip,
    });

    if (!recaptchaResult.success) {
      console.warn(
        `[RECAPTCHA REJECTED] IP ${ip} failed verification: ${recaptchaResult.reason || 'unknown'}`
      );
      res.writeHead(403, { 'Content-Type': 'application/json' });
      return res.end(
        JSON.stringify({
          success: false,
          error: recaptchaResult.error || "We couldn't verify your request. Please try again.",
        })
      );
    }

    // Check email service readiness
    const emailConfig = checkEmailConfig();
    if (!emailConfig.ready) {
      console.error(
        `[EMAIL ERROR] Server missing required environment variables: ${emailConfig.missing.join(', ')}`
      );
      res.writeHead(503, { 'Content-Type': 'application/json' });
      return res.end(
        JSON.stringify({
          success: false,
          error: `Email service is temporarily unavailable. Missing configuration: ${emailConfig.missing.join(', ')}. Please configure SMTP environment variables.`,
        })
      );
    }

    // Send emails (Admin notification + Customer confirmation)
    const result = await sendEnquiryEmails(sanitized);
    console.log(
      `[CONTACT] Emails sent successfully for ${sanitized.email} (${sanitized.source}). Admin ID: ${result.adminMessageId}, Customer ID: ${result.customerMessageId}`
    );

    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(
      JSON.stringify({
        success: true,
        message: 'Your enquiry has been received successfully. Our team will contact you shortly.',
      })
    );
  } catch (err) {
    console.error('[CONTACT SUBMIT ERROR]', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(
      JSON.stringify({
        success: false,
        error:
          process.env.NODE_ENV === 'production'
            ? 'We could not send your message right now due to a server error. Please try again later.'
            : `Failed to deliver email: ${err.message}`,
      })
    );
  }
}
