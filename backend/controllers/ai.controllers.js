const {
    ChatWithAI,
    ReadAndSave,
    RagAns,
    AdvancedRag
} = require("../services/ai.services");

const CampusAI = require("../services/campusAI.services");


// Normal AI
const chatWithAIController = async (req, resp) => {
    try {

        const response = await ChatWithAI(req.body.query);

        resp.json({
            success: true,
            data: response
        });

    } catch (err) {

        resp.status(500).json({
            success: false,
            message: err.message
        });

    }
};


// PDF Ingestion
const ReadAndSaveController = async (req, resp) => {
    try {

        const response = await ReadAndSave(req.file.path);

        resp.json({
            success: true,
            data: response
        });

    } catch (err) {

        resp.status(500).json({
            success: false,
            message: err.message
        });

    }
};


// Basic RAG
const RagAnsController = async (req, resp) => {
    try {

        const ans = await RagAns(req.body.query);

        resp.json({
            success: true,
            data: ans
        });

    } catch (err) {

        resp.status(500).json({
            success: false,
            message: err.message
        });

    }
};


// Advanced RAG
const AdvancedRagController = async (req, resp) => {
    try {

        const ans = await AdvancedRag(req.body.query);

        resp.json({
            success: true,
            data: ans
        });

    } catch (err) {

        resp.status(500).json({
            success: false,
            message: err.message
        });

    }
};


// Campus AI + Tool Calling + Agent Loop
const CampusAIController = async (req, resp) => {
    try {

        const response = await CampusAI(
            req.body.query,
            req.user.id
        );

        resp.json({
            success: true,
            data: response
        });

    } catch (err) {

        resp.status(err.statusCode || 500).json({
            success: false,
            message: err.message
        });

    }
};


module.exports = {
    chatWithAIController,
    ReadAndSaveController,
    RagAnsController,
    AdvancedRagController,
    CampusAIController
};