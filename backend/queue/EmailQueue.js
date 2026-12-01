const{Queue}=require('bullmq')



const emailQueue=new Queue("email-queue",{
    connection:{
        host:"localhost",
        port:6380

    }
})


module.exports=emailQueue