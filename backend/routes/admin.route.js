const express=require('express')
const { approveClubController, rejectClubController } = require('../controllers/admin..controller')
const {Rbac} = require('../middleware/rbac')
const { AuthMiddleware } = require('../middleware/auth.middleware')
const router=express.Router()

router.patch("/appClub/:clubId",AuthMiddleware,Rbac("super_admin"),approveClubController)
router.patch("/rejClub/:clubId",AuthMiddleware,Rbac("super_admin"),rejectClubController)


module.exports=router

// this is admin