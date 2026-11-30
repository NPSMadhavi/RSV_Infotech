/**
 * Google Gemini Provider Adapter
 * Uses Google Gemini REST API (generateContent)
 */

export const DEFAULT_GEMINI_MODEL = 'gemini-1.5-flash';

export async function callGemini({
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  systemPrompt,
  userMessage,
  history = [],
  timeoutMs = 30000,
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const cleanModel = model || DEFAULT_GEMINI_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:generateContent?key=${apiKey}`;

  // Map history to Gemini contents format
  const contents = [];
  for (const h of history.slice(-6)) {
    contents.push({
      role: h.sender === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }],
    });
  }
  // Add latest user message
  contents.push({
    role: 'user',
    parts: [{ text: userMessage }],
  });

  const body = {
    contents,
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 650,
    },
  };

  if (systemPrompt) {
    body.systemInstruction = {
      parts: [{ text: systemPrompt }],
    };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`Gemini API returned HTTP ${res.status}: ${errText.slice(0, 300)}`);
      err.statusCode = res.status;
      err.provider = 'gemini';
      throw err;
    }

    const data = await res.json();
    const candidate = data.candidates?.[0];
    const reply = candidate?.content?.parts?.[0]?.text?.trim() || null;
    if (!reply) {
      const err = new Error('Gemini API returned empty response candidate.');
      err.provider = 'gemini';
      throw err;
    }

    return {
      reply,
      provider: 'gemini',
      model: cleanModel,
      usage: data.usageMetadata
        ? {
            prompt_tokens: data.usageMetadata.promptTokenCount,
            completion_tokens: data.usageMetadata.candidatesTokenCount,
            total_tokens: data.usageMetadata.totalTokenCount,
          }
        : null,
    };
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      const timeoutErr = new Error(`Gemini request timed out after ${timeoutMs}ms`);
      timeoutErr.statusCode = 408;
      timeoutErr.provider = 'gemini';
      throw timeoutErr;
    }
    throw err;
  }
}
