const { Type } = require("@google/genai");
const {
    getAiClient,
    hasGeminiApiKey,
    generateContentWithFallback
} = require("../config/ai");
const AppError = require("../utils/AppError");
const {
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
} = require("./ai.tools");

const tools = [
    {
        functionDeclarations: [
            {
                name: "searchEvents",
                description:
                    "Search published campus events using keywords, category, pricing (free/paid), club ID, or upcoming status.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        search: { type: Type.STRING, description: "Keyword or event title to search for." },
                        category: { type: Type.STRING, description: "Optional event category." },
                        pricing: { type: Type.STRING, description: "Optional pricing filter: free or paid." },
                        clubId: { type: Type.STRING, description: "Optional club MongoDB ID." },
                        upcoming: { type: Type.STRING, description: "Set 'true' for upcoming events only." }
                    }
                }
            },
            {
                name: "getEventDetails",
                description:
                    "Get complete details of a specific campus event using its event ID, slug, or title.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        eventId: { type: Type.STRING, description: "MongoDB ID of the event." },
                        slug: { type: Type.STRING, description: "Event URL slug." },
                        title: { type: Type.STRING, description: "Event title keywords." }
                    }
                }
            },
            {
                name: "getUpcomingEvents",
                description: "Get currently upcoming published campus events.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {}
                }
            },
            {
                name: "searchClubs",
                description:
                    "Search approved SGT University clubs using keywords, category, or recruiting status.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        search: { type: Type.STRING, description: "Keyword, area, or club name to search for." },
                        category: { type: Type.STRING, description: "Optional club category." },
                        recruiting: { type: Type.STRING, description: "Set 'true' for recruiting clubs only." }
                    }
                }
            },
            {
                name: "getClubDetails",
                description:
                    "Get complete details of an approved campus club using its club ID, slug, or name.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        clubId: { type: Type.STRING, description: "MongoDB ID of the club." },
                        slug: { type: Type.STRING, description: "Club URL slug." },
                        name: { type: Type.STRING, description: "Club name." }
                    }
                }
            },
            {
                name: "getMyRegistrations",
                description: "Get all events in which the currently authenticated student is registered.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {}
                }
            },
            {
                name: "getMyMemberships",
                description: "Get all clubs the currently authenticated student has applied to or joined.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {}
                }
            },
            {
                name: "registerForEvent",
                description: "Register the currently authenticated student for a campus event.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        eventId: { type: Type.STRING, description: "MongoDB ID of the event." },
                        slug: { type: Type.STRING, description: "Event slug if ID is unknown." },
                        title: { type: Type.STRING, description: "Event title if ID is unknown." }
                    }
                }
            },
            {
                name: "cancelRegistration",
                description: "Cancel the currently authenticated student's registration for an event.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        eventId: { type: Type.STRING, description: "MongoDB ID of the event." },
                        slug: { type: Type.STRING, description: "Event slug if ID is unknown." },
                        title: { type: Type.STRING, description: "Event title if ID is unknown." }
                    }
                }
            },
            {
                name: "searchKnowledgeBase",
                description:
                    "Search uploaded campus PDFs, guidelines, scripts, and documents using RAG (vector + keyword search).",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        query: { type: Type.STRING, description: "Question or keywords to look up in campus documents." }
                    },
                    required: ["query"]
                }
            }
        ]
    }
];

const SYSTEM_INSTRUCTION = `You are ClubSync Campus AI Assistant for SGT University.

You help students discover SGT University clubs, find and register for events, check their memberships/registrations, and answer questions from uploaded campus documents (RAG).

Rules:
1. Always call tools whenever current backend database data (clubs, events, registrations, memberships) or uploaded documents (searchKnowledgeBase) are needed.
2. Never invent clubs, events, venues, dates, or registration statuses. Tool results are the source of truth.
3. For personal actions (getMyRegistrations, getMyMemberships, registerForEvent, cancelRegistration), operate only on the currently authenticated user. Never ask for userId.
4. If a tool returns requiresAuth=true, politely tell the user to sign in first.
5. If a tool returns an error, explain the error clearly and concisely.
6. Never claim a registration or cancellation succeeded unless the tool returned success=true.
7. Keep answers clear, concise, and helpful.`;

const executeTool = async (name, args, userId) => {
    switch (name) {
        case "searchEvents":
            return await searchEvents(args);
        case "getEventDetails":
            return await getEventDetails(args);
        case "getUpcomingEvents":
            return await getUpcomingEvents();
        case "searchClubs":
            return await searchClubs(args);
        case "getClubDetails":
            return await getClubDetails(args);
        case "getMyRegistrations":
            return await getMyRegistrations(userId);
        case "getMyMemberships":
            return await getMyMemberships(userId);
        case "registerForEvent":
            return await registerForEvent(args, userId);
        case "cancelRegistration":
            return await cancelRegistration(args, userId);
        case "searchKnowledgeBase":
            return await searchKnowledgeBase(args);
        default:
            throw new Error(`Unknown tool: ${name}`);
    }
};

const collectStructuredEntities = (toolName, toolResult, clubMap, eventMap, ragSources) => {
    if (!toolResult || typeof toolResult !== "object") return;

    if (Array.isArray(toolResult.clubs)) {
        for (const c of toolResult.clubs) {
            if (c?._id) clubMap.set(String(c._id), c);
        }
    }
    if (toolName === "getClubDetails" && toolResult._id) {
        clubMap.set(String(toolResult._id), toolResult);
    }

    if (Array.isArray(toolResult.events)) {
        for (const e of toolResult.events) {
            if (e?._id) eventMap.set(String(e._id), e);
        }
    }
    if (toolName === "getEventDetails" && toolResult._id) {
        eventMap.set(String(toolResult._id), toolResult);
    }
    if (toolResult.event?._id) {
        eventMap.set(String(toolResult.event._id), toolResult.event);
    }
    if (Array.isArray(toolResult.registrations)) {
        for (const r of toolResult.registrations) {
            if (r?.event?._id) eventMap.set(String(r.event._id), r.event);
        }
    }
    if (Array.isArray(toolResult.memberships)) {
        for (const m of toolResult.memberships) {
            if (m?.club?._id) clubMap.set(String(m.club._id), m.club);
        }
    }
    if (Array.isArray(toolResult.chunks)) {
        for (const ch of toolResult.chunks) {
            if (ch?.source) ragSources.add(ch.source);
        }
    }
};

const STOPWORDS = new Set([
    "what", "which", "clubs", "club", "events", "event", "are", "the", "for",
    "and", "with", "this", "week", "can", "join", "free", "show", "tell",
    "about", "find", "please", "help", "give", "list", "from", "there", "any"
]);

const runLocalFallback = async (query, userId, reason = "no_api_key") => {
    const clean = query.trim();
    const lower = clean.toLowerCase();
    const clubMap = new Map();
    const eventMap = new Map();
    const ragSources = new Set();
    const toolsUsed = [];
    const notes = [];

    const wantsMyRegs = /\b(my|registered|registration|registrations|ticket|tickets)\b/.test(lower);
    const wantsMyClubs = /\b(my clubs|membership|memberships|joined)\b/.test(lower);

    if (wantsMyRegs) {
        if (userId) {
            const res = await getMyRegistrations(userId);
            toolsUsed.push("getMyRegistrations");
            collectStructuredEntities("getMyRegistrations", res, clubMap, eventMap, ragSources);
            if (res.count === 0) {
                notes.push("You have no active event registrations yet.");
            }
        } else {
            notes.push("Please sign in to view your registered events.");
        }
    }
    if (wantsMyClubs) {
        if (userId) {
            const res = await getMyMemberships(userId);
            toolsUsed.push("getMyMemberships");
            collectStructuredEntities("getMyMemberships", res, clubMap, eventMap, ragSources);
            if (res.count === 0) {
                notes.push("You have not joined or applied to any clubs yet.");
            }
        } else {
            notes.push("Please sign in to view your club memberships.");
        }
    }

    const keywords = lower
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 3 && !STOPWORDS.has(w));

    let clubRes = { clubs: [] };
    for (const kw of keywords.slice(0, 4)) {
        const hit = await searchClubs({ search: kw });
        if (hit.clubs.length > 0) {
            clubRes = hit;
            break;
        }
    }
    if (clubRes.clubs.length === 0 && !wantsMyRegs && !wantsMyClubs) {
        clubRes = await searchClubs({ recruiting: "true" });
    }
    if (clubRes.clubs.length > 0) {
        toolsUsed.push("searchClubs");
        collectStructuredEntities("searchClubs", clubRes, clubMap, eventMap, ragSources);
    }

    let eventRes = { events: [] };
    for (const kw of keywords.slice(0, 4)) {
        const hit = await searchEvents({
            search: kw,
            pricing: lower.includes("free") ? "free" : ""
        });
        if (hit.events.length > 0) {
            eventRes = hit;
            toolsUsed.push("searchEvents");
            break;
        }
    }
    if (eventRes.events.length === 0 && !wantsMyRegs) {
        eventRes = lower.includes("free")
            ? await searchEvents({ pricing: "free" })
            : await getUpcomingEvents();
        toolsUsed.push(lower.includes("free") ? "searchEvents" : "getUpcomingEvents");
    }
    if (eventRes.events.length > 0) {
        collectStructuredEntities("searchEvents", eventRes, clubMap, eventMap, ragSources);
    }

    const kbRes = await searchKnowledgeBase({ query: clean }).catch(() => ({ chunks: [] }));
    if (kbRes.chunks?.length > 0) {
        toolsUsed.push("searchKnowledgeBase");
        collectStructuredEntities("searchKnowledgeBase", kbRes, clubMap, eventMap, ragSources);
    }

    const clubs = [...clubMap.values()].slice(0, 4);
    const events = [...eventMap.values()].slice(0, 4);

    let reply = "";
    if (clubs.length > 0 || events.length > 0 || notes.length > 0 || kbRes.chunks?.length > 0) {
        const parts = [...notes];
        if (clubs.length > 0) {
            parts.push(
                `Matching SGT clubs: ${clubs.map((c) => `${c.name} (${c.specialty || c.category})`).join(", ")}.`
            );
        }
        if (events.length > 0) {
            parts.push(
                `Events: ${events.map((e) => `${e.title} at ${e.venue}`).join(", ")}.`
            );
        }
        if (kbRes.chunks?.length > 0) {
            parts.push(`Document match (${kbRes.chunks[0].source}): ${kbRes.chunks[0].text.slice(0, 220)}...`);
        }
        reply = parts.join("\n\n");
    } else {
        reply = "No matching clubs or events were found for that query.";
    }

    return {
        reply,
        clubs,
        events,
        toolsUsed: [...new Set(toolsUsed)],
        ragSources: [...ragSources],
        mode: reason === "no_api_key" ? "fallback_no_api_key" : "fallback_error"
    };
};

const normalizeConversationContents = (history, cleanQuery) => {
    const rawTurns = [];
    if (Array.isArray(history)) {
        for (const item of history.slice(-8)) {
            const text = typeof item?.text === "string" ? item.text.trim() : "";
            if (!text) continue;
            const role = item.role === "assistant" || item.role === "model" ? "model" : "user";
            // Gemini requires history to begin with a user turn
            if (rawTurns.length === 0 && role === "model") continue;
            const prev = rawTurns[rawTurns.length - 1];
            if (prev && prev.role === role) {
                prev.parts[0].text = `${prev.parts[0].text}\n${text}`;
            } else {
                rawTurns.push({ role, parts: [{ text }] });
            }
        }
    }

    const lastTurn = rawTurns[rawTurns.length - 1];
    if (lastTurn && lastTurn.role === "user") {
        lastTurn.parts[0].text = `${lastTurn.parts[0].text}\n${cleanQuery}`;
    } else {
        rawTurns.push({ role: "user", parts: [{ text: cleanQuery }] });
    }

    return rawTurns;
};

const CampusAI = async (query, userId = null, history = []) => {
    if (typeof query !== "string" || !query.trim()) {
        throw new AppError("Query is required.", 400);
    }

    const cleanQuery = query.trim();

    if (!hasGeminiApiKey()) {
        return runLocalFallback(cleanQuery, userId, "no_api_key");
    }

    const ai = getAiClient();
    const contents = normalizeConversationContents(history, cleanQuery);

    const clubMap = new Map();
    const eventMap = new Map();
    const ragSources = new Set();
    const toolsUsed = [];

    try {
        for (let iteration = 0; iteration < 5; iteration++) {
            const response = await generateContentWithFallback(ai, {
                contents,
                config: {
                    systemInstruction: SYSTEM_INSTRUCTION,
                    tools
                }
            });

            const candidate = response.candidates?.[0];
            if (!candidate) {
                throw new Error("Gemini returned no candidate.");
            }

            const parts = candidate.content?.parts || [];
            const functionCallParts = parts.filter((part) => part.functionCall);

            if (functionCallParts.length === 0) {
                const textPart = parts.find((part) => typeof part.text === "string" && part.text.trim());
                const reply = textPart?.text?.trim() || response.text?.trim() || "Done.";
                return {
                    reply,
                    clubs: [...clubMap.values()].slice(0, 6),
                    events: [...eventMap.values()].slice(0, 6),
                    toolsUsed: [...new Set(toolsUsed)],
                    ragSources: [...ragSources],
                    mode: "gemini"
                };
            }

            contents.push(candidate.content);

            const functionResponseParts = [];
            for (const callPart of functionCallParts) {
                const { name: toolName, args: toolArgs = {} } = callPart.functionCall;
                toolsUsed.push(toolName);

                let toolResult;
                try {
                    const rawResult = await executeTool(toolName, toolArgs, userId);
                    collectStructuredEntities(toolName, rawResult, clubMap, eventMap, ragSources);
                    toolResult = JSON.parse(JSON.stringify(rawResult));
                } catch (err) {
                    toolResult = { error: err.message || "Tool execution failed." };
                }

                functionResponseParts.push({
                    functionResponse: {
                        name: toolName,
                        response: {
                            result: toolResult
                        }
                    }
                });
            }

            contents.push({
                role: "user",
                parts: functionResponseParts
            });
        }
    } catch (err) {
        console.warn("[ai] CampusAI Gemini error, falling back to local tools:", err.message);
        return runLocalFallback(cleanQuery, userId, "error");
    }

    return runLocalFallback(cleanQuery, userId, "error");
};

module.exports = CampusAI;
