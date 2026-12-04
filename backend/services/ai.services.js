const ai = require("../config/aI.JS")
const AI = require("../models/ai.models")

const { chunkTextByWords } = require("../utils/chunks")
const QueryExpansion = require("../utils/QueryExpansion")
const ReadPDF = require("../utils/ReadPdf")
const ReRanker = require("../utils/Reranking")

const ChatWithAI=async(query)=>{
    const response=await ai.models.generateContent({
        model:"gemini-3.6-flash",
        contents:query
    })
    return response.text
}

const GenerateEmbedding=async(text)=>{
    const response=await ai.models.embedContent({
        model:"gemini-embedding-001",
        contents:text
    })
    return response.embeddings[0].values
}


const ReadAndSave=async(filepath)=>{
    const read=await ReadPDF(filepath)
    const chunks=chunkTextByWords(read,500,50)
    const res=[]
    for(const chunk of chunks){
        const embedding=await GenerateEmbedding(chunk)
        const saved=await AI.create({
            text:chunk,
            embedding:embedding,
            source:filepath
        })
        res.push(saved)
    }
    return res
}


const RagAns=async(query)=>{
    const queryEmbedding=await GenerateEmbedding(query)
    const ans=await AI.aggregate([

        {
            $vectorSearch:{
                index:"vector_index",
                path:"embedding",
                queryVector:queryEmbedding,
                numCandidates:50,
                limit:5
            }
        },{
            $project:{
                text:1,
                source:1,
                score:{
                    $meta:"vectorSearchScore"
                }
            }
        }
    ])
    console.log(ans)
    const context=ans.map((doc,index)=>{
        return `${index+1} ${doc.text}`
    }).join("\n\n")
    const response=await ai.models.generateContent({
        model:"gemini-3.6-flash",
        contents:`You are an ai answer agent you have this ${query} yopu have to answer this query on the basis of provioded context which is ${context} if you not able to find throw error no context for this perticular question`
    })
    return response.text
}



const AdvancedRag=async(query)=>{
    const enhancedQuery=await QueryExpansion(query)
    const allResults=[]
    for(const query of enhancedQuery){
        const embedding=await GenerateEmbedding(query)
        const ans=await AI.aggregate([{
            $vectorSearch:{
                index:"vector_index",
                path:"embedding",
                queryVector:embedding,
                numCandidates:50,
                limit:5
            }
        },{$project:{text:1,score:{$meta:"vectorSearchScore"}}}])
        const KeywordResults=await AI.aggregate([{
            $search:{
                index:"keyword_index",
                text:{
                    query: query,
                    path:"text"
                }
            }
        },{$limit:5},{$project:{text:1,source:1,score:{$meta:"searchScore"}}}])
        const hybridResults=RRF(ans,KeywordResults)
        allResults.push(...hybridResults)
    }
    const uniqueResults = Array.from(
    new Map(
        allResults.map(item => [item.doc.text, item.doc.text])
    ).values()
);
const reRanker=await ReRanker(query,uniqueResults)
const finalResults=reRanker.filter((item)=>item.score>0).slice(0,5)
  const context=finalResults.map((item,index)=>{
   return `${index+1} ${item.text}`
}).join("\n\n")
const response=await ai.models.generateContent({
    model:"gemini-3.6-flash",
    contents:`You are a Campus AI Assistant.

Answer the user's query using ONLY the provided context.

User Query:
${query}

Context:
${context}

If the answer is not available in the context,
say that you don't have enough information.

Give a clear and concise answer.`
})
return response.text

}






const RRF=(vectorResults,KeywordResults)=>{
    const scores=new Map()

    const k=60

    vectorResults.forEach((doc,index)=>{
        const rank=index+1
        if(!scores.has(doc._id.toString())){
            scores.set(doc._id.toString(),{
                doc,
                score:0
            })
        }
        scores.get(doc._id.toString()).score+=1/(k+rank)
    })
    KeywordResults.forEach((doc,index)=>{
        const rank=index+1
        const rrfScore=1/(k+rank)
        if(!scores.has(doc._id.toString())){
            scores.set(doc._id.toString(),{
                doc,
                score:0
            })
        }
        scores.get(doc._id.toString()).score+=rrfScore
    })
    return [...scores.values()].sort((a,b)=>b.score-a.score)
}

module.exports={ChatWithAI,GenerateEmbedding,ReadAndSave,RagAns,AdvancedRag}