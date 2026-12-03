const {
    RegisterEvent,
    CancelRegisteration,
    GetMyRegistration,
    GetEventRegistration,
    CheckInRegistration
} = require("../services/registration.service");
const { asyncHandler } = require("../config/env");

const registerEventController = asyncHandler(async (req, res) => {
    const data = await RegisterEvent(req.params.eventId, req.user.id);

    return res.status(201).json({
        success: true,
        data
    });
});

const cancelRegistrationController = asyncHandler(async (req, res) => {
    const data = await CancelRegisteration(req.params.eventId, req.user.id);

    return res.status(200).json({
        success: true,
        data
    });
});

const getMyRegistrationController = asyncHandler(async (req, res) => {
    const data = await GetMyRegistration(req.user.id);

    return res.status(200).json({
        success: true,
        count: data.length,
        data
    });
});

const getEventRegistrationController = asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await GetEventRegistration(req.params.eventId, req.user, {
        page,
        limit
    });

    return res.status(200).json({
        success: true,
        count: result.registrations.length,
        pagination: result.pagination,
        data: result.registrations
    });
});

const checkInRegistrationController = asyncHandler(async (req, res) => {
    const data = await CheckInRegistration(
        req.params.eventId,
        req.params.registrationId,
        req.user
    );

    return res.status(200).json({
        success: true,
        data
    });
});

module.exports = {
    registerEventController,
    cancelRegistrationController,
    getMyRegistrationController,
    getEventRegistrationController,
    checkInRegistrationController
};
