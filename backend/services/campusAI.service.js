const ai = require("../config/aI.JS");

const {
    searchEvents,
    getEventDetails,
    getUpcomingEvents,

    searchClubs,
    getClubDetails,

    getMyRegistrations,
    registerForEvent,
    cancelRegistration
} = require("./ai.tools");


// ==========================================
// GEMINI TOOL DEFINITIONS
// ==========================================

const tools = [
    {
        functionDeclarations: [

            // =========================
            // EVENTS
            // =========================

            {
                name: "searchEvents",
                description:
                    "Search published campus events using keywords, category, pricing, club ID or upcoming status.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        search: {
                            type: "STRING",
                            description: "Keyword or event name to search for."
                        },
                        category: {
                            type: "STRING",
                            description: "Optional event category."
                        },
                        pricing: {
                            type: "STRING",
                            description: "Optional pricing filter such as free or paid."
                        },
                        clubId: {
                            type: "STRING",
                            description: "Optional club MongoDB ID."
                        },
                        upcoming: {
                            type: "STRING",
                            description: "Optional upcoming filter."
                        }
                    }
                }
            },

            {
                name: "getEventDetails",
                description:
                    "Get complete details of a specific campus event using its event ID.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        eventId: {
                            type: "STRING",
                            description: "MongoDB ID of the event."
                        }
                    },
                    required: ["eventId"]
                }
            },

            {
                name: "getUpcomingEvents",
                description:
                    "Get currently upcoming published campus events.",
                parameters: {
                    type: "OBJECT",
                    properties: {}
                }
            },


            // =========================
            // CLUBS
            // =========================

            {
                name: "searchClubs",
                description:
                    "Search approved campus clubs using keywords, category or recruiting status.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        search: {
                            type: "STRING",
                            description: "Keyword or club name to search for."
                        },
                        category: {
                            type: "STRING",
                            description: "Optional club category."
                        },
                        recruiting: {
                            type: "STRING",
                            description: "Optional recruiting filter."
                        }
                    }
                }
            },

            {
                name: "getClubDetails",
                description:
                    "Get complete details of an approved campus club using its club ID.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        clubId: {
                            type: "STRING",
                            description: "MongoDB ID of the club."
                        }
                    },
                    required: ["clubId"]
                }
            },


            // =========================
            // REGISTRATIONS
            // =========================

            {
                name: "getMyRegistrations",
                description:
                    "Get all events in which the currently authenticated student is registered.",
                parameters: {
                    type: "OBJECT",
                    properties: {}
                }
            },

            {
                name: "registerForEvent",
                description:
                    "Register the currently authenticated student for a campus event.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        eventId: {
                            type: "STRING",
                            description: "MongoDB ID of the event."
                        }
                    },
                    required: ["eventId"]
                }
            },

            {
                name: "cancelRegistration",
                description:
                    "Cancel the currently authenticated student's registration for an event.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        eventId: {
                            type: "STRING",
                            description: "MongoDB ID of the event."
                        }
                    },
                    required: ["eventId"]
                }
            }

        ]
    }
];


// ==========================================
// TOOL EXECUTOR
// ==========================================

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

        case "registerForEvent":
            return await registerForEvent(args, userId);

        case "cancelRegistration":
            return await cancelRegistration(args, userId);

        default:
            throw new Error(`Unknown tool: ${name}`);
    }
};


// ==========================================
// CAMPUS AI AGENT
// ==========================================

const CampusAI = async (query, userId) => {

    if (!query || !query.trim()) {
        throw new Error("Query is required.");
    }

    if (!userId) {
        throw new Error("Authentication required.");
    }


    const contents = [
        {
            role: "user",
            parts: [
                {
                    text: `
You are Campus AI Assistant.

You help students with campus events, clubs and registrations.

Rules:

1. Use tools whenever current backend data is required.
2. Never invent events, clubs or registration information.
3. Tool results are the source of truth.
4. For registration actions, operate only on the currently authenticated user.
5. Never ask the user for their userId.
6. If a tool returns an error, explain the error clearly.
7. After receiving tool results, answer the user naturally.
8. If no relevant data is found, say so honestly.
9. Do not claim an action was successful unless the tool successfully completed it.

User Query:
${query}
`
                }
            ]
        }
    ];


    // ==========================================
    // AGENT LOOP
    // ==========================================

    for (let iteration = 0; iteration < 5; iteration++) {

        const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents,
            config: {
                tools
            }
        });


        const candidate = response.candidates?.[0];

        if (!candidate) {
            throw new Error("Gemini returned no candidate.");
        }


        const parts = candidate.content?.parts || [];


        // Check whether Gemini wants to call a tool
        const functionCallPart = parts.find(
            (part) => part.functionCall
        );


        // ==========================================
        // NO TOOL CALL → FINAL ANSWER
        // ==========================================

        if (!functionCallPart) {

            const textPart = parts.find(
                (part) => part.text
            );

            return textPart?.text || response.text;
        }


        // ==========================================
        // TOOL CALL
        // ==========================================

        const functionCall = functionCallPart.functionCall;

        const toolName = functionCall.name;

        const toolArgs = functionCall.args || {};


        console.log("AI TOOL CALL:", toolName);
        console.log("TOOL ARGS:", toolArgs);


        // Gemini response conversation me add karo
        contents.push(candidate.content);


        // Existing backend service execute karo
        const toolResult = await executeTool(
            toolName,
            toolArgs,
            userId
        );


        console.log("TOOL RESULT:", toolResult);


        // Tool result Gemini ko wapas do
        contents.push({
            role: "user",
            parts: [
                {
                    functionResponse: {
                        name: toolName,
                        response: {
                            result: toolResult
                        }
                    }
                }
            ]
        });
    }


    throw new Error(
        "AI agent exceeded maximum tool calls."
    );
};


module.exports = CampusAI;