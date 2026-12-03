const express = require("express");
const router = express.Router();

const {
    joinClubController,
    getMyClubsController,
    leaveClubController
} = require("../controllers/membership.controller.js");
const { AuthMiddleware } = require("../middleware/auth.middleware.js");
const { Rbac } = require("../middleware/rbac.js");

router.post(
    "/:clubId/join",
    AuthMiddleware,
    Rbac("student", "club_admin"),
    joinClubController
);
router.get(
    "/my-memberships",
    AuthMiddleware,
    Rbac("student", "club_admin"),
    getMyClubsController
);
router.delete(
    "/:clubId/leave",
    AuthMiddleware,
    Rbac("student", "club_admin"),
    leaveClubController
);

module.exports = router;
