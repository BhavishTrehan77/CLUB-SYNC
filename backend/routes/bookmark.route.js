const express = require("express");
const {
    listMyBookmarksController,
    addBookmarkController,
    removeBookmarkController
} = require("../controllers/bookmark.controller");
const { AuthMiddleware } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(AuthMiddleware);

router.get("/", listMyBookmarksController);
router.post("/", addBookmarkController);
router.delete("/:targetType/:targetId", removeBookmarkController);

module.exports = router;
