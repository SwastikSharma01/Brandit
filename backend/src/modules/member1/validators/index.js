// Lightweight request validators (no extra dependency).
// Each returns an array of { field, message }; empty means valid.

const AppError = require("../utils/AppError");
const { SELF_REGISTER_ROLES, SOCIAL_PLATFORMS } = require("../constants");

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;
const PHONE_RE = /^[+]?[0-9\s-]{7,15}$/;

const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

// At least 8 chars with a letter and a number.
const passwordProblem = (password) => {
    if (typeof password !== "string" || password.length < 8) {
        return "Password must be at least 8 characters";
    }
    if (password.length > 128) {
        return "Password cannot exceed 128 characters";
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        return "Password must contain at least one letter and one number";
    }
    return null;
};

const throwIfErrors = (errors) => {
    if (errors.length) {
        throw new AppError(errors[0].message, 400, errors);
    }
};

const validateRegister = (body = {}) => {
    const errors = [];
    const { name, email, password, role, profile = {} } = body;

    if (!isNonEmptyString(name) || name.trim().length < 2) {
        errors.push({ field: "name", message: "Name must be at least 2 characters" });
    }
    if (!isNonEmptyString(email) || !EMAIL_RE.test(email.trim())) {
        errors.push({ field: "email", message: "Please provide a valid email" });
    }
    const pwProblem = passwordProblem(password);
    if (pwProblem) errors.push({ field: "password", message: pwProblem });

    const normalisedRole = typeof role === "string" ? role.toUpperCase() : "";
    if (!SELF_REGISTER_ROLES.includes(normalisedRole)) {
        errors.push({ field: "role", message: "Role must be BRAND or CREATOR" });
    }

    if (normalisedRole === "BRAND") {
        if (!isNonEmptyString(profile.businessName)) {
            errors.push({ field: "profile.businessName", message: "Business name is required" });
        }
        if (!isNonEmptyString(profile.city)) {
            errors.push({ field: "profile.city", message: "City is required" });
        }
    }

    if (normalisedRole === "CREATOR") {
        if (!isNonEmptyString(profile.city)) {
            errors.push({ field: "profile.city", message: "City is required" });
        }
    }

    if (profile.phone && !PHONE_RE.test(String(profile.phone))) {
        errors.push({ field: "profile.phone", message: "Please provide a valid phone number" });
    }

    throwIfErrors(errors);
};

const validateLogin = (body = {}) => {
    const errors = [];
    if (!isNonEmptyString(body.email)) {
        errors.push({ field: "email", message: "Email is required" });
    }
    if (!isNonEmptyString(body.password)) {
        errors.push({ field: "password", message: "Password is required" });
    }
    throwIfErrors(errors);
};

const validateNewPassword = (password, field = "password") => {
    const problem = passwordProblem(password);
    if (problem) throwIfErrors([{ field, message: problem }]);
};

const validatePlatforms = (platforms) => {
    if (platforms === undefined) return [];
    if (!Array.isArray(platforms)) {
        return [{ field: "platforms", message: "Platforms must be a list" }];
    }
    const errors = [];
    platforms.forEach((p, i) => {
        if (!p || !SOCIAL_PLATFORMS.includes(String(p.platform).toUpperCase())) {
            errors.push({ field: `platforms[${i}].platform`, message: `Platform must be one of ${SOCIAL_PLATFORMS.join(", ")}` });
        }
        if (!p || !isNonEmptyString(p.handle)) {
            errors.push({ field: `platforms[${i}].handle`, message: "Platform handle is required" });
        }
        if (p && p.followers !== undefined && (!Number.isFinite(Number(p.followers)) || Number(p.followers) < 0)) {
            errors.push({ field: `platforms[${i}].followers`, message: "Followers must be a non-negative number" });
        }
    });
    return errors;
};

module.exports = {
    EMAIL_RE,
    PHONE_RE,
    validateRegister,
    validateLogin,
    validateNewPassword,
    validatePlatforms,
    throwIfErrors
};
