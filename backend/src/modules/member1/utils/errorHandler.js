// Router-level error handler for Member 1 routes.
// Mounted at the end of each Member 1 router so the shared app.js
// does not need a global handler. Express 5 forwards rejected
// promises from async handlers here automatically.

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Something went wrong";
    let details = err.details || null;

    // Mongoose schema validation
    if (err.name === "ValidationError") {
        statusCode = 400;
        details = Object.values(err.errors).map((e) => ({
            field: e.path,
            message: e.message
        }));
        message = details[0]?.message || "Validation failed";
    }

    // Invalid ObjectId in a query
    if (err.name === "CastError") {
        statusCode = 400;
        message = `Invalid ${err.path}`;
    }

    // Duplicate key (e.g. email already registered)
    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue || {})[0] || "field";
        message = field === "email"
            ? "An account with this email already exists"
            : `Duplicate value for ${field}`;
    }

    // Malformed JSON body
    if (err.type === "entity.parse.failed") {
        statusCode = 400;
        message = "Request body must be valid JSON";
    }

    if (statusCode >= 500) {
        console.error("[member1]", err);
        if (process.env.NODE_ENV === "production") {
            message = "Internal server error";
        }
    }

    const body = { success: false, message, data: null };
    if (details) body.errors = details;

    res.status(statusCode).json(body);
};

module.exports = errorHandler;
