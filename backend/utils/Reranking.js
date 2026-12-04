const { Type } = require("@google/genai");
const { getAiClient, GEMINI_CHAT_MODEL } = require("../config/ai");

/**
 * Scores candidate chunks in parallel for relevance to the user query.
 */
const ReRanker = async (query, results) => {
    if (!Array.isArray(results) || results.length === 0) {
        return [];
    }

    const ai = getAiClient();
    if (!ai) {
        return results.map((item) => ({
            text: typeof item === "string" ? item : item.text,
            source: typeof item === "string" ? "" : item.source || "",
            score: 1
        }));
    }

    const reranked = await Promise.all(
        results.map(async (item) => {
            const text = typeof item === "string" ? item : item.text;
            const source = typeof item === "string" ? "" : item.source || "";
            try {
                const result = await ai.models.generateContent({
                    model: GEMINI_CHAT_MODEL,
                    contents: `You are an AI reranker.\n\nUser Query:\n${query}\n\nCandidate Passage:\n${text}\n\nReturn score 1 if this passage is directly relevant and helpful for answering the query, or 0 if it is irrelevant.`,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                score: { type: Type.INTEGER }
                            },
                            required: ["score"]
                        }
                    }
                });

                const parsed = JSON.parse(result.text);
                return {
                    text,
                    source,
                    score: Number(parsed?.score) > 0 ? 1 : 0
                };
            } catch {
                return { text, source, score: 1 };
            }
        })
    );

    return reranked;
};

module.exports = ReRanker;
