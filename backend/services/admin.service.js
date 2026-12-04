const mongoose = require("mongoose");
const Club = require("../models/club.model");
const User = require("../models/user.model");
const ClubAdminAssignment = require("../models/clubAdminAssignment.model");
const AppError = require("../utils/AppError");
const { bumpNamespaceVersion, delKeys } = require("./cache.service");
const { createNotificationSafe } = require("./notification.service");
const { enqueueClubDecisionEmail } = require("../queue/EmailQueue");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const assertValidObjectId = (id, label = "ID") => {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(`Invalid ${label}.`, 400);
    }
};

const approveClub = async (clubId, adminId) => {
    assertValidObjectId(clubId, "club ID");

    const club = await Club.findById(clubId);
    if (!club) {
        throw new AppError("Club not found.", 404);
    }

    if (club.status === "approved") {
        throw new AppError("Club is already approved.", 409);
    }

    club.status = "approved";
    club.approvedBy = adminId || null;
    club.approvedAt = new Date();
    club.rejectionReason = null;
    await club.save();

    const creator = club.createdBy ? await User.findById(club.createdBy) : null;
    if (creator && creator.isActive !== false && creator.role !== "super_admin") {
        if (!creator.role || creator.role === "student") {
            creator.role = "club_admin";
            await creator.save();
        }
        const existingAssignment = await ClubAdminAssignment.exists({
            userId: creator._id,
            clubId: club._id,
            status: "active"
        });
        if (!existingAssignment) {
            await ClubAdminAssignment.create({
                userId: creator._id,
                clubId: club._id,
                assignedBy: adminId || creator._id,
                assignedAt: new Date(),
                status: "active"
            });
        }
    }

    await Promise.all([
        bumpNamespaceVersion("clubs"),
        delKeys(`clubs:detail:id:${club._id}`, `clubs:detail:slug:${club.slug}`),
        createNotificationSafe({
            userId: club.createdBy,
            type: "club",
            title: `Club approved: ${club.name}`,
            message: `${club.name} is now approved and live in the directory. Open Club Studio to create events!`,
            link: "/club-admin?tab=events"
        })
    ]);

    if (creator?.email) {
        enqueueClubDecisionEmail({
            email: creator.email,
            clubName: club.name,
            decision: "approved"
        });
    }

    return club;
};

const rejectClub = async (clubId, adminId, rejectionReason = "") => {
    assertValidObjectId(clubId, "club ID");

    const club = await Club.findById(clubId);
    if (!club) {
        throw new AppError("Club not found.", 404);
    }

    if (club.status === "rejected") {
        throw new AppError("Club is already rejected.", 409);
    }

    club.status = "rejected";
    club.approvedBy = adminId || null;
    club.approvedAt = new Date();
    club.rejectionReason =
        typeof rejectionReason === "string" && rejectionReason.trim()
            ? rejectionReason.trim()
            : null;
    await club.save();

    await Promise.all([
        bumpNamespaceVersion("clubs"),
        delKeys(`clubs:detail:id:${club._id}`, `clubs:detail:slug:${club.slug}`),
        createNotificationSafe({
            userId: club.createdBy,
            type: "club",
            title: `Club application update: ${club.name}`,
            message: club.rejectionReason
                ? `Your club application was declined: ${club.rejectionReason}`
                : `Your club application for ${club.name} was declined.`,
            link: "/clubs"
        })
    ]);

    const creator = await User.findById(club.createdBy).select("email").lean();
    if (creator?.email) {
        enqueueClubDecisionEmail({
            email: creator.email,
            clubName: club.name,
            decision: "rejected",
            reason: club.rejectionReason || ""
        });
    }

    return club;
};

const listUsers = async ({ search = "", role = "", page = 1, limit = 20 } = {}) => {
    const query = {};

    if (role) {
        if (!["student", "club_admin", "super_admin"].includes(role)) {
            throw new AppError("Invalid role filter.", 400);
        }
        query.role = role;
    }

    const cleanSearch = typeof search === "string" ? search.trim() : "";
    if (cleanSearch) {
        const pattern = new RegExp(escapeRegex(cleanSearch), "i");
        query.$or = [
            { name: pattern },
            { email: pattern },
            { registrationNumber: pattern }
        ];
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20));
    const skip = (parsedPage - 1) * parsedLimit;

    const [users, total] = await Promise.all([
        User.find(query)
            .select(
                "name email registrationNumber role isVerified isActive department year createdAt"
            )
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        User.countDocuments(query)
    ]);

    const clubAdminIds = users
        .filter((user) => user.role === "club_admin")
        .map((user) => user._id);

    const assignmentMap = new Map();
    if (clubAdminIds.length > 0) {
        const assignments = await ClubAdminAssignment.find({
            userId: { $in: clubAdminIds },
            status: "active"
        })
            .populate("clubId", "name slug category status")
            .lean();

        for (const assignment of assignments) {
            const key = assignment.userId.toString();
            if (!assignmentMap.has(key)) {
                assignmentMap.set(key, []);
            }
            if (assignment.clubId) {
                assignmentMap.get(key).push(assignment.clubId);
            }
        }
    }

    const items = users.map((user) => ({
        ...user,
        role: user.role || "student",
        managedClubs: assignmentMap.get(user._id.toString()) || []
    }));

    return {
        users: items,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };
};

const updateUserRole = async (targetUserId, nextRole, actorUserId) => {
    assertValidObjectId(targetUserId, "user ID");

    if (!["student", "club_admin"].includes(nextRole)) {
        throw new AppError("Role can only be changed to 'student' or 'club_admin'.", 400);
    }

    if (String(targetUserId) === String(actorUserId)) {
        throw new AppError("You cannot change your own role.", 400);
    }

    const user = await User.findById(targetUserId);
    if (!user) {
        throw new AppError("User not found.", 404);
    }

    if (user.role === "super_admin") {
        throw new AppError("Cannot modify a super_admin account's role.", 403);
    }

    if (user.role === nextRole) {
        return {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                registrationNumber: user.registrationNumber,
                role: user.role
            },
            revokedAssignments: 0
        };
    }

    let revokedAssignments = 0;
    if (user.role === "club_admin" && nextRole === "student") {
        const revokeResult = await ClubAdminAssignment.updateMany(
            { userId: user._id, status: "active" },
            {
                $set: {
                    status: "revoked",
                    revokedBy: actorUserId,
                    revokedAt: new Date()
                }
            }
        );
        revokedAssignments = revokeResult.modifiedCount || 0;
    }

    user.role = nextRole;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();

    return {
        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            registrationNumber: user.registrationNumber,
            role: user.role
        },
        revokedAssignments
    };
};

const assignClubAdmin = async ({ clubId, userId, assignedBy, autoPromote = false }) => {
    assertValidObjectId(clubId, "club ID");
    assertValidObjectId(userId, "user ID");

    const [club, user] = await Promise.all([
        Club.findById(clubId).select("name slug status"),
        User.findById(userId)
    ]);

    if (!club) {
        throw new AppError("Club not found.", 404);
    }
    if (club.status !== "approved") {
        throw new AppError("Club admins can only be assigned to approved clubs.", 400);
    }

    if (!user) {
        throw new AppError("User not found.", 404);
    }
    if (user.isActive === false) {
        throw new AppError("Cannot assign a deactivated user as club admin.", 400);
    }
    if (user.role === "super_admin") {
        throw new AppError("Super admins already have access to all clubs.", 400);
    }

    if (!user.role || user.role === "student") {
        if (!autoPromote) {
            throw new AppError(
                "User must be promoted to club_admin before being assigned to a club.",
                400
            );
        }
        user.role = "club_admin";
        user.tokenVersion = (user.tokenVersion ?? 0) + 1;
        await user.save();
    }

    const existing = await ClubAdminAssignment.findOne({
        userId: user._id,
        clubId: club._id,
        status: "active"
    });

    if (existing) {
        throw new AppError("User is already assigned as an admin for this club.", 409);
    }

    const assignment = await ClubAdminAssignment.create({
        userId: user._id,
        clubId: club._id,
        assignedBy,
        assignedAt: new Date(),
        status: "active"
    });

    return assignment.populate([
        { path: "userId", select: "name email registrationNumber role" },
        { path: "clubId", select: "name slug category status" }
    ]);
};

const removeClubAdmin = async ({ clubId, userId, revokedBy, demoteIfNoClubs = false }) => {
    assertValidObjectId(clubId, "club ID");
    assertValidObjectId(userId, "user ID");

    const assignment = await ClubAdminAssignment.findOneAndUpdate(
        {
            clubId,
            userId,
            status: "active"
        },
        {
            $set: {
                status: "revoked",
                revokedBy,
                revokedAt: new Date()
            }
        },
        { returnDocument: "after" }
    );

    if (!assignment) {
        throw new AppError("Active club admin assignment not found.", 404);
    }

    const user = await User.findById(userId);
    let demoted = false;

    if (user) {
        if (demoteIfNoClubs && user.role === "club_admin") {
            const remainingCount = await ClubAdminAssignment.countDocuments({
                userId: user._id,
                status: "active"
            });
            if (remainingCount === 0) {
                user.role = "student";
                demoted = true;
            }
        }
        user.tokenVersion = (user.tokenVersion ?? 0) + 1;
        await user.save();
    }

    return {
        assignment,
        demoted
    };
};

const listClubAdmins = async (clubId) => {
    assertValidObjectId(clubId, "club ID");

    const club = await Club.findById(clubId).select("name slug status");
    if (!club) {
        throw new AppError("Club not found.", 404);
    }

    const assignments = await ClubAdminAssignment.find({
        clubId,
        status: "active"
    })
        .populate("userId", "name email registrationNumber role isActive")
        .populate("assignedBy", "name email")
        .sort({ assignedAt: -1 })
        .lean();

    return {
        club,
        admins: assignments
    };
};

const listAllAssignments = async ({ clubId = "", userId = "" } = {}) => {
    const query = { status: "active" };

    if (clubId) {
        assertValidObjectId(clubId, "club ID");
        query.clubId = clubId;
    }
    if (userId) {
        assertValidObjectId(userId, "user ID");
        query.userId = userId;
    }

    return ClubAdminAssignment.find(query)
        .populate("userId", "name email registrationNumber role")
        .populate("clubId", "name slug category status")
        .populate("assignedBy", "name email")
        .sort({ assignedAt: -1 })
        .lean();
};

module.exports = {
    approveClub,
    rejectClub,
    listUsers,
    updateUserRole,
    assignClubAdmin,
    removeClubAdmin,
    listClubAdmins,
    listAllAssignments
};
