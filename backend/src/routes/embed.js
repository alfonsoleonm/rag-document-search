const express = require("express");
const multer = require("multer");
const fs = require("fs/promises");
const path = require("path");
const { extractText } = require("../services/pdfExtractor");
const { chunkText } = require("../services/chunker");
const { embedChunks } = require("../services/embedder");

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, "../../uploads/"),
});

router.post("/", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "A PDF file is required." });
  }

  try {
    const result = await extractText(req.file.path);
    const chunks = chunkText(result.text);
    const embedded = await embedChunks(chunks);

    return res.json({
      totalChunks: embedded.length,
      embeddingDimensions: embedded[0]?.embedding.length ?? 0,
      chunks: embedded.map(({ index, text, embedding }) => ({ index, text, embedding })),
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to embed PDF.", detail: err.message });
  } finally {
    await fs.unlink(req.file.path).catch(() => {});
  }
});

module.exports = router;
