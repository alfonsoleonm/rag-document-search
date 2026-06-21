const express = require("express");
const multer = require("multer");
const fs = require("fs/promises");
const path = require("path");
const axios = require("axios");
const { extractText } = require("../services/pdfExtractor");
const { chunkText } = require("../services/chunker");
const { embedChunks } = require("../services/embedder");
const { addChunks, search } = require("../services/vectorStore");
// const { generateAnswer } = require("../services/generator");

const router = express.Router();

const upload = multer({ dest: path.join(__dirname, "../../uploads/") });

router.post("/ingest", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "A PDF file is required." });
  }

  try {
    const documentId = req.file.originalname;
    const result = await extractText(req.file.path);
    const chunks = chunkText(result.text);
    const embedded = await embedChunks(chunks);
    addChunks(documentId, embedded);

    return res.json({ message: "ingested", documentId, totalChunks: embedded.length });
  } catch (err) {
    return res.status(500).json({ error: "Failed to ingest PDF.", detail: err.message });
  } finally {
    await fs.unlink(req.file.path).catch(() => {});
  }
});

router.post("/query", async (req, res) => {
  const { question } = req.body;
  if (!question || typeof question !== "string") {
    return res.status(400).json({ error: "A question string is required." });
  }

  try {
    const response = await axios.post("http://localhost:5001/embed", { texts: [question] });
    const queryEmbedding = response.data.embeddings[0];
    const results = search(queryEmbedding, 3);
    // const answer = await generateAnswer(question, results);
    return res.json({ answer: "LLM generation not yet configured.", results });
  } catch (err) {
    return res.status(500).json({ error: "Failed to process query.", detail: err.message });
  }
});

module.exports = router;
