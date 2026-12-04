const path = require("path");
const {
    getAiClient,
    hasGeminiApiKey,
    generateContentWithFallback,
    GEMINI_EMBEDDING_MODEL
} = require("../config/ai");
const AI = require("../models/ai.models");
const AppError = require("../utils/AppError");
const { chunkTextByWords } = require("../utils/chunks");
const QueryExpansion = require("../utils/QueryExpansion");
const ReadPDF = require("../utils/ReadPdf");
const ReRanker = require("../utils/Reranking");

const requireAiClient = () => {
    const ai = getAiClient();
    if (!ai) {
        throw new AppError(
            "GEMINI_API_KEY is not configured in backend/.env.",
            503
        );
    }
    return ai;
};

const cosineSimilarity = (a, b) => {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) {
        return 0;
    }
    let dot = 0;
    let magA = 0;
    let magB = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        magA += a[i] * a[i];
        magB += b[i] * b[i];
    }
    const denom = Math.sqrt(magA) * Math.sqrt(magB);
    return denom > 0 ? dot / denom : 0;
};

const keywordFallbackDocs = async (query, limit = 5) => {
    const tokens = (query || "")
        .toLowerCase()
        .split(/\s+/)
        .map((t) => t.replace(/[^a-z0-9]/g, ""))
        .filter((t) => t.length >= 2);

    const allDocs = await AI.find({}, "text source").lean();
    if (allDocs.length === 0) return [];

    if (tokens.length === 0) {
        return allDocs.slice(0, limit).map((doc) => ({
            _id: doc._id,
            text: doc.text,
            source: doc.source,
            score: 0.1
        }));
    }

    return allDocs
        .map((doc) => {
            const lower = (doc.text || "").toLowerCase();
            const hits = tokens.reduce(
                (acc, tok) => acc + (lower.includes(tok) ? 1 : 0),
                0
            );
            return {
                _id: doc._id,
                text: doc.text,
                source: doc.source,
                score: hits / tokens.length
            };
        })
        .filter((d) => d.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
};

const vectorFallbackDocs = async (queryEmbedding, limit = 5) => {
    const allDocs = await AI.find({}, "text source embedding").lean();
    return allDocs
        .map((doc) => ({
            _id: doc._id,
            text: doc.text,
            source: doc.source,
            score: cosineSimilarity(queryEmbedding, doc.embedding)
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
};

const RRF = (vectorResults, keywordResults) => {
    const scores = new Map();
    const k = 60;

    vectorResults.forEach((doc, index) => {
        const id = String(doc._id);
        if (!scores.has(id)) {
            scores.set(id, { doc, score: 0 });
        }
        scores.get(id).score += 1 / (k + index + 1);
    });

    keywordResults.forEach((doc, index) => {
        const id = String(doc._id);
        if (!scores.has(id)) {
            scores.set(id, { doc, score: 0 });
        }
        scores.get(id).score += 1 / (k + index + 1);
    });

    return [...scores.values()].sort((a, b) => b.score - a.score);
};

const ChatWithAI = async (query) => {
    if (typeof query !== "string" || !query.trim()) {
        throw new AppError("Query is required.", 400);
    }
    const ai = requireAiClient();
    const response = await generateContentWithFallback(ai, {
        contents: query.trim()
    });
    return response.text;
};

const GenerateEmbedding = async (text) => {
    const ai = requireAiClient();
    const response = await ai.models.embedContent({
        model: GEMINI_EMBEDDING_MODEL,
        contents: text
    });
    return response.embeddings[0].values;
};

const ReadAndSave = async (filepath, originalName = "") => {
    const rawText = await ReadPDF(filepath);
    if (!rawText) {
        throw new AppError("Could not extract any readable text from the uploaded PDF.", 400);
    }

    const chunks = chunkTextByWords(rawText, 500, 50).filter((c) => c.trim().length > 0);
    if (chunks.length === 0) {
        throw new AppError("PDF contained no indexable chunks.", 400);
    }

    const sourceLabel = originalName || path.basename(filepath);
    const savedDocs = [];

    for (const chunk of chunks) {
        const embedding = await GenerateEmbedding(chunk);
        const saved = await AI.create({
            text: chunk,
            embedding,
            source: sourceLabel
        });
        savedDocs.push({
            _id: saved._id,
            source: saved.source,
            preview: chunk.slice(0, 140)
        });
    }

    return {
        source: sourceLabel,
        chunksSaved: savedDocs.length,
        chunks: savedDocs
    };
};

const runVectorSearch = async (queryEmbedding, limit = 5) => {
    try {
        const res = await AI.aggregate([
            {
                $vectorSearch: {
                    index: "vector_index",
                    path: "embedding",
                    queryVector: queryEmbedding,
                    numCandidates: 50,
                    limit
                }
            },
            {
                $project: {
                    text: 1,
                    source: 1,
                    score: { $meta: "vectorSearchScore" }
                }
            }
        ]);
        if (Array.isArray(res) && res.length > 0) {
            return res;
        }
    } catch (err) {
        console.warn("[ai] $vectorSearch fallback to cosine similarity:", err.message);
    }
    return vectorFallbackDocs(queryEmbedding, limit);
};

const runKeywordSearch = async (searchText, limit = 5) => {
    try {
        const res = await AI.aggregate([
            {
                $search: {
                    index: "default",
                    text: {
                        query: searchText,
                        path: "text"
                    }
                }
            },
            { $limit: limit },
            {
                $project: {
                    text: 1,
                    source: 1,
                    score: { $meta: "searchScore" }
                }
            }
        ]);
        if (Array.isArray(res) && res.length > 0) {
            return res;
        }
    } catch (err) {
        console.warn("[ai] $search fallback to keyword scan:", err.message);
    }
    return keywordFallbackDocs(searchText, limit);
};

/**
 * Retrieves top relevant knowledge-base chunks for either basic or hybrid+reranked RAG.
 */
const retrieveRagChunks = async (query, { advanced = true } = {}) => {
    const clean = typeof query === "string" ? query.trim() : "";
    if (!clean) return [];

    const totalDocs = await AI.countDocuments();
    if (totalDocs === 0) return [];

    if (!hasGeminiApiKey()) {
        return keywordFallbackDocs(clean, 5);
    }

    if (!advanced) {
        try {
            const queryEmbedding = await GenerateEmbedding(clean);
            return await runVectorSearch(queryEmbedding, 5);
        } catch (err) {
            console.warn("[ai] Embedding fallback to keyword search:", err.message);
            return keywordFallbackDocs(clean, 5);
        }
    }

    const expandedQueries = await QueryExpansion(clean);
    const allResults = [];

    for (const expandedQuery of expandedQueries) {
        try {
            const embedding = await GenerateEmbedding(expandedQuery);
            const [vectorResults, keywordResults] = await Promise.all([
                runVectorSearch(embedding, 5),
                runKeywordSearch(expandedQuery, 5)
            ]);
            const hybridResults = RRF(vectorResults, keywordResults);
            allResults.push(...hybridResults);
        } catch (err) {
            console.warn("[ai] Hybrid search step fallback to keyword:", err.message);
            const keywordResults = await keywordFallbackDocs(expandedQuery, 5);
            allResults.push(...keywordResults.map((doc) => ({ doc, score: doc.score || 0.1 })));
        }
    }

    const uniqueByText = Array.from(
        new Map(
            allResults
                .filter((item) => item?.doc?.text)
                .map((item) => [
                    item.doc.text,
                    { text: item.doc.text, source: item.doc.source || "" }
                ])
        ).values()
    );

    if (uniqueByText.length === 0) {
        return [];
    }

    const reranked = await ReRanker(clean, uniqueByText.slice(0, 6));
    const filtered = reranked.filter((item) => item.score > 0).slice(0, 5);
    return filtered.length > 0 ? filtered : uniqueByText.slice(0, 3);
};

const RagAns = async (query) => {
    if (typeof query !== "string" || !query.trim()) {
        throw new AppError("Query is required.", 400);
    }
    const chunks = await retrieveRagChunks(query, { advanced: false });

    if (chunks.length === 0) {
        return "I couldn't find any relevant information in the uploaded campus knowledge base yet.";
    }

    const context = chunks
        .map((doc, index) => `[${index + 1}] (${doc.source || "Document"}): ${doc.text}`)
        .join("\n\n");

    const ai = getAiClient();
    if (!ai) {
        return `From uploaded campus documents (${chunks[0].source || "Document"}):\n\n${chunks[0].text.slice(0, 600)}`;
    }

    try {
        const response = await generateContentWithFallback(ai, {
            contents: `You are a Campus AI Assistant. Answer the user's question using ONLY the provided context. If the answer is not in the context, state clearly that the uploaded documents do not contain that information.\n\nUser Query:\n${query.trim()}\n\nContext:\n${context}`
        });
        return response.text;
    } catch (err) {
        console.warn("[ai] RagAns fallback to matched context:", err.message);
        return `From uploaded campus documents (${chunks[0].source || "Document"}):\n\n${chunks[0].text.slice(0, 600)}`;
    }
};

const AdvancedRag = async (query) => {
    if (typeof query !== "string" || !query.trim()) {
        throw new AppError("Query is required.", 400);
    }
    const chunks = await retrieveRagChunks(query, { advanced: true });

    if (chunks.length === 0) {
        return "I couldn't find any relevant information in the uploaded campus knowledge base yet.";
    }

    const context = chunks
        .map((item, index) => `[${index + 1}] (${item.source || "Document"}): ${item.text}`)
        .join("\n\n");

    const ai = getAiClient();
    if (!ai) {
        return `From uploaded campus documents (${chunks[0].source || "Document"}):\n\n${chunks[0].text.slice(0, 600)}`;
    }

    try {
        const response = await generateContentWithFallback(ai, {
            contents: `You are a Campus AI Assistant.\n\nAnswer the user's query using ONLY the provided context.\n\nUser Query:\n${query.trim()}\n\nContext:\n${context}\n\nIf the answer is not available in the context, say that you don't have enough information.\nGive a clear and concise answer.`
        });
        return response.text;
    } catch (err) {
        console.warn("[ai] AdvancedRag fallback to matched context:", err.message);
        return `From uploaded campus documents (${chunks[0].source || "Document"}):\n\n${chunks[0].text.slice(0, 600)}`;
    }
};

const getIngestedDocuments = async () => {
    return AI.aggregate([
        {
            $group: {
                _id: "$source",
                chunksCount: { $sum: 1 }
            }
        },
        {
            $project: {
                _id: 0,
                source: { $ifNull: ["$_id", "Unknown source"] },
                chunksCount: 1
            }
        },
        { $sort: { source: 1 } }
    ]);
};

module.exports = {
    ChatWithAI,
    GenerateEmbedding,
    ReadAndSave,
    RagAns,
    AdvancedRag,
    retrieveRagChunks,
    getIngestedDocuments
};
