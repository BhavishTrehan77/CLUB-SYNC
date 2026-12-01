require("dotenv").config();
const { Worker } = require("bullmq");
const  transporter  = require("../utils/email");


const EmailWorker = new Worker(
    "email-queue",
    async (job) => {

        console.log("Job started:", job.id);

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: job.data.email,
            subject: "Signup successfully done",
            text: "signup success"
        });

        console.log("Job completed:", job.id);
    },
    {
        connection: {
            host: "localhost",
            port: 6380
        }
    }
);

EmailWorker.on("failed", (job, err) => {
    console.log("Job failed:", job?.id, err.message);
});

module.exports = EmailWorker;