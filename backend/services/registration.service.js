const mongoose = require("mongoose");
const Registration = require("../models/registration.model");
const Event = require("../models/event.model");
const ClubAdminAssignment = require("../models/clubAdminAssignment.model");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const { bumpNamespaceVersion, delKeys } = require("./cache.service");
const { createNotificationSafe } = require("./notification.service");
const {
    enqueueEventRegistrationEmail,
    enqueueEventReminderJob
} = require("../queue/EmailQueue");

const assertEventAdminAccess = async (actorUser, clubId) => {
    if (!actorUser) {
        throw new AppError("Authentication required.", 401);
    }
    if (actorUser.role === "super_admin") {
        return;
    }
    if (actorUser.role !== "club_admin") {
        throw new AppError("You are not authorized to view event registrations.", 403);
    }

    const assigned = await ClubAdminAssignment.exists({
        userId: actorUser.id,
        clubId,
        status: "active"
    });

    if (!assigned) {
        throw new AppError(
            "You are not assigned as an administrator for this event's club.",
            403
        );
    }
};

const RegisterEvent = async (eventId, userId) => {
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
        throw new AppError("Invalid event ID.", 400);
    }

    const event = await Event.findById(eventId);
    if (!event) {
        throw new AppError("Event not found.", 404);
    }

    if (event.status !== "published") {
        throw new AppError("Registrations are only open for published events.", 400);
    }

    if (event.registrationRequired === false) {
        throw new AppError("This is an open-entry event; registration is not required.", 400);
    }

    const deadline = event.registrationDeadline || event.endDate || event.startDate;
    if (deadline && new Date() > new Date(deadline)) {
        throw new AppError("Registration deadline has passed for this event.", 400);
    }

    const existing = await Registration.findOne({ eventId, userId });
    if (existing && existing.status !== "cancelled") {
        throw new AppError("You are already registered for this event.", 409);
    }

    // Atomically reserve a spot if capacity is configured
    const capacityReservedEvent = await Event.findOneAndUpdate(
        {
            _id: eventId,
            status: "published",
            $or: [
                { capacity: { $exists: false } },
                { capacity: null },
                { $expr: { $lt: ["$registrationsCount", "$capacity"] } }
            ]
        },
        { $inc: { registrationsCount: 1 } },
        { returnDocument: "after" }
    );

    if (!capacityReservedEvent) {
        throw new AppError("Event capacity is full.", 409);
    }

    try {
        let savedReg;
        if (existing && existing.status === "cancelled") {
            existing.status = "registered";
            existing.registeredAt = new Date();
            existing.checkedInAt = undefined;
            await existing.save();
            savedReg = existing;
        } else {
            savedReg = await Registration.create({
                eventId,
                userId,
                status: "registered",
                registeredAt: new Date()
            });
        }

        await Promise.all([
            bumpNamespaceVersion("events"),
            delKeys(`events:detail:id:${event._id}`, `events:detail:slug:${event.slug}`),
            createNotificationSafe({
                userId,
                type: "registration",
                title: `Registered: ${event.title}`,
                message: `Your spot is confirmed at ${event.venue}.`,
                link: `/events/${event.slug}`
            })
        ]);

        const studentUser = await User.findById(userId).select("email").lean();
        if (studentUser?.email) {
            enqueueEventRegistrationEmail({
                email: studentUser.email,
                eventTitle: event.title,
                venue: event.venue,
                startDate: event.startDate
            });
            enqueueEventReminderJob({
                registrationId: savedReg._id.toString(),
                email: studentUser.email,
                eventTitle: event.title,
                venue: event.venue,
                startDate: event.startDate
            });
        }

        return savedReg;
    } catch (err) {
        // Roll back the reserved seat count if Registration write fails (e.g., concurrent duplicate 11000)
        await Event.updateOne(
            { _id: eventId, registrationsCount: { $gt: 0 } },
            { $inc: { registrationsCount: -1 } }
        );
        if (err?.code === 11000) {
            throw new AppError("You are already registered for this event.", 409);
        }
        throw err;
    }
};

const CancelRegisteration = async (eventId, userId) => {
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
        throw new AppError("Invalid event ID.", 400);
    }

    const existing = await Registration.findOne({ eventId, userId });
    if (!existing) {
        throw new AppError("Registration not found.", 404);
    }

    if (existing.status === "attended") {
        throw new AppError("Cannot cancel registration after attending the event.", 400);
    }

    await Registration.deleteOne({ _id: existing._id });

    if (existing.status === "registered") {
        await Event.updateOne(
            { _id: eventId, registrationsCount: { $gt: 0 } },
            { $inc: { registrationsCount: -1 } }
        );
        await Promise.all([
            bumpNamespaceVersion("events"),
            delKeys(`events:detail:id:${eventId}`)
        ]);
    }

    return existing;
};

const GetMyRegistration = async (userId) => {
    const data = await Registration.find({ userId })
        .populate({
            path: "eventId",
            select: "title slug category poster venue startDate endDate status price clubId",
            populate: { path: "clubId", select: "name slug logo" }
        })
        .sort({ registeredAt: -1 })
        .lean();

    return data;
};

const GetEventRegistration = async (eventId, actorUser, { page = 1, limit = 50 } = {}) => {
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
        throw new AppError("Invalid event ID.", 400);
    }

    const event = await Event.findById(eventId).select("clubId title");
    if (!event) {
        throw new AppError("Event not found.", 404);
    }

    await assertEventAdminAccess(actorUser, event.clubId);

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 50));
    const skip = (parsedPage - 1) * parsedLimit;

    const query = { eventId };
    const [registrations, total] = await Promise.all([
        Registration.find(query)
            .populate("userId", "name email registrationNumber department year")
            .sort({ registeredAt: -1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        Registration.countDocuments(query)
    ]);

    return {
        registrations,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };
};

const CheckInRegistration = async (eventId, registrationId, actorUser) => {
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
        throw new AppError("Invalid event ID.", 400);
    }
    if (!mongoose.Types.ObjectId.isValid(registrationId)) {
        throw new AppError("Invalid registration ID.", 400);
    }

    const event = await Event.findById(eventId).select("clubId");
    if (!event) {
        throw new AppError("Event not found.", 404);
    }

    await assertEventAdminAccess(actorUser, event.clubId);

    const registration = await Registration.findOneAndUpdate(
        {
            _id: registrationId,
            eventId,
            status: { $in: ["registered", "attended"] }
        },
        {
            $set: {
                status: "attended",
                checkedInAt: new Date()
            }
        },
        { returnDocument: "after" }
    ).populate("userId", "name email registrationNumber department year");

    if (!registration) {
        throw new AppError("Active registration not found for this event.", 404);
    }

    return registration;
};

module.exports = {
    RegisterEvent,
    CancelRegisteration,
    GetMyRegistration,
    GetEventRegistration,
    CheckInRegistration
};
