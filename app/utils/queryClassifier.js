/**
 * QueryClassifier
 * Determines whether a user query is product-related.
 * Only product queries proceed to RAG + LLM pipeline.
 */

const PRODUCT_KEYWORDS = [
  'product', 'buy', 'price', 'cost', 'cheap', 'expensive', 'recommend',
  'compare', 'search', 'find', 'show', 'list', 'best', 'top', 'review',
  'rating', 'brand', 'category', 'discount', 'offer', 'deal', 'available',
  'stock', 'shop', 'purchase', 'order', 'feature', 'specification', 'spec',
];

/**
 * Returns true if the query is product-related.
 * @param {string} query
 * @returns {boolean}
 */
export function isProductQuery(query) {
  if (!query || typeof query !== 'string') return false;
  const lower = query.toLowerCase();
  return PRODUCT_KEYWORDS.some((keyword) => lower.includes(keyword));
}

export const NON_PRODUCT_RESPONSE =
  "I can only help with product-related queries. Try asking me to search for products, compare prices, or get recommendations!";
