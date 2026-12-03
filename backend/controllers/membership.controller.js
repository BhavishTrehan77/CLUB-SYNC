const {
    joinClub,
    getMyClubs,
    leaveClub,
    getAllPendingRequests,
    getClubMembers,
    approveMembershipRequest,
    rejectMembershipRequest
} = require("../services/membership.service.js");
const { asyncHandler } = require("../config/env.js");

const joinClubController = asyncHandler(async (req, res) => {
    const { clubId } = req.params;
    const {
        requestedRole,
        applicantName,
        applicantEmail,
        registrationNumber,
        department,
        year,
        phone,
        preferredWing,
        motivation,
        portfolioUrl
    } = req.body || {};

    const membership = await joinClub(clubId, req.user.id, requestedRole, {
        applicantName,
        applicantEmail,
        registrationNumber,
        department,
        year,
        phone,
        preferredWing,
        motivation,
        portfolioUrl
    });

    return res.status(201).json({
        success: true,
        message: "Club membership request submitted for Club Admin approval.",
        membership
    });
});

const getMyClubsController = asyncHandler(async (req, res) => {
    const memberships = await getMyClubs(req.user.id);

    return res.status(200).json({
        success: true,
        count: memberships.length,
        memberships
    });
});

const leaveClubController = asyncHandler(async (req, res) => {
    await leaveClub(req.params.clubId, req.user.id);

    return res.status(200).json({
        success: true,
        message: "You have successfully left the club."
    });
});

const getAllPendingRequestsController = asyncHandler(async (req, res) => {
    const { clubId, page, limit } = req.query;
    const result = await getAllPendingRequests({
        actorUser: req.user,
        clubId,
        page,
        limit
    });

    return res.status(200).json({
        success: true,
        count: result.requests.length,
        pagination: result.pagination,
        requests: result.requests
    });
});

const getClubMembersController = asyncHandler(async (req, res) => {
    const { status, page, limit } = req.query;
    const result = await getClubMembers({
        clubId: req.params.clubId,
        status,
        page,
        limit
    });

    return res.status(200).json({
        success: true,
        count: result.members.length,
        pagination: result.pagination,
        members: result.members
    });
});

const approveMembershipController = asyncHandler(async (req, res) => {
    const membership = await approveMembershipRequest(req.params.membershipId, req.user);

    return res.status(200).json({
        success: true,
        message: "Membership application approved successfully.",
        membership
    });
});

const rejectMembershipController = asyncHandler(async (req, res) => {
    const membership = await rejectMembershipRequest(req.params.membershipId, req.user);

    return res.status(200).json({
        success: true,
        message: "Membership application rejected successfully.",
        membership
    });
});

module.exports = {
    joinClubController,
    getMyClubsController,
    leaveClubController,
    getAllPendingRequestsController,
    getClubMembersController,
    approveMembershipController,
    rejectMembershipController
};
