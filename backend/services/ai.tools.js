const mongoose = require("mongoose");
const {
    Getevent,
    GetEventById,
    GetEventBySlug
} = require("./event.service");
const {
    GetAllClubs,
    getApprovedClubById,
    getApprovedClubBySlug
} = require("./club.service");
const {
    RegisterEvent,
    CancelRegisteration,
    GetMyRegistration
} = require("./registration.service");
const { getMyClubs } = require("./membership.service");
const { retrieveRagChunks } = require("./ai.services");

const toCompactClub = (club) => ({
    _id: String(club._id),
    name: club.name,
    slug: club.slug,
    category: club.category,
    specialty: club.specialty || "",
    tagline: club.tagline || "",
    description: club.description || "",
    meetingSpot: club.meetingSpot || "",
    meetingTime: club.meetingTime || "",
    isRecruiting: Boolean(club.isRecruiting),
    followersCount: club.followersCount ?? 0,
    tags: Array.isArray(club.tags) ? club.tags : []
});

const toCompactEvent = (event) => ({
    _id: String(event._id),
    title: event.title,
    slug: event.slug,
    category: event.category,
    venue: event.venue,
    startDate: event.startDate,
    endDate: event.endDate,
    registrationDeadline: event.registrationDeadline,
    registrationRequired: event.registrationRequired !== false,
    capacity: event.capacity ?? null,
    registrationsCount: event.registrationsCount ?? 0,
    price: event.price ?? 0,
    status: event.status,
    tags: Array.isArray(event.tags) ? event.tags : [],
    clubId: event.clubId
        ? typeof event.clubId === "object"
            ? {
                  _id: String(event.clubId._id),
                  name: event.clubId.name,
                  slug: event.clubId.slug
              }
            : String(event.clubId)
        : null
});

const resolveEventByIdentifier = async ({ eventId, slug, title } = {}) => {
    if (eventId && mongoose.Types.ObjectId.isValid(String(eventId))) {
        return GetEventById(String(eventId));
    }
    if (slug && typeof slug === "string" && slug.trim()) {
        return GetEventBySlug(slug.trim());
    }
    const queryText = (title || eventId || "").toString().trim();
    if (queryText) {
        const found = await Getevent({ search: queryText, limit: 1 });
        if (found?.events?.length > 0) {
            return found.events[0];
        }
    }
    throw new Error("Could not find a matching event. Provide a valid event ID, slug, or title.");
};

const EVENT_CATEGORIES = [
    "Workshop",
    "Hackathon",
    "Competition",
    "Seminar",
    "Fest",
    "Networking",
    "Audition",
    "Sports",
    "Other"
];

const CLUB_CATEGORIES = [
    "Technology",
    "Cultural",
    "Sports",
    "Entrepreneurship",
    "Arts & Photography",
    "Social Impact",
    "Literary",
    "Academic",
    "Other"
];

const normalizeCategory = (value, allowedList) => {
    if (typeof value !== "string" || !value.trim()) return "";
    const lower = value.trim().toLowerCase();
    const exact = allowedList.find((c) => c.toLowerCase() === lower);
    if (exact) return exact;
    const partial = allowedList.find(
        (c) => c.toLowerCase().includes(lower) || lower.includes(c.toLowerCase())
    );
    return partial || "";
};

// =========================
// EVENT TOOLS
// =========================

const searchEvents = async (args = {}) => {
    const {
        search = "",
        category = "",
        pricing = "",
        clubId = "",
        upcoming = ""
    } = args;

    const normalizedCat = normalizeCategory(category, EVENT_CATEGORIES);

    let result = await Getevent({
        search,
        category: normalizedCat,
        pricing,
        clubId,
        upcoming,
        limit: 12
    });

    if (result.events.length === 0 && category && !search) {
        result = await Getevent({
            search: category,
            pricing,
            clubId,
            upcoming,
            limit: 12
        });
    }

    return {
        total: result.pagination?.total ?? result.events.length,
        events: (result.events || []).map(toCompactEvent)
    };
};

const getEventDetails = async (args = {}) => {
    const event = await resolveEventByIdentifier(args);
    return toCompactEvent(event);
};

const getUpcomingEvents = async () => {
    const result = await Getevent({ upcoming: true, limit: 12 });
    return {
        total: result.pagination?.total ?? result.events.length,
        events: (result.events || []).map(toCompactEvent)
    };
};

// =========================
// CLUB TOOLS
// =========================

const searchClubs = async (args = {}) => {
    const {
        search = "",
        category = "",
        recruiting = ""
    } = args;

    const normalizedCat = normalizeCategory(category, CLUB_CATEGORIES);

    let result = await GetAllClubs({
        search,
        category: normalizedCat,
        recruiting,
        limit: 24
    });

    if (result.clubs.length === 0 && category && !search) {
        result = await GetAllClubs({
            search: category,
            recruiting,
            limit: 24
        });
    }

    return {
        total: result.pagination?.total ?? result.clubs.length,
        clubs: (result.clubs || []).map(toCompactClub)
    };
};

const getClubDetails = async (args = {}) => {
    const { clubId, slug, name } = args;
    let club = null;

    if (clubId && mongoose.Types.ObjectId.isValid(String(clubId))) {
        club = await getApprovedClubById(String(clubId));
    } else if (slug && typeof slug === "string" && slug.trim()) {
        club = await getApprovedClubBySlug(slug.trim());
    } else {
        const searchTerm = (name || clubId || "").toString().trim();
        if (searchTerm) {
            const found = await GetAllClubs({ search: searchTerm, limit: 1 });
            if (found?.clubs?.length > 0) {
                club = found.clubs[0];
            }
        }
    }

    if (!club) {
        throw new Error("Approved club not found.");
    }

    return {
        ...toCompactClub(club),
        coreTeam: Array.isArray(club.coreTeam) ? club.coreTeam : [],
        pastEventsSummary: Array.isArray(club.pastEventsSummary) ? club.pastEventsSummary : [],
        socialLinks: club.socialLinks || {},
        whatsappLink: club.whatsappLink || ""
    };
};

// =========================
// PERSONAL TOOLS (AUTH REQUIRED)
// =========================

const getMyRegistrations = async (userId) => {
    if (!userId) {
        return {
            requiresAuth: true,
            message: "Please sign in to view your event registrations.",
            registrations: []
        };
    }
    const regs = await GetMyRegistration(userId);
    return {
        count: regs.length,
        registrations: regs.map((r) => ({
            _id: String(r._id),
            status: r.status,
            registeredAt: r.registeredAt,
            event: r.eventId ? toCompactEvent(r.eventId) : null
        }))
    };
};

const getMyMemberships = async (userId) => {
    if (!userId) {
        return {
            requiresAuth: true,
            message: "Please sign in to view your club memberships.",
            memberships: []
        };
    }
    const list = await getMyClubs(userId);
    return {
        count: list.length,
        memberships: list.map((m) => ({
            _id: String(m._id),
            status: m.status,
            role: m.role || m.requestedRole || "member",
            club: m.clubId ? toCompactClub(m.clubId) : null
        }))
    };
};

const registerForEvent = async (args = {}, userId) => {
    if (!userId) {
        return {
            requiresAuth: true,
            message: "Please sign in first to register for an event."
        };
    }
    const event = await resolveEventByIdentifier(args);
    const registration = await RegisterEvent(String(event._id), userId);
    return {
        success: true,
        message: `Successfully registered for ${event.title}.`,
        registrationId: String(registration._id),
        event: toCompactEvent(event)
    };
};

const cancelRegistration = async (args = {}, userId) => {
    if (!userId) {
        return {
            requiresAuth: true,
            message: "Please sign in first to cancel an event registration."
        };
    }
    const event = await resolveEventByIdentifier(args);
    const cancelled = await CancelRegisteration(String(event._id), userId);
    return {
        success: true,
        message: `Cancelled registration for ${event.title}.`,
        registrationId: String(cancelled._id),
        event: toCompactEvent(event)
    };
};

// =========================
// KNOWLEDGE BASE (RAG) TOOL
// =========================

const searchKnowledgeBase = async (args = {}) => {
    const query = typeof args?.query === "string" ? args.query.trim() : "";
    if (!query) {
        return { chunks: [] };
    }
    const chunks = await retrieveRagChunks(query, { advanced: true });
    return {
        count: chunks.length,
        chunks: chunks.map((c) => ({
            source: c.source || "Campus Document",
            text: c.text
        }))
    };
};

module.exports = {
    searchEvents,
    getEventDetails,
    getUpcomingEvents,
    searchClubs,
    getClubDetails,
    getMyRegistrations,
    getMyMemberships,
    registerForEvent,
    cancelRegistration,
    searchKnowledgeBase
};
