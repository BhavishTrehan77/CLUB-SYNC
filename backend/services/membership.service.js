const Club = require("../models/club.model.js");
const Membership = require("../models/membership.model.js");

const joinClub = async (clubId, userId) => {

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
        role: "member",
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


module.exports = { joinClub  , getMyClubs , leaveClub};