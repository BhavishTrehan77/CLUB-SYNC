class AppError extends Error {
    /**
     * Operational application error with an explicit HTTP status code.
     * @param {string} message
     * @param {number} statusCode
     */
    constructor(message, statusCode = 500) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
