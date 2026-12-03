const express=require('express')
const { default: mongoose } = require('mongoose')
const UserRouter = require('./routes/user.route')
require('dotenv').config()
const clubRoutes = require("./routes/club.route");
const adminRoutes=require('../backend/routes/admin.route')
const eventRoutes=require('../backend/routes/event.route')
const joinRoutes = require("../backend/routes/membership.route")
const RegisterRoutes=require('../backend/routes/registration.route')
const adminMembershipRoutes = require("./routes/admin.membership.route.js");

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
app.use("/api/register",RegisterRoutes)
app.use("/api/membership/admin", adminMembershipRoutes);





app.listen(3000)