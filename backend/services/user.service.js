const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const sendPasswordResetEmail = require("./email.service");

const queueRegistrationEmail = (email) => {
    try {
        const emailQueue = require("../queue/EmailQueue");
        emailQueue.add("send-mail", { email }).catch((error) => {
            console.error("Registration email could not be queued:", error.message);
        });
    } catch (error) {
        console.error("Registration email could not be queued:", error.message);
    }
};

const createAuthSession = (user) => {
    const accessToken = jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.AccSecKey,
        {
            expiresIn: "15m"
        }
    );

    const refreshToken = jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.ResSecKey,
        {
            expiresIn: "7d"
        }
    );

    const safeUser = user.toObject();
    delete safeUser.password;

    return {
        user: safeUser,
        accessToken,
        refreshToken
    };
};

const createServiceError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// =====================================
// 1. REGISTER USER
// =====================================

const RegisterUser = async (data) => {
    try {
        const { name, email, password, registrationNumber } = data || {};
        const cleanRegNo = typeof registrationNumber === "string" ? registrationNumber.trim() : "";

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password ||
            !cleanRegNo
        ) {
            throw createServiceError("Name, email, 9-digit registration number, and password are required.", 400);
        }
        if (!/^\d{9}$/.test(cleanRegNo)) {
            throw createServiceError("College registration number must be exactly 9 digits.", 400);
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            throw createServiceError("Enter a valid email address.", 400);
        }
        if (password.length < 8) {
            throw createServiceError("Password must be at least 8 characters.", 400);
        }

        const user = await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            registrationNumber: cleanRegNo,
            role: "student"
        });

        queueRegistrationEmail(user.email);

        return createAuthSession(user);

    } catch (err) {
        console.error("Registration Error:", err.message);
        throw err;
    }
};

// =====================================
// 2. LOGIN USER
// =====================================

const LoginUser = async (email, password) => {
    try {
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            throw createServiceError("Email and password are required.", 400);
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            throw createServiceError("Invalid email or password.", 401);
        }

        return createAuthSession(user);

    } catch (err) {
        console.error("Login Error:", err.message);
        throw err;
    }
};

// =====================================
// 3. FORGOT PASSWORD
// =====================================

const forgot = async (email) => {
    try {
        if (
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            throw createServiceError("Enter a valid email address.", 400);
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });

        // Avoid exposing whether an account exists
        if (!user) {
            return {
                message: "If an account exists, a reset link will be sent."
            };
        }

        // Generate random reset token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash token before storing in database
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetPasswordToken = hashedToken;

        // Token expires in 1 hour
        user.resetPasswordExpire = Date.now() + 60 * 60 * 1000;

        await user.save();

        // Generate frontend reset link
        const resetLink =
            `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        try {
            // Send reset email using Brevo API
            await sendPasswordResetEmail(user.email, resetLink);

            return {
                message: "If an account exists, a reset link will be sent."
            };

        } catch (emailError) {
            // Invalidate token if email sending fails
            user.resetPasswordToken = null;
            user.resetPasswordExpire = null;

            await user.save();

            throw emailError;
        }

    } catch (err) {
        console.error("Forgot Password Error:", err.message);
        throw err;
    }
};

// =====================================
// 4. RESET PASSWORD
// =====================================

const reset = async (newPassword, token) => {
    try {
        if (typeof newPassword !== "string" || !newPassword) {
            throw createServiceError("New password is required.", 400);
        }

        if (newPassword.length < 8) {
            throw createServiceError("Password must be at least 8 characters.", 400);
        }

        if (typeof token !== "string" || !token) {
            throw createServiceError("Reset token is required.", 400);
        }

        // Hash incoming token
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find user with valid, non-expired token
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: {
                $gt: Date.now()
            }
        });

        if (!user) {
            throw createServiceError("Invalid or expired token.", 400);
        }

        // Update password
        // Mongoose pre-save hook should hash it
        user.password = newPassword;

        // Invalidate reset token
        user.resetPasswordToken = null;
        user.resetPasswordExpire = null;

        await user.save();

        return {
            message: "Password reset successful"
        };

    } catch (err) {
        console.error("Reset Password Error:", err.message);
        throw err;
    }
};

// =====================================
// EXPORTS
// =====================================

module.exports = {
    RegisterUser,
    LoginUser,
    forgot,
    reset
};
