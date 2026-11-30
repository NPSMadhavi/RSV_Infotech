/**
 * OpenAI Chat Provider Adapter
 * Uses OpenAI Chat Completions API (POST /v1/chat/completions)
 */

export const DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';
export const DEFAULT_OPENAI_BASE_URL = 'https://api.openai.com/v1';

export async function callOpenAi({
  apiKey,
  baseUrl = DEFAULT_OPENAI_BASE_URL,
  model = DEFAULT_OPENAI_MODEL,
  systemPrompt,
  userMessage,
  history = [],
  timeoutMs = 30000,
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const cleanBaseUrl = (baseUrl || DEFAULT_OPENAI_BASE_URL).replace(/\/+$/, '');
  const url = `${cleanBaseUrl}/chat/completions`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-6).map((h) => ({
      role: h.sender === 'user' ? 'user' : 'assistant',
      content: h.text,
    })),
    { role: 'user', content: userMessage },
  ];

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || DEFAULT_OPENAI_MODEL,
        messages,
        temperature: 0.2,
        max_tokens: 650,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`OpenAI API returned HTTP ${res.status}: ${errText.slice(0, 300)}`);
      err.statusCode = res.status;
      err.provider = 'openai';
      throw err;
    }

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content?.trim() || null;
    if (!reply) {
      const err = new Error('OpenAI returned empty message content.');
      err.provider = 'openai';
      throw err;
    }

    return {
      reply,
      provider: 'openai',
      model: data.model || model,
      usage: data.usage || null,
    };
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      const timeoutErr = new Error(`OpenAI request timed out after ${timeoutMs}ms`);
      timeoutErr.statusCode = 408;
      timeoutErr.provider = 'openai';
      throw timeoutErr;
    }
    throw err;
  }
}
