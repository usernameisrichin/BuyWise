/**
 * LLM Service
 *
 * Supports three deployment modes:
 *  1. CLOUD  — Gemma via backend API (production)
 *  2. LOCAL  — Gemma via Ollama running locally
 *  3. ONDEVICE — Gemma e2b running fully on-device (experimental)
 *
 * Set LLM_MODE in your .env or app config to switch modes.
 */

// Replace with your actual endpoints
const CLOUD_API_URL = process.env.EXPO_PUBLIC_CLOUD_API_URL ?? 'https://your-backend.example.com/api/chat';
const OLLAMA_URL = process.env.EXPO_PUBLIC_OLLAMA_URL ?? 'http://localhost:11434/api/generate';
const LLM_MODE = process.env.EXPO_PUBLIC_LLM_MODE ?? 'cloud'; // 'cloud' | 'local' | 'ondevice'

/**
 * Build the full prompt with RAG context.
 * @param {string} query
 * @param {string} context
 * @returns {string}
 */
function buildPrompt(query, context) {
  return `You are a helpful product assistant. Answer ONLY product-related questions.
Use the following product catalog context to answer the user's query.

CONTEXT:
${context}

USER QUERY: ${query}

Provide a concise, helpful response based only on the products listed above.`;
}

/**
 * Query via cloud backend (recommended for production).
 */
async function queryCloud(prompt) {
  const response = await fetch(CLOUD_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  if (!response.ok) throw new Error(`Cloud API error: ${response.status}`);
  const data = await response.json();
  return data.response ?? data.text ?? '';
}

/**
 * Query Gemma via Ollama (local development).
 */
async function queryOllama(prompt) {
  const response = await fetch(OLLAMA_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gemma', prompt, stream: false }),
  });
  if (!response.ok) throw new Error(`Ollama error: ${response.status}`);
  const data = await response.json();
  return data.response ?? '';
}

/**
 * On-device inference (Gemma e2b — placeholder).
 * Replace with actual on-device inference SDK integration.
 */
async function queryOnDevice(prompt) {
  // TODO: integrate on-device Gemma e2b SDK
  throw new Error('On-device inference not yet configured. Please integrate the Gemma e2b SDK.');
}

/**
 * Main entry point: query the configured LLM with RAG context.
 * @param {string} userQuery
 * @param {string} ragContext
 * @returns {Promise<string>}
 */
export async function queryLLM(userQuery, ragContext) {
  const prompt = buildPrompt(userQuery, ragContext);

  switch (LLM_MODE) {
    case 'local':
      return queryOllama(prompt);
    case 'ondevice':
      return queryOnDevice(prompt);
    case 'cloud':
    default:
      return queryCloud(prompt);
  }
}
