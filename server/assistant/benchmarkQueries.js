import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { retrieveRelevantKnowledge } from './ragService.js';
import { generateAssistantReply } from './aiProvider.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const queries = [
  'What services does RSV Infotech provide?',
  'Explain cloud computing services.',
  'What are your cybersecurity solutions?',
  'How can I schedule a consultation?',
  'Explain your AI automation services.',
];

async function run() {
  console.log('====================================================');
  console.log('RSV ASSISTANT — 5-QUERY PERFORMANCE BENCHMARK');
  console.log('====================================================\n');
  console.log(`Endpoint: ${process.env.AI_BASE_URL}`);
  console.log(`Model:    ${process.env.AI_MODEL}\n`);

  const results = [];

  for (let i = 0; i < queries.length; i++) {
    const q = queries[i];
    console.log(`[Query ${i + 1}/${queries.length}]: "${q}"`);

    // 1. RAG Retrieval measurement
    const tRagStart = Date.now();
    const ragResult = await retrieveRelevantKnowledge(q, 3);
    const ragTime = Date.now() - tRagStart;

    // 2. Model Generation measurement
    const tGenStart = Date.now();
    const aiResult = await generateAssistantReply({
      message: q,
      contextChunks: ragResult.chunks,
      history: [],
    });
    const genTime = Date.now() - tGenStart;
    const totalTime = ragTime + genTime;

    console.log(`  -> RAG Retrieval Time:  ${ragTime} ms`);
    console.log(`  -> Model Gen Time:      ${genTime} ms`);
    console.log(`  -> Total Response Time: ${totalTime} ms`);
    console.log(`  -> Mode:                ${aiResult.mode} (${aiResult.provider})`);
    console.log(`  -> Reply: ${aiResult.reply.slice(0, 120).replace(/\n/g, ' ')}...\n`);

    results.push({
      query: q,
      ragTime,
      genTime,
      totalTime,
      mode: aiResult.mode,
      provider: aiResult.provider,
      sample: aiResult.reply.slice(0, 80),
    });
  }

  console.log('====================================================');
  console.log('BENCHMARK SUMMARY');
  console.log('====================================================');
  console.table(
    results.map((r, i) => ({
      Query: r.query,
      'RAG (ms)': r.ragTime,
      'Model (ms)': r.genTime,
      'Total (ms)': r.totalTime,
      Mode: r.mode,
    }))
  );
}

run().catch(console.error);
