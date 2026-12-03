const mongoose = require("mongoose");
const Report = require("../models/report.model");
const Club = require("../models/club.model");
const Event = require("../models/event.model");
const Announcement = require("../models/announcement.model");
const AppError = require("../utils/AppError");

const createReport = async (reporterId, data) => {
    const { targetType, targetId, reason } = data || {};
    if (!["club", "event", "announcement"].includes(targetType)) {
        throw new AppError("targetType must be 'club', 'event', or 'announcement'.", 400);
    }
    if (!targetId || !mongoose.Types.ObjectId.isValid(targetId)) {
        throw new AppError("Invalid targetId.", 400);
    }
    if (typeof reason !== "string" || !reason.trim()) {
        throw new AppError("Reason for reporting is required.", 400);
    }

    let title = "Reported Item";
    if (targetType === "club") {
        const club = await Club.findById(targetId).select("name");
        if (!club) throw new AppError("Club not found.", 404);
        title = club.name;
    } else if (targetType === "event") {
        const event = await Event.findById(targetId).select("title");
        if (!event) throw new AppError("Event not found.", 404);
        title = event.title;
    } else {
        const ann = await Announcement.findById(targetId).select("title");
        if (!ann) throw new AppError("Announcement not found.", 404);
        title = ann.title;
    }

    return Report.create({
        reporterId,
        targetType,
        targetId,
        title,
        reason: reason.trim(),
        status: "needs_review"
    });
};

const listReports = async ({ status = "", page = 1, limit = 30 } = {}) => {
    const query = {};
    if (status) {
        if (!["needs_review", "cleared", "removed"].includes(status)) {
            throw new AppError("Invalid status filter.", 400);
        }
        query.status = status;
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 30));
    const skip = (parsedPage - 1) * parsedLimit;

    const [reports, total] = await Promise.all([
        Report.find(query)
            .populate("reporterId", "name email registrationNumber")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        Report.countDocuments(query)
    ]);

    return {
        reports,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };
};

const resolveReport = async (reportId, status, reviewerId) => {
    if (!mongoose.Types.ObjectId.isValid(reportId)) {
        throw new AppError("Invalid report ID.", 400);
    }
    if (!["cleared", "removed"].includes(status)) {
        throw new AppError("Status must be 'cleared' or 'removed'.", 400);
    }

    const updated = await Report.findByIdAndUpdate(
        reportId,
        {
            $set: {
                status,
                reviewedBy: reviewerId,
                reviewedAt: new Date()
            }
        },
        { returnDocument: "after" }
    );

    if (!updated) {
        throw new AppError("Report not found.", 404);
    }

    return updated;
};

module.exports = {
    createReport,
    listReports,
    resolveReport
};
