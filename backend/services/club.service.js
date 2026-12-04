const mongoose = require("mongoose");
const Club = require("../models/club.model.js");
const Membership = require("../models/membership.model.js");
require("../models/user.model.js");
const ClubAdminAssignment = require("../models/clubAdminAssignment.model.js");
const { generateSlug } = require("../utils/generateSlug.js");
const AppError = require("../utils/AppError.js");
const {
    getJson,
    setJson,
    delKeys,
    getNamespaceVersion,
    bumpNamespaceVersion
} = require("./cache.service.js");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const ROLE_RANK = { president: 0, manager: 1, member: 2 };

const attachApprovedMembers = async (clubsInput) => {
    const isArray = Array.isArray(clubsInput);
    const clubs = isArray ? clubsInput : clubsInput ? [clubsInput] : [];
    if (clubs.length === 0) return clubsInput;

    const clubIds = clubs.map((c) => c._id).filter(Boolean);
    const activeMemberships = await Membership.find({
        clubId: { $in: clubIds },
        status: "active"
    })
        .populate("userId", "name department year")
        .lean();

    const byClubId = new Map();
    for (const m of activeMemberships) {
        const cid = String(m.clubId);
        if (!byClubId.has(cid)) byClubId.set(cid, []);
        const name = (m.applicantName || m.userId?.name || "Member").trim();
        const dept = (m.department || m.userId?.department || "").trim();
        const year = (m.year || m.userId?.year || "").trim();
        const wing = (m.preferredWing || "").trim();
        const batch = [dept, year].filter(Boolean).join(" · ") || wing || "Active Member";
        byClubId.get(cid).push({
            _id: m._id,
            name,
            role: m.role || "member",
            batch,
            wing
        });
    }

    const enriched = clubs.map((club) => {
        const list = (byClubId.get(String(club._id)) || []).sort(
            (a, b) => (ROLE_RANK[a.role] ?? 9) - (ROLE_RANK[b.role] ?? 9)
        );
        return {
            ...club,
            approvedMembers: list
        };
    });

    return isArray ? enriched : enriched[0];
};

const invalidateClubCache = async (club) => {
    await Promise.all([
        bumpNamespaceVersion("clubs"),
        club?._id ? delKeys(`clubs:detail:id:${club._id}`, club.slug ? `clubs:detail:slug:${club.slug}` : null) : null
    ]);
};

const createClub = async (data, userId) => {
    const {
        name,
        tagline,
        specialty,
        description,
        category,
        tags,
        logo,
        coverImage,
        socialLinks,
        whatsappLink,
        meetingSpot,
        meetingTime,
        foundedYear,
        isRecruiting
    } = data || {};

    if (typeof name !== "string" || !name.trim()) {
        throw new AppError("Club name is required.", 400);
    }
    if (typeof description !== "string" || !description.trim()) {
        throw new AppError("Club description is required.", 400);
    }
    if (typeof category !== "string" || !category.trim()) {
        throw new AppError("Club category is required.", 400);
    }

    const baseSlug = generateSlug(name) || `club-${Date.now()}`;
    let slug = baseSlug;
    let counter = 1;

    while (await Club.exists({ slug })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
    }

    const club = await Club.create({
        name: name.trim(),
        slug,
        tagline: typeof tagline === "string" ? tagline.trim() : "",
        specialty: typeof specialty === "string" ? specialty.trim() : "",
        description: description.trim(),
        category: category.trim(),
        tags: Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : [],
        logo: typeof logo === "string" && logo.trim() ? logo.trim() : undefined,
        coverImage: typeof coverImage === "string" && coverImage.trim() ? coverImage.trim() : undefined,
        socialLinks: socialLinks && typeof socialLinks === "object"
            ? {
                  instagram: socialLinks.instagram || "",
                  linkedin: socialLinks.linkedin || "",
                  website: socialLinks.website || ""
              }
            : undefined,
        whatsappLink: typeof whatsappLink === "string" ? whatsappLink.trim() : undefined,
        meetingSpot: typeof meetingSpot === "string" ? meetingSpot.trim() : "",
        meetingTime: typeof meetingTime === "string" ? meetingTime.trim() : "",
        foundedYear: Number.isFinite(Number(foundedYear)) ? Number(foundedYear) : undefined,
        isRecruiting: typeof isRecruiting === "boolean" ? isRecruiting : true,
        createdBy: userId,
        status: "pending"
    });

    return club;
};

const GetMyClub = async (userId, role) => {
    const queryConditions = [{ createdBy: userId }];

    if (role === "club_admin") {
        const assignments = await ClubAdminAssignment.find({
            userId,
            status: "active"
        })
            .select("clubId")
            .lean();

        const assignedIds = assignments.map((item) => item.clubId);
        if (assignedIds.length > 0) {
            queryConditions.push({ _id: { $in: assignedIds } });
        }
    }

    return Club.find({ $or: queryConditions }).sort({ createdAt: -1 }).lean();
};

const getApprovedClubById = async (clubId) => {
    if (!mongoose.Types.ObjectId.isValid(clubId)) {
        throw new AppError("Invalid club ID.", 400);
    }

    const cacheKey = `clubs:detail:id:${clubId}`;
    const cached = await getJson(cacheKey);
    if (cached) return cached;

    const club = await Club.findOne({
        _id: clubId,
        status: "approved"
    })
        .populate("createdBy", "name email")
        .lean();

    if (!club) {
        throw new AppError("Club not found.", 404);
    }

    const enrichedClub = await attachApprovedMembers(club);
    await setJson(cacheKey, enrichedClub, 300);
    return enrichedClub;
};

const getApprovedClubBySlug = async (slug) => {
    if (typeof slug !== "string" || !slug.trim()) {
        throw new AppError("Invalid club slug.", 400);
    }

    const cleanSlug = slug.trim().toLowerCase();
    const cacheKey = `clubs:detail:slug:${cleanSlug}`;
    const cached = await getJson(cacheKey);
    if (cached) return cached;

    const club = await Club.findOne({
        slug: cleanSlug,
        status: "approved"
    })
        .populate("createdBy", "name email")
        .lean();

    if (!club) {
        throw new AppError("Club not found.", 404);
    }

    const enrichedClub = await attachApprovedMembers(club);
    await setJson(cacheKey, enrichedClub, 300);
    return enrichedClub;
};

const getPendingClubs = async ({ page = 1, limit = 20 } = {}) => {
    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20));
    const skip = (parsedPage - 1) * parsedLimit;

    const query = { status: "pending" };
    const [clubs, total] = await Promise.all([
        Club.find(query)
            .populate("createdBy", "name email registrationNumber")
            .sort({ createdAt: 1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        Club.countDocuments(query)
    ]);

    return {
        clubs,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };
};

const GetAllClubs = async ({
    search = "",
    category = "",
    recruiting = "",
    page = 1,
    limit = 24
} = {}) => {
    const query = { status: "approved" };

    if (category && category !== "All") {
        query.category = category;
    }

    if (recruiting === "true" || recruiting === true) {
        query.isRecruiting = true;
    }

    const cleanSearch = typeof search === "string" ? search.trim() : "";
    if (cleanSearch) {
        const pattern = new RegExp(escapeRegex(cleanSearch), "i");
        query.$or = [
            { name: pattern },
            { tagline: pattern },
            { specialty: pattern },
            { description: pattern },
            { tags: pattern }
        ];
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 24));
    const skip = (parsedPage - 1) * parsedLimit;

    const ver = await getNamespaceVersion("clubs");
    const cacheKey = `clubs:list:v${ver}:${encodeURIComponent(
        JSON.stringify({ search: cleanSearch, category, recruiting, page: parsedPage, limit: parsedLimit })
    )}`;
    const cached = await getJson(cacheKey);
    if (cached) return cached;

    const [clubs, total] = await Promise.all([
        Club.find(query)
            .sort({ createdAt: -1, _id: 1 })
            .skip(skip)
            .limit(parsedLimit)
            .lean(),
        Club.countDocuments(query)
    ]);

    const enrichedClubs = await attachApprovedMembers(clubs);

    const result = {
        clubs: enrichedClubs,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages: Math.ceil(total / parsedLimit) || 1
        }
    };

    await setJson(cacheKey, result, 60);
    return result;
};

const updateClub = async (clubId, data) => {
    if (!mongoose.Types.ObjectId.isValid(clubId)) {
        throw new AppError("Invalid club ID.", 400);
    }

    const ALLOWED_FIELDS = [
        "name",
        "tagline",
        "specialty",
        "description",
        "category",
        "tags",
        "logo",
        "coverImage",
        "socialLinks",
        "whatsappLink",
        "meetingSpot",
        "meetingTime",
        "foundedYear",
        "coreTeam",
        "pastEventsSummary",
        "isRecruiting"
    ];

    const updates = {};
    for (const key of ALLOWED_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(data || {}, key)) {
            updates[key] = data[key];
        }
    }

    if (Object.keys(updates).length === 0) {
        throw new AppError("No valid club fields provided for update.", 400);
    }

    const updated = await Club.findByIdAndUpdate(
        clubId,
        { $set: updates },
        { returnDocument: "after", runValidators: true }
    );

    if (!updated) {
        throw new AppError("Club not found.", 404);
    }

    await invalidateClubCache(updated);
    return updated;
};

module.exports = {
    createClub,
    GetMyClub,
    GetAllClubs,
    getApprovedClubById,
    getApprovedClubBySlug,
    getPendingClubs,
    updateClub,
    invalidateClubCache
};
