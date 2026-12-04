const { Type } = require("@google/genai");
const { getAiClient, GEMINI_CHAT_MODEL } = require("../config/ai");

/**
 * Expands a user query into 3 semantically equivalent search queries.
 * Falls back to [query] if Gemini is unconfigured or returns invalid output.
 */
const QueryExpansion = async (query) => {
    const clean = typeof query === "string" ? query.trim() : "";
    if (!clean) return [];

    const ai = getAiClient();
    if (!ai) {
        return [clean];
    }

    try {
        const ans = await ai.models.generateContent({
            model: GEMINI_CHAT_MODEL,
            contents: `Rewrite the following campus assistant query into 3 concise search queries with the same meaning for retrieving university documents.\n\nQuery: ${clean}`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });

        const parsed = JSON.parse(ans.text);
        if (Array.isArray(parsed) && parsed.length > 0) {
            const expanded = parsed.map((q) => String(q).trim()).filter(Boolean);
            return expanded.includes(clean) ? expanded : [clean, ...expanded].slice(0, 4);
        }
    } catch (err) {
        console.warn("[ai] QueryExpansion fallback to original query:", err.message);
    }

    return [clean];
};

module.exports = QueryExpansion;
