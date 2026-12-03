const AppError = require("../utils/AppError");

const REQUIRED_ENV_VARS = ["MONGO_URI", "AccSecKey", "ResSecKey"];

/**
 * Validates required environment variables and returns normalized runtime configuration.
 */
function loadEnvConfig() {
    const missing = REQUIRED_ENV_VARS.filter(
        (key) => typeof process.env[key] !== "string" || !process.env[key].trim()
    );

    if (missing.length > 0) {
        throw new Error(
            `Missing required environment variable(s): ${missing.join(", ")}`
        );
    }

    const nodeEnv = process.env.NODE_ENV || "development";
    const isProd = nodeEnv === "production";
    const port = Number(process.env.PORT) || 3000;
    const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");

    const rawOrigins = process.env.CORS_ORIGINS || frontendUrl;
    const corsOrigins = rawOrigins
        .split(",")
        .map((origin) => origin.trim().replace(/\/$/, ""))
        .filter(Boolean);

    if (!process.env.FRONTEND_URL) {
        console.warn(
            "[config] FRONTEND_URL is not set; defaulting to http://localhost:5173"
        );
    }

    if (isProd && (process.env.AccSecKey.length < 32 || process.env.ResSecKey.length < 32)) {
        throw new Error("AccSecKey and ResSecKey must be at least 32 characters in production.");
    }

    return {
        nodeEnv,
        isProd,
        port,
        mongoUri: process.env.MONGO_URI.trim(),
        accessSecret: process.env.AccSecKey,
        refreshSecret: process.env.ResSecKey,
        frontendUrl,
        corsOrigins,
    };
}

/**
 * Wraps async route handlers/controllers and forwards errors to centralized middleware.
 */
const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

const createError = (message, statusCode = 500) => new AppError(message, statusCode);

module.exports = {
    loadEnvConfig,
    asyncHandler,
    createError,
};
