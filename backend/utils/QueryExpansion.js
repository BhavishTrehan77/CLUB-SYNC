const ai = require("../config/aI.JS")

const QueryExpansion=async(query)=>{
    const ans=await ai.models.generateContent({
        model:"gemini-3.6-flash",
        contents:`This is the query ${query} act like a serious worker on the query qork on this query expand this query write 3 diff diff query which had a same meaning according to the previous oen make sure it is technically correct4
        Example
        [
        "query 1",
        "query 2",
        "query 3"
        ]
        `
    })
    return JSON.parse(ans.text)
}

module.exports=QueryExpansion