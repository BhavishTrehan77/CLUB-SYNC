const Club = require("../models/club.model.js");
const Membership = require("../models/membership.model.js");

const joinClub = async (clubId, userId , requestedRole) => {
       const allowedRoles = ["member", "manager", "president"];
       if (!allowedRoles.includes(requestedRole)) {
        throw new Error("INVALID_REQUESTED_ROLE");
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

    // 3. Create a membership request
    const membership = await Membership.create({
        userId,
        clubId,
        requestedRole,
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
        role: "member"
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
        .populate("userId", "name email profilePicture")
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


module.exports = { joinClub  , getMyClubs , leaveClub , getAllPendingRequests , approveMembershipRequest , rejectMembershipRequest};