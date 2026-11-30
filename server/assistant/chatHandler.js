import { retrieveRelevantKnowledge } from './ragService.js';
import {
  classifyScope,
  OUT_OF_SCOPE_RESPONSE,
  UNAVAILABLE_KNOWLEDGE_RESPONSE,
} from './domainClassifier.js';
import { generateAssistantReply } from './aiProvider.js';
import crypto from 'crypto';

// In-memory rate limiter: IP -> array of timestamps
const rateLimits = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 60;

// In-memory conversation state: conversationId -> array of turns
const conversations = new Map();
const CONVERSATION_TTL_MS = 60 * 60 * 1000; // 1 hour

// In-flight conversation tracking: prevents duplicate submissions from double clicks
const inFlightConversations = new Set();

// Periodically clean up old rate limits & conversations
setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of rateLimits.entries()) {
    const valid = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (valid.length === 0) rateLimits.delete(ip);
    else rateLimits.set(ip, valid);
  }

  for (const [id, conv] of conversations.entries()) {
    if (now - conv.updatedAt > CONVERSATION_TTL_MS) {
      conversations.delete(id);
    }
  }
}, 15 * 60 * 1000);

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return forwarded.split(',')[0].trim();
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
 * Checks whether user query suggests an interest in requesting a consultation or quote
 */
function shouldSuggestConsultation(message) {
  const lower = (message || '').toLowerCase();
  return (
    /consultation|quote|estimate|pricing|price|cost|hire|get started|need\s+(it|support|help|a\s+team)|contact\s+you|call\s+me|proposal|enquiry/i.test(
      lower
    )
  );
}

/**
 * Handles incoming POST /api/assistant/chat
 */
export async function handleAssistantChat(req, res) {
  // Method check
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(
      JSON.stringify({ success: false, error: 'Method not allowed. Use POST.' })
    );
  }

  // Rate Limiting
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    res.writeHead(429, { 'Content-Type': 'application/json' });
    return res.end(
      JSON.stringify({
        success: false,
        error:
          'Too many messages sent. Please wait a moment before sending another message.',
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
          if (data.length > 50000) {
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

    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    // Secure conversation ID issuance (server generated UUID if missing)
    const conversationId =
      typeof body.conversationId === 'string' &&
      body.conversationId.trim().length > 0 &&
      body.conversationId.trim().length <= 64
        ? body.conversationId.trim()
        : crypto.randomUUID();

    // Prevent duplicate in-flight requests for the same conversation
    if (inFlightConversations.has(conversationId)) {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      return res.end(
        JSON.stringify({
          success: false,
          error: 'A response is already generating for this conversation. Please wait a moment.',
        })
      );
    }
    inFlightConversations.add(conversationId);

    try {
      // Validate message
      if (!rawMessage) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            success: false,
            error: 'Please enter a message to chat with RSV Assistant.',
          })
        );
      }

      if (rawMessage.length > 500) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            success: false,
            error: 'Your message is too long (maximum 500 characters). Please enter a shorter question.',
          })
        );
      }

      // 1. Retrieve Knowledge Chunks (Multi-chunk retrieval, topK = 4)
      const retrievalResult = await retrieveRelevantKnowledge(rawMessage, 4);

      // 2. Domain Classification & Prompt Injection Check
      const classification = classifyScope(rawMessage, retrievalResult);

      // Case A: Out of scope or Prompt injection
      if (classification.scope === 'out_of_scope') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            success: true,
            reply: OUT_OF_SCOPE_RESPONSE,
            mode: 'local_rag',
            scope: 'out_of_scope',
            conversationId,
            suggestConsultation: false,
            sources: [],
          })
        );
      }

      // Case B: Greeting
      if (classification.scope === 'greeting') {
        const greetingReply =
          "Hello! 👋 I'm here to answer questions about RSV Infotech's IT services, cloud solutions, cybersecurity, software development, and more. What would you like to know?";
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            success: true,
            reply: greetingReply,
            mode: 'local_rag',
            scope: 'greeting',
            conversationId,
            suggestConsultation: false,
            sources: [],
          })
        );
      }

      // Case C: Explicit Consultation Request
      if (classification.scope === 'consultation') {
        const consultReply =
          "RSV Infotech offers a Free IT Consultation to help you explore technology solutions tailored to your business needs. You can request a consultation using the button below or by visiting our Contact page.";
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            success: true,
            reply: consultReply,
            mode: 'local_rag',
            scope: 'consultation',
            conversationId,
            suggestConsultation: true,
          })
        );
      }

      // Case D: RSV-Related Question (Multi-chunk RAG + AI Provider)
      const convRecord = conversations.get(conversationId) || {
        messages: [],
        updatedAt: Date.now(),
      };

      const aiResult = await generateAssistantReply({
        message: rawMessage,
        contextChunks: retrievalResult.chunks,
        history: convRecord.messages,
      });

      // Update conversation record
      convRecord.messages.push({ sender: 'user', text: rawMessage });
      convRecord.messages.push({ sender: 'assistant', text: aiResult.reply });
      convRecord.updatedAt = Date.now();
      // Keep last 10 messages max
      if (convRecord.messages.length > 10) {
        convRecord.messages = convRecord.messages.slice(-10);
      }
      conversations.set(conversationId, convRecord);

      const suggestConsultation = shouldSuggestConsultation(rawMessage);

      // Deduplicate and format sources
      const uniqueSources = [];
      const seenUrls = new Set();
      for (const c of retrievalResult.chunks) {
        if (c.sourceUrl && !seenUrls.has(c.sourceUrl)) {
          seenUrls.add(c.sourceUrl);
          uniqueSources.push({
            title: c.title,
            url: c.sourceUrl,
          });
        }
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(
        JSON.stringify({
          success: true,
          reply: aiResult.reply,
          mode: aiResult.mode || 'local_rag',
          provider: aiResult.provider,
          model: aiResult.model || null,
          scope: 'rsv_related',
          conversationId,
          suggestConsultation,
          sources: uniqueSources,
        })
      );
    } finally {
      inFlightConversations.delete(conversationId);
    }
  } catch (err) {
    console.error('[ASSISTANT CHAT ERROR]', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(
      JSON.stringify({
        success: false,
        error:
          "I'm sorry, RSV Assistant is temporarily unavailable. Please try again later or contact RSV Infotech directly.",
      })
    );
  }
}
