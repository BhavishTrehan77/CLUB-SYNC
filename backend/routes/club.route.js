const express = require("express");
const {createClubController , getpendingClubs , getClubById} = require ( "../controllers/club.controller.js");
const { AuthMiddleware } = require("../middleware/auth.middleware.js");
const {Rbac} = require("../middleware/rbac.js")

const router = express.Router();

// Only logged-in users can submit club applications
router.post("/", AuthMiddleware, createClubController);
router.get("/pending" , AuthMiddleware , Rbac("super_admin") ,getpendingClubs);  //for admins to check for pending tasks
 
router.get("/:clubId" , getClubById);


module.exports=router;