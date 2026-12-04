const fs = require("fs");
const path = require("path");
const multer = require("multer");
const AppError = require("../utils/AppError");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        cb(null, UPLOAD_DIR);
    },
    filename: (_req, file, cb) => {
        const safeName = (file.originalname || "document.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");
        cb(null, `${Date.now()}-${safeName}`);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    },
    fileFilter: (_req, file, cb) => {
        const isPdf =
            (file.mimetype || "").toLowerCase() === "application/pdf" ||
            (file.originalname || "").toLowerCase().endsWith(".pdf");
        if (!isPdf) {
            return cb(new AppError("Only PDF files are supported for knowledge-base ingestion.", 400));
        }
        return cb(null, true);
    }
});

module.exports = upload;
