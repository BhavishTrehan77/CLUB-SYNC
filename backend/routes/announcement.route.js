const express = require("express");
const {
    listAnnouncementsController,
    createAnnouncementController,
    deleteAnnouncementController
} = require("../controllers/announcement.controller");
const { AuthMiddleware } = require("../middleware/auth.middleware");
const { Rbac } = require("../middleware/rbac");
const { requireClubAccess } = require("../middleware/clubScope.middleware");

const router = express.Router();

router.get("/", listAnnouncementsController);
router.post(
    "/",
    AuthMiddleware,
    Rbac("club_admin", "super_admin"),
    requireClubAccess((req) => req.body?.clubId),
    createAnnouncementController
);
router.delete(
    "/:announcementId",
    AuthMiddleware,
    Rbac("club_admin", "super_admin"),
    deleteAnnouncementController
);

module.exports = router;
