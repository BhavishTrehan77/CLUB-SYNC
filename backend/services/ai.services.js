const ai = require("../config/aI.JS")
const AI = require("../models/ai.models")

const { chunkTextByWords } = require("../utils/chunks")
const ReadPDF = require("../utils/ReadPdf")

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


module.exports={ChatWithAI,GenerateEmbedding,ReadAndSave,RagAns}