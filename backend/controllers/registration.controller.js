const {
    RegisterEvent,
    CancelRegisteration,
    GetMyRegistration,
    GetEventRegistration
} = require("../services/registration.service");

const registerEventController = async (req, resp) => {
    try {
        const data = await RegisterEvent(
            req.params.eventId,
            req.user.id
        );

        resp.json({
            success: true,
            data
        });
    } catch (err) {
        resp.json({
            success: false,
            message: err.message
        });
    }
};

const cancelRegistrationController = async (req, resp) => {
    try {
        const data = await CancelRegisteration(
            req.params.eventId,
            req.user.id
        );

        resp.json({
            success: true,
            data
        });
    } catch (err) {
        resp.json({
            success: false,
            message: err.message
        });
    }
};

const getMyRegistrationController = async (req, resp) => {
    try {
        const data = await GetMyRegistration(req.user.id);

        resp.json({
            success: true,
            data
        });
    } catch (err) {
        resp.json({
            success: false,
            message: err.message
        });
    }
};

const getEventRegistrationController = async (req, resp) => {
    try {
        const data = await GetEventRegistration(req.params.eventId);

        resp.json({
            success: true,
            data
        });
    } catch (err) {
        resp.json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    registerEventController,
    cancelRegistrationController,
    getMyRegistrationController,
    getEventRegistrationController
};