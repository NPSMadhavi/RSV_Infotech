import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { handleContactSubmission } from './contactHandler.js';
import { handleAssistantChat } from './assistant/chatHandler.js';
import { triggerModelWarmup } from './assistant/aiProvider.js';
import { checkRecaptchaConfig } from './recaptchaService.js';
import { checkEmailConfig } from './emailService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'RSV Infotech API', timestamp: new Date().toISOString() });
});

// Contact form submission API
app.post('/api/contact/submit', (req, res) => {
  handleContactSubmission(req, res);
});

// RSV Assistant Chatbot API
app.post('/api/assistant/chat', (req, res) => {
  handleAssistantChat(req, res);
});

// Production: serve built static assets if dist exists
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));

// Fallback to index.html for SPA routing
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) {
    return next();
  }
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).send('RSV Infotech Server running. (Build frontend with "npm run build" to serve UI).');
    }
  });
});

app.listen(PORT, () => {
  console.log(`[RSV INFOTECH SERVER] Running on port ${PORT}`);
  console.log(`[RSV INFOTECH SERVER] Contact API ready at POST http://localhost:${PORT}/api/contact/submit`);

  const recaptchaStatus = checkRecaptchaConfig();
  if (!recaptchaStatus.ready) {
    console.warn(`[SECURITY WARNING] reCAPTCHA not configured: missing ${recaptchaStatus.missing.join(', ')}`);
  } else {
    console.log('[SECURITY] Google reCAPTCHA v3 verification active.');
  }

  const emailStatus = checkEmailConfig();
  if (!emailStatus.ready) {
    console.warn(`[EMAIL WARNING] Email service not configured: missing ${emailStatus.missing.join(', ')}`);
  } else {
    console.log('[EMAIL] SMTP Email delivery service active.');
  }

  // Non-blocking background warm-up of remote Qwen model
  triggerModelWarmup();
});
