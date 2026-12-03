const mongoose=require('mongoose')


const aiSchema=new mongoose.Schema({
    text:String,
    embedding:[Number],
    source:String
})

const AI=mongoose.model('AI',aiSchema)

module.exports= AI
