
const ChunkText=(text,TextSize,overlap)=>{
    const res=[]
    for(let i=0;i<text.length;i+=TextSize-overlap){
        const SlicedAns=text.slice(i,i+TextSize)
        res.push(SlicedAns)
    }
    return res
}

const chunkTextByWords=(text,TextSize,overlap)=>{
    const res=[]
    const words=text.trim().split(/\s+/)
    for(let i=0;i<words.length;i+=TextSize-overlap){
        const SlicedAns=words.slice(i,i+TextSize).join("\n")
        res.push(SlicedAns)
    }
    return res
}


module.exports={
    ChunkText,
    chunkTextByWords
}