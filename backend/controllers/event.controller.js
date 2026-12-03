const { Getevent, GetEventById, GetMyEvent, CreateEvent, UpdateEvent, DeleteEvent } = require("../services/event.service")
const Event=require('../models/event.model')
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

const createEventController=async(req,resp)=>{
    try{
    const ans=await CreateEvent(req.body)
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

const updateEventController=async(req,resp)=>{
    try{
       const event=await Event.findById(req.params.eventId)
       if (!event) {
    return resp.status(404).json({
        success: false,
        message: "event not found"
    })
}
        if(req.user.role!=="super_admin" && event.createdBy.toString()!==req.user.id.toString()){
            return resp.json({
                success:false,
                message:"you are not authorized to update this event"
            })
        }
         const ans=await UpdateEvent(req.params.eventId,req.body)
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


const deleteEventController=async(req,resp)=>{
    try{
        const event=await Event.findById(req.params.eventId)
        if (!event) {
    return resp.status(404).json({
        success: false,
        message: "event not found"
    })
}
        if(req.user.role!=="super_admin" && event.createdBy.toString()!==req.user.id.toString()){
            return resp.json({
                success:false,
               message:"you are not authorized to delete this event"
            })
        }
        const ans=await DeleteEvent(req.params.eventId)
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

module.exports={
    getEventsController,
    getEventByIdController,
    getMyEventController,
    createEventController,
    updateEventController,
    deleteEventController
}