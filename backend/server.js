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
const announcementRoutes = require("./routes/announcement.route");
const bookmarkRoutes = require("./routes/bookmark.route");
const notificationRoutes = require("./routes/notification.route");
const reportRoutes = require("./routes/report.route");
const uploadRoutes = require("./routes/upload.route");
const adminRoutes=require('../backend/routes/admin.route')
const eventRoutes=require('../backend/routes/event.route')
const joinRoutes = require("../backend/routes/membership.route")
const RegisterRoutes=require('../backend/routes/registration.route')
const adminMembershipRoutes = require("./routes/admin.membership.route.js");
const AiRouter=require('../backend/routes/ai.routes')

const config = loadEnvConfig();
configureDnsForAtlas(config.mongoUri);

const app=express()
app.use(cors({
    origin: config.corsOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))
app.use(express.json())

app.get("/", (_req, res) => {
    res.json({
        success: true,
        message: "ClubSync API is running. Open the frontend deployment to use the app.",
    });
});


async function connection(){
    await mongoose.connect(config.mongoUri)
    console.log("mongodb connected successfully done")
}

connection()




app.use("/api/v1",UserRouter)
app.use("/api/admin",adminRoutes)
app.use("/api/events",eventRoutes)
app.use("/api/clubs", clubRoutes);
app.use("/api/membership", joinRoutes);
app.use("/api/register", RegisterRoutes);
app.use("/api/membership/admin", adminMembershipRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/ai", AiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.port)