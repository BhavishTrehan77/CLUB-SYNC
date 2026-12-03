const express = require("express");
const {
    registerEventController,
    cancelRegistrationController,
    getMyRegistrationController,
    getEventRegistrationController,
    checkInRegistrationController
} = require("../controllers/registration.controller");
const { AuthMiddleware } = require("../middleware/auth.middleware");
const { Rbac } = require("../middleware/rbac");

const router = express.Router();

router.post("/:eventId/register", AuthMiddleware, registerEventController);
router.delete("/:eventId/delete", AuthMiddleware, cancelRegistrationController);
router.get("/my-registrations", AuthMiddleware, getMyRegistrationController);

router.get(
    "/:eventId/registrations",
    AuthMiddleware,
    Rbac("club_admin", "super_admin"),
    getEventRegistrationController
);

router.patch(
    "/:eventId/registrations/:registrationId/checkin",
    AuthMiddleware,
    Rbac("club_admin", "super_admin"),
    checkInRegistrationController
);

module.exports = router;
