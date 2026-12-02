const { Getevent, GetEventById, GetMyEvent } = require("../services/event.service")

const getEventsController=async(req,resp)=>{
    try{
    const data=await Getevent()
    resp.json({
        success:true,
        data
    })
    }catch(err){
        resp.json({
            success:false,
            message:err.message
        })
    }
}

const getEventByIdController=async(req,resp)=>{
    try{
        const eventId=req.params.eventId
        const data=await GetEventById(eventId)
        resp.json({
            success:true,
            data
        })
    }catch(err){
        resp.json({
            success:false,
            message:err.message
        })
    }
}

const getMyEventController=async(req,resp)=>{
    try{
        const user=await GetMyEvent(req.user.id)
        resp.json({
            success:true,
            data:user
        })
    }catch(err){
        resp.json({
            success:false,
            message:err.message
        })
    }
}

module.exports={
    getEventsController,
    getEventByIdController,
    getMyEventController
}