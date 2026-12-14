// Error with an HTTP status code, thrown by Member 1 services
// and turned into the standard { success, message, data } response.

class AppError extends Error {
    constructor(message, statusCode = 400, details = null) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.details = details;
    }
}

module.exports = AppError;
