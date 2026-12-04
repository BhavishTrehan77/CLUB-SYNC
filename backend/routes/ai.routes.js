const express = require("express");
const {
    AiStatusController,
    ListAiDocumentsController,
    chatWithAIController,
    ReadAndSaveController,
    RagAnsController,
    AdvancedRagController,
    CampusAIController
} = require("../controllers/ai.controllers");
const upload = require("../middleware/upload");
const { AuthMiddleware, OptionalAuthMiddleware } = require("../middleware/auth.middleware");
const { Rbac } = require("../middleware/rbac");

const router = express.Router();

// Health & capabilities status
router.get("/status", AiStatusController);

// Indexed RAG documents (admins)
router.get(
    "/documents",
    AuthMiddleware,
    Rbac("club_admin", "super_admin"),
    ListAiDocumentsController
);

// Normal Gemini chat
router.post("/aiChat", chatWithAIController);

// PDF ingestion into MongoDB vector store (admins)
router.post(
    "/ingest",
    AuthMiddleware,
    Rbac("club_admin", "super_admin"),
    upload.single("file"),
    ReadAndSaveController
);

// Basic & Advanced Hybrid RAG
router.post("/ragAns", RagAnsController);
router.post("/advanced-rag", AdvancedRagController);

// Unified Campus AI Agent (Tool Calling + RAG; supports both guests & signed-in users)
router.post("/campus-ai", OptionalAuthMiddleware, CampusAIController);

module.exports = router;
