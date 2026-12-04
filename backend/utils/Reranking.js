const { Type } = require("@google/genai");
const { getAiClient, generateContentWithFallback } = require("../config/ai");

/**
 * Scores candidate chunks in a single batched Gemini call for relevance to the user query.
 */
const ReRanker = async (query, results) => {
    if (!Array.isArray(results) || results.length === 0) {
        return [];
    }

    const normalized = results.map((item) => ({
        text: typeof item === "string" ? item : item.text,
        source: typeof item === "string" ? "" : item.source || ""
    }));

    const ai = getAiClient();
    if (!ai || normalized.length <= 2) {
        return normalized.map((item) => ({ ...item, score: 1 }));
    }

    try {
        const passagesBlock = normalized
            .map((item, idx) => `[${idx}] (${item.source || "Document"}): ${item.text.slice(0, 900)}`)
            .join("\n\n");

        const result = await generateContentWithFallback(ai, {
            contents: `You are an AI reranker.\n\nUser Query:\n${query}\n\nCandidate Passages:\n${passagesBlock}\n\nReturn an array of integer scores (1 if directly relevant and helpful, 0 if irrelevant) matching each passage index 0..${normalized.length - 1} in order.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        scores: {
                            type: Type.ARRAY,
                            items: { type: Type.INTEGER }
                        }
                    },
                    required: ["scores"]
                }
            }
        });

        const parsed = JSON.parse(result.text);
        const scores = Array.isArray(parsed?.scores) ? parsed.scores : [];
        if (scores.length > 0) {
            return normalized.map((item, idx) => ({
                ...item,
                score: Number(scores[idx] ?? 1) > 0 ? 1 : 0
            }));
        }
    } catch (err) {
        console.warn("[ai] ReRanker fallback to original ranking:", err.message);
    }

    return normalized.map((item) => ({ ...item, score: 1 }));
};

module.exports = ReRanker;
