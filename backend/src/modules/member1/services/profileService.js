// Helpers for reading and writing role-specific profiles.

const BrandProfile = require("../models/BrandProfile");
const CreatorProfile = require("../models/CreatorProfile");
const AppError = require("../utils/AppError");
const { ROLES } = require("../constants");
const { validatePlatforms, PHONE_RE, throwIfErrors } = require("../validators");

const BRAND_FIELDS = [
    "businessName", "category", "city", "address", "phone",
    "website", "description", "logoUrl", "socialLinks"
];

const CREATOR_FIELDS = [
    "displayName", "bio", "city", "categories", "languages",
    "platforms", "phone", "avatarUrl"
];

const pick = (source = {}, fields) => {
    const result = {};
    fields.forEach((f) => {
        if (source[f] !== undefined) result[f] = source[f];
    });
    return result;
};

const cleanStringList = (list) =>
    Array.isArray(list)
        ? [...new Set(list.map((s) => String(s).trim()).filter(Boolean))]
        : list;

// Whitelist + normalise profile input for a role.
const sanitiseProfileInput = (role, input = {}) => {
    if (role === ROLES.BRAND) {
        const data = pick(input, BRAND_FIELDS);
        if (data.socialLinks) {
            data.socialLinks = pick(data.socialLinks, ["instagram", "facebook", "linkedin"]);
        }
        return data;
    }

    if (role === ROLES.CREATOR) {
        const data = pick(input, CREATOR_FIELDS);
        if (data.categories !== undefined) data.categories = cleanStringList(data.categories);
        if (data.languages !== undefined) data.languages = cleanStringList(data.languages);
        if (Array.isArray(data.platforms)) {
            data.platforms = data.platforms.map((p) => ({
                platform: String(p.platform).toUpperCase(),
                handle: p.handle,
                url: p.url || "",
                followers: Number(p.followers) || 0
            }));
        }
        return data;
    }

    return {};
};

const validateProfileInput = (role, data) => {
    const errors = [];
    if (data.phone && !PHONE_RE.test(String(data.phone))) {
        errors.push({ field: "phone", message: "Please provide a valid phone number" });
    }
    if (role === ROLES.CREATOR) {
        errors.push(...validatePlatforms(data.platforms));
        if (data.categories !== undefined && !Array.isArray(data.categories)) {
            errors.push({ field: "categories", message: "Categories must be a list" });
        }
        if (data.languages !== undefined && !Array.isArray(data.languages)) {
            errors.push({ field: "languages", message: "Languages must be a list" });
        }
    }
    throwIfErrors(errors);
};

const getModelForRole = (role) => {
    if (role === ROLES.BRAND) return BrandProfile;
    if (role === ROLES.CREATOR) return CreatorProfile;
    return null;
};

const getProfileForUser = async (user) => {
    const Model = getModelForRole(user.role);
    if (!Model) return null;
    return Model.findOne({ userId: user._id });
};

const createProfile = async (user, input) => {
    const Model = getModelForRole(user.role);
    if (!Model) return null;

    const data = sanitiseProfileInput(user.role, input);
    validateProfileInput(user.role, data);

    if (user.role === ROLES.CREATOR && !data.displayName) {
        data.displayName = user.name;
    }

    const profile = new Model({ ...data, userId: user._id });
    return profile.save();
};

const updateProfile = async (user, input) => {
    const Model = getModelForRole(user.role);
    if (!Model) return null;

    const data = sanitiseProfileInput(user.role, input);
    validateProfileInput(user.role, data);

    let profile = await Model.findOne({ userId: user._id });

    if (!profile) {
        // Profile missing (e.g. legacy account) – create it now.
        if (user.role === ROLES.CREATOR && !data.displayName) data.displayName = user.name;
        profile = new Model({ userId: user._id });
    }

    if (data.socialLinks && profile.socialLinks) {
        data.socialLinks = { ...profile.socialLinks.toObject?.() ?? {}, ...data.socialLinks };
    }

    profile.set(data);
    return profile.save();
};

const assertCreator = (user) => {
    if (user.role !== ROLES.CREATOR) {
        throw new AppError("Only creators can perform this action", 403);
    }
};

module.exports = {
    BRAND_FIELDS,
    CREATOR_FIELDS,
    getModelForRole,
    getProfileForUser,
    createProfile,
    updateProfile,
    assertCreator
};
