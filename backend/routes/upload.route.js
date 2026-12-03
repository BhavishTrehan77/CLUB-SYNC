const express = require("express");
const fs = require("fs");
const fsPromises = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const { AuthMiddleware } = require("../middleware/auth.middleware");
const { asyncHandler } = require("../config/env");
const AppError = require("../utils/AppError");

const router = express.Router();

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const MIME_TO_EXT = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif"
};

function detectImageType(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

    // PNG: 89 50 4E 47
    if (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
    ) {
        return "image/png";
    }

    // JPEG: FF D8 FF
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return "image/jpeg";
    }

    // GIF: GIF8
    if (
        buffer[0] === 0x47 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x38
    ) {
        return "image/gif";
    }

    // WEBP: RIFF....WEBP
    if (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
    ) {
        return "image/webp";
    }

    return null;
}

async function readFileHeader(filePath, byteCount = 12) {
    const handle = await fsPromises.open(filePath, "r");
    try {
        const buffer = Buffer.alloc(byteCount);
        const { bytesRead } = await handle.read(buffer, 0, byteCount, 0);
        return buffer.subarray(0, bytesRead);
    } finally {
        await handle.close();
    }
}

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        cb(null, UPLOAD_DIR);
    },
    filename: (_req, file, cb) => {
        const ext = MIME_TO_EXT[(file.mimetype || "").toLowerCase()] || "bin";
        cb(null, `${crypto.randomUUID()}.${ext}`);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: MAX_IMAGE_BYTES,
        files: 1
    },
    fileFilter: (_req, file, cb) => {
        const mime = (file.mimetype || "").toLowerCase();
        if (!MIME_TO_EXT[mime]) {
            return cb(
                new AppError("Unsupported image type. Allowed types: PNG, JPG, WEBP, GIF.", 400)
            );
        }
        return cb(null, true);
    }
});

const handleMulterSingleImage = (req, res, next) => {
    upload.single("image")(req, res, (err) => {
        if (!err) return next();
        if (err instanceof multer.MulterError) {
            if (err.code === "LIMIT_FILE_SIZE") {
                return next(new AppError("Image size must be 5 MB or smaller.", 400));
            }
            return next(new AppError(err.message || "Failed to process uploaded image.", 400));
        }
        return next(err);
    });
};

router.post(
    "/image",
    AuthMiddleware,
    handleMulterSingleImage,
    asyncHandler(async (req, res) => {
        if (!req.file) {
            throw new AppError("Please select an image file to upload.", 400);
        }

        const header = await readFileHeader(req.file.path, 12);
        const detectedMime = detectImageType(header);

        if (!detectedMime || !MIME_TO_EXT[detectedMime]) {
            await fsPromises.unlink(req.file.path).catch(() => {});
            throw new AppError("File content is not a valid PNG, JPG, WEBP, or GIF image.", 400);
        }

        return res.status(201).json({
            success: true,
            message: "Image uploaded successfully.",
            data: {
                url: `/api/uploads/${req.file.filename}`,
                filename: req.file.filename,
                mimeType: detectedMime,
                size: req.file.size
            }
        });
    })
);

module.exports = router;
