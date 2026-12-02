const express = require("express");
const router = express.Router();

const { joinClubController ,getMyClubsController , leaveClubController} = require("../controllers/membership.controller.js");
const { AuthMiddleware } = require("../middleware/auth.middleware.js");

router.post("/:clubId/join", AuthMiddleware, joinClubController);
router.get("/my-memberships", AuthMiddleware, getMyClubsController);
router.delete("/:clubId/leave", AuthMiddleware, leaveClubController);


module.exports = router;