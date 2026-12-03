const {
    listAnnouncements,
    createAnnouncement,
    deleteAnnouncement
} = require("../services/announcement.service");
const { asyncHandler } = require("../config/env");

const listAnnouncementsController = asyncHandler(async (req, res) => {
    const { clubId, page, limit } = req.query;
    const result = await listAnnouncements({ clubId, page, limit });
    return res.status(200).json({
        success: true,
        count: result.announcements.length,
        pagination: result.pagination,
        data: result.announcements
    });
});

const createAnnouncementController = asyncHandler(async (req, res) => {
    const created = await createAnnouncement(req.body, req.user);
    return res.status(201).json({
        success: true,
        data: created
    });
});

const deleteAnnouncementController = asyncHandler(async (req, res) => {
    const deleted = await deleteAnnouncement(req.params.announcementId, req.user);
    return res.status(200).json({
        success: true,
        data: deleted
    });
});

module.exports = {
    listAnnouncementsController,
    createAnnouncementController,
    deleteAnnouncementController
};
