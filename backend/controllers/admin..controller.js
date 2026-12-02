const { approveClub, rejectClub } = require("../services/admin.service")

const approveClubController=async(req,resp)=>{
    try{
    const clubId=req.params.clubId
    const response=await approveClub(clubId)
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

const rejectClubController=async(req,resp)=>{
    try{
        const clubId=req.params.clubId
        const response=await rejectClub(clubId)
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

// thsi is admin

module.exports={
    approveClubController,
    rejectClubController
}