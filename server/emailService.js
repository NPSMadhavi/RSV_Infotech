import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load .env from RSV root
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validates whether required email configuration is present
 */
export function checkEmailConfig() {
  dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });
  if (process.env.SMTP_HOST === 'mock') {
    return { ready: true, missing: [] };
  }
  const missing = [];
  if (!process.env.SMTP_HOST) missing.push('SMTP_HOST');
  if (!process.env.SMTP_USER) missing.push('SMTP_USER');
  if (!process.env.SMTP_PASS) missing.push('SMTP_PASS');
  return {
    ready: missing.length === 0,
    missing,
  };
}

/**
 * Creates and returns a Nodemailer transporter
 */
export function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    tls: {
      rejectUnauthorized: process.env.NODE_ENV === 'production',
    },
  });
}

/**
 * Generates Admin Notification Email (HTML + Text)
 */
export function generateAdminEmail({ name, email, phone, message, source, dateStr }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = phone ? escapeHtml(phone) : 'Not provided';
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>');
  const sourceLabel = source === 'consultation_popup' ? 'Free IT Consultation Popup' : 'Contact Page Form';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Website Enquiry – RSV Infotech</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f7fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0c2648;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f7fb;padding:30px 15px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px rgba(12,38,72,0.08);border:1px solid #e1e8f2;">
          <!-- Header with RSV Logo -->
          <tr>
            <td align="center" style="background:#ffffff;padding:28px 36px 24px;border-bottom:3px solid #fe9400;text-align:center;">
              <img src="cid:rsvlogo" alt="RSV Infotech" style="display:inline-block;height:42px;width:auto;max-width:220px;border:0;outline:none;text-decoration:none;" />
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 36px;">
              <h2 style="margin:0 0 16px;font-size:18px;font-weight:600;color:#0c2648;">
                Enquiry Details
              </h2>
              
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-bottom:24px;">
                <tr>
                  <td style="padding:10px 14px;background:#f8fafc;border-bottom:1px solid #eef2f6;font-size:13px;font-weight:600;color:#5d6b80;width:140px;">Customer Name</td>
                  <td style="padding:10px 14px;background:#f8fafc;border-bottom:1px solid #eef2f6;font-size:14px;font-weight:600;color:#0c2648;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;background:#ffffff;border-bottom:1px solid #eef2f6;font-size:13px;font-weight:600;color:#5d6b80;">Email Address</td>
                  <td style="padding:10px 14px;background:#ffffff;border-bottom:1px solid #eef2f6;font-size:14px;color:#1b58a8;">
                    <a href="mailto:${safeEmail}" style="color:#1b58a8;text-decoration:none;font-weight:600;">${safeEmail}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;background:#f8fafc;border-bottom:1px solid #eef2f6;font-size:13px;font-weight:600;color:#5d6b80;">Phone Number</td>
                  <td style="padding:10px 14px;background:#f8fafc;border-bottom:1px solid #eef2f6;font-size:14px;color:#0c2648;">${safePhone}</td>
                </tr>
              </table>

              <h3 style="margin:0 0 10px;font-size:15px;font-weight:600;color:#0c2648;">
                Message:
              </h3>
              <div style="background:#f4f7fb;border-left:4px solid #1b58a8;padding:16px 20px;border-radius:8px;font-size:14px;line-height:1.6;color:#2c3e50;">
                ${safeMessage}
              </div>

              <div style="margin-top:28px;text-align:center;">
                <a href="mailto:${safeEmail}?subject=Re:%20Enquiry%20with%20RSV%20Infotech" style="display:inline-block;background:#0c2648;color:#ffffff;padding:12px 28px;border-radius:30px;font-size:14px;font-weight:600;text-decoration:none;">
                  Reply Directly to ${safeName}
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;padding:20px 36px;border-top:1px solid #eef2f6;text-align:center;">
              <p style="margin:0;font-size:12px;color:#8a95a8;line-height:1.5;">
                This enquiry was submitted on the <strong>RSV Infotech</strong> website.<br/>
                RSV Infotech Pte. Ltd. • Singapore
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `NEW WEBSITE ENQUIRY – RSV INFOTECH
------------------------------------------
Customer Name:      ${name}
Customer Email:     ${email}
Customer Phone:     ${phone || 'Not provided'}
Website:            RSV Infotech

Message:
${message}

------------------------------------------
Reply directly to this customer: ${email}`;

  return { html, text };
}

/**
 * Generates Customer Confirmation Email (HTML + Text)
 */
export function generateCustomerEmail({ name, email, phone, message }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = phone ? escapeHtml(phone) : '';
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
  <title>Thank You for Contacting RSV Infotech</title>
  <style>
    a[href^="tel"], .no-detect a {
      color: inherit !important;
      text-decoration: none !important;
      pointer-events: none !important;
      cursor: default !important;
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f4f7fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0c2648;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f7fb;padding:30px 15px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px rgba(12,38,72,0.08);border:1px solid #e1e8f2;">
          <!-- Header with RSV Logo -->
          <tr>
            <td align="center" style="background:#ffffff;padding:28px 36px 24px;border-bottom:3px solid #fe9400;text-align:center;">
              <img src="cid:rsvlogo" alt="RSV Infotech" style="display:inline-block;height:42px;width:auto;max-width:220px;border:0;outline:none;text-decoration:none;" />
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 36px 28px;">
              <h2 style="margin:0 0 16px;font-size:20px;font-weight:600;color:#0c2648;">
                Hello ${safeName},
              </h2>
              <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
                Thank you for reaching out to <strong>RSV Infotech</strong>!
              </p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#334155;">
                We have successfully received your enquiry. Our team will review your message and get back to you as soon as possible.
              </p>

              <!-- Enquiry Details Section (Matching Admin Notification Layout) -->
              <h2 style="margin:0 0 16px;font-size:18px;font-weight:600;color:#0c2648;">
                Enquiry Details
              </h2>
              
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-bottom:24px;">
                <tr>
                  <td style="padding:10px 14px;background:#f8fafc;border-bottom:1px solid #eef2f6;font-size:13px;font-weight:600;color:#5d6b80;width:140px;">Customer Name</td>
                  <td style="padding:10px 14px;background:#f8fafc;border-bottom:1px solid #eef2f6;font-size:14px;font-weight:600;color:#0c2648;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;background:#ffffff;border-bottom:1px solid #eef2f6;font-size:13px;font-weight:600;color:#5d6b80;">Email Address</td>
                  <td style="padding:10px 14px;background:#ffffff;border-bottom:1px solid #eef2f6;font-size:14px;color:#1b58a8;">
                    <a href="mailto:${safeEmail}" style="color:#1b58a8;text-decoration:none;font-weight:600;">${safeEmail}</a>
                  </td>
                </tr>
                ${safePhone ? `<tr>
                  <td style="padding:10px 14px;background:#f8fafc;border-bottom:1px solid #eef2f6;font-size:13px;font-weight:600;color:#5d6b80;">Phone Number</td>
                  <td style="padding:10px 14px;background:#f8fafc;border-bottom:1px solid #eef2f6;font-size:14px;color:#0c2648;">${safePhone}</td>
                </tr>` : ''}
              </table>

              <h3 style="margin:0 0 10px;font-size:15px;font-weight:600;color:#0c2648;">
                Message:
              </h3>
              <div style="background:#f4f7fb;border-left:4px solid #1b58a8;padding:16px 20px;border-radius:8px;font-size:14px;line-height:1.6;color:#2c3e50;">
                ${safeMessage}
              </div>

              <p style="margin:24px 0 20px;font-size:15px;line-height:1.6;color:#334155;">
                We appreciate your interest in our IT services and look forward to speaking with you.
              </p>

              <div style="border-top:1px solid #eef2f6;padding-top:20px;margin-top:24px;">
                <p style="margin:0;font-size:14px;font-weight:600;color:#0c2648;">
                  Best regards,
                </p>
                <p style="margin:4px 0 0;font-size:14px;color:#475569;line-height:1.6;">
                  <strong>RSV Infotech Pte. Ltd.</strong><br/>
                  10 Ubi Crescent, #07-52, Ubi Tech Park Lobby C, Singapore 408564<br/>
                  Phone: <span style="color:#475569;text-decoration:none;pointer-events:none;">+65&#8203; 6229&#8203; 7788 / +65&#8203; 8860&#8203; 2526</span>
                </p>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#0c2648;padding:20px 36px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#9ec4f0;line-height:1.5;">
                © ${new Date().getFullYear()} RSV Infotech Pte. Ltd. All rights reserved.<br/>
                Singapore • Since 2008
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `Hello ${name},

Thank you for reaching out to RSV Infotech!

We have successfully received your enquiry. Our team will review your message and get back to you as soon as possible.

Enquiry Details:
Customer Name:      ${name}
Email Address:      ${email}
${phone ? `Phone Number:       ${phone}\n` : ''}
Message:
${message}

We appreciate your interest in our IT services and look forward to speaking with you.

Best regards,
RSV Infotech Pte. Ltd.
10 Ubi Crescent, #07-52, Ubi Tech Park Lobby C, Singapore 408564
Phone: +65 6229 7788 / +65 8860 2526
Singapore`;

  return { html, text };
}

/**
 * Sends both Administrator notification and Customer confirmation emails
 */
export async function sendEnquiryEmails({ name, email, phone, message, source }) {
  const config = checkEmailConfig();
  if (!config.ready) {
    throw new Error(`Email configuration is missing: ${config.missing.join(', ')}. Please configure these environment variables.`);
  }

  // Format date in Singapore Time (SGT / UTC+8)
  const now = new Date();
  const dateStr = new Intl.DateTimeFormat('en-SG', {
    dateStyle: 'full',
    timeStyle: 'medium',
    timeZone: 'Asia/Singapore',
  }).format(now);

  const adminContent = generateAdminEmail({ name, email, phone, message, source, dateStr });
  const customerContent = generateCustomerEmail({ name, email, phone, message });

  // Mock / Development mode without live SMTP server
  if (process.env.SMTP_HOST === 'mock') {
    console.log('[MOCK EMAIL] Simulating email delivery for:', email);
    console.log('[MOCK EMAIL] Admin notification subject:', 'New Website Enquiry – RSV Infotech');
    console.log('[MOCK EMAIL] Customer confirmation subject:', 'Thank You for Contacting RSV Infotech');
    return {
      adminMessageId: `mock-admin-${Date.now()}@rsvinfotech.com`,
      customerMessageId: `mock-customer-${Date.now()}@rsvinfotech.com`,
    };
  }

  const transporter = createTransporter();
  const adminEmail = process.env.ADMIN_EMAIL || 'connectme@myrsv.com';
  const fromName = process.env.MAIL_FROM_NAME || 'RSV Infotech';
  const fromAddress = process.env.MAIL_FROM_ADDRESS || process.env.SMTP_USER;
  const from = `"${fromName}" <${fromAddress}>`;

  const logoPath = path.resolve(__dirname, '../public/logo.png');
  const logoAttachment = {
    filename: 'logo.png',
    path: logoPath,
    cid: 'rsvlogo',
  };

  // 1. Send Admin Notification (Reply-To customer email)
  const adminMailOptions = {
    from,
    to: adminEmail,
    replyTo: email,
    subject: 'New Website Enquiry – RSV Infotech',
    html: adminContent.html,
    text: adminContent.text,
    attachments: [logoAttachment],
  };

  // 2. Send Customer Confirmation
  const customerMailOptions = {
    from,
    to: email,
    subject: 'Thank You for Contacting RSV Infotech',
    html: customerContent.html,
    text: customerContent.text,
    attachments: [logoAttachment],
  };

  // Execute both deliveries
  const [adminResult, customerResult] = await Promise.all([
    transporter.sendMail(adminMailOptions),
    transporter.sendMail(customerMailOptions),
  ]);

  return {
    adminMessageId: adminResult.messageId,
    customerMessageId: customerResult.messageId,
  };
}
