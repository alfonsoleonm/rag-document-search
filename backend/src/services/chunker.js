function chunkText(text, chunkSize = 500, overlap = 50) {
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const step = chunkSize - overlap;
  const chunks = [];

  for (let i = 0; i < words.length; i += step) {
    const wordStart = i;
    const wordEnd = Math.min(i + chunkSize, words.length);
    chunks.push({
      index: chunks.length,
      text: words.slice(wordStart, wordEnd).join(" "),
      wordStart,
      wordEnd,
    });
    if (wordEnd === words.length) break;
  }

  return chunks;
}

module.exports = { chunkText };
