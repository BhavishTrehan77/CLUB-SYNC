const User = require("../models/user.model")
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto=require('crypto');
const emailQueue = require("../queue/EmailQueue");
const RegisterUser=async(data)=>{
    try{
    const user=await User.create(data)
    console.log(user)
    
    // if(!user){
    //     throw new Error("user with this perticular email not found")
    // }
    await emailQueue.add('send-mail',{
        email:user.email,
        
    })
    return user
    }catch(err){
        console.log(err)
        return{
            message:err.message
        }
    }

}

const LoginUser=async(email,password)=>{
    try{
    const user=await User.findOne({email:email})
    // if(!user){
    //     throw new Error("user not found with this perticular email")
    // }
    const isMatch=await bcrypt.compare(password,user.password)
    if(!isMatch){
        throw new Error("password didnt match")
    }
    const NewAccToken=jwt.sign({id:user._id,role:user.role},process.env.AccSecKey,{expiresIn:"15m"})
    const NewResToken=jwt.sign({id:user._id,role:user.role},process.env.ResSecKey,{expiresIn:"7d"})
    return{
        user,
        accessToken:NewAccToken,
        refreshToken:NewResToken
    }
    }catch(err){
        console.log(err)
        return{
            message:err.message
        }
    }
}


const forgot=async(email)=>{
    try{
    const user=await User.findOne({email:email})
    if(!user){
        throw new Error("user not found")
    }
    const refreshToken=crypto.randomBytes(32).toString('hex')
    const hashedToken=crypto.createHash('sha256').update(refreshToken).digest("hex")
    user.resetPasswordToken=hashedToken
    user.resetPasswordExpire=Date.now()+1000*60*60
    await user.save()
    return refreshToken
    }catch(err){
        return{
            message:err.message
        }
    }

}

const reset=async(newPassword,token)=>{
    if(!newPassword){
        throw new Error("newPassword not found")
    }
    const hashedToken=crypto.createHash('sha256').update(token).digest('hex')
    const user=await User.findOne({
        resetPasswordToken:hashedToken,
        resetPasswordExpire:{$gt:Date.now()}
    })
    if(!user){
        throw new Error("Incvalid token")
    }
    user.password=newPassword
    user.resetPasswordToken=null
    user.resetPasswordExpire=null
    await user.save()
    return{
        message:"resetPassword done"
    }
}


module.exports={
    RegisterUser,
    LoginUser,
    forgot,
    reset
}


