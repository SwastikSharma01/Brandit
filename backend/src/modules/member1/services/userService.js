const mongoose = require("mongoose");
const User = require("../models/User");
const CreatorProfile = require("../models/CreatorProfile");
const AppError = require("../utils/AppError");
const profileService = require("./profileService");
const { ROLES, USER_STATUS, VERIFICATION_STATUS } = require("../constants");

const updateMyProfile = async (userId, body = {}) => {
    const user = await User.findById(userId);
    if (!user) throw new AppError("User not found", 404);

    const hasName = body.name !== undefined;
    const profileInput = body.profile || {};
    const hasProfile = Object.keys(profileInput).length > 0;

    if (!hasName && !hasProfile) {
        throw new AppError("No valid fields provided for update", 400);
    }

    if (hasName) {
        if (typeof body.name !== "string" || body.name.trim().length < 2) {
            throw new AppError("Name must be at least 2 characters", 400);
        }
        user.name = body.name.trim();
        await user.save();
    }

    let profile;
    if (hasProfile) {
        profile = await profileService.updateProfile(user, profileInput);
    } else {
        profile = await profileService.getProfileForUser(user);
    }

    return { user, profile };
};

// Public view of a user. Email and account status are only
// visible to the user themselves and to admins.
const getUserById = async (targetId, requester) => {
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
        throw new AppError("Invalid user ID", 400);
    }

    const user = await User.findById(targetId);
    const isAdmin = requester.role === ROLES.ADMIN;
    const isSelf = requester.id === targetId;

    if (!user || (user.status === USER_STATUS.SUSPENDED && !isAdmin && !isSelf)) {
        throw new AppError("User not found", 404);
    }

    const profile = await profileService.getProfileForUser(user);

    const userView = {
        _id: user._id,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt
    };

    if (isAdmin || isSelf) {
        Object.assign(userView, {
            email: user.email,
            status: user.status,
            statusReason: user.statusReason,
            lastLoginAt: user.lastLoginAt
        });
    }

    let profileView = profile ? profile.toJSON() : null;
    if (profileView && !isAdmin && !isSelf) {
        delete profileView.phone;
        if (profileView.verification) {
            profileView.verification = { status: profileView.verification.status };
        }
    }

    return { user: userView, profile: profileView };
};

// Creator asks an admin to verify their profile.
const requestVerification = async (requester) => {
    profileService.assertCreator(requester);

    const profile = await CreatorProfile.findOne({ userId: requester.id });
    if (!profile) throw new AppError("Creator profile not found. Complete your profile first.", 404);

    const current = profile.verification?.status || VERIFICATION_STATUS.UNVERIFIED;

    if (current === VERIFICATION_STATUS.PENDING) {
        throw new AppError("Verification is already pending review", 409);
    }
    if (current === VERIFICATION_STATUS.VERIFIED) {
        throw new AppError("Your profile is already verified", 409);
    }
    if (!profile.platforms || profile.platforms.length === 0) {
        throw new AppError("Add at least one social media platform before requesting verification", 400);
    }

    profile.verification = {
        status: VERIFICATION_STATUS.PENDING,
        requestedAt: new Date(),
        note: ""
    };
    await profile.save();

    return profile;
};

module.exports = {
    updateMyProfile,
    getUserById,
    requestVerification
};
