const mongoose = require("mongoose");
const Club = require("../models/club.model.js");
const Membership = require("../models/membership.model.js");
const ClubAdminAssignment = require("../models/clubAdminAssignment.model.js");
const AppError = require("../utils/AppError.js");
const { bumpNamespaceVersion, delKeys } = require("./cache.service.js");
const { createNotificationSafe } = require("./notification.service.js");
const { enqueueMembershipDecisionEmail } = require("../queue/EmailQueue.js");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getAssignedClubIds = async (userId) => {
    const assignments = await ClubAdminAssignment.find({
        userId,
        status: "active"
    })
        .select("clubId")
        .lean();

    return assignments.map((item) => item.clubId);
};

const assertClubAdminAccess = async (actorUser, clubId) => {
    if (!actorUser) {
        throw new AppError("Authentication required.", 401);
    }
    if (actorUser.role === "super_admin") {
        return;
    }
    if (actorUser.role !== "club_admin") {
        throw new AppError("Only club admins can manage membership applications.", 403);
    }

    const assigned = await ClubAdminAssignment.exists({
        userId: actorUser.id,
        clubId,
        status: "active"
    });

    if (!assigned) {
        throw new AppError(
            "You are not authorized to manage memberships for this club.",
            403
        );
    }
};

const joinClub = async (clubId, userId, requestedRole = "member", applicationData = {}) => {
    if (!mongoose.Types.ObjectId.isValid(clubId)) {
        throw new AppError("Invalid club ID.", 400);
    }

    const allowedRoles = ["member", "manager", "president"];
    const resolvedRole = requestedRole || "member";
    if (!allowedRoles.includes(resolvedRole)) {
        throw new AppError("Invalid requested position.", 400);
    }

    const {
        applicantName,
        applicantEmail,
        registrationNumber,
        department,
        year,
        phone,
        preferredWing,
        motivation,
        portfolioUrl
    } = applicationData || {};

    if (
        typeof applicantName !== "string" ||
        !applicantName.trim() ||
        typeof applicantEmail !== "string" ||
        !EMAIL_REGEX.test(applicantEmail.trim()) ||
        typeof registrationNumber !== "string" ||
        !/^\d{9}$/.test(registrationNumber.trim())
    ) {
        throw new AppError(
            "Name, valid email, and a 9-digit college registration number are required.",
            400
        );
    }

    const cleanPortfolio = typeof portfolioUrl === "string" ? portfolioUrl.trim() : "";
    if (cleanPortfolio && !/^https?:\/\/\S+$/i.test(cleanPortfolio)) {
        throw new AppError("Portfolio URL must start with http:// or https://.", 400);
    }

    const club = await Club.findOne({
        _id: clubId,
        status: "approved"
    });

    if (!club) {
        throw new AppError("Approved club not found.", 404);
    }

    if (!club.isRecruiting) {
        throw new AppError("This club is not currently accepting new members.", 400);
    }

    const existingMembership = await Membership.findOne({
        userId,
        clubId
    });

    const normalizedPayload = {
        applicantName: applicantName.trim(),
        applicantEmail: applicantEmail.trim().toLowerCase(),
        registrationNumber: registrationNumber.trim(),
        department: typeof department === "string" ? department.trim() : "",
        year: typeof year === "string" ? year.trim() : "",
        phone: typeof phone === "string" ? phone.trim() : "",
        preferredWing: typeof preferredWing === "string" ? preferredWing.trim() : "",
        motivation: typeof motivation === "string" ? motivation.trim() : "",
        portfolioUrl: cleanPortfolio,
        requestedRole: resolvedRole,
        role: null,
        status: "pending",
        reviewedBy: null,
        reviewedAt: null,
        joinedAt: new Date()
    };

    if (existingMembership) {
        if (existingMembership.status !== "rejected") {
            throw new AppError("You have already requested or joined this club.", 409);
        }
        Object.assign(existingMembership, normalizedPayload);
        await existingMembership.save();
        return existingMembership;
    }

    const membership = await Membership.create({
        userId,
        clubId,
        ...normalizedPayload
    });

    return membership;
};

const getMyClubs = async (userId) => {
    const memberships = await Membership.find({ userId })
        .populate("clubId", "name slug category logo coverImage status isRecruiting meetingSpot meetingTime")
        .sort({ createdAt: -1 })
        .lean();

    return memberships;
};

const leaveClub = async (clubId, userId) => {
    if (!mongoose.Types.ObjectId.isValid(clubId)) {
        throw new AppError("Invalid club ID.", 400);
    }

    const membership = await Membership.findOne({
        clubId,
        userId,
        status: { $in: ["active", "pending"] }
    });

    if (!membership) {
        throw new AppError("You do not have an active or pending membership for this club.", 404);
    }

    await Membership.deleteOne({ _id: membership._id });

    if (membership.status === "active") {
        await Club.updateOne(
            { _id: clubId, followersCount: { $gt: 0 } },
            { $inc: { followersCount: -1 } }
        );
        const club = await Club.findById(clubId).select("slug").lean();
        await Promise.all([
            bumpNamespaceVersion("clubs"),
            delKeys(
                `clubs:detail:id:${clubId}`,
                club?.slug ? `clubs:detail:slug:${club.slug}` : null
            )
        ]);
    }

    return membership;
};

const getAllPendingRequests = async ({ actorUser, clubId = "", page = 1, limit = 20 }) => {
    const query = { status: "pending" };

    if (clubId) {
        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            throw new AppError("Invalid club ID.", 400);
        }
        await assertClubAdminAccess(actorUser, clubId);
        query.clubId = clubId;
    } else if (actorUser.role !== "super_admin") {
        const assignedClubIds = await getAssignedClubIds(actorUser.id);
        if (assignedClubIds.length === 0) {
            return {
                requests: [],
                pagination: { page: 1, limit: 20, total: 0, totalPages: 1 }
            };
        }
        query.clubId = { $in: assignedClubIds };
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20));
    const skip = (parsedPage - 1) * parsedLimit;

    const [requests, total] = await Promise.all([
        Membership.find(query)
            .populate("userId", "name email registrationNumber department year")
            .populate("clubId", "name slug logo category")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        Membership.countDocuments(query)
    ]);

    return {
        requests,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };
};

const getClubMembers = async ({ clubId, status = "active", page = 1, limit = 25 }) => {
    if (!mongoose.Types.ObjectId.isValid(clubId)) {
        throw new AppError("Invalid club ID.", 400);
    }
    if (!["active", "pending", "rejected"].includes(status)) {
        throw new AppError("Invalid membership status filter.", 400);
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 25));
    const skip = (parsedPage - 1) * parsedLimit;

    const query = { clubId, status };

    const [members, total] = await Promise.all([
        Membership.find(query)
            .populate("userId", "name email registrationNumber department year")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        Membership.countDocuments(query)
    ]);

    return {
        members,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };
};

const approveMembershipRequest = async (membershipId, actorUser) => {
    if (!mongoose.Types.ObjectId.isValid(membershipId)) {
        throw new AppError("Invalid membership ID.", 400);
    }

    const application = await Membership.findById(membershipId);
    if (!application) {
        throw new AppError("Membership application not found.", 404);
    }

    await assertClubAdminAccess(actorUser, application.clubId);

    if (application.status !== "pending") {
        throw new AppError("This application has already been processed.", 409);
    }

    const approvedMembership = await Membership.findOneAndUpdate(
        {
            _id: membershipId,
            status: "pending"
        },
        {
            $set: {
                role: application.requestedRole || "member",
                status: "active",
                reviewedBy: actorUser.id,
                reviewedAt: new Date()
            }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!approvedMembership) {
        throw new AppError("This application has already been processed.", 409);
    }

    await Club.updateOne(
        { _id: application.clubId },
        { $inc: { followersCount: 1 } }
    );

    const club = await Club.findById(application.clubId).select("name slug").lean();
    await Promise.all([
        bumpNamespaceVersion("clubs"),
        delKeys(
            `clubs:detail:id:${application.clubId}`,
            club?.slug ? `clubs:detail:slug:${club.slug}` : null
        ),
        createNotificationSafe({
            userId: application.userId,
            type: "membership",
            title: `Welcome to ${club?.name || "the club"}!`,
            message: `Your membership (${approvedMembership.role}) has been approved.`,
            link: club?.slug ? `/clubs/${club.slug}` : "/my-space"
        })
    ]);

    if (application.applicantEmail) {
        enqueueMembershipDecisionEmail({
            email: application.applicantEmail,
            clubName: club?.name || "Campus Club",
            decision: "approved",
            role: approvedMembership.role
        });
    }

    return approvedMembership;
};

const rejectMembershipRequest = async (membershipId, actorUser) => {
    if (!mongoose.Types.ObjectId.isValid(membershipId)) {
        throw new AppError("Invalid membership ID.", 400);
    }

    const application = await Membership.findById(membershipId);
    if (!application) {
        throw new AppError("Membership application not found.", 404);
    }

    await assertClubAdminAccess(actorUser, application.clubId);

    if (application.status !== "pending") {
        throw new AppError("This application has already been processed.", 409);
    }

    const membership = await Membership.findOneAndUpdate(
        {
            _id: membershipId,
            status: "pending"
        },
        {
            $set: {
                role: null,
                status: "rejected",
                reviewedBy: actorUser.id,
                reviewedAt: new Date()
            }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!membership) {
        throw new AppError("This application has already been processed.", 409);
    }

    const club = await Club.findById(application.clubId).select("name slug").lean();
    await createNotificationSafe({
        userId: application.userId,
        type: "membership",
        title: `Membership update: ${club?.name || "Club"}`,
        message: `Your membership application to ${club?.name || "the club"} was declined.`,
        link: club?.slug ? `/clubs/${club.slug}` : "/clubs"
    });

    if (application.applicantEmail) {
        enqueueMembershipDecisionEmail({
            email: application.applicantEmail,
            clubName: club?.name || "Campus Club",
            decision: "rejected"
        });
    }

    return membership;
};

module.exports = {
    joinClub,
    getMyClubs,
    leaveClub,
    getAllPendingRequests,
    getClubMembers,
    approveMembershipRequest,
    rejectMembershipRequest
};
