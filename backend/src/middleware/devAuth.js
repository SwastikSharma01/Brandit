// TEMPORARY DEVELOPMENT AUTHENTICATION
// Replace with Member 1's JWT middleware before production.

const devAuth = (req, res, next) => {
    const role = req.headers["x-dev-role"] || "BRAND";

    if (!["BRAND", "CREATOR", "ADMIN"].includes(role)) {
        return res.status(403).json({
            success: false,
            message: "Invalid development role"
        });
    }

    const defaultIds = {
        BRAND: "675a12345678901234567890",
        CREATOR: "675a12345678901234567891",
        ADMIN: "675a12345678901234567890"
    };

    const userId = req.headers["x-dev-user-id"] || defaultIds[role];

    req.user = {
        id: userId,
        role
    };

    next();
};

module.exports = devAuth;
