/**
 * RAG Service — Retrieval-Augmented Generation pipeline
 *
 * Retrieves the most relevant products from the local JSON dataset
 * based on keyword matching and a simple scoring algorithm.
 * Top results are injected into the LLM prompt as context.
 */

import products from '../data/products.json';

const TOP_K = 3; // Number of top results to return

/**
 * Score a product against a query using keyword overlap.
 * @param {object} product
 * @param {string} query
 * @returns {number} relevance score
 */
function scoreProduct(product, query) {
  const lower = query.toLowerCase();
  const tokens = lower.split(/\s+/);
  let score = 0;

  const searchFields = [
    product.name?.toLowerCase() ?? '',
    product.category?.toLowerCase() ?? '',
    product.brand?.toLowerCase() ?? '',
    product.description?.toLowerCase() ?? '',
    ...(product.tags ?? []).map((t) => t.toLowerCase()),
  ].join(' ');

  for (const token of tokens) {
    if (searchFields.includes(token)) {
      score += 1;
    }
  }

  // Boost score for exact name match
  if (product.name?.toLowerCase().includes(lower)) {
    score += 2;
  }

  return score;
}

/**
 * Retrieve top-K relevant products for a given query.
 * @param {string} query
 * @returns {object[]} array of matching products
 */
export function retrieveProducts(query) {
  const scored = products
    .map((product) => ({ product, score: scoreProduct(product, query) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K)
    .map(({ product }) => product);

  return scored;
}

/**
 * Build a context string from retrieved products to inject into the LLM prompt.
 * @param {object[]} products
 * @returns {string}
 */
export function buildContext(retrievedProducts) {
  if (!retrievedProducts.length) {
    return 'No matching products found in the catalog.';
  }

  return retrievedProducts
    .map(
      (p) =>
        `- ${p.name} (${p.brand}) | Category: ${p.category} | Price: $${p.price} | Rating: ${p.rating}/5\n  ${p.description}`
    )
    .join('\n\n');
}
