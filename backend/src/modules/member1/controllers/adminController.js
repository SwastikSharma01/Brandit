const adminService = require("../services/adminService");

// GET /api/admin/stats
const getStats = async (req, res) => {
    const stats = await adminService.getStats();
    return res.status(200).json({
        success: true,
        message: "Dashboard stats fetched successfully",
        data: stats
    });
};

// GET /api/admin/users
const listUsers = async (req, res) => {
    const result = await adminService.listUsers(req.query);
    return res.status(200).json({
        success: true,
        message: "Users fetched successfully",
        data: result.users,
        pagination: result.pagination
    });
};

// PATCH /api/admin/users/:id/status
const updateUserStatus = async (req, res) => {
    const user = await adminService.updateUserStatus(req.user.id, req.params.id, req.body || {});
    return res.status(200).json({
        success: true,
        message: `User ${user.status === "ACTIVE" ? "activated" : "suspended"} successfully`,
        data: user
    });
};

// GET /api/admin/creators
const listCreators = async (req, res) => {
    const result = await adminService.listCreatorsForVerification(req.query);
    return res.status(200).json({
        success: true,
        message: "Creators fetched successfully",
        data: result.creators,
        pagination: result.pagination
    });
};

// PATCH /api/admin/creators/:id/verify
const verifyCreator = async (req, res) => {
    const profile = await adminService.verifyCreator(req.user.id, req.params.id, req.body || {});
    return res.status(200).json({
        success: true,
        message: `Creator verification set to ${profile.verification.status}`,
        data: profile
    });
};

module.exports = {
    getStats,
    listUsers,
    updateUserStatus,
    listCreators,
    verifyCreator
};
