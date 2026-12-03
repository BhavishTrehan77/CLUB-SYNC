const express = require("express");

const {
    registerEventController,
    cancelRegistrationController,
    getMyRegistrationController,
    getEventRegistrationController
} = require("../controllers/registration.controller");

const { AuthMiddleware } = require("../middleware/auth.middleware");

const router = express.Router();

router.post(
    "/:eventId/register",
    AuthMiddleware,
    registerEventController
);

router.delete(
    "/:eventId/delete",
    AuthMiddleware,
    cancelRegistrationController
);

router.get(
    "/my-registrations",
    AuthMiddleware,
    getMyRegistrationController
);

router.get(
    "/:eventId/registrations",
    AuthMiddleware,
    getEventRegistrationController
);

module.exports = router;