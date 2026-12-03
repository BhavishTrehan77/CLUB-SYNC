require("dotenv").config();

const { Worker } = require("bullmq");
const { getBullmqConnection } = require("../config/redis");
const { sendTransactionalEmail } = require("../services/email.service");

function buildEmailPayload(job) {
    const data = job.data || {};

    switch (job.name) {
        case "send-mail":
        case "welcome-email":
            return {
                to: data.email,
                subject: "Welcome to UniVibe!",
                textContent: `Hi ${data.name || "there"}, your UniVibe student account is ready.`
            };
        case "club-decision":
            return {
                to: data.email,
                subject: `Club application ${data.decision}: ${data.clubName}`,
                textContent:
                    data.decision === "approved"
                        ? `Congratulations! ${data.clubName} has been approved and is now live on UniVibe.`
                        : `Your application for ${data.clubName} was declined.${data.reason ? ` Reason: ${data.reason}` : ""}`
            };
        case "membership-decision":
            return {
                to: data.email,
                subject: `Membership ${data.decision}: ${data.clubName}`,
                textContent:
                    data.decision === "approved"
                        ? `Welcome to ${data.clubName}! Your membership (${data.role || "member"}) is now active.`
                        : `Your membership application for ${data.clubName} was declined.`
            };
        case "event-registration":
            return {
                to: data.email,
                subject: `Registration confirmed: ${data.eventTitle}`,
                textContent: `Your spot is confirmed for ${data.eventTitle} at ${data.venue} on ${new Date(
                    data.startDate
                ).toLocaleString()}.`
            };
        case "event-reminder":
            return {
                to: data.email,
                subject: `Reminder: ${data.eventTitle} starts in 24 hours`,
                textContent: `Friendly reminder: ${data.eventTitle} takes place at ${data.venue} on ${new Date(
                    data.startDate
                ).toLocaleString()}.`
            };
        default:
            throw new Error(`Unknown email job type: ${job.name}`);
    }
}

const EmailWorker = new Worker(
    "email-queue",
    async (job) => {
        if (!job.data?.email) {
            throw new Error("Missing recipient email in job payload.");
        }
        const payload = buildEmailPayload(job);
        await sendTransactionalEmail(payload);
    },
    {
        connection: getBullmqConnection(),
        concurrency: 5
    }
);

EmailWorker.on("completed", (job) => {
    console.log(`[worker] Job completed: ${job.name} (${job.id})`);
});

EmailWorker.on("failed", (job, err) => {
    console.error(`[worker] Job failed: ${job?.name} (${job?.id}):`, err.message);
});

async function shutdownWorker(signal) {
    console.log(`[worker] Received ${signal}. Closing EmailWorker...`);
    await EmailWorker.close();
    process.exit(0);
}

process.on("SIGTERM", () => shutdownWorker("SIGTERM"));
process.on("SIGINT", () => shutdownWorker("SIGINT"));

module.exports = EmailWorker;
