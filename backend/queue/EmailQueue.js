const { Queue } = require("bullmq");
const { getBullmqConnection } = require("../config/redis");

let emailQueue = null;

function getEmailQueue() {
    if (process.env.REDIS_DISABLED === "true") {
        return null;
    }

    if (!emailQueue) {
        emailQueue = new Queue("email-queue", {
            connection: getBullmqConnection(),
            defaultJobOptions: {
                attempts: 5,
                backoff: {
                    type: "exponential",
                    delay: 5000
                },
                removeOnComplete: 1000,
                removeOnFail: 5000
            }
        });

        emailQueue.on("error", (err) => {
            console.warn("[bullmq] Email queue error:", err.message);
        });
    }

    return emailQueue;
}

async function safeAddJob(name, data, opts = {}) {
    try {
        const queue = getEmailQueue();
        if (!queue) return null;
        return await queue.add(name, data, opts);
    } catch (err) {
        console.warn(`[bullmq] Could not enqueue ${name}:`, err.message);
        return null;
    }
}

const enqueueWelcomeEmail = (email, name = "") =>
    safeAddJob(
        "welcome-email",
        { email, name },
        { jobId: `welcome_${String(email).toLowerCase().replace(/[^a-z0-9._@-]/g, "_")}` }
    );

const enqueueClubDecisionEmail = ({ email, clubName, decision, reason = "" }) =>
    safeAddJob("club-decision", { email, clubName, decision, reason });

const enqueueMembershipDecisionEmail = ({ email, clubName, decision, role = "member" }) =>
    safeAddJob("membership-decision", { email, clubName, decision, role });

const enqueueEventRegistrationEmail = ({ email, eventTitle, venue, startDate }) =>
    safeAddJob("event-registration", { email, eventTitle, venue, startDate });

const enqueueEventReminderJob = ({ registrationId, email, eventTitle, venue, startDate }) => {
    const startMs = new Date(startDate).getTime();
    const reminderAtMs = startMs - 24 * 60 * 60 * 1000;
    const delay = reminderAtMs - Date.now();
    if (!Number.isFinite(delay) || delay <= 0) {
        return Promise.resolve(null);
    }
    return safeAddJob(
        "event-reminder",
        { email, eventTitle, venue, startDate },
        {
            delay,
            jobId: `reminder-24h_${String(registrationId).replace(/:/g, "_")}`
        }
    );
};

async function closeEmailQueue() {
    if (emailQueue) {
        await emailQueue.close();
        emailQueue = null;
    }
}

module.exports = {
    getEmailQueue,
    add: (name, data, opts) => safeAddJob(name, data, opts),
    enqueueWelcomeEmail,
    enqueueClubDecisionEmail,
    enqueueMembershipDecisionEmail,
    enqueueEventRegistrationEmail,
    enqueueEventReminderJob,
    closeEmailQueue
};
