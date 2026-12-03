const {
    Getevent,
    GetEventById,
    GetEventBySlug,
    GetMyEvent,
    CreateEvent,
    UpdateEvent,
    DeleteEvent
} = require("../services/event.service");
const { asyncHandler } = require("../config/env");

const getEventsController = asyncHandler(async (req, res) => {
    const { search, category, pricing, clubId, upcoming, page, limit } = req.query;
    const result = await Getevent({
        search,
        category,
        pricing,
        clubId,
        upcoming,
        page,
        limit
    });

    return res.status(200).json({
        success: true,
        count: result.events.length,
        pagination: result.pagination,
        data: result.events
    });
});

const getEventByIdController = asyncHandler(async (req, res) => {
    const data = await GetEventById(req.params.eventId);

    return res.status(200).json({
        success: true,
        data
    });
});

const getEventBySlugController = asyncHandler(async (req, res) => {
    const data = await GetEventBySlug(req.params.slug);

    return res.status(200).json({
        success: true,
        data
    });
});

const getMyEventController = asyncHandler(async (req, res) => {
    const { clubId, page, limit } = req.query;
    const result = await GetMyEvent(req.user, { clubId, page, limit });

    return res.status(200).json({
        success: true,
        count: result.events.length,
        pagination: result.pagination,
        data: result.events
    });
});

const createEventController = asyncHandler(async (req, res) => {
    const created = await CreateEvent(req.body, req.user);

    return res.status(201).json({
        success: true,
        data: created
    });
});

const updateEventController = asyncHandler(async (req, res) => {
    const updated = await UpdateEvent(req.params.eventId, req.body, req.user);

    return res.status(200).json({
        success: true,
        data: updated
    });
});

const deleteEventController = asyncHandler(async (req, res) => {
    const deleted = await DeleteEvent(req.params.eventId, req.user);

    return res.status(200).json({
        success: true,
        data: deleted
    });
});

module.exports = {
    getEventsController,
    getEventByIdController,
    getEventBySlugController,
    getMyEventController,
    createEventController,
    updateEventController,
    deleteEventController
};
