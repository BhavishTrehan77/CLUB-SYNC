const express = require("express");
const router = express.Router();

const { AuthMiddleware } = require("../middleware/auth.middleware.js");
const { Rbac } = require("../middleware/rbac.js");
const { requireClubAccess } = require("../middleware/clubScope.middleware.js");

const {
    getAllPendingRequestsController,
    getClubMembersController,
    approveMembershipController,
    rejectMembershipController
} = require("../controllers/membership.controller.js");

router.use(AuthMiddleware, Rbac("club_admin", "super_admin"));

router.get("/membership-requests", getAllPendingRequestsController);

router.get(
    "/clubs/:clubId/members",
    requireClubAccess((req) => req.params.clubId),
    getClubMembersController
);

router.patch("/membership-requests/:membershipId/approve", approveMembershipController);
router.patch("/membership-requests/:membershipId/reject", rejectMembershipController);

module.exports = router;
