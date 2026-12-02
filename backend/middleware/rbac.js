
const Rbac=(...roles)=>{
    return(req,resp,next)=>{
        if(!roles.includes(req.user.role)){
            return resp.json({
                success:false,
                message:"you can not access this page you are not authorized to access this page"
            })
        }
        return next()
    }
}

module.exports={Rbac}