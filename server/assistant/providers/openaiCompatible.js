import http from 'http';
import https from 'https';

/**
 * OpenAI-Compatible Provider Adapter
 * Handles DeepSeek, Groq, Mistral, Central AI Gateway, and custom OpenAI-compatible endpoints.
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
      const err = new Error('Gateway request timed out');
      err.name = 'AbortError';
      reject(err);
    });

    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

export const PROVIDER_DEFAULTS = {
  deepseek: {
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat',
  },
  groq: {
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama-3.3-70b-versatile',
  },
  mistral: {
    baseUrl: 'https://api.mistral.ai/v1',
    model: 'mistral-small-latest',
  },
  'openai-compatible': {
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
  },
};

export async function callOpenAiCompatible({
  providerName = 'openai-compatible',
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
  const defaults = PROVIDER_DEFAULTS[providerName.toLowerCase()] || PROVIDER_DEFAULTS['openai-compatible'];
  const effectiveBaseUrl = (baseUrl || defaults.baseUrl).replace(/\/+$/, '');
  const effectiveModel = model || defaults.model;
  const tokenLimit = typeof maxTokens === 'number' && maxTokens > 0 ? maxTokens : 200;

  // Safe headers: provide Content-Type, Authorization, and x-api-key (for Central AI Gateway)
  const headers = {
    'Content-Type': 'application/json',
  };
  if (apiKey && apiKey.trim().length > 0) {
    headers['Authorization'] = `Bearer ${apiKey.trim()}`;
    headers['x-api-key'] = apiKey.trim();
  }

  // Format conversation history into prompt
  let formattedMessage = userMessage;
  if (history && history.length > 0) {
    const historyText = history
      .slice(-6)
      .map((h) => `${h.sender === 'user' ? 'User' : 'Assistant'}: ${h.text}`)
      .join('\n');
    formattedMessage = `Previous Conversation:\n${historyText}\n\n${userMessage}`;
  }

  // Detect whether endpoint is Central AI Gateway or standard /chat/completions
  const isGateway = effectiveBaseUrl.includes('rtxsvr') || effectiveBaseUrl.includes('tail') || effectiveBaseUrl.endsWith('/api/v1');
  const primaryUrl = isGateway
    ? (effectiveBaseUrl.endsWith('/api/v1') ? `${effectiveBaseUrl}/chat` : `${effectiveBaseUrl}/api/v1/chat`)
    : `${effectiveBaseUrl}/chat/completions`;

  const primaryBody = isGateway
    ? JSON.stringify({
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
      })
    : JSON.stringify({
        model: effectiveModel,
        messages: [
          { role: 'system', content: systemPrompt },
          ...history.slice(-6).map((h) => ({
            role: h.sender === 'user' ? 'user' : 'assistant',
            content: h.text,
          })),
          { role: 'user', content: userMessage },
        ],
        temperature: 0.2,
        max_tokens: tokenLimit,
      });

  try {
    let res = await postWithAgent(primaryUrl, headers, primaryBody, timeoutMs);

    // If 404 on the primary URL, attempt the alternate protocol format
    if (!res.ok && res.status === 404) {
      const altUrl = isGateway
        ? `${effectiveBaseUrl}/chat/completions`
        : (effectiveBaseUrl.endsWith('/api/v1') ? `${effectiveBaseUrl}/chat` : `${effectiveBaseUrl}/api/v1/chat`);

      const altBody = isGateway
        ? JSON.stringify({
            model: effectiveModel,
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.slice(-6).map((h) => ({
                role: h.sender === 'user' ? 'user' : 'assistant',
                content: h.text,
              })),
              { role: 'user', content: userMessage },
            ],
            temperature: 0.2,
            max_tokens: tokenLimit,
          })
        : JSON.stringify({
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
        const altRes = await postWithAgent(altUrl, headers, altBody, timeoutMs);
        if (altRes.ok) {
          res = altRes;
        }
      } catch (_) {
        // preserve original response
      }
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(
        `${providerName.toUpperCase()} API returned HTTP ${res.status}: ${errText.slice(0, 300)}`
      );
      err.statusCode = res.status;
      err.provider = providerName;
      throw err;
    }

    const data = await res.json();
    const reply = (data.response || data.reply || data.choices?.[0]?.message?.content || '').trim();
    if (!reply) {
      const err = new Error(`${providerName.toUpperCase()} returned empty message content.`);
      err.provider = providerName;
      throw err;
    }

    return {
      reply,
      provider: providerName,
      model: data.model || effectiveModel,
      usage: data.usage || null,
    };
  } catch (err) {
    if (err.name === 'AbortError' || err.message?.includes('timed out')) {
      const timeoutErr = new Error(`${providerName} request timed out after ${timeoutMs}ms`);
      timeoutErr.statusCode = 408;
      timeoutErr.provider = providerName;
      throw timeoutErr;
    }
    throw err;
  }
}
