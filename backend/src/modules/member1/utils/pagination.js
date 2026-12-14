const AppError = require("./AppError");

const parsePagination = (query = {}, { defaultLimit = 20, maxLimit = 100 } = {}) => {
    const page = query.page === undefined ? 1 : Number(query.page);
    const limit = query.limit === undefined ? defaultLimit : Number(query.limit);

    if (!Number.isInteger(page) || page < 1) {
        throw new AppError("Page must be a positive integer", 400);
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > maxLimit) {
        throw new AppError(`Limit must be an integer between 1 and ${maxLimit}`, 400);
    }

    return { page, limit, skip: (page - 1) * limit };
};

const buildPagination = (page, limit, total) => ({
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit))
});

// Escape user input before using it inside a RegExp.
const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports = { parsePagination, buildPagination, escapeRegex };
