const { createClub } = require("../services/club.service.js");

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


module.exports = {createClubController};