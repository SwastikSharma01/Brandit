const userService = require("../services/userService");

const send = (res, statusCode, message, data) =>
    res.status(statusCode).json({ success: true, message, data });

// PATCH /api/users/profile
const updateMyProfile = async (req, res) => {
    const data = await userService.updateMyProfile(req.user.id, req.body || {});
    return send(res, 200, "Profile updated successfully", data);
};

// GET /api/users/:id
const getUserById = async (req, res) => {
    const data = await userService.getUserById(req.params.id, req.user);
    return send(res, 200, "User fetched successfully", data);
};

// POST /api/users/profile/verification-request
const requestVerification = async (req, res) => {
    const profile = await userService.requestVerification(req.user);
    return send(res, 200, "Verification request submitted", profile);
};

module.exports = {
    updateMyProfile,
    getUserById,
    requestVerification
};
