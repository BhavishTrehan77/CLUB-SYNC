const Event=require('../models/event.model')


const Getevent=async()=>{
    const response=await Event.find()
    return response
}



const GetEventById=async(eventId)=>{
    const response=await Event.findById(eventId)
    if(!response){
        throw new Error("event not found")
    }
    return response
}


const GetMyEvent=async(userId)=>{
    const response=await Event.find({createdBy:userId})
    return response
}

module.exports={
    Getevent,
    GetEventById,
    GetMyEvent
}