const mongoose = require("mongoose");
const Bookmark = require("../models/bookmark.model");
const Event = require("../models/event.model");
const Club = require("../models/club.model");
const AppError = require("../utils/AppError");

const ALLOWED_TYPES = ["event", "club"];

const validateTarget = async (targetType, targetId) => {
    if (!ALLOWED_TYPES.includes(targetType)) {
        throw new AppError("targetType must be 'event' or 'club'.", 400);
    }
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
        throw new AppError(`Invalid ${targetType} ID.`, 400);
    }

    if (targetType === "event") {
        const exists = await Event.exists({ _id: targetId, status: "published" });
        if (!exists) {
            throw new AppError("Published event not found.", 404);
        }
    } else {
        const exists = await Club.exists({ _id: targetId, status: "approved" });
        if (!exists) {
            throw new AppError("Approved club not found.", 404);
        }
    }
};

const listMyBookmarks = async (userId) => {
    const bookmarks = await Bookmark.find({ userId })
        .sort({ createdAt: -1 })
        .lean();

    const eventIds = bookmarks
        .filter((item) => item.targetType === "event")
        .map((item) => item.targetId);
    const clubIds = bookmarks
        .filter((item) => item.targetType === "club")
        .map((item) => item.targetId);

    const [events, clubs] = await Promise.all([
        eventIds.length > 0
            ? Event.find({ _id: { $in: eventIds }, status: "published" })
                  .populate("clubId", "name slug logo")
                  .lean()
            : [],
        clubIds.length > 0
            ? Club.find({ _id: { $in: clubIds }, status: "approved" }).lean()
            : []
    ]);

    const eventMap = new Map(events.map((evt) => [evt._id.toString(), evt]));
    const clubMap = new Map(clubs.map((club) => [club._id.toString(), club]));

    const eventBookmarks = bookmarks
        .filter((b) => b.targetType === "event" && eventMap.has(b.targetId.toString()))
        .map((b) => ({
            ...b,
            event: eventMap.get(b.targetId.toString())
        }));

    const clubBookmarks = bookmarks
        .filter((b) => b.targetType === "club" && clubMap.has(b.targetId.toString()))
        .map((b) => ({
            ...b,
            club: clubMap.get(b.targetId.toString())
        }));

    return {
        eventBookmarks,
        clubBookmarks
    };
};

const addBookmark = async (userId, targetType, targetId) => {
    await validateTarget(targetType, targetId);

    const existing = await Bookmark.findOne({ userId, targetType, targetId });
    if (existing) {
        return { bookmark: existing, created: false };
    }

    const bookmark = await Bookmark.create({ userId, targetType, targetId });
    return { bookmark, created: true };
};

const removeBookmark = async (userId, targetType, targetId) => {
    if (!ALLOWED_TYPES.includes(targetType)) {
        throw new AppError("targetType must be 'event' or 'club'.", 400);
    }
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
        throw new AppError(`Invalid ${targetType} ID.`, 400);
    }

    const deleted = await Bookmark.findOneAndDelete({
        userId,
        targetType,
        targetId
    });

    if (!deleted) {
        throw new AppError("Bookmark not found.", 404);
    }

    return deleted;
};

module.exports = {
    listMyBookmarks,
    addBookmark,
    removeBookmark
};
