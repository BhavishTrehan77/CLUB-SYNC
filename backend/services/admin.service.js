const Club = require("../models/club.model")

const approveClub=async(clubId)=>{
    const club=await Club.findById(clubId)
    if(!club){
        throw new Error("club not found")
    }
    club.status="approved"
    await club.save()
    return club
}

const rejectClub=async(clubId)=>{
    const club=await Club.findById(clubId)
    if(!club){
        throw new Error("club not found")
    }
    club.status="rejected"
    await club.save()
    return club
}

// this is a admin
module.exports={
    approveClub,
    rejectClub
}