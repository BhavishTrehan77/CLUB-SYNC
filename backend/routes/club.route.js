const express = require("express");
const {createClubController, GetMyController, GetAllClubController} = require ( "../controllers/club.controller.js");
const { AuthMiddleware } = require("../middleware/auth.middleware.js");

const router = express.Router();

// Only logged-in users can submit club applications
router.post("/", AuthMiddleware, createClubController);
router.get("/",AuthMiddleware,GetMyController)
router.get("/all",GetAllClubController)

module.exports=router;