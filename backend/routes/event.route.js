const express=require('express')
const { getEventsController, getEventByIdController, getMyEventController, createEventController, updateEventController, deleteEventController } = require('../controllers/event.controller')
const { AuthMiddleware } = require('../middleware/auth.middleware')

const router=express.Router()




router.get("/",getEventsController)



router.get("/myEvents",AuthMiddleware,getMyEventController)

router.get("/:eventId",getEventByIdController)

router.post("/createEvent",AuthMiddleware,createEventController)

router.patch("/:eventId",AuthMiddleware,updateEventController)

router.delete("/:eventId",AuthMiddleware,deleteEventController)

module.exports=router