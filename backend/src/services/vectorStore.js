const store = [];

function dotProduct(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

function magnitude(v) {
  return Math.sqrt(dotProduct(v, v));
}

function cosineSimilarity(a, b) {
  const denom = magnitude(a) * magnitude(b);
  return denom === 0 ? 0 : dotProduct(a, b) / denom;
}

function addChunks(documentId, chunks) {
  for (const chunk of chunks) {
    store.push({ documentId, index: chunk.index, text: chunk.text, embedding: chunk.embedding });
  }
}

function search(queryEmbedding, topK = 3) {
  return store
    .map((entry) => ({ ...entry, score: cosineSimilarity(queryEmbedding, entry.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(({ documentId, index, text, score }) => ({ documentId, index, text, score }));
}

function clear() {
  store.length = 0;
}

module.exports = { addChunks, search, clear };
