const fsPromises = require("fs/promises");
const {
    hasGeminiApiKey,
    getActiveChatModel,
    GEMINI_EMBEDDING_MODEL
} = require("../config/ai");
const {
    ChatWithAI,
    ReadAndSave,
    RagAns,
    AdvancedRag,
    getIngestedDocuments
} = require("../services/ai.services");
const CampusAI = require("../services/campusAI.service");
const AI = require("../models/ai.models");
const { asyncHandler } = require("../config/env");

const AiStatusController = asyncHandler(async (_req, res) => {
    const ragChunksCount = await AI.countDocuments();
    return res.json({
        success: true,
        data: {
            geminiConfigured: hasGeminiApiKey(),
            model: getActiveChatModel(),
            embeddingModel: GEMINI_EMBEDDING_MODEL,
            ragChunksCount
        }
    });
});

const ListAiDocumentsController = asyncHandler(async (_req, res) => {
    const documents = await getIngestedDocuments();
    return res.json({
        success: true,
        data: documents
    });
});

const chatWithAIController = asyncHandler(async (req, res) => {
    const response = await ChatWithAI(req.body?.query);
    return res.json({
        success: true,
        data: response
    });
});

const ReadAndSaveController = asyncHandler(async (req, res) => {
    if (!req.file?.path) {
        return res.status(400).json({
            success: false,
            message: "A PDF file is required in the 'file' field."
        });
    }

    try {
        const response = await ReadAndSave(req.file.path, req.file.originalname);
        return res.status(201).json({
            success: true,
            message: `Indexed ${response.chunksSaved} chunks from ${response.source}.`,
            data: response
        });
    } finally {
        await fsPromises.unlink(req.file.path).catch(() => {});
    }
});

const RagAnsController = asyncHandler(async (req, res) => {
    const ans = await RagAns(req.body?.query);
    return res.json({
        success: true,
        data: ans
    });
});

const AdvancedRagController = asyncHandler(async (req, res) => {
    const ans = await AdvancedRag(req.body?.query);
    return res.json({
        success: true,
        data: ans
    });
});

const CampusAIController = asyncHandler(async (req, res) => {
    const response = await CampusAI(
        req.body?.query,
        req.user?.id || null,
        req.body?.history
    );

    return res.json({
        success: true,
        data: response
    });
});

module.exports = {
    AiStatusController,
    ListAiDocumentsController,
    chatWithAIController,
    ReadAndSaveController,
    RagAnsController,
    AdvancedRagController,
    CampusAIController
};
