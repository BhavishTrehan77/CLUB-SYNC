const mongoose = require("mongoose");
const Announcement = require("../models/announcement.model");
const Club = require("../models/club.model");
const Membership = require("../models/membership.model");
const Notification = require("../models/notification.model");
const ClubAdminAssignment = require("../models/clubAdminAssignment.model");
const AppError = require("../utils/AppError");

const listAnnouncements = async ({ clubId = "", page = 1, limit = 20 } = {}) => {
    const query = {};
    if (clubId) {
        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            throw new AppError("Invalid club ID.", 400);
        }
        query.clubId = clubId;
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20));
    const skip = (parsedPage - 1) * parsedLimit;

    const [announcements, total] = await Promise.all([
        Announcement.find(query)
            .populate("clubId", "name slug logo")
            .sort({ pinned: -1, createdAt: -1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        Announcement.countDocuments(query)
    ]);

    return {
        announcements,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };
};

const createAnnouncement = async (data, actorUser) => {
    const { clubId, title, body, tag = "Update", pinned = false } = data || {};
    if (!clubId || !mongoose.Types.ObjectId.isValid(clubId)) {
        throw new AppError("Valid clubId is required.", 400);
    }
    if (typeof title !== "string" || !title.trim()) {
        throw new AppError("Announcement title is required.", 400);
    }
    if (typeof body !== "string" || !body.trim()) {
        throw new AppError("Announcement body is required.", 400);
    }

    const club = await Club.findOne({ _id: clubId, status: "approved" }).select("name slug");
    if (!club) {
        throw new AppError("Approved club not found.", 404);
    }

    const announcement = await Announcement.create({
        clubId,
        authorId: actorUser.id,
        authorName: actorUser.name || "Club Admin",
        title: title.trim(),
        body: body.trim(),
        tag,
        pinned: Boolean(pinned)
    });

    // Fan out notification to active club members
    try {
        const activeMembers = await Membership.find({
            clubId,
            status: "active"
        })
            .select("userId")
            .lean();

        const memberIds = activeMembers
            .map((m) => m.userId)
            .filter((uid) => String(uid) !== String(actorUser.id));

        if (memberIds.length > 0) {
            await Notification.insertMany(
                memberIds.map((userId) => ({
                    userId,
                    type: "announcement",
                    title: `${club.name}: ${announcement.title}`,
                    message: announcement.body.slice(0, 140),
                    link: `/clubs/${club.slug}`
                }))
            );
        }
    } catch (err) {
        console.warn("[announcement] Member notification fan-out failed:", err.message);
    }

    return announcement;
};

const deleteAnnouncement = async (announcementId, actorUser) => {
    if (!mongoose.Types.ObjectId.isValid(announcementId)) {
        throw new AppError("Invalid announcement ID.", 400);
    }

    const existing = await Announcement.findById(announcementId);
    if (!existing) {
        throw new AppError("Announcement not found.", 404);
    }

    if (actorUser.role !== "super_admin") {
        const assigned = await ClubAdminAssignment.exists({
            userId: actorUser.id,
            clubId: existing.clubId,
            status: "active"
        });
        if (!assigned) {
            throw new AppError("You are not authorized to delete this announcement.", 403);
        }
    }

    await Announcement.deleteOne({ _id: announcementId });
    return existing;
};

module.exports = {
    listAnnouncements,
    createAnnouncement,
    deleteAnnouncement
};
