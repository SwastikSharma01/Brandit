// Shared authentication & role-based authorization middleware.
// Owner: Member 1. Discuss changes with the team before editing.
//
// Usage in any module:
//   const { protect, authorize } = require("../../../../middleware/authMiddleware");
//   router.use(protect);                         // any logged-in user
//   router.post("/", authorize("BRAND"), handler); // role-restricted
//
// After `protect`, req.user = { id, role, name, email, status }.
// `id` is a string and `role` is BRAND | CREATOR | ADMIN, matching the
// shape of the temporary devAuth middleware, so it is a drop-in replacement.

const User = require("../modules/member1/models/User");
const { verifyAccessToken } = require("../modules/member1/utils/token");
const { USER_STATUS } = require("../modules/member1/constants");

const deny = (res, statusCode, message) =>
    res.status(statusCode).json({ success: false, message, data: null });

const getBearerToken = (req) => {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");
    if (scheme === "Bearer" && token) return token;
    return null;
};

const protect = async (req, res, next) => {
    const token = getBearerToken(req);

    if (!token) {
        return deny(res, 401, "Authentication required. Please log in.");
    }

    let payload;
    try {
        payload = verifyAccessToken(token);
    } catch (error) {
        const message = error.name === "TokenExpiredError"
            ? "Session expired. Please log in again."
            : "Invalid authentication token";
        return deny(res, 401, message);
    }

    try {
        const user = await User.findById(payload.sub);

        if (!user) {
            return deny(res, 401, "The account for this token no longer exists");
        }

        if (user.changedPasswordAfter(payload.iat)) {
            return deny(res, 401, "Password was changed recently. Please log in again.");
        }

        if (user.status === USER_STATUS.SUSPENDED) {
            return deny(res, 403, "Your account has been suspended. Contact support.");
        }

        req.user = {
            id: user._id.toString(),
            role: user.role,
            name: user.name,
            email: user.email,
            status: user.status
        };

        return next();
    } catch (error) {
        return next(error);
    }
};

// Restrict a route to one or more roles. Use after `protect`.
const authorize = (...allowedRoles) => (req, res, next) => {
    if (!req.user) {
        return deny(res, 401, "Authentication required. Please log in.");
    }

    if (!allowedRoles.includes(req.user.role)) {
        return deny(res, 403, "You do not have permission to perform this action");
    }

    return next();
};

module.exports = { protect, authorize };
