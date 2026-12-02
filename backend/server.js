const express=require('express')
const { default: mongoose } = require('mongoose')
const UserRouter = require('./routes/user.route')
const AuthMiddleware = require('./middleware/auth.middleware')
require('dotenv').config()
const clubRoutes = require("./routes/club.route");
const adminRoutes=require('../backend/routes/admin.route')
const eventRoutes=require('../backend/routes/event.route')
const app=express()
app.use(express.json())



async function connection(){
    await mongoose.connect(process.env.MONGO_URI)
    console.log("mongodb connected successfully done")
}

connection()




app.use("/api/v1",UserRouter)
app.use("/api/clubs", clubRoutes)
app.use("/api/admin",adminRoutes)
app.use("/api/events",eventRoutes)

// this is server


app.listen(3000)