const express=require('express')
const { signup, login, forgetting, reseting } = require('../controllers/user.controller')

const router=express.Router()



router.post("/Register",signup)
router.post("/login",login)
router.post("/forgot",forgetting)
router.post("/reset/:token",reseting)


module.exports=router