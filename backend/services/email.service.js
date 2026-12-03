const transporter = require("../utils/email");

const sendTransactionalEmail = async ({ to, subject, htmlContent, textContent }) => {
    const hasBrevo =
        typeof process.env.BREVO_API_KEY === "string" &&
        process.env.BREVO_API_KEY.trim() &&
        typeof process.env.BREVO_SENDER_EMAIL === "string" &&
        process.env.BREVO_SENDER_EMAIL.trim();

    if (hasBrevo) {
        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                accept: "application/json",
                "api-key": process.env.BREVO_API_KEY.trim(),
                "content-type": "application/json"
            },
            body: JSON.stringify({
                sender: {
                    name: process.env.BREVO_SENDER_NAME || "UniVibe",
                    email: process.env.BREVO_SENDER_EMAIL.trim()
                },
                to: [{ email: to }],
                subject,
                htmlContent: htmlContent || `<p>${textContent || ""}</p>`
            })
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(result?.message || "Failed to send email via Brevo.");
        }
        return result;
    }

    const hasSmtp =
        typeof process.env.EMAIL_USER === "string" &&
        process.env.EMAIL_USER.trim() &&
        typeof process.env.EMAIL_PASS === "string" &&
        process.env.EMAIL_PASS.trim();

    if (hasSmtp) {
        return transporter.sendMail({
            from: process.env.EMAIL_USER.trim(),
            to,
            subject,
            text: textContent || subject,
            html: htmlContent
        });
    }

    throw new Error("No email provider configured (set BREVO_API_KEY or EMAIL_USER/EMAIL_PASS).");
};

const sendPasswordResetEmail = async (email, resetLink) => {
    return sendTransactionalEmail({
        to: email,
        subject: "Reset Your UniVibe Password",
        textContent: `Reset your password using this link (expires in 1 hour): ${resetLink}`,
        htmlContent: `
            <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 30px;">
                <div style="max-width: 500px; margin: auto; background: white; padding: 30px; border-radius: 10px;">
                    <h2 style="color: #4f46e5;">UniVibe</h2>
                    <h3>Password Reset Request</h3>
                    <p>We received a request to reset your account password.</p>
                    <a href="${resetLink}" style="display: inline-block; padding: 12px 25px; background: #4f46e5; color: white; text-decoration: none; border-radius: 6px;">
                        Reset Password
                    </a>
                    <p>This link expires in 1 hour.</p>
                    <p>If you did not request a password reset, you can safely ignore this email.</p>
                </div>
            </div>
        `
    });
};

module.exports = sendPasswordResetEmail;
module.exports.sendPasswordResetEmail = sendPasswordResetEmail;
module.exports.sendTransactionalEmail = sendTransactionalEmail;
