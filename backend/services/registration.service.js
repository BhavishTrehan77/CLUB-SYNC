const Registration = require("../models/registration.model")

const RegisterEvent=async(eventId)=>{
    const data=await Registration.create({eventId:eventId})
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
    const data = await Registration.find({ eventId });
    return data;
};

module.exports = {
    RegisterEvent,
    CancelRegisteration,
    GetMyRegistration,
    GetEventRegistration
};