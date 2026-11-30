import { KNOWLEDGE_CHUNKS } from './knowledgeBase.js';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Persistent storage path for document embeddings
const DATA_DIR = path.resolve(__dirname, './data');
const EMBEDDINGS_CACHE_FILE = path.join(DATA_DIR, 'embeddingsCache.json');

// Stopwords set for token filtering
const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'and', 'a', 'an', 'in', 'to', 'for', 'of',
  'with', 'as', 'by', 'that', 'this', 'it', 'from', 'or', 'be', 'are', 'was',
  'were', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'can',
  'could', 'should', 'would', 'may', 'might', 'will', 'shall', 'you', 'your',
  'we', 'our', 'what', 'how', 'where', 'when', 'why', 'who', 'tell', 'me',
  'about', 'please', 'i', 'need', 'want', 'give', 'show', 'us', 'some'
]);

/**
 * Tokenize and normalize text into clean lowercase word stems/tokens
 */
export function tokenize(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .toLowerCase()
    .replace(/[^\w\s+]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

/**
 * Robust token matching: exact match, substring containment, or 4+ letter root prefix match
 */
export function tokenMatches(docToken, queryToken) {
  if (!docToken || !queryToken) return false;
  if (docToken === queryToken) return true;
  if (docToken.includes(queryToken) || queryToken.includes(docToken)) return true;

  // Root prefix matching for words of length >= 4 (e.g. locat matches location & located)
  if (docToken.length >= 4 && queryToken.length >= 4) {
    const minPrefix = Math.min(docToken.length, queryToken.length, 5);
    return docToken.slice(0, minPrefix) === queryToken.slice(0, minPrefix);
  }
  return false;
}

// -------------------------------------------------------------
// MATHEMATICAL BM25 RETRIEVAL ENGINE
// Formulation: BM25(D, Q) = sum( IDF(q) * (f(q,D)*(k1+1)) / (f(q,D) + k1*(1 - b + b*(|D|/avgdl))) )
// Parameters: k1 = 1.5, b = 0.75
// -------------------------------------------------------------
const BM25_K1 = 1.5;
const BM25_B = 0.75;

let bm25CorpusStats = null;

/**
 * Precomputes document frequencies, document lengths, and Robertson-Spärck Jones IDF table.
 */
function initializeBM25() {
  const N = KNOWLEDGE_CHUNKS.length;
  const docTokens = new Map();
  const docFrequencies = new Map();
  let totalLength = 0;

  for (const chunk of KNOWLEDGE_CHUNKS) {
    const titleTokens = tokenize(chunk.title);
    const bodyTokens = tokenize(chunk.text);
    const kwTokens = (chunk.keywords || []).flatMap((k) => tokenize(k));

    const allTokens = [...titleTokens, ...bodyTokens, ...kwTokens];
    const docLen = allTokens.length;
    docTokens.set(chunk.id, { titleTokens, bodyTokens, kwTokens, docLen });
    totalLength += docLen;

    const uniqueTokens = new Set(allTokens);
    for (const t of uniqueTokens) {
      docFrequencies.set(t, (docFrequencies.get(t) || 0) + 1);
    }
  }

  const avgdl = totalLength / (N || 1);

  // Compute Robertson-Spärck Jones IDF: ln(1 + (N - DF + 0.5) / (DF + 0.5))
  const idfTable = new Map();
  for (const [token, df] of docFrequencies.entries()) {
    const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
    idfTable.set(token, Math.max(idf, 0.05));
  }

  bm25CorpusStats = {
    N,
    avgdl,
    docTokens,
    idfTable,
  };
}

// Initialize on load
initializeBM25();

/**
 * Computes standard BM25 score for a query against a knowledge chunk with field-specific boosts.
 */
export function computeBM25Score(queryTokens, chunk) {
  if (!bm25CorpusStats) initializeBM25();
  if (!queryTokens.length) return 0;

  const { avgdl, docTokens, idfTable } = bm25CorpusStats;
  const stats = docTokens.get(chunk.id);
  if (!stats) return 0;

  const docLen = stats.docLen;
  const K = BM25_K1 * (1 - BM25_B + BM25_B * (docLen / avgdl));

  let score = 0;

  for (const token of queryTokens) {
    const idf = idfTable.get(token) || Math.log(1 + bm25CorpusStats.N);

    // Boosted frequencies: keywords 4x, title 3x, body 1x
    const kwMatches = stats.kwTokens.filter((t) => tokenMatches(t, token)).length;
    const titleMatches = stats.titleTokens.filter((t) => tokenMatches(t, token)).length;
    const bodyMatches = stats.bodyTokens.filter((t) => tokenMatches(t, token)).length;

    const boostedFreq = kwMatches * 4.0 + titleMatches * 3.0 + bodyMatches * 1.0;

    if (boostedFreq > 0) {
      const tfWeight = (boostedFreq * (BM25_K1 + 1)) / (boostedFreq + K);
      score += idf * tfWeight;
    }
  }

  return score;
}

// -------------------------------------------------------------
// PERSISTENT EMBEDDING ENGINE & HYBRID SEARCH
// -------------------------------------------------------------

/**
 * Load persistent embeddings from disk
 */
function loadCachedEmbeddings() {
  try {
    if (fs.existsSync(EMBEDDINGS_CACHE_FILE)) {
      const data = JSON.parse(fs.readFileSync(EMBEDDINGS_CACHE_FILE, 'utf8'));
      if (data && typeof data.embeddings === 'object') {
        return new Map(Object.entries(data.embeddings));
      }
    }
  } catch (err) {
    console.warn('[RAG] Could not read persistent embeddings cache:', err.message);
  }
  return new Map();
}

/**
 * Save persistent embeddings to disk
 */
function saveCachedEmbeddings(map, model) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const obj = {
      model: model || 'default',
      updatedAt: new Date().toISOString(),
      embeddings: Object.fromEntries(map.entries()),
    };
    fs.writeFileSync(EMBEDDINGS_CACHE_FILE, JSON.stringify(obj, null, 2), 'utf8');
  } catch (err) {
    console.warn('[RAG] Could not save persistent embeddings cache:', err.message);
  }
}

const memoryEmbeddingsCache = loadCachedEmbeddings();

/**
 * Cosine similarity between two float vectors
 */
export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Generates an embedding vector using the configured embedding provider.
 */
export async function getEmbedding(text) {
  const explicitEmbeddingProvider = (process.env.AI_EMBEDDING_PROVIDER || '').trim().toLowerCase();
  const rawProvider = explicitEmbeddingProvider || (process.env.AI_PROVIDER || '').toLowerCase();

  // If no explicit embedding provider is set, only attempt embeddings if main provider is official openai or gemini
  if (!explicitEmbeddingProvider && rawProvider !== 'openai' && rawProvider !== 'gemini') {
    return null;
  }

  const provider = explicitEmbeddingProvider || rawProvider;
  const apiKey = process.env.AI_EMBEDDING_API_KEY || process.env.AI_API_KEY;
  const baseUrl = process.env.AI_EMBEDDING_BASE_URL || process.env.AI_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.AI_EMBEDDING_MODEL || (provider === 'gemini' ? 'text-embedding-004' : 'text-embedding-3-small');
  const timeoutMs = parseInt(process.env.AI_REQUEST_TIMEOUT || '15000', 10);

  if (!apiKey || !apiKey.trim() || provider === 'none') {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: `models/${model}`,
          content: { parts: [{ text }] },
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      return data?.embedding?.values || null;
    }

    // Default: OpenAI or compatible endpoint
    const url = `${baseUrl.replace(/\/+$/, '')}/embeddings`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        input: text,
        model,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return null;
    const data = await res.json();
    return data?.data?.[0]?.embedding || null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

/**
 * Ensure document embeddings exist for all chunks in the knowledge base.
 */
export async function ensureDocumentEmbeddings() {
  let modified = false;
  const model = process.env.AI_EMBEDDING_MODEL || 'default';

  for (const chunk of KNOWLEDGE_CHUNKS) {
    if (!memoryEmbeddingsCache.has(chunk.id)) {
      const vec = await getEmbedding(`${chunk.title}. ${chunk.text}`);
      if (vec) {
        memoryEmbeddingsCache.set(chunk.id, vec);
        modified = true;
      }
    }
  }

  if (modified) {
    saveCachedEmbeddings(memoryEmbeddingsCache, model);
  }
}

/**
 * Hybrid retrieval engine: BM25 Lexical + Cosine Semantic Search
 *
 * @param {string} query - User message
 * @param {number} topK - Maximum chunks to return (default: 4)
 * @returns {Promise<{ chunks: Array<object>, hasRelevantKnowledge: boolean, highestScore: number, searchType: string }>}
 */
export async function retrieveRelevantKnowledge(query, topK = 4) {
  const queryTokens = tokenize(query);

  if (!queryTokens.length) {
    return {
      chunks: [],
      hasRelevantKnowledge: false,
      highestScore: 0,
      searchType: 'none',
    };
  }

  // 1. Attempt semantic embedding for query
  let queryEmbedding = null;
  try {
    queryEmbedding = await getEmbedding(query);
    if (queryEmbedding) {
      await ensureDocumentEmbeddings();
    }
  } catch {
    queryEmbedding = null;
  }

  // 2. Score all knowledge chunks with BM25
  let maxBm25 = 0;
  const chunkScores = KNOWLEDGE_CHUNKS.map((chunk) => {
    const bm25Score = computeBM25Score(queryTokens, chunk);
    if (bm25Score > maxBm25) maxBm25 = bm25Score;

    let vectorScore = 0;
    if (queryEmbedding && memoryEmbeddingsCache.has(chunk.id)) {
      vectorScore = cosineSimilarity(queryEmbedding, memoryEmbeddingsCache.get(chunk.id));
    }

    return {
      ...chunk,
      bm25Score,
      vectorScore,
    };
  });

  // 3. Normalize and combine scores
  const scored = chunkScores.map((c) => {
    const normalizedBm25 = maxBm25 > 0 ? c.bm25Score / maxBm25 : 0;
    let combinedScore = c.bm25Score;

    if (queryEmbedding && c.vectorScore > 0) {
      combinedScore = normalizedBm25 * 0.4 + c.vectorScore * 0.6;
    }

    return {
      ...c,
      score: combinedScore,
    };
  });

  // 4. Sort descending by score
  scored.sort((a, b) => b.score - a.score);

  const highestScore = scored[0]?.score || 0;
  const isHybrid = Boolean(queryEmbedding);

  // Dynamic threshold: BM25 score >= 1.5 or hybrid combined score >= 0.45
  const hasRelevantKnowledge = isHybrid ? highestScore >= 0.45 : highestScore >= 1.5;

  // Retrieve topK chunks that pass minimal relevance threshold
  const threshold = isHybrid ? 0.35 : 0.8;
  const topChunks = scored.slice(0, topK).filter((c) => c.score >= threshold);

  return {
    chunks: topChunks,
    hasRelevantKnowledge: topChunks.length > 0 && hasRelevantKnowledge,
    highestScore,
    searchType: isHybrid ? 'hybrid_semantic' : 'lexical_bm25',
  };
}
