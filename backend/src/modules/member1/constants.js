// Shared constants for Member 1 (Auth, Profiles & Admin).
// Other modules may import these instead of hard-coding role strings.

const ROLES = Object.freeze({
    BRAND: "BRAND",
    CREATOR: "CREATOR",
    ADMIN: "ADMIN"
});

// Roles a person can choose during public registration.
// ADMIN accounts are created only through the seed script.
const SELF_REGISTER_ROLES = [ROLES.BRAND, ROLES.CREATOR];

const USER_STATUS = Object.freeze({
    ACTIVE: "ACTIVE",
    SUSPENDED: "SUSPENDED"
});

const VERIFICATION_STATUS = Object.freeze({
    UNVERIFIED: "UNVERIFIED",
    PENDING: "PENDING",
    VERIFIED: "VERIFIED",
    REJECTED: "REJECTED"
});

const SOCIAL_PLATFORMS = ["INSTAGRAM", "YOUTUBE", "FACEBOOK", "X", "LINKEDIN", "OTHER"];

module.exports = {
    ROLES,
    SELF_REGISTER_ROLES,
    USER_STATUS,
    VERIFICATION_STATUS,
    SOCIAL_PLATFORMS
};
