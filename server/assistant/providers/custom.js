import http from 'http';
import https from 'https';

/**
 * Custom / Company AI Gateway Provider Adapter
 * Connects to external Central AI Gateway (Tailscale / on-premise) and custom LLM servers.
 * Supports Central AI Gateway protocol (/api/v1/chat) and OpenAI-compatible completions fallback.
 * Optimizations:
 * - Persistent TCP/TLS connection pooling (avoids ~640ms TLS handshake per request)
 * - Dynamic token limits (num_predict / max_tokens)
 * - Strict TLS verification (rejectUnauthorized: true)
 * - Fine-tuned generation options (temperature: 0.2, top_p: 0.85, repeat_penalty: 1.1, keep_alive: -1)
 */

const persistentHttpsAgent = new https.Agent({
  keepAlive: true,
  keepAliveMsecs: 60000,
  maxSockets: 10,
  maxFreeSockets: 5,
  timeout: 75000,
});

const persistentHttpAgent = new http.Agent({
  keepAlive: true,
  keepAliveMsecs: 60000,
  maxSockets: 10,
  maxFreeSockets: 5,
  timeout: 75000,
});

function postWithAgent(urlStr, headers, bodyStr, timeoutMs = 60000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const isHttps = u.protocol === 'https:';
    const client = isHttps ? https : http;
    const agent = isHttps ? persistentHttpsAgent : persistentHttpAgent;

    const req = client.request(
      {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port || (isHttps ? 443 : 80),
        path: u.pathname + u.search,
        method: 'POST',
        headers: {
          ...headers,
          'Content-Length': Buffer.byteLength(bodyStr),
        },
        agent,
        timeout: timeoutMs,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            text: async () => data,
            json: async () => JSON.parse(data),
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy();
      const err = new Error('Custom AI Gateway request timed out');
      err.name = 'AbortError';
      reject(err);
    });

    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

export const DEFAULT_CUSTOM_MODEL = 'qwen3.5:9b';
export const DEFAULT_CUSTOM_BASE_URL = 'https://rtxsvr.tail59469f.ts.net';

export async function callCustomGateway({
  apiKey,
  baseUrl,
  model,
  systemPrompt,
  userMessage,
  history = [],
  timeoutMs = 60000,
  maxTokens,
  keepAlive = -1,
}) {
  const rawBase = (baseUrl || DEFAULT_CUSTOM_BASE_URL).replace(/\/+$/, '');
  const effectiveModel = model || DEFAULT_CUSTOM_MODEL;
  const tokenLimit = typeof maxTokens === 'number' && maxTokens > 0 ? maxTokens : 200;

  // Format conversation history into user prompt if present
  let formattedMessage = userMessage;
  if (history && history.length > 0) {
    const historyText = history
      .slice(-6)
      .map((h) => `${h.sender === 'user' ? 'User' : 'Assistant'}: ${h.text}`)
      .join('\n');
    formattedMessage = `Previous Conversation:\n${historyText}\n\n${userMessage}`;
  }

  // Construct headers safely without exposing keys in error logs
  const headers = {
    'Content-Type': 'application/json',
  };
  if (apiKey && apiKey.trim().length > 0) {
    headers['x-api-key'] = apiKey.trim();
    headers['Authorization'] = `Bearer ${apiKey.trim()}`;
  }

  // Determine chat endpoint: Central AI Gateway uses /api/v1/chat
  const chatUrl = rawBase.endsWith('/api/v1')
    ? `${rawBase}/chat`
    : `${rawBase}/api/v1/chat`;

  const requestBody = JSON.stringify({
    model: effectiveModel,
    system_prompt: systemPrompt,
    message: formattedMessage,
    options: {
      num_predict: tokenLimit,
      temperature: 0.2,
      top_p: 0.85,
      repeat_penalty: 1.1,
    },
    max_tokens: tokenLimit,
    keep_alive: keepAlive,
  });

  try {
    let res = await postWithAgent(chatUrl, headers, requestBody, timeoutMs);

    if (!res.ok) {
      // If /api/v1/chat is not found (404), attempt OpenAI-compatible fallback
      if (res.status === 404) {
        return await callOpenAiCompletionsFallback({
          rawBase,
          headers,
          effectiveModel,
          systemPrompt,
          userMessage,
          history,
          timeoutMs,
          maxTokens: tokenLimit,
        });
      }

      const errText = await res.text().catch(() => '');
      const err = new Error(
        `Custom AI Server returned HTTP ${res.status}: ${errText.slice(0, 300)}`
      );
      err.statusCode = res.status;
      err.provider = 'custom';
      throw err;
    }

    const data = await res.json();
    const reply = (data.response || data.reply || data.choices?.[0]?.message?.content || '').trim();

    if (!reply) {
      const err = new Error('Custom AI server returned empty message response.');
      err.provider = 'custom';
      throw err;
    }

    return {
      reply,
      provider: 'custom',
      model: data.model || effectiveModel,
      usage: data.usage || null,
    };
  } catch (err) {
    if (err.name === 'AbortError' || err.message?.includes('timed out')) {
      const timeoutErr = new Error(`Custom AI server request timed out after ${timeoutMs}ms`);
      timeoutErr.statusCode = 408;
      timeoutErr.provider = 'custom';
      throw timeoutErr;
    }
    throw err;
  }
}

/**
 * Fallback to standard OpenAI completions format if endpoint is an OpenAI proxy
 */
async function callOpenAiCompletionsFallback({
  rawBase,
  headers,
  effectiveModel,
  systemPrompt,
  userMessage,
  history = [],
  timeoutMs = 60000,
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const completionsUrl = rawBase.endsWith('/v1')
    ? `${rawBase}/chat/completions`
    : `${rawBase}/v1/chat/completions`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-6).map((h) => ({
      role: h.sender === 'user' ? 'user' : 'assistant',
      content: h.text,
    })),
    { role: 'user', content: userMessage },
  ];

  try {
    const res = await fetch(completionsUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: effectiveModel,
        messages,
        temperature: 0.2,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`Custom AI server returned HTTP ${res.status}: ${errText.slice(0, 300)}`);
      err.statusCode = res.status;
      err.provider = 'custom';
      throw err;
    }

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content?.trim() || null;
    if (!reply) {
      const err = new Error('Custom AI server returned empty message content.');
      err.provider = 'custom';
      throw err;
    }

    return {
      reply,
      provider: 'custom',
      model: data.model || effectiveModel,
      usage: data.usage || null,
    };
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}
