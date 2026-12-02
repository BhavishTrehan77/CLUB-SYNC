const express=require('express')
const { getEventsController, getEventByIdController, getMyEventController } = require('../controllers/event.controller')
const { AuthMiddleware } = require('../middleware/auth.middleware')

const router=express.Router()




router.get("/",getEventsController)

router.get("/:eventId",getEventByIdController)

router.get("/myEvents",AuthMiddleware,getMyEventController)

module.exports = router