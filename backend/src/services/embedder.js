const axios = require("axios");

async function embedChunks(chunks) {
  const texts = chunks.map((chunk) => chunk.text);
  const response = await axios.post("http://localhost:5001/embed", { texts });
  const embeddings = response.data.embeddings;

  return chunks.map((chunk, i) => ({
    index: chunk.index,
    text: chunk.text,
    wordStart: chunk.wordStart,
    wordEnd: chunk.wordEnd,
    embedding: embeddings[i],
  }));
}

module.exports = { embedChunks };
