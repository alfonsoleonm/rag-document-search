const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function generateAnswer(question, chunks) {
  const context = chunks
    .map((c, i) => `[${i + 1}] (${c.documentId}, chunk ${c.index})\n${c.text}`)
    .join("\n\n");

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `You are a contract analyst. Answer the question using only the excerpts below. If the answer cannot be found in the excerpts, say so.\n\nExcerpts:\n${context}\n\nQuestion: ${question}`,
      },
    ],
  });

  return message.content[0].text;
}

module.exports = { generateAnswer };
