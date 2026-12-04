const fs = require("fs");
const { PDFParse } = require("pdf-parse");

/**
 * Extracts plain text from a PDF file on disk.
 */
const ReadPDF = async (filepath) => {
    const buffer = fs.readFileSync(filepath);
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    if (typeof parser.destroy === "function") {
        await parser.destroy().catch(() => {});
    }
    return (result?.text || "").trim();
};

module.exports = ReadPDF;
