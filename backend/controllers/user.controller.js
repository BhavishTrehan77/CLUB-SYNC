const { RegisterUser, LoginUser, forgot, reset } = require("../services/user.service")

const signup=async(req,resp)=>{
    const result=await RegisterUser(req.body)
    resp.json({
        success:true,
        data:result
    })
}

const login=async(req,resp)=>{
    const result=await LoginUser(req.body.email,req.body.password)
    resp.json({
        success:true,
        data:result
    })
}

const forgetting=async(req,resp)=>{
    const result=await forgot(req.body.email)
    resp.json({
        success:true,
        data:result
    })
}

const reseting=async(req,resp)=>{
    const result=await reset(req.body.newPassword,req.params.token)
    resp.json({
        success:true,
        data:result
    })
}


module.exports={
    signup,
    login,
    forgetting,
    reseting
}