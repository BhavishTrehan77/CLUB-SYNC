require("dotenv").config();

const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const { loadEnvConfig, configureDnsForAtlas } = require("./config/env");
const { pingRedis, closeRedisClient } = require("./config/redis");
const { closeEmailQueue } = require("./queue/EmailQueue");
const { notFoundHandler, errorHandler } = require("./middleware/error.middleware");

const UserRouter = require("./routes/user.route");
const clubRoutes = require("./routes/club.route");
const adminRoutes = require("./routes/admin.route");
const eventRoutes = require("./routes/event.route");
const joinRoutes = require("./routes/membership.route");
const RegisterRoutes = require("./routes/registration.route");
const adminMembershipRoutes = require("./routes/admin.membership.route");
const bookmarkRoutes = require("./routes/bookmark.route");
const announcementRoutes = require("./routes/announcement.route");
const notificationRoutes = require("./routes/notification.route");
const reportRoutes = require("./routes/report.route");
const uploadRoutes = require("./routes/upload.route");

const config = loadEnvConfig();
const app = express();

app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || config.corsOrigins.includes(origin.replace(/\/$/, ""))) {
                return callback(null, true);
            }
            return callback(new Error("Origin not allowed by CORS"));
        },
        credentials: true
    })
);

const parsedRateLimit = Number.parseInt(process.env.RATE_LIMIT_MAX || "", 10);
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number.isFinite(parsedRateLimit) && parsedRateLimit > 0
        ? parsedRateLimit
        : config.isProd
        ? 600
        : 3000,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please slow down and try again shortly."
    }
});

const uploadsDir = path.join(__dirname, "uploads");
app.use("/api/uploads", express.static(uploadsDir, { maxAge: "7d" }));
app.use("/uploads", express.static(uploadsDir, { maxAge: "7d" }));

app.use("/api", apiLimiter);
app.use("/api/uploads", uploadRoutes);

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "ok",
        uptime: Math.round(process.uptime())
    });
});

app.get("/ready", async (req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    const redisStatus = await pingRedis();
    res.status(dbReady ? 200 : 503).json({
        success: dbReady,
        status: dbReady ? "ready" : "not_ready",
        checks: {
            mongodb: dbReady ? "connected" : "disconnected",
            redis: redisStatus
        }
    });
});

app.use("/api/v1", UserRouter);
app.use("/api/admin", adminRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/clubs", clubRoutes);
app.use("/api/membership", joinRoutes);
app.use("/api/register", RegisterRoutes);
app.use("/api/membership/admin", adminMembershipRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

let httpServer = null;

async function startServer() {
    configureDnsForAtlas(config.mongoUri);
    await mongoose.connect(config.mongoUri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000
    });
    console.log("MongoDB connected successfully.");

    httpServer = app.listen(config.port, () => {
        console.log(`ClubSync backend listening on port ${config.port}`);
    });
}

async function shutdown(signal) {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    if (httpServer) {
        await new Promise((resolve) => httpServer.close(resolve));
    }
    await closeEmailQueue();
    await closeRedisClient();
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
    process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

if (require.main === module) {
    startServer().catch((err) => {
        console.error("Failed to start server:", err.message);
        process.exit(1);
    });
}

module.exports = { app, startServer, shutdown };
