const { createClub, GetMyClub, GetAllClubs } = require("../services/club.service.js");

const createClubController = async (req, res) => {
  try {
    const club = await createClub(req.body, req.user.id);

    return res.status(201).json({
      success: true,
      message: "Club application submitted successfully",
      club
    });

  } catch (error) {
    console.error("Create club error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create club"
    });
  }
};

const GetMyController=async(req,resp)=>{
  try{
    const response=await GetMyClub(req.user.id)
     return resp.status(200).json({
            success: true,
            count: response.length,
            response
        });
  }catch(err){
    resp.json({
      success:false,
      message:err.message
    })
  }
}

const GetAllClubController=async(req,resp)=>{
  try{
    const response=await GetAllClubs()
      return resp.status(200).json({
            success: true,
            count: response.length,
            response
        });
  }catch(err){
    resp.json({
      success:false,
      message:err.message
    })
  }
}

module.exports = {createClubController,GetMyController,GetAllClubController};