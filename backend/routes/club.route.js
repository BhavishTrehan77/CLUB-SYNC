const express = require("express");
const {createClubController} = require ( "../controllers/club.controller.js");
const { AuthMiddleware } = require("../middleware/auth.middleware.js");

const router = express.Router();

// Only logged-in users can submit club applications
router.post("/", AuthMiddleware, createClubController);

module.exports=router;