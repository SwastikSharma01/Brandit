const mongoose = require("mongoose");
const User = require("../models/User");
const BrandProfile = require("../models/BrandProfile");
const CreatorProfile = require("../models/CreatorProfile");
const AppError = require("../utils/AppError");
const { parsePagination, buildPagination, escapeRegex } = require("../utils/pagination");
const { ROLES, USER_STATUS, VERIFICATION_STATUS } = require("../constants");

const assertValidId = (id, label = "user ID") => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(`Invalid ${label}`, 400);
    }
};

// Attach each user's role profile (one query per role, not per user).
const attachProfiles = async (users) => {
    const brandIds = users.filter((u) => u.role === ROLES.BRAND).map((u) => u._id);
    const creatorIds = users.filter((u) => u.role === ROLES.CREATOR).map((u) => u._id);

    const [brands, creators] = await Promise.all([
        brandIds.length ? BrandProfile.find({ userId: { $in: brandIds } }) : [],
        creatorIds.length ? CreatorProfile.find({ userId: { $in: creatorIds } }) : []
    ]);

    const byUser = new Map();
    [...brands, ...creators].forEach((p) => byUser.set(p.userId.toString(), p));

    return users.map((u) => ({
        ...u.toJSON(),
        profile: byUser.get(u._id.toString()) || null
    }));
};

const listUsers = async (query = {}) => {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};

    if (query.role) {
        const role = String(query.role).toUpperCase();
        if (!Object.values(ROLES).includes(role)) {
            throw new AppError("Invalid role filter. Use BRAND, CREATOR or ADMIN", 400);
        }
        filter.role = role;
    }

    if (query.status) {
        const status = String(query.status).toUpperCase();
        if (!Object.values(USER_STATUS).includes(status)) {
            throw new AppError("Invalid status filter. Use ACTIVE or SUSPENDED", 400);
        }
        filter.status = status;
    }

    if (query.search) {
        const term = String(query.search).trim().slice(0, 100);
        if (term) {
            const re = new RegExp(escapeRegex(term), "i");
            filter.$or = [{ name: re }, { email: re }];
        }
    }

    const [users, total] = await Promise.all([
        User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
        User.countDocuments(filter)
    ]);

    return {
        users: await attachProfiles(users),
        pagination: buildPagination(page, limit, total)
    };
};

const updateUserStatus = async (adminId, targetId, body = {}) => {
    assertValidId(targetId);

    const status = typeof body.status === "string" ? body.status.toUpperCase() : "";
    if (!Object.values(USER_STATUS).includes(status)) {
        throw new AppError("Invalid status. Use ACTIVE or SUSPENDED", 400);
    }

    if (adminId === targetId) {
        throw new AppError("You cannot change the status of your own account", 400);
    }

    const user = await User.findById(targetId);
    if (!user) throw new AppError("User not found", 404);

    if (user.role === ROLES.ADMIN) {
        throw new AppError("Admin accounts cannot be suspended from the dashboard", 403);
    }

    user.status = status;
    user.statusReason = status === USER_STATUS.SUSPENDED
        ? String(body.reason || "").trim().slice(0, 300)
        : "";
    await user.save({ validateBeforeSave: false });

    return user;
};

const listCreatorsForVerification = async (query = {}) => {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};

    const status = query.status ? String(query.status).toUpperCase() : VERIFICATION_STATUS.PENDING;
    if (status !== "ALL") {
        if (!Object.values(VERIFICATION_STATUS).includes(status)) {
            throw new AppError("Invalid verification status filter", 400);
        }
        filter["verification.status"] = status;
    }

    if (query.city) {
        filter.city = new RegExp(`^${escapeRegex(String(query.city).trim())}$`, "i");
    }

    const [profiles, total] = await Promise.all([
        CreatorProfile.find(filter)
            .sort({ "verification.requestedAt": 1, createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("userId", "name email status createdAt"),
        CreatorProfile.countDocuments(filter)
    ]);

    return {
        creators: profiles,
        pagination: buildPagination(page, limit, total)
    };
};

// :id is the creator's USER id (the id every other module stores).
const verifyCreator = async (adminId, creatorUserId, body = {}) => {
    assertValidId(creatorUserId, "creator ID");

    const allowed = [
        VERIFICATION_STATUS.VERIFIED,
        VERIFICATION_STATUS.REJECTED,
        VERIFICATION_STATUS.UNVERIFIED
    ];
    const status = typeof body.status === "string" ? body.status.toUpperCase() : "";
    if (!allowed.includes(status)) {
        throw new AppError("Invalid status. Use VERIFIED, REJECTED or UNVERIFIED", 400);
    }

    const note = String(body.note || "").trim().slice(0, 500);
    if (status === VERIFICATION_STATUS.REJECTED && !note) {
        throw new AppError("Please give a reason when rejecting verification", 400);
    }

    const user = await User.findById(creatorUserId);
    if (!user || user.role !== ROLES.CREATOR) {
        throw new AppError("Creator not found", 404);
    }

    const profile = await CreatorProfile.findOne({ userId: user._id });
    if (!profile) throw new AppError("Creator profile not found", 404);

    profile.verification = {
        status,
        requestedAt: profile.verification?.requestedAt,
        reviewedAt: new Date(),
        reviewedBy: adminId,
        note
    };
    await profile.save();

    return profile.populate("userId", "name email status createdAt");
};

const getStats = async () => {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [byRole, byStatus, verification, newUsers] = await Promise.all([
        User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
        User.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
        CreatorProfile.aggregate([{ $group: { _id: "$verification.status", count: { $sum: 1 } } }]),
        User.countDocuments({ createdAt: { $gte: weekAgo } })
    ]);

    const toMap = (rows, keys) => {
        const out = Object.fromEntries(keys.map((k) => [k, 0]));
        rows.forEach((r) => { if (r._id) out[r._id] = r.count; });
        return out;
    };

    const roles = toMap(byRole, Object.values(ROLES));

    return {
        totalUsers: Object.values(roles).reduce((a, b) => a + b, 0),
        usersByRole: roles,
        usersByStatus: toMap(byStatus, Object.values(USER_STATUS)),
        creatorVerification: toMap(verification, Object.values(VERIFICATION_STATUS)),
        newUsersLast7Days: newUsers
    };
};

module.exports = {
    listUsers,
    updateUserStatus,
    listCreatorsForVerification,
    verifyCreator,
    getStats
};
