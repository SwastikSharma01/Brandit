const authService = require("../services/authService");

const send = (res, statusCode, message, data) =>
    res.status(statusCode).json({ success: true, message, data });

// POST /api/auth/register
const register = async (req, res) => {
    const session = await authService.register(req.body || {});
    return send(res, 201, "Account created successfully", session);
};

// POST /api/auth/login
const login = async (req, res) => {
    const session = await authService.login(req.body || {});
    return send(res, 200, "Logged in successfully", session);
};

// POST /api/auth/logout
// JWTs are stateless: the client deletes its token. This endpoint
// exists so the frontend has one place to call (and for future
// server-side session revocation).
const logout = async (req, res) => {
    return send(res, 200, "Logged out successfully", null);
};

// GET /api/auth/me
const getMe = async (req, res) => {
    const data = await authService.getMe(req.user.id);
    return send(res, 200, "Current user fetched successfully", data);
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
    const { devResetToken } = await authService.forgotPassword(req.body?.email);

    const data = devResetToken ? { devResetToken } : null;
    return send(
        res,
        200,
        "If an account exists for this email, a password reset link has been sent",
        data
    );
};

// POST /api/auth/reset-password/:token
const resetPassword = async (req, res) => {
    const session = await authService.resetPassword(req.params.token, req.body?.password);
    return send(res, 200, "Password reset successfully", session);
};

// PATCH /api/auth/change-password
const changePassword = async (req, res) => {
    const data = await authService.changePassword(
        req.user.id,
        req.body?.currentPassword,
        req.body?.newPassword
    );
    return send(res, 200, "Password changed successfully", data);
};

module.exports = {
    register,
    login,
    logout,
    getMe,
    forgotPassword,
    resetPassword,
    changePassword
};
