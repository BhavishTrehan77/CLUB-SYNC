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

const CreateEvent=async(data)=>{
    const response=await Event.create(data)
    return response
}

const UpdateEvent=async(eventId,data)=>{
    const event=await Event.findById(eventId)
    if(!event){
        throw new Error("event not found")
    }
    
    const response=await Event.findByIdAndUpdate(eventId,data, { new: true, runValidators: true })
    return response
}

const DeleteEvent=async(eventId)=>{
    const response=await Event.findByIdAndDelete(eventId)
    if(!response){
        throw new Error("event not found")
    }
    return response
}

module.exports={
    Getevent,
    GetEventById,
    GetMyEvent,
    CreateEvent,
    UpdateEvent,
    DeleteEvent
}
