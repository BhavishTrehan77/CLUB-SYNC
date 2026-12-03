const express=require('express')
const { default: mongoose } = require('mongoose')
const UserRouter = require('./routes/user.route')
require('dotenv').config()
const clubRoutes = require("./routes/club.route");
const adminRoutes=require('../backend/routes/admin.route')
const eventRoutes=require('../backend/routes/event.route')
const joinRoutes = require("../backend/routes/membership.route")
const app=express()
app.use(express.json())



async function connection(){
    await mongoose.connect(process.env.MONGO_URI)
    console.log("mongodb connected successfully done")
}

connection()




app.use("/api/v1",UserRouter)
app.use("/api/admin",adminRoutes)
app.use("/api/events",eventRoutes)
app.use("/api/clubs", clubRoutes);
app.use("/api/membership" , joinRoutes);



app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const statusCode = error.code === 11000
        ? 409
        : error.statusCode || error.status || (
            error.name === "ValidationError" ? 400 : 500
        );
    const message = error.code === 11000
        ? (error.keyPattern?.registrationNumber
            ? "An account with this 9-digit registration number already exists."
            : "An account with this email already exists.")
        : statusCode >= 500
            ? "An unexpected server error occurred."
            : error.message;

    console.error("Request error:", error.message);

    return res.status(statusCode).json({
        success: false,
        message
    });
});

app.listen(3000)