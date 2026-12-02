const jwt=require('jsonwebtoken')
const AuthMiddleware=async(req,resp,next)=>{
    try{
    const AuthHeader=req.headers.authorization
    if(!AuthHeader || !AuthHeader.startsWith('Bearer ')){
        throw new Error("header nto found")
    }
    const token=AuthHeader.split(" ")[1]
    const decode=jwt.verify(token,process.env.AccSecKey)
    req.user=decode
    return next()
    }catch(err){
        
            resp.json({
                success:false,
                message:err.message
            })
        
    }
}


module.exports={AuthMiddleware};