const express = require("express");

const {
    chatWithAIController,
    ReadAndSaveController,
    RagAnsController,
    AdvancedRagController,
    CampusAIController
} = require("../controllers/ai.controllers");

const upload = require("../middleware/upload");
const authMiddleware = require("../middleware/authMiddleware");
const { AuthMiddleware } = require("../middleware/auth.middleware");

const router = express.Router();


// Normal AI
router.post(
    "/aiChat",
    chatWithAIController
);


// PDF ingestion
router.post(
    "/ingest",
    upload.single("file"),
    ReadAndSaveController
);


// Basic RAG
router.post(
    "/ragAns",
    RagAnsController
);


// Advanced RAG
router.post(
    "/advanced-rag",
    AdvancedRagController
);


// Campus AI
router.post(
    "/campus-ai",
    AuthMiddleware,
    CampusAIController
);


module.exports = router;