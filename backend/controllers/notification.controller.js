const {
    listMyNotifications,
    markNotificationRead,
    markAllNotificationsRead
} = require("../services/notification.service");
const { asyncHandler } = require("../config/env");

const listNotificationsController = asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await listMyNotifications(req.user.id, { page, limit });
    return res.status(200).json({
        success: true,
        unreadCount: result.unreadCount,
        pagination: result.pagination,
        data: result.notifications
    });
});

const markNotificationReadController = asyncHandler(async (req, res) => {
    const updated = await markNotificationRead(req.user.id, req.params.notificationId);
    return res.status(200).json({
        success: true,
        data: updated
    });
});

const markAllNotificationsReadController = asyncHandler(async (req, res) => {
    const result = await markAllNotificationsRead(req.user.id);
    return res.status(200).json({
        success: true,
        data: result
    });
});

module.exports = {
    listNotificationsController,
    markNotificationReadController,
    markAllNotificationsReadController
};
