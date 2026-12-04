const { GoogleGenAI } = require("@google/genai");

const DEFAULT_CHAT_MODEL = "gemini-2.5-flash";
const GEMINI_CHAT_MODEL = (process.env.GEMINI_MODEL || DEFAULT_CHAT_MODEL).trim();
const GEMINI_EMBEDDING_MODEL = (
    process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001"
).trim();

const FALLBACK_CHAT_MODELS = [
    GEMINI_CHAT_MODEL,
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-3.6-flash"
].filter((m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx);

let cachedClient = null;
let cachedKey = "";
let resolvedWorkingModel = "";

function getGeminiApiKey() {
    return (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
}

function hasGeminiApiKey() {
    return Boolean(getGeminiApiKey());
}

function getAiClient() {
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
        return null;
    }
    if (!cachedClient || cachedKey !== apiKey) {
        cachedClient = new GoogleGenAI({ apiKey });
        cachedKey = apiKey;
        resolvedWorkingModel = "";
    }
    return cachedClient;
}

function getActiveChatModel() {
    return resolvedWorkingModel || GEMINI_CHAT_MODEL;
}

function isModelUnavailableError(err) {
    const status = err?.status || err?.statusCode || err?.code;
    const msg = String(err?.message || "").toLowerCase();
    return (
        status === 404 ||
        msg.includes("not found") ||
        msg.includes("is not supported for generatecontent") ||
        msg.includes("does not exist") ||
        msg.includes("invalid model")
    );
}

async function generateContentWithFallback(ai, params) {
    const candidates = resolvedWorkingModel
        ? [resolvedWorkingModel, ...FALLBACK_CHAT_MODELS.filter((m) => m !== resolvedWorkingModel)]
        : FALLBACK_CHAT_MODELS;

    let lastError;
    for (const model of candidates) {
        try {
            const response = await ai.models.generateContent({
                ...params,
                model
            });
            resolvedWorkingModel = model;
            return response;
        } catch (err) {
            lastError = err;
            if (!isModelUnavailableError(err)) {
                throw err;
            }
            console.warn(`[ai] Model "${model}" unavailable, trying fallback...`);
        }
    }
    throw lastError;
}

module.exports = {
    getAiClient,
    hasGeminiApiKey,
    getActiveChatModel,
    generateContentWithFallback,
    GEMINI_CHAT_MODEL,
    GEMINI_EMBEDDING_MODEL
};
