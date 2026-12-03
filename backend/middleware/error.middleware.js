const AppError = require("../utils/AppError");

const notFoundHandler = (req, res, next) => {
    next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const formatDuplicateKeyMessage = (err) => {
    const fields = err?.keyPattern ? Object.keys(err.keyPattern) : [];
    if (fields.includes("email")) {
        return "An account with this email already exists.";
    }
    if (fields.includes("registrationNumber")) {
        return "An account with this 9-digit registration number already exists.";
    }
    if (fields.includes("slug")) {
        return "A record with this slug already exists.";
    }
    if (fields.length > 0) {
        return `Duplicate value for ${fields.join(", ")}.`;
    }
    return "Duplicate record already exists.";
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
    let statusCode = err?.statusCode || err?.status || 500;
    let message = err?.message || "Internal server error";

    if (err?.type === "entity.parse.failed") {
        statusCode = 400;
        message = "Malformed JSON request body.";
    } else if (err?.name === "ValidationError") {
        statusCode = 400;
        const messages = Object.values(err.errors || {}).map((item) => item.message);
        message = messages.length > 0 ? messages.join("; ") : "Validation failed.";
    } else if (err?.name === "CastError") {
        statusCode = 400;
        message = `Invalid ${err.path || "identifier"} format.`;
    } else if (err?.code === 11000) {
        statusCode = 409;
        message = formatDuplicateKeyMessage(err);
    } else if (err?.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid authentication token.";
    } else if (err?.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Authentication token has expired.";
    }

    if (statusCode >= 500) {
        console.error("[error]", err);
        if (process.env.NODE_ENV === "production") {
            message = "Internal server error.";
        }
    }

    return res.status(statusCode).json({
        success: false,
        message,
    });
};

module.exports = {
    notFoundHandler,
    errorHandler,
};
