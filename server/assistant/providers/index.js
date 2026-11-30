/**
 * Universal Provider Registry & Dispatcher
 * Bridges all supported providers through a unified execution interface.
 */

import { callOpenAi, DEFAULT_OPENAI_MODEL, DEFAULT_OPENAI_BASE_URL } from './openai.js';
import { callGemini, DEFAULT_GEMINI_MODEL } from './gemini.js';
import { callAnthropic, DEFAULT_ANTHROPIC_MODEL, DEFAULT_ANTHROPIC_BASE_URL } from './anthropic.js';
import { callOpenAiCompatible, PROVIDER_DEFAULTS } from './openaiCompatible.js';
import { callCustomGateway, DEFAULT_CUSTOM_MODEL, DEFAULT_CUSTOM_BASE_URL } from './custom.js';

export const SUPPORTED_PROVIDERS = [
  'openai',
  'gemini',
  'anthropic',
  'deepseek',
  'groq',
  'mistral',
  'openai-compatible',
  'custom',
];

/**
 * Normalizes provider name and resolves aliases
 */
export function normalizeProvider(provider) {
  if (!provider || typeof provider !== 'string') return 'openai';
  const clean = provider.trim().toLowerCase();

  if (clean === 'claude') return 'anthropic';
  if (clean === 'custom' || clean === 'compatible') return 'openai-compatible';
  if (SUPPORTED_PROVIDERS.includes(clean)) return clean;

  // Default fallback
  return clean;
}

/**
 * Returns default configuration metadata for a given provider
 */
export function getProviderDefaults(provider) {
  const normalized = normalizeProvider(provider);

  switch (normalized) {
    case 'openai':
      return {
        provider: 'openai',
        defaultModel: DEFAULT_OPENAI_MODEL,
        defaultBaseUrl: DEFAULT_OPENAI_BASE_URL,
      };
    case 'gemini':
      return {
        provider: 'gemini',
        defaultModel: DEFAULT_GEMINI_MODEL,
        defaultBaseUrl: 'https://generativelanguage.googleapis.com',
      };
    case 'anthropic':
      return {
        provider: 'anthropic',
        defaultModel: DEFAULT_ANTHROPIC_MODEL,
        defaultBaseUrl: DEFAULT_ANTHROPIC_BASE_URL,
      };
    case 'deepseek':
      return {
        provider: 'deepseek',
        defaultModel: PROVIDER_DEFAULTS.deepseek.model,
        defaultBaseUrl: PROVIDER_DEFAULTS.deepseek.baseUrl,
      };
    case 'groq':
      return {
        provider: 'groq',
        defaultModel: PROVIDER_DEFAULTS.groq.model,
        defaultBaseUrl: PROVIDER_DEFAULTS.groq.baseUrl,
      };
    case 'mistral':
      return {
        provider: 'mistral',
        defaultModel: PROVIDER_DEFAULTS.mistral.model,
        defaultBaseUrl: PROVIDER_DEFAULTS.mistral.baseUrl,
      };
    case 'custom':
      return {
        provider: 'custom',
        defaultModel: DEFAULT_CUSTOM_MODEL,
        defaultBaseUrl: DEFAULT_CUSTOM_BASE_URL,
      };
    default:
      return {
        provider: 'openai-compatible',
        defaultModel: PROVIDER_DEFAULTS['openai-compatible'].model,
        defaultBaseUrl: PROVIDER_DEFAULTS['openai-compatible'].baseUrl,
      };
  }
}

/**
 * Executes chat completion through the designated provider adapter
 */
export async function executeAiCompletion({
  provider,
  apiKey,
  baseUrl,
  model,
  systemPrompt,
  userMessage,
  history = [],
  timeoutMs = 30000,
  maxTokens,
  keepAlive = -1,
}) {
  const normProvider = normalizeProvider(provider);
  const defaults = getProviderDefaults(normProvider);

  const effectiveModel = model || defaults.defaultModel;
  const effectiveBaseUrl = baseUrl || defaults.defaultBaseUrl;

  switch (normProvider) {
    case 'openai':
      return callOpenAi({
        apiKey,
        baseUrl: effectiveBaseUrl,
        model: effectiveModel,
        systemPrompt,
        userMessage,
        history,
        timeoutMs,
      });

    case 'gemini':
      return callGemini({
        apiKey,
        model: effectiveModel,
        systemPrompt,
        userMessage,
        history,
        timeoutMs,
      });

    case 'anthropic':
      return callAnthropic({
        apiKey,
        baseUrl: effectiveBaseUrl,
        model: effectiveModel,
        systemPrompt,
        userMessage,
        history,
        timeoutMs,
      });

    case 'custom':
      return callCustomGateway({
        apiKey,
        baseUrl: effectiveBaseUrl,
        model: effectiveModel,
        systemPrompt,
        userMessage,
        history,
        timeoutMs,
        maxTokens,
        keepAlive,
      });

    case 'deepseek':
    case 'groq':
    case 'mistral':
    case 'openai-compatible':
    default:
      return callOpenAiCompatible({
        providerName: normProvider,
        apiKey,
        baseUrl: effectiveBaseUrl,
        model: effectiveModel,
        systemPrompt,
        userMessage,
        history,
        timeoutMs,
        maxTokens,
        keepAlive,
      });
  }
}
