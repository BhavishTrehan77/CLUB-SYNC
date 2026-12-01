const express=require('express')
const { default: mongoose } = require('mongoose')
const UserRouter = require('./routes/user.route')
require('dotenv').config()

const app=express()
app.use(express.json())



async function connection(){
    await mongoose.connect(process.env.MONGO_URI)
    console.log("mongodb connected successfully done")
}

connection()


app.use("/api/v1",UserRouter)


app.listen(3000)