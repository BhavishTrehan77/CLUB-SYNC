const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const AuthMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required."
            });
        }

        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required."
            });
        }

        const decoded = jwt.verify(token, process.env.AccSecKey);
        const user = await User.findById(decoded.id).select(
            "name email registrationNumber role tokenVersion isActive isVerified department year interests"
        );

        if (!user || user.isActive === false) {
            return res.status(401).json({
                success: false,
                message: "Account not found or deactivated."
            });
        }

        const currentTokenVersion = user.tokenVersion ?? 0;
        const decodedTokenVersion = decoded.tokenVersion ?? 0;
        if (decodedTokenVersion !== currentTokenVersion) {
            return res.status(401).json({
                success: false,
                message: "Session has expired. Please log in again."
            });
        }

        req.user = {
            id: user._id.toString(),
            _id: user._id,
            name: user.name,
            email: user.email,
            registrationNumber: user.registrationNumber || null,
            role: user.role || "student",
            tokenVersion: currentTokenVersion,
            isVerified: Boolean(user.isVerified),
            department: user.department || "",
            year: user.year || "",
            interests: Array.isArray(user.interests) ? user.interests : []
        };

        return next();
    } catch (err) {
        return res.status(401).json({
            success: false,
            message:
                err.name === "TokenExpiredError"
                    ? "Access token has expired."
                    : "Invalid authentication token."
        });
    }
};

module.exports = { AuthMiddleware };
