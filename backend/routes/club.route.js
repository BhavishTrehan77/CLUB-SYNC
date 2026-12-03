const express = require("express");
const {
    createClubController,
    GetMyController,
    GetAllClubController,
    getClubById,
    getClubBySlug,
    getpendingClubs,
    updateClubController
} = require("../controllers/club.controller.js");
const { AuthMiddleware } = require("../middleware/auth.middleware.js");
const { Rbac } = require("../middleware/rbac.js");
const { requireClubAccess } = require("../middleware/clubScope.middleware.js");

const router = express.Router();

// Only logged-in users can submit club applications
router.post("/", AuthMiddleware, createClubController);

// Super-admin pending club approval queue
router.get("/pending", AuthMiddleware, Rbac("super_admin"), getpendingClubs);

// Public directory & slug lookup
router.get("/all", GetAllClubController);
router.get("/slug/:slug", getClubBySlug);

// User's created/managed clubs
router.get("/", AuthMiddleware, GetMyController);

// Club admin / super admin profile updates (scoped to assigned clubs)
router.patch(
    "/:clubId",
    AuthMiddleware,
    Rbac("club_admin", "super_admin"),
    requireClubAccess((req) => req.params.clubId),
    updateClubController
);

router.get("/:clubId", getClubById);

module.exports = router;
