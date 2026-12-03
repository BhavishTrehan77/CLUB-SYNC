const express = require("express");
const {
    getEventsController,
    getEventByIdController,
    getEventBySlugController,
    getMyEventController,
    createEventController,
    updateEventController,
    deleteEventController
} = require("../controllers/event.controller");
const { AuthMiddleware } = require("../middleware/auth.middleware");
const { Rbac } = require("../middleware/rbac");

const router = express.Router();

router.get("/", getEventsController);
router.get("/slug/:slug", getEventBySlugController);

router.get("/myEvents", AuthMiddleware, Rbac("club_admin", "super_admin"), getMyEventController);
router.post("/createEvent", AuthMiddleware, Rbac("club_admin", "super_admin"), createEventController);

router.get("/:eventId", getEventByIdController);
router.patch("/:eventId", AuthMiddleware, Rbac("club_admin", "super_admin"), updateEventController);
router.delete("/:eventId", AuthMiddleware, Rbac("club_admin", "super_admin"), deleteEventController);

module.exports = router;
