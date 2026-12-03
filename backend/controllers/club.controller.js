const {
    createClub,
    GetMyClub,
    GetAllClubs,
    getApprovedClubById,
    getApprovedClubBySlug,
    getPendingClubs,
    updateClub
} = require("../services/club.service.js");
const { asyncHandler } = require("../config/env.js");

const createClubController = asyncHandler(async (req, res) => {
    const club = await createClub(req.body, req.user.id);

    return res.status(201).json({
        success: true,
        message: "Club application submitted successfully.",
        club
    });
});

const getClubById = asyncHandler(async (req, res) => {
    const club = await getApprovedClubById(req.params.clubId);

    return res.status(200).json({
        success: true,
        message: "Club fetched successfully.",
        club
    });
});

const getClubBySlug = asyncHandler(async (req, res) => {
    const club = await getApprovedClubBySlug(req.params.slug);

    return res.status(200).json({
        success: true,
        message: "Club fetched successfully.",
        club
    });
});

const getpendingClubs = asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await getPendingClubs({ page, limit });

    return res.status(200).json({
        success: true,
        message: "Pending clubs fetched successfully.",
        count: result.clubs.length,
        pagination: result.pagination,
        clubs: result.clubs
    });
});

const GetMyController = asyncHandler(async (req, res) => {
    const response = await GetMyClub(req.user.id, req.user.role);

    return res.status(200).json({
        success: true,
        count: response.length,
        response
    });
});

const GetAllClubController = asyncHandler(async (req, res) => {
    const { search, category, recruiting, page, limit } = req.query;
    const result = await GetAllClubs({ search, category, recruiting, page, limit });

    return res.status(200).json({
        success: true,
        count: result.clubs.length,
        pagination: result.pagination,
        response: result.clubs,
        clubs: result.clubs
    });
});

const updateClubController = asyncHandler(async (req, res) => {
    const club = await updateClub(req.params.clubId, req.body);

    return res.status(200).json({
        success: true,
        message: "Club updated successfully.",
        club
    });
});

module.exports = {
    createClubController,
    GetMyController,
    GetAllClubController,
    getClubById,
    getClubBySlug,
    getpendingClubs,
    updateClubController
};
