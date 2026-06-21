const fs = require("fs/promises");
const path = require("path");
const { pathToFileURL } = require("url");
const pdfParse = require("pdf-parse");
const { createCanvas } = require("canvas");
const Tesseract = require("tesseract.js");

const PDFJS_WORKER_SRC = pathToFileURL(
  path.resolve(path.dirname(require.resolve("pdfjs-dist/legacy/build/pdf.mjs")), "pdf.worker.mjs")
).href;

const PDFJS_STANDARD_FONTS = pathToFileURL(
  path.resolve(path.dirname(require.resolve("pdfjs-dist/package.json")), "standard_fonts/")
).href;

const canvasFactory = {
  create(w, h) {
    const canvas = createCanvas(w, h);
    return { canvas, context: canvas.getContext("2d") };
  },
  reset(obj, w, h) {
    obj.canvas.width = w;
    obj.canvas.height = h;
  },
  destroy(obj) {
    obj.canvas.width = 0;
    obj.canvas.height = 0;
  },
};

async function ocrPDF(buffer) {
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;

  const pdf = await pdfjsLib
    .getDocument({ data: new Uint8Array(buffer), standardFontDataUrl: PDFJS_STANDARD_FONTS })
    .promise;

  const worker = await Tesseract.createWorker("eng");
  const pageTexts = [];

  try {
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = createCanvas(viewport.width, viewport.height);

      await page.render({ canvasContext: canvas.getContext("2d"), viewport, canvasFactory }).promise;
      page.cleanup();

      const { data: { text } } = await worker.recognize(canvas.toBuffer("image/png"));
      pageTexts.push(text.trim());
    }
  } finally {
    await worker.terminate();
  }

  return pageTexts.join("\n\n");
}

async function extractText(filePath) {
  const buffer = await fs.readFile(filePath);
  if (buffer.slice(0, 4).toString("ascii") !== "%PDF") {
    throw new Error("File does not appear to be a valid PDF");
  }

  const { text } = await pdfParse(buffer);
  if (text.trim().length >= 50) {
    return { method: "text-layer", text: text.trim() };
  }

  console.log("Scanned PDF detected — running OCR");
  const ocrText = await ocrPDF(buffer);
  return { method: "ocr", text: ocrText };
}

module.exports = { extractText };
