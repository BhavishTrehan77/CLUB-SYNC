const mongoose = require("mongoose");
const Notification = require("../models/notification.model");
const AppError = require("../utils/AppError");

const listMyNotifications = async (userId, { page = 1, limit = 30 } = {}) => {
    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 30));
    const skip = (parsedPage - 1) * parsedLimit;

    const query = { userId };

    const [notifications, total, unreadCount] = await Promise.all([
        Notification.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        Notification.countDocuments(query),
        Notification.countDocuments({ userId, read: false })
    ]);

    return {
        notifications,
        unreadCount,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };
};

const markNotificationRead = async (userId, notificationId) => {
    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
        throw new AppError("Invalid notification ID.", 400);
    }

    const updated = await Notification.findOneAndUpdate(
        { _id: notificationId, userId },
        { $set: { read: true } },
        { returnDocument: "after" }
    );

    if (!updated) {
        throw new AppError("Notification not found.", 404);
    }

    return updated;
};

const markAllNotificationsRead = async (userId) => {
    await Notification.updateMany({ userId, read: false }, { $set: { read: true } });
    return { message: "All notifications marked as read." };
};

const createNotificationSafe = async (payload) => {
    try {
        return await Notification.create(payload);
    } catch (err) {
        console.warn("[notification] Failed to create notification:", err.message);
        return null;
    }
};

module.exports = {
    listMyNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    createNotificationSafe
};
