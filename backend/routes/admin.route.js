const express = require("express");
const {
    approveClubController,
    rejectClubController,
    listUsersController,
    updateUserRoleController,
    assignClubAdminController,
    removeClubAdminController,
    listClubAdminsController,
    listAllAssignmentsController
} = require("../controllers/admin.controller");
const { Rbac } = require("../middleware/rbac");
const { AuthMiddleware } = require("../middleware/auth.middleware");

const router = express.Router();

// All routes in /api/admin require authenticated super_admin
router.use(AuthMiddleware, Rbac("super_admin"));

// Club approval / rejection
router.patch("/appClub/:clubId", approveClubController);
router.patch("/rejClub/:clubId", rejectClubController);

// User directory & student -> club_admin promotion / demotion
router.get("/users", listUsersController);
router.patch("/users/:userId/role", updateUserRoleController);

// Club-admin assignment management
router.get("/assignments", listAllAssignmentsController);
router.get("/clubs/:clubId/admins", listClubAdminsController);
router.post("/clubs/:clubId/admins", assignClubAdminController);
router.delete("/clubs/:clubId/admins/:userId", removeClubAdminController);

module.exports = router;
