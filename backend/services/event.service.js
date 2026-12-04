const mongoose = require("mongoose");
const Event = require("../models/event.model");
const Club = require("../models/club.model");
const Registration = require("../models/registration.model");
const Bookmark = require("../models/bookmark.model");
const ClubAdminAssignment = require("../models/clubAdminAssignment.model");
const { generateSlug } = require("../utils/generateSlug");
const AppError = require("../utils/AppError");
const Notification = require("../models/notification.model");
const {
    getJson,
    setJson,
    delKeys,
    getNamespaceVersion,
    bumpNamespaceVersion
} = require("./cache.service");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const invalidateEventCache = async (event) => {
    await Promise.all([
        bumpNamespaceVersion("events"),
        event?._id
            ? delKeys(
                  `events:detail:id:${event._id}`,
                  event.slug ? `events:detail:slug:${event.slug}` : null
              )
            : null
    ]);
};

const assertClubScope = async (actorUser, clubId) => {
    if (!actorUser) {
        throw new AppError("Authentication required.", 401);
    }
    if (actorUser.role === "super_admin") {
        return;
    }
    if (actorUser.role !== "club_admin") {
        throw new AppError("You are not authorized to manage events for this club.", 403);
    }

    const assigned = await ClubAdminAssignment.exists({
        userId: actorUser.id,
        clubId,
        status: "active"
    });

    if (!assigned) {
        const ownsApprovedClub = await Club.exists({
            _id: clubId,
            createdBy: actorUser.id,
            status: "approved"
        });
        if (!ownsApprovedClub) {
            throw new AppError(
                "You are not assigned as an administrator for this club.",
                403
            );
        }
    }
};

const validateDates = (startDate, endDate, registrationDeadline) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime())) {
        throw new AppError("Valid startDate is required.", 400);
    }
    if (Number.isNaN(end.getTime())) {
        throw new AppError("Valid endDate is required.", 400);
    }
    if (end < start) {
        throw new AppError("endDate cannot be earlier than startDate.", 400);
    }

    if (registrationDeadline !== undefined && registrationDeadline !== null && registrationDeadline !== "") {
        const deadline = new Date(registrationDeadline);
        if (Number.isNaN(deadline.getTime())) {
            throw new AppError("Invalid registrationDeadline.", 400);
        }
        if (deadline > end) {
            throw new AppError("registrationDeadline cannot be after endDate.", 400);
        }
    }
};

const Getevent = async ({
    search = "",
    category = "",
    pricing = "",
    clubId = "",
    upcoming = "",
    page = 1,
    limit = 24
} = {}) => {
    const query = { status: "published" };

    if (category && category !== "All") {
        query.category = category;
    }

    if (pricing === "free") {
        query.price = 0;
    } else if (pricing === "paid") {
        query.price = { $gt: 0 };
    }

    if (clubId) {
        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            throw new AppError("Invalid club ID.", 400);
        }
        query.clubId = clubId;
    }

    if (upcoming === "true" || upcoming === true) {
        query.endDate = { $gte: new Date() };
    }

    const cleanSearch = typeof search === "string" ? search.trim() : "";
    if (cleanSearch) {
        const pattern = new RegExp(escapeRegex(cleanSearch), "i");
        query.$or = [
            { title: pattern },
            { venue: pattern },
            { description: pattern },
            { tags: pattern }
        ];
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 24));
    const skip = (parsedPage - 1) * parsedLimit;

    const ver = await getNamespaceVersion("events");
    const cacheKey = `events:list:v${ver}:${encodeURIComponent(
        JSON.stringify({ search: cleanSearch, category, pricing, clubId, upcoming, page: parsedPage, limit: parsedLimit })
    )}`;
    const cached = await getJson(cacheKey);
    if (cached) return cached;

    const [events, total] = await Promise.all([
        Event.find(query)
            .populate("clubId", "name slug logo category")
            .sort({ startDate: 1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        Event.countDocuments(query)
    ]);

    const result = {
        events,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };

    await setJson(cacheKey, result, 60);
    return result;
};

const GetEventById = async (eventId) => {
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
        throw new AppError("Invalid event ID.", 400);
    }

    const cacheKey = `events:detail:id:${eventId}`;
    const cached = await getJson(cacheKey);
    if (cached) return cached;

    const event = await Event.findOne({
        _id: eventId,
        status: { $in: ["published", "completed"] }
    })
        .populate("clubId", "name slug logo category whatsappLink")
        .lean();

    if (!event) {
        throw new AppError("Event not found.", 404);
    }

    await setJson(cacheKey, event, 120);
    return event;
};

const GetEventBySlug = async (slug) => {
    if (typeof slug !== "string" || !slug.trim()) {
        throw new AppError("Invalid event slug.", 400);
    }

    const cleanSlug = slug.trim().toLowerCase();
    const cacheKey = `events:detail:slug:${cleanSlug}`;
    const cached = await getJson(cacheKey);
    if (cached) return cached;

    const event = await Event.findOne({
        slug: cleanSlug,
        status: { $in: ["published", "completed"] }
    })
        .populate("clubId", "name slug logo category whatsappLink")
        .lean();

    if (!event) {
        throw new AppError("Event not found.", 404);
    }

    await setJson(cacheKey, event, 120);
    return event;
};

const GetMyEvent = async (actorUser, { clubId = "", page = 1, limit = 25 } = {}) => {
    const query = {};

    if (actorUser.role === "super_admin") {
        if (clubId) {
            if (!mongoose.Types.ObjectId.isValid(clubId)) {
                throw new AppError("Invalid club ID.", 400);
            }
            query.clubId = clubId;
        }
    } else {
        const [assignments, ownedClubs] = await Promise.all([
            ClubAdminAssignment.find({
                userId: actorUser.id,
                status: "active"
            })
                .select("clubId")
                .lean(),
            Club.find({
                createdBy: actorUser.id,
                status: "approved"
            })
                .select("_id")
                .lean()
        ]);
        const assignedIds = Array.from(
            new Set([
                ...assignments.map((item) => String(item.clubId)),
                ...ownedClubs.map((item) => String(item._id))
            ])
        );

        if (clubId) {
            if (!mongoose.Types.ObjectId.isValid(clubId)) {
                throw new AppError("Invalid club ID.", 400);
            }
            if (!assignedIds.some((id) => id.toString() === String(clubId))) {
                throw new AppError("You are not assigned to this club.", 403);
            }
            query.clubId = clubId;
        } else {
            if (assignedIds.length === 0) {
                return {
                    events: [],
                    pagination: { page: 1, limit: 25, total: 0, totalPages: 1 }
                };
            }
            query.clubId = { $in: assignedIds };
        }
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 25));
    const skip = (parsedPage - 1) * parsedLimit;

    const [events, total] = await Promise.all([
        Event.find(query)
            .populate("clubId", "name slug logo category")
            .sort({ startDate: 1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        Event.countDocuments(query)
    ]);

    return {
        events,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };
};

const CreateEvent = async (data, actorUser) => {
    const {
        clubId,
        title,
        description,
        category,
        poster,
        venue,
        startDate,
        endDate,
        registrationDeadline,
        registrationRequired,
        capacity,
        price,
        eligibility,
        tags,
        status
    } = data || {};

    if (!clubId || !mongoose.Types.ObjectId.isValid(clubId)) {
        throw new AppError("Valid clubId is required.", 400);
    }
    if (typeof title !== "string" || !title.trim()) {
        throw new AppError("Event title is required.", 400);
    }
    if (typeof description !== "string" || !description.trim()) {
        throw new AppError("Event description is required.", 400);
    }
    if (typeof venue !== "string" || !venue.trim()) {
        throw new AppError("Event venue is required.", 400);
    }

    const club = await Club.findById(clubId).select("status");
    if (!club) {
        throw new AppError("Club not found.", 404);
    }
    if (club.status !== "approved") {
        throw new AppError("Events can only be created for approved clubs.", 400);
    }

    await assertClubScope(actorUser, clubId);

    const resolvedEnd = endDate || startDate;
    validateDates(startDate, resolvedEnd, registrationDeadline);

    const baseSlug = generateSlug(title) || `event-${Date.now()}`;
    let slug = baseSlug;
    let counter = 1;
    while (await Event.exists({ slug })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
    }

    const allowedCreateStatus = ["draft", "published"].includes(status) ? status : "published";

    const created = await Event.create({
        clubId,
        createdBy: actorUser.id,
        title: title.trim(),
        slug,
        description: description.trim(),
        category,
        poster: typeof poster === "string" ? poster.trim() : undefined,
        venue: venue.trim(),
        startDate,
        endDate: resolvedEnd,
        registrationDeadline: registrationDeadline || undefined,
        registrationRequired: typeof registrationRequired === "boolean" ? registrationRequired : true,
        capacity: capacity !== undefined && capacity !== null && capacity !== "" ? Number(capacity) : undefined,
        price: price !== undefined && price !== null && price !== "" ? Number(price) : 0,
        eligibility: typeof eligibility === "string" && eligibility.trim()
            ? eligibility.trim()
            : "Open to all university students",
        tags: Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : [],
        status: allowedCreateStatus
    });

    await invalidateEventCache(created);
    return created;
};

const UpdateEvent = async (eventId, data, actorUser) => {
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
        throw new AppError("Invalid event ID.", 400);
    }

    const existing = await Event.findById(eventId);
    if (!existing) {
        throw new AppError("Event not found.", 404);
    }

    await assertClubScope(actorUser, existing.clubId);

    const ALLOWED_FIELDS = [
        "title",
        "description",
        "category",
        "poster",
        "venue",
        "startDate",
        "endDate",
        "registrationDeadline",
        "registrationRequired",
        "capacity",
        "price",
        "eligibility",
        "tags",
        "status",
        "cancellationReason"
    ];

    const updates = {};
    for (const key of ALLOWED_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(data || {}, key)) {
            updates[key] = data[key];
        }
    }

    if (Object.keys(updates).length === 0) {
        throw new AppError("No valid event fields provided for update.", 400);
    }

    const nextStart = updates.startDate ?? existing.startDate;
    const nextEnd = updates.endDate ?? existing.endDate;
    const nextDeadline =
        updates.registrationDeadline !== undefined
            ? updates.registrationDeadline
            : existing.registrationDeadline;

    validateDates(nextStart, nextEnd, nextDeadline);

    const updated = await Event.findByIdAndUpdate(
        eventId,
        { $set: updates },
        { returnDocument: "after", runValidators: true }
    );

    await invalidateEventCache(updated);

    if (updates.status === "cancelled" && existing.status !== "cancelled") {
        try {
            const regs = await Registration.find({
                eventId,
                status: { $in: ["registered", "waitlisted"] }
            })
                .select("userId")
                .lean();

            if (regs.length > 0) {
                await Notification.insertMany(
                    regs.map((r) => ({
                        userId: r.userId,
                        type: "deadline",
                        title: `Event cancelled: ${updated.title}`,
                        message: updated.cancellationReason
                            ? `Reason: ${updated.cancellationReason}`
                            : `${updated.title} has been cancelled by the organizer.`,
                        link: "/events"
                    }))
                );
            }
        } catch (err) {
            console.warn("[event] Cancellation notification fan-out failed:", err.message);
        }
    }

    return updated;
};

const DeleteEvent = async (eventId, actorUser) => {
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
        throw new AppError("Invalid event ID.", 400);
    }

    const existing = await Event.findById(eventId);
    if (!existing) {
        throw new AppError("Event not found.", 404);
    }

    await assertClubScope(actorUser, existing.clubId);

    await Promise.all([
        Event.deleteOne({ _id: eventId }),
        Registration.deleteMany({ eventId }),
        Bookmark.deleteMany({ targetType: "event", targetId: eventId }),
        invalidateEventCache(existing)
    ]);

    return existing;
};

module.exports = {
    Getevent,
    GetEventById,
    GetEventBySlug,
    GetMyEvent,
    CreateEvent,
    UpdateEvent,
    DeleteEvent
};
