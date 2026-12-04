const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/user.model");
const Club = require("../models/club.model");
const ClubAdminAssignment = require("../models/clubAdminAssignment.model");
const AppError = require("../utils/AppError");
const sendPasswordResetEmail = require("./email.service");
const { enqueueWelcomeEmail } = require("../queue/EmailQueue");

const queueRegistrationEmail = (email, name) => {
    enqueueWelcomeEmail(email, name).catch((error) => {
        console.error("Registration email could not be queued:", error.message);
    });
};

const toSafeUser = (userDoc) => {
    const obj = typeof userDoc.toObject === "function" ? userDoc.toObject() : { ...userDoc };
    delete obj.password;
    delete obj.resetPasswordToken;
    delete obj.resetPasswordExpire;
    delete obj.__v;
    obj.role = obj.role || "student";
    return obj;
};

const createAuthSession = (user, managedClubs = undefined) => {
    const tokenVersion = user.tokenVersion ?? 0;
    const role = user.role || "student";

    const accessToken = jwt.sign(
        {
            id: user._id.toString(),
            role,
            tokenVersion
        },
        process.env.AccSecKey,
        {
            expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "2h"
        }
    );

    const refreshToken = jwt.sign(
        {
            id: user._id.toString(),
            role,
            tokenVersion,
            type: "refresh"
        },
        process.env.ResSecKey,
        {
            expiresIn: "7d"
        }
    );

    const safeUser = toSafeUser(user);
    if (managedClubs !== undefined) {
        safeUser.managedClubs = managedClubs;
    }

    return {
        user: safeUser,
        accessToken,
        refreshToken
    };
};

const getManagedClubsForUser = async (userId) => {
    const [assignments, createdApprovedClubs] = await Promise.all([
        ClubAdminAssignment.find({
            userId,
            status: "active"
        })
            .populate("clubId", "name slug category status logo")
            .lean(),
        Club.find({
            createdBy: userId,
            status: "approved"
        })
            .select("name slug category status logo")
            .lean()
    ]);

    const byId = new Map();
    for (const assignment of assignments) {
        if (assignment.clubId && assignment.clubId.status === "approved") {
            byId.set(String(assignment.clubId._id), assignment.clubId);
        }
    }
    for (const club of createdApprovedClubs) {
        if (!byId.has(String(club._id))) {
            byId.set(String(club._id), club);
        }
    }

    return Array.from(byId.values());
};

// =====================================
// 1. REGISTER USER (ALWAYS STUDENT)
// =====================================

const RegisterUser = async (data) => {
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
        throw new AppError(
            "Name, email, 9-digit registration number, and password are required.",
            400
        );
    }
    if (!/^\d{9}$/.test(cleanRegNo)) {
        throw new AppError("College registration number must be exactly 9 digits.", 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        throw new AppError("Enter a valid email address.", 400);
    }
    if (password.length < 8) {
        throw new AppError("Password must be at least 8 characters.", 400);
    }

    // Public registration is strictly locked to the student role.
    const user = await User.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        registrationNumber: cleanRegNo,
        role: "student"
    });

    queueRegistrationEmail(user.email, user.name);

    return createAuthSession(user, []);
};

// =====================================
// 2. LOGIN USER
// =====================================

const LoginUser = async (email, password) => {
    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password
    ) {
        throw new AppError("Email and password are required.", 400);
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new AppError("Invalid email or password.", 401);
    }

    if (user.isActive === false) {
        throw new AppError("This account has been deactivated.", 403);
    }

    const managedClubs =
        user.role === "club_admin" ? await getManagedClubsForUser(user._id) : [];

    return createAuthSession(user, managedClubs);
};

// =====================================
// 3. REFRESH SESSION
// =====================================

const RefreshSession = async (refreshToken) => {
    if (typeof refreshToken !== "string" || !refreshToken.trim()) {
        throw new AppError("Refresh token is required.", 400);
    }

    let decoded;
    try {
        decoded = jwt.verify(refreshToken.trim(), process.env.ResSecKey);
    } catch {
        throw new AppError("Invalid or expired refresh token.", 401);
    }

    if (decoded.type !== "refresh" || !decoded.id) {
        throw new AppError("Invalid refresh token.", 401);
    }

    const user = await User.findById(decoded.id);
    if (!user || user.isActive === false) {
        throw new AppError("Account not found or deactivated.", 401);
    }

    const currentTokenVersion = user.tokenVersion ?? 0;
    const decodedTokenVersion = decoded.tokenVersion ?? 0;
    if (decodedTokenVersion !== currentTokenVersion) {
        throw new AppError("Refresh token has been revoked. Please log in again.", 401);
    }

    const managedClubs =
        user.role === "club_admin" ? await getManagedClubsForUser(user._id) : [];

    return createAuthSession(user, managedClubs);
};

// =====================================
// 4. CURRENT USER & LOGOUT
// =====================================

const GetMe = async (userId) => {
    const user = await User.findById(userId);
    if (!user || user.isActive === false) {
        throw new AppError("Account not found.", 404);
    }

    const managedClubs =
        user.role === "club_admin" ? await getManagedClubsForUser(user._id) : [];

    const safeUser = toSafeUser(user);
    safeUser.managedClubs = managedClubs;
    return safeUser;
};

const LogoutUser = async (userId) => {
    await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
    return { message: "Logged out successfully." };
};

const UpdateInterests = async (userId, interests) => {
    if (!Array.isArray(interests)) {
        throw new AppError("interests must be an array of strings.", 400);
    }
    const cleanInterests = Array.from(
        new Set(
            interests
                .filter((item) => typeof item === "string")
                .map((item) => item.trim())
                .filter(Boolean)
        )
    ).slice(0, 20);

    const updated = await User.findByIdAndUpdate(
        userId,
        { $set: { interests: cleanInterests } },
        { returnDocument: "after" }
    );
    if (!updated) {
        throw new AppError("User not found.", 404);
    }
    return toSafeUser(updated);
};

// =====================================
// 5. FORGOT PASSWORD
// =====================================

const forgot = async (email) => {
    if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        throw new AppError("Enter a valid email address.", 400);
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    // Avoid exposing whether an account exists
    if (!user) {
        return {
            message: "If an account exists, a reset link will be sent."
        };
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000;
    await user.save();

    const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
    const resetLink = `${frontendUrl}/reset-password/${resetToken}`;

    try {
        await sendPasswordResetEmail(user.email, resetLink);
        return {
            message: "If an account exists, a reset link will be sent."
        };
    } catch (emailError) {
        user.resetPasswordToken = null;
        user.resetPasswordExpire = null;
        await user.save();
        throw emailError;
    }
};

// =====================================
// 6. RESET PASSWORD
// =====================================

const reset = async (newPassword, token) => {
    if (typeof newPassword !== "string" || !newPassword) {
        throw new AppError("New password is required.", 400);
    }
    if (newPassword.length < 8) {
        throw new AppError("Password must be at least 8 characters.", 400);
    }
    if (typeof token !== "string" || !token) {
        throw new AppError("Reset token is required.", 400);
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpire: { $gt: Date.now() }
    }).select("+resetPasswordToken +resetPasswordExpire");

    if (!user) {
        throw new AppError("Invalid or expired token.", 400);
    }

    user.password = newPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;

    await user.save();

    return {
        message: "Password reset successful"
    };
};

module.exports = {
    RegisterUser,
    LoginUser,
    RefreshSession,
    GetMe,
    LogoutUser,
    UpdateInterests,
    forgot,
    reset
};
