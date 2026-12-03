const Registration = require("../models/registration.model")

const RegisterEvent=async(eventId,userId)=>{
    const data=await Registration.create({eventId:eventId,userId})
    return data
    
}

const CancelRegisteration=async(eventId,userId)=>{
    const data=await Registration.findOneAndDelete({eventId,userId})
    return data
}

const GetMyRegistration=async(userId)=>{
    const data=await Registration.find({userId:userId})
    return data
}

const GetEventRegistration = async (eventId) => {
    const existing=await Registration.findById(eventId)
    if(existing){
        throw new Error("already registered event")
    }
    const data = await Registration.find({ eventId });
    return data;
};

module.exports = {
    RegisterEvent,
    CancelRegisteration,
    GetMyRegistration,
    GetEventRegistration
};