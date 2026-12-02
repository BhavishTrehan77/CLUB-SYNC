const sendPasswordResetEmail = async (email, resetLink) => {
    try {
        const response = await fetch(
            "https://api.brevo.com/v3/smtp/email",
            {
                method: "POST",
                headers: {
                    "accept": "application/json",
                    "api-key": process.env.BREVO_API_KEY,
                    "content-type": "application/json"
                },
                body: JSON.stringify({
                    sender: {
                        name: process.env.BREVO_SENDER_NAME,
                        email: process.env.BREVO_SENDER_EMAIL
                    },
                    to: [
                        {
                            email: email
                        }
                    ],
                    subject: "Reset Your CLUB-SYNC Password",
                    htmlContent: `
                        <!DOCTYPE html>
                        <html>
                        <body style="
                            font-family: Arial, sans-serif;
                            background-color: #f4f4f4;
                            padding: 30px;
                        ">
                            <div style="
                                max-width: 500px;
                                margin: auto;
                                background: white;
                                padding: 30px;
                                border-radius: 10px;
                            ">
                                <h2 style="color: #4f46e5;">
                                    CLUB-SYNC
                                </h2>

                                <h3>Password Reset Request</h3>

                                <p>
                                    We received a request to reset
                                    your CLUB-SYNC account password.
                                </p>

                                <p>
                                    Click the button below to reset
                                    your password.
                                </p>

                                <a href="${resetLink}"
                                   style="
                                    display: inline-block;
                                    padding: 12px 25px;
                                    background: #4f46e5;
                                    color: white;
                                    text-decoration: none;
                                    border-radius: 6px;
                                   ">
                                    Reset Password
                                </a>

                                <p>
                                    This link expires in 1 hour.
                                </p>

                                <p>
                                    If you did not request a password
                                    reset, you can safely ignore this email.
                                </p>

                                <hr />

                                <small>
                                    CLUB-SYNC Team
                                </small>
                            </div>
                        </body>
                        </html>
                    `
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            console.error("Brevo error:", result);
            throw new Error("Failed to send reset email");
        }

        console.log("Password reset email sent:", result.messageId);

        return result;

    } catch (error) {
        console.error("Email service error:", error.message);
        throw error;
    }
};

module.exports = sendPasswordResetEmail;
