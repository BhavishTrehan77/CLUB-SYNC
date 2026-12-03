const {
    approveClub,
    rejectClub,
    listUsers,
    updateUserRole,
    assignClubAdmin,
    removeClubAdmin,
    listClubAdmins,
    listAllAssignments
} = require("../services/admin.service");
const { asyncHandler } = require("../config/env");

const approveClubController = asyncHandler(async (req, res) => {
    const club = await approveClub(req.params.clubId, req.user.id);
    return res.status(200).json({
        success: true,
        data: club
    });
});

const rejectClubController = asyncHandler(async (req, res) => {
    const reason = req.body?.rejectionReason || "";
    const club = await rejectClub(req.params.clubId, req.user.id, reason);
    return res.status(200).json({
        success: true,
        data: club
    });
});

const listUsersController = asyncHandler(async (req, res) => {
    const { search, role, page, limit } = req.query;
    const result = await listUsers({ search, role, page, limit });
    return res.status(200).json({
        success: true,
        data: result
    });
});

const updateUserRoleController = asyncHandler(async (req, res) => {
    const { role } = req.body || {};
    const result = await updateUserRole(req.params.userId, role, req.user.id);
    return res.status(200).json({
        success: true,
        message: `User role updated to ${result.user.role}.`,
        data: result
    });
});

const assignClubAdminController = asyncHandler(async (req, res) => {
    const { userId, autoPromote = false } = req.body || {};
    const assignment = await assignClubAdmin({
        clubId: req.params.clubId,
        userId,
        assignedBy: req.user.id,
        autoPromote: Boolean(autoPromote)
    });
    return res.status(201).json({
        success: true,
        message: "Club administrator assigned successfully.",
        data: assignment
    });
});

const removeClubAdminController = asyncHandler(async (req, res) => {
    const demoteIfNoClubs = req.query.demoteIfNoClubs === "true" || req.body?.demoteIfNoClubs === true;
    const result = await removeClubAdmin({
        clubId: req.params.clubId,
        userId: req.params.userId,
        revokedBy: req.user.id,
        demoteIfNoClubs
    });
    return res.status(200).json({
        success: true,
        message: "Club administrator removed successfully.",
        data: result
    });
});

const listClubAdminsController = asyncHandler(async (req, res) => {
    const result = await listClubAdmins(req.params.clubId);
    return res.status(200).json({
        success: true,
        data: result
    });
});

const listAllAssignmentsController = asyncHandler(async (req, res) => {
    const { clubId, userId } = req.query;
    const assignments = await listAllAssignments({ clubId, userId });
    return res.status(200).json({
        success: true,
        count: assignments.length,
        data: assignments
    });
});

module.exports = {
    approveClubController,
    rejectClubController,
    listUsersController,
    updateUserRoleController,
    assignClubAdminController,
    removeClubAdminController,
    listClubAdminsController,
    listAllAssignmentsController
};
