

const mongoose=require("mongoose");

const { createClub, GetMyClub, GetAllClubs , getApprovedClubById , getPendingClubs} = require("../services/club.service.js");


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


const getClubById = async (req, res) => {
    try {
        const { clubId } = req.params;

        // Validate MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid club ID"
            });
        }

        const club = await getApprovedClubById(clubId);

        if (!club) {
            return res.status(404).json({
                success: false,
                message: "Club not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Club fetched successfully",
            club
        });

    } catch (error) {
        console.error("Get club error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch club"
        });
    }
};

const getpendingClubs = async (req, res) => {
    try {
        const clubs = await getPendingClubs();

        return res.status(200).json({
            success: true,
            message: "Pending clubs fetched successfully",
            count: clubs.length,
            clubs
        });

    } catch (error) {
        console.error("Get pending clubs error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch pending clubs"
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

module.exports = {createClubController,GetMyController,GetAllClubController, getClubById , getpendingClubs};

