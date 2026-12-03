const express = require("express");
const {
    listNotificationsController,
    markNotificationReadController,
    markAllNotificationsReadController
} = require("../controllers/notification.controller");
const { AuthMiddleware } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(AuthMiddleware);

router.get("/", listNotificationsController);
router.patch("/read-all", markAllNotificationsReadController);
router.patch("/:notificationId/read", markNotificationReadController);

module.exports = router;
