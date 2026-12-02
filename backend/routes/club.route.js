const express = require("express");


const {createClubController, GetMyController, GetAllClubController,getClubById ,  getpendingClubs } = require ( "../controllers/club.controller.js");

const { AuthMiddleware } = require("../middleware/auth.middleware.js");
const {Rbac} = require("../middleware/rbac.js")

const router = express.Router();

// Only logged-in users can submit club applications
router.post("/", AuthMiddleware, createClubController);

router.get("/pending" , AuthMiddleware , Rbac("super_admin") ,getpendingClubs);  //for admins to check for pending tasks
 
router.get("/:clubId" , getClubById);


router.get("/",AuthMiddleware,GetMyController)
router.get("/all",GetAllClubController)


module.exports=router;