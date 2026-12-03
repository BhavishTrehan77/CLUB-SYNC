const {ChatWithAI,ReadAndSave,RagAns} = require("../services/ai.services")

const chatWithAIController=async(req,resp)=>{
    try{

    const response=await ChatWithAI(req.body.query)
    resp.json({
        success:true,
        data:response
    })
    }catch(err){
        resp.json({
            success:false,
            message:err.message
        })
    }
}

const ReadAndSaveController=async(req,resp)=>{
    try{
    const response=await ReadAndSave(req.file.path)
    resp.json({
        success:true,
        data:response
    })
    }catch(err){
        resp.json({
            success:false,
            message:err.message
        })
    }


}

const RagAnsController=async(req,resp)=>{
    try{
    const ans=await RagAns(req.body.query)
    resp.json({
        success:true,
        data:ans
    })
    }catch(err){
        resp.json({
            success:false,
            message:err.message
        }) 
    }
}

module.exports={chatWithAIController,ReadAndSaveController,RagAnsController}