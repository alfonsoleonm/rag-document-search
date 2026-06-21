const express = require("express");
const multer = require("multer");
const fs = require("fs/promises");
const path = require("path");
const { extractText } = require("../services/pdfExtractor");
const { chunkText } = require("../services/chunker");

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, "../../uploads/"),
});

router.post("/", upload.single("file"), async (req, res) => {
  console.log("req.file:", req.file);
  if (!req.file) {
    return res.status(400).json({ error: "A PDF file is required." });
  }

  try {
    const result = await extractText(req.file.path);
    const words = result.text.split(/\s+/).filter((w) => w.length > 0);
    const chunks = chunkText(result.text);
    return res.json({
      method: result.method,
      totalWords: words.length,
      totalChunks: chunks.length,
      chunks,
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to extract text from PDF.", detail: err.message });
  } finally {
    await fs.unlink(req.file.path).catch(() => {});
  }
});

module.exports = router;
