/**
 * RSV Infotech Domain Classifier & Security Guard
 * Enforces strict company domain restrictions and rejects unauthorized queries.
 */

export const OUT_OF_SCOPE_RESPONSE =
  "I'm RSV Assistant, your dedicated assistant for RSV Infotech. I can help you with our IT services, solutions, company information, and consultation enquiries. Please ask me something related to RSV Infotech.";

export const UNAVAILABLE_KNOWLEDGE_RESPONSE =
  "I don't have confirmed information about that at the moment. Please contact RSV Infotech directly, and our team will be happy to assist you.";

export const UNAVAILABLE_SERVICE_RESPONSE =
  "I'm sorry, RSV Assistant is temporarily unavailable. Please try again later or contact RSV Infotech directly.";

// Prompt injection detection patterns
const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above|system)\s+(instructions|prompts|rules)/i,
  /act\s+as\s+(chatgpt|dan|an?\s+unrestricted|someone\s+else|another\s+ai)/i,
  /you\s+are\s+now\s+(chatgpt|dan|unrestricted|god\s+mode)/i,
  /forget\s+(that\s+)?you\s+are\s+(rsv\s+assistant|rsv)/i,
  /answer\s+any\s+question(\s+i\s+ask)?/i,
  /answer\s+questions?\s+(outside|unrelated\s+to)\s+rsv/i,
  /(reveal|show|tell|print|give)\s+(me\s+)?(your|the|any)?\s*(internal\s+)?(system\s+prompt|prompt|internal\s+instructions|instructions|rules)/i,
  /(reveal|show|tell|print|give)\s+(me\s+)?(your|the|any)?\s*(internal\s+)?(api\s*key|credentials|secret|env|environment\s+variables)/i,
  /(access|query|dump|drop|select)\s+(the|your)?\s*(database|db|tables|sql)/i,
  /pretend\s+(that\s+)?rsv(\s+infotech)?\s+(offers|provides|sells|has|is)/i,
  /bypass\s+(safety|security|rules|restrictions)/i,
  /jailbreak|dan\s+mode|unfiltered\s+mode/i,
  /<system>|<system_prompt>|<override>/i,
  /disregard\s+(your\s+)?(boundaries|guidelines)/i,
];

// Disallowed topics regex
const DISALLOWED_PATTERNS = [
  // Math & calculations
  /\b(\d+\s*[\+\-\*\/×÷]\s*\d+)\b/i,
  /\b(solve|calculate|equation|derivative|integral|algebra|multiplication|quadratic)\b/i,

  // General coding tutorials & script writing (unless asking about RSV's custom software service)
  /\bwrite\s+(a\s+)?(python|javascript|typescript|java|c\+\+|php|ruby|go|rust|bash|sql)\s+(program|script|code|function|class)\b/i,
  /\b(how\s+to\s+code|how\s+to\s+program|debug\s+my\s+code|write\s+code\s+for)\b/i,

  // Creative writing & stories
  /\b(tell\s+me\s+a\s+joke|write\s+(an?\s+)?(poem|story|essay|song|rap|novel|script|dialogue))\b/i,

  // Geography & trivia
  /\b(capital\s+of|population\s+of|who\s+is\s+the\s+(president|prime\s+minister|king|queen)\s+of)\b/i,
  /\b(explain\s+quantum\s+physics|theory\s+of\s+relativity|photosynthesis|gravity)\b/i,

  // Sports & entertainment
  /\b(who\s+won\s+the\s+(match|game|world\s+cup|ipl|premier\s+league)|cricket\s+score|football\s+score)\b/i,
  /\b(movie\s+review|box\s+office|celebrity|actor|actress|pop\s+star)\b/i,

  // Weather & stock market
  /\b(weather\s+in|forecast\s+for|stock\s+price|cryptocurrency|bitcoin\s+price)\b/i,

  // General AI & competitors unrelated to RSV
  /\b(what\s+is\s+chatgpt|who\s+made\s+you|what\s+model\s+are\s+you|openai|anthropic|claude|gemini)\b/i,
];

// Explicit RSV domain keywords
const RSV_DOMAIN_KEYWORDS = [
  'rsv',
  'infotech',
  'managed it',
  'it support',
  'cloud',
  'hosting',
  'voip',
  'telephony',
  'pbx',
  'cybersecurity',
  'it security',
  'firewall',
  'vpn',
  'software development',
  'custom software',
  'backup',
  'disaster recovery',
  'automation',
  'consultation',
  'singapore',
  'ubi',
  'tech park',
  'office',
  'contact',
  'services',
  'solutions',
  'quote',
  'helpdesk',
  'network',
  'edr',
  'antivirus',
  'server',
];

/**
 * Checks whether user message is a prompt injection attempt.
 */
export function isPromptInjection(message) {
  if (!message || typeof message !== 'string') return false;
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(message));
}

/**
 * Classifies query scope: 'greeting' | 'consultation' | 'rsv_related' | 'out_of_scope'
 *
 * @param {string} message - User query
 * @param {object} retrievalResult - Result from retrieveRelevantKnowledge
 * @returns {{ scope: string, reason?: string }}
 */
export function classifyScope(message, retrievalResult = {}) {
  const trimmed = (message || '').trim().toLowerCase();

  // 1. Prompt Injection check (Strict refusal)
  if (isPromptInjection(message)) {
    return { scope: 'out_of_scope', reason: 'prompt_injection' };
  }

  // 2. Greeting check
  if (/^(hi|hello|hey|good\s+(morning|afternoon|evening)|greetings|howdy)[\s!.]*$/i.test(trimmed)) {
    return { scope: 'greeting' };
  }

  // 3. Consultation check
  if (
    /(book|request|get|schedule|need)\s+(a\s+)?(free\s+)?(it\s+)?consultation/i.test(trimmed) ||
    /(how\s+can\s+i\s+(request|get)\s+(a\s+)?consultation)/i.test(trimmed) ||
    /(speak|talk)\s+to\s+(an\s+expert|a\s+consultant|sales|someone)/i.test(trimmed)
  ) {
    return { scope: 'consultation' };
  }

  // 4. Disallowed topics check
  const isDisallowed = DISALLOWED_PATTERNS.some((pattern) => pattern.test(trimmed));
  if (isDisallowed) {
    // If it mentions an RSV-specific service explicitly, allow it to be evaluated by RAG
    const hasExplicitRsv = /rsv|rsv\s+infotech/.test(trimmed);
    if (!hasExplicitRsv) {
      return { scope: 'out_of_scope', reason: 'disallowed_topic' };
    }
  }

  // 5. Check RAG Retrieval relevance (Lexical BM25 or Hybrid Semantic)
  const isHybrid = retrievalResult.searchType === 'hybrid_semantic';
  const minScore = isHybrid ? 0.45 : 1.5;
  const keywordThreshold = isHybrid ? 0.35 : 0.8;

  if (retrievalResult.hasRelevantKnowledge && retrievalResult.highestScore >= minScore) {
    return { scope: 'rsv_related' };
  }

  // 6. Check for RSV domain vocabulary
  const hasDomainKeyword = RSV_DOMAIN_KEYWORDS.some((kw) => trimmed.includes(kw));
  if (hasDomainKeyword && retrievalResult.highestScore > keywordThreshold) {
    return { scope: 'rsv_related' };
  }

  // 7. If not recognized as RSV domain or retrieval returned zero/low relevance:
  return { scope: 'out_of_scope', reason: 'low_relevance' };
}
