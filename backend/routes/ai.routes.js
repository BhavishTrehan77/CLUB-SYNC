const express=require('express')
const {chatWithAIController,ReadAndSaveController, RagAnsController} = require('../controllers/ai.controllers')
const upload = require('../middleware/upload')


const router=express.Router()




router.post("/aiChat",chatWithAIController)
router.post("/ingest",upload.single("file"),ReadAndSaveController)
router.post("/ragAns",RagAnsController)

module.exports=router