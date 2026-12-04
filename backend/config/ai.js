const { GoogleGenAI } = require("@google/genai");

const GEMINI_CHAT_MODEL = (process.env.GEMINI_MODEL || "gemini-3.8-flash").trim();
const GEMINI_EMBEDDING_MODEL = (
    process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001"
).trim();

let cachedClient = null;
let cachedKey = "";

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
    }
    return cachedClient;
}

module.exports = {
    getAiClient,
    hasGeminiApiKey,
    GEMINI_CHAT_MODEL,
    GEMINI_EMBEDDING_MODEL
};
