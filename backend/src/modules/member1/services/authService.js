const User = require("../models/User");
const AppError = require("../utils/AppError");
const { signAccessToken, createResetToken, hashToken } = require("../utils/token");
const { validateRegister, validateLogin, validateNewPassword } = require("../validators");
const profileService = require("./profileService");
const { sendPasswordResetEmail } = require("../utils/email");
const { USER_STATUS } = require("../constants");

const RESET_TOKEN_TTL_MINUTES = 15;

const normaliseEmail = (email) => String(email || "").trim().toLowerCase();

const buildSession = async (user) => {
    const profile = await profileService.getProfileForUser(user);
    return {
        token: signAccessToken(user),
        user,
        profile
    };
};

const register = async (body) => {
    validateRegister(body);

    const email = normaliseEmail(body.email);
    const existing = await User.exists({ email });
    if (existing) {
        throw new AppError("An account with this email already exists", 409);
    }

    const user = await User.create({
        name: body.name.trim(),
        email,
        password: body.password,
        role: body.role.toUpperCase()
    });

    // Create the role profile. If it fails, roll back the user so
    // the person can retry with the same email.
    try {
        await profileService.createProfile(user, body.profile || {});
    } catch (error) {
        await User.deleteOne({ _id: user._id });
        throw error;
    }

    return buildSession(user);
};

const login = async (body) => {
    validateLogin(body);

    const user = await User.findOne({ email: normaliseEmail(body.email) }).select("+password");

    // Same message for unknown email and wrong password.
    if (!user || !(await user.comparePassword(body.password))) {
        throw new AppError("Invalid email or password", 401);
    }

    if (user.status === USER_STATUS.SUSPENDED) {
        throw new AppError("Your account has been suspended. Contact support.", 403);
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    return buildSession(user);
};

const getMe = async (userId) => {
    const user = await User.findById(userId);
    if (!user) throw new AppError("User not found", 404);

    const profile = await profileService.getProfileForUser(user);
    return { user, profile };
};

// Always responds the same way so attackers cannot discover
// which emails are registered.
const forgotPassword = async (email) => {
    const result = { devResetToken: null };

    const user = await User.findOne({ email: normaliseEmail(email) });
    if (!user || user.status === USER_STATUS.SUSPENDED) return result;

    const { rawToken, hashedToken } = createResetToken();
    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetUrl = `${clientUrl}/reset-password/${rawToken}`;

    const mailResult = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
        ttlMinutes: RESET_TOKEN_TTL_MINUTES
    });

    // If no email provider is configured (or sending failed), fall back to
    // the console link outside production so the flow is still testable.
    if (!mailResult.sent && process.env.NODE_ENV !== "production") {
        console.log(`[member1] Password reset link for ${user.email}: ${resetUrl}`);
        result.devResetToken = rawToken;
    }

    return result;
};

const resetPassword = async (rawToken, newPassword) => {
    if (!rawToken) throw new AppError("Reset token is required", 400);
    validateNewPassword(newPassword);

    const user = await User.findOne({
        passwordResetToken: hashToken(rawToken),
        passwordResetExpires: { $gt: new Date() }
    }).select("+passwordResetToken +passwordResetExpires");

    if (!user) {
        throw new AppError("Reset link is invalid or has expired", 400);
    }

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return buildSession(user);
};

const changePassword = async (userId, currentPassword, newPassword) => {
    if (!currentPassword) throw new AppError("Current password is required", 400);
    validateNewPassword(newPassword, "newPassword");

    const user = await User.findById(userId).select("+password");
    if (!user) throw new AppError("User not found", 404);

    if (!(await user.comparePassword(currentPassword))) {
        throw new AppError("Current password is incorrect", 401);
    }
    if (currentPassword === newPassword) {
        throw new AppError("New password must be different from the current password", 400);
    }

    user.password = newPassword;
    await user.save();

    // Old tokens are now invalid, so hand back a fresh one.
    return { token: signAccessToken(user) };
};

module.exports = {
    register,
    login,
    getMe,
    forgotPassword,
    resetPassword,
    changePassword
};
