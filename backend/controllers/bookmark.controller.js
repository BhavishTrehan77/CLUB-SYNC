const {
    listMyBookmarks,
    addBookmark,
    removeBookmark
} = require("../services/bookmark.service");
const { asyncHandler } = require("../config/env");

const listMyBookmarksController = asyncHandler(async (req, res) => {
    const data = await listMyBookmarks(req.user.id);
    return res.status(200).json({
        success: true,
        data
    });
});

const addBookmarkController = asyncHandler(async (req, res) => {
    const { targetType, targetId } = req.body || {};
    const { bookmark, created } = await addBookmark(req.user.id, targetType, targetId);

    return res.status(created ? 201 : 200).json({
        success: true,
        data: bookmark
    });
});

const removeBookmarkController = asyncHandler(async (req, res) => {
    const { targetType, targetId } = req.params;
    const deleted = await removeBookmark(req.user.id, targetType, targetId);

    return res.status(200).json({
        success: true,
        data: deleted
    });
});

module.exports = {
    listMyBookmarksController,
    addBookmarkController,
    removeBookmarkController
};
