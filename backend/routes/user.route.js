const express = require("express");
const rateLimit = require("express-rate-limit");
const {
    signup,
    login,
    refresh,
    me,
    logout,
    updateMyInterests,
    forgetting,
    reseting
} = require("../controllers/user.controller");
const { AuthMiddleware } = require("../middleware/auth.middleware");

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === "production" ? 30 : 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many authentication attempts. Please try again later."
    }
});

const passwordResetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many password reset requests. Please try again later."
    }
});

router.post("/Register", authLimiter, signup);
router.post("/login", authLimiter, login);
router.post("/refresh", authLimiter, refresh);
router.get("/me", AuthMiddleware, me);
router.patch("/me/interests", AuthMiddleware, updateMyInterests);
router.post("/logout", AuthMiddleware, logout);
router.post("/forgot", passwordResetLimiter, forgetting);
router.post("/reset/:token", passwordResetLimiter, reseting);

module.exports = router;
