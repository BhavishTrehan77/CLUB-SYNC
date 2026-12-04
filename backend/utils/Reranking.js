const ai = require("../config/aI.JS")

const ReRanker = async (query, results) => {

    const rerankedResults = []

    for (const text of results) {

        const result = await ai.models.generateContent({
            model: "gemini-3.6-flash",

            contents: `
You are an AI reranker.

User Query:
${query}

Result:
${text}

Judge how relevant this result is to the user query.

Give:
1 if the result is directly relevant and useful for answering the query.
0 if the result is irrelevant, incorrect, or does not help answer the query.

Return ONLY strict JSON.

{
    "score": 1
}
`
        })

        const score = JSON.parse(result.text)

        rerankedResults.push({
            text: text,
            score: score.score
        })
    }

    return rerankedResults
}

module.exports = ReRanker