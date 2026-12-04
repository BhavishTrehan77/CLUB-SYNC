const {
    Getevent,
    GetEventById
} = require("./event.services");

const {
    GetAllClubs,
    getApprovedClubById
} = require("./club.services");

const {
    RegisterEvent,
    CancelRegisteration,
    GetMyRegistration
} = require("./registration.services");


// =========================
// EVENT TOOLS
// =========================

const searchEvents = async (args) => {

    const {
        search = "",
        category = "",
        pricing = "",
        clubId = "",
        upcoming = ""
    } = args;

    return await Getevent({
        search,
        category,
        pricing,
        clubId,
        upcoming
    });
};


const getEventDetails = async (args) => {

    const { eventId } = args;

    return await GetEventById(eventId);
};


const getUpcomingEvents = async () => {

    return await Getevent({
        upcoming: true
    });
};


// =========================
// CLUB TOOLS
// =========================

const searchClubs = async (args) => {

    const {
        search = "",
        category = "",
        recruiting = ""
    } = args;

    return await GetAllClubs({
        search,
        category,
        recruiting
    });
};


const getClubDetails = async (args) => {

    const { clubId } = args;

    return await getApprovedClubById(clubId);
};


// =========================
// REGISTRATION TOOLS
// =========================

const getMyRegistrations = async (userId) => {

    return await GetMyRegistration(userId);
};


const registerForEvent = async (args, userId) => {

    const { eventId } = args;

    return await RegisterEvent(
        eventId,
        userId
    );
};


const cancelRegistration = async (args, userId) => {

    const { eventId } = args;

    return await CancelRegisteration(
        eventId,
        userId
    );
};


module.exports = {

    searchEvents,
    getEventDetails,
    getUpcomingEvents,

    searchClubs,
    getClubDetails,

    getMyRegistrations,
    registerForEvent,
    cancelRegistration

};