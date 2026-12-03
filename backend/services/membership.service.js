const Club = require("../models/club.model.js");
const Membership = require("../models/membership.model.js");

const joinClub = async (clubId, userId, requestedRole = "member", applicationData = {}) => {
    const allowedRoles = ["member", "manager", "president"];
    const resolvedRole = requestedRole || "member";
    if (!allowedRoles.includes(resolvedRole)) {
        throw new Error("INVALID_REQUESTED_ROLE");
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
        portfolioUrl,
    } = applicationData || {};

    if (
        typeof applicantName !== "string" ||
        !applicantName.trim() ||
        typeof applicantEmail !== "string" ||
        !applicantEmail.trim() ||
        typeof registrationNumber !== "string" ||
        !/^\d{9}$/.test(registrationNumber.trim())
    ) {
        throw new Error("INVALID_APPLICATION_DATA");
    }

    // 1. Check whether the club exists and is approved
    const club = await Club.findOne({
        _id: clubId,
        status: "approved"
    });

    if (!club) {
        throw new Error("CLUB_NOT_FOUND");
    }

    // 2. Check whether the student already has a membership
    const existingMembership = await Membership.findOne({
        userId,
        clubId
    });

    if (existingMembership) {
        throw new Error("ALREADY_REQUESTED");
    }

    // 3. Create a pending membership request for Club Admin approval
    const membership = await Membership.create({
        userId,
        clubId,
        applicantName: applicantName.trim(),
        applicantEmail: applicantEmail.trim().toLowerCase(),
        registrationNumber: registrationNumber.trim(),
        department: typeof department === "string" ? department.trim() : "",
        year: typeof year === "string" ? year.trim() : "",
        phone: typeof phone === "string" ? phone.trim() : "",
        preferredWing: typeof preferredWing === "string" ? preferredWing.trim() : "",
        motivation: typeof motivation === "string" ? motivation.trim() : "",
        portfolioUrl: typeof portfolioUrl === "string" ? portfolioUrl.trim() : "",
        requestedRole: resolvedRole,
        role: null,
        status: "pending"
    });

    return membership;
};

const getMyClubs = async (userId) => {
    const memberships = await Membership.find({ userId })
        .populate("clubId")
        .sort({ createdAt: -1 });

    return memberships;
};

const leaveClub = async (clubId, userId) => {
    const membership = await Membership.findOne({
        clubId,
        userId,
        $or: [{ role: "member" }, { status: "pending" }]
    });

    if (!membership) {
        throw new Error("MEMBERSHIP_NOT_FOUND");
    }

    await Membership.deleteOne({
        _id: membership._id
    });

    return membership;
};

const getAllPendingRequests = async () => {
    const requests = await Membership.find({
        status: "pending"
    })
        .populate("userId", "name email registrationNumber profilePicture")
        .populate("clubId", "name logo category")
        .sort({ createdAt: -1 });

    return requests;
};

const approveMembershipRequest = async (membershipId, adminId) => {
    const application = await Membership.findOne({
        _id: membershipId,
        status: "pending"
    });

    if (!application) {
        throw new Error("REQUEST_NOT_FOUND");
    }

    const approvedMembership = await Membership.findOneAndUpdate(
        {
            _id: membershipId,
            status: "pending"
        },
        {
            $set: {
                role: application.requestedRole,
                status: "active",
                reviewedBy: adminId,
                reviewedAt: new Date()
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!approvedMembership) {
        throw new Error("REQUEST_ALREADY_PROCESSED");
    }

    return approvedMembership;
};

const rejectMembershipRequest = async (membershipId, adminId) => {
    const membership = await Membership.findOneAndUpdate(
        {
            _id: membershipId,
            status: "pending"
        },
        {
            $set: {
                role: null,
                status: "rejected",
                reviewedBy: adminId,
                reviewedAt: new Date()
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!membership) {
        throw new Error("REQUEST_NOT_FOUND_OR_PROCESSED");
    }

    return membership;
};

module.exports = {
    joinClub,
    getMyClubs,
    leaveClub,
    getAllPendingRequests,
    approveMembershipRequest,
    rejectMembershipRequest
};
