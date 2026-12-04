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
const adminRoutes=require('../backend/routes/admin.route')
const eventRoutes=require('../backend/routes/event.route')
const joinRoutes = require("../backend/routes/membership.route")
const RegisterRoutes=require('../backend/routes/registration.route')
const adminMembershipRoutes = require("./routes/admin.membership.route.js");
const AiRouter=require('../backend/routes/ai.routes')

const config = loadEnvConfig();
configureDnsForAtlas(config.mongoUri);

const app=express()
app.use(cors({ origin: config.corsOrigins }))
app.use(express.json())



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


app.use("/api/ai", AiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.port)