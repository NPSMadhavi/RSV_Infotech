/**
 * Anthropic Claude Provider Adapter
 * Uses Anthropic Messages API (POST /v1/messages)
 */

export const DEFAULT_ANTHROPIC_MODEL = 'claude-3-5-sonnet-20241022';
export const DEFAULT_ANTHROPIC_BASE_URL = 'https://api.anthropic.com';

export async function callAnthropic({
  apiKey,
  baseUrl = DEFAULT_ANTHROPIC_BASE_URL,
  model = DEFAULT_ANTHROPIC_MODEL,
  systemPrompt,
  userMessage,
  history = [],
  timeoutMs = 30000,
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const cleanBaseUrl = (baseUrl || DEFAULT_ANTHROPIC_BASE_URL).replace(/\/+$/, '');
  const url = `${cleanBaseUrl}/v1/messages`;

  // Format messages: alternating user and assistant
  const messages = [];
  for (const h of history.slice(-6)) {
    messages.push({
      role: h.sender === 'user' ? 'user' : 'assistant',
      content: h.text,
    });
  }
  messages.push({
    role: 'user',
    content: userMessage,
  });

  const body = {
    model: model || DEFAULT_ANTHROPIC_MODEL,
    system: systemPrompt,
    messages,
    max_tokens: 650,
    temperature: 0.2,
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`Anthropic API returned HTTP ${res.status}: ${errText.slice(0, 300)}`);
      err.statusCode = res.status;
      err.provider = 'anthropic';
      throw err;
    }

    const data = await res.json();
    const reply = data.content?.[0]?.text?.trim() || null;
    if (!reply) {
      const err = new Error('Anthropic returned empty message content.');
      err.provider = 'anthropic';
      throw err;
    }

    return {
      reply,
      provider: 'anthropic',
      model: data.model || model,
      usage: data.usage
        ? {
            prompt_tokens: data.usage.input_tokens,
            completion_tokens: data.usage.output_tokens,
            total_tokens: (data.usage.input_tokens || 0) + (data.usage.output_tokens || 0),
          }
        : null,
    };
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      const timeoutErr = new Error(`Anthropic request timed out after ${timeoutMs}ms`);
      timeoutErr.statusCode = 408;
      timeoutErr.provider = 'anthropic';
      throw timeoutErr;
    }
    throw err;
  }
}
