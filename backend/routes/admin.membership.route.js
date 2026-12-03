
const express = require("express");
const router = express.Router();

const { AuthMiddleware } = require("../middleware/auth.middleware.js");

const {
    getAllPendingRequestsController,
    approveMembershipController,
    rejectMembershipController
} = require("../controllers/membership.controller.js");

router.get(
    "/membership-requests",
    AuthMiddleware,
    getAllPendingRequestsController
);

router.patch(
    "/membership-requests/:membershipId/approve",
    AuthMiddleware,
    approveMembershipController
);

router.patch(
    "/membership-requests/:membershipId/reject",
    AuthMiddleware,
    rejectMembershipController
);

module.exports = router;
