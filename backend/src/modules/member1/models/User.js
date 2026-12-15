const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { ROLES, USER_STATUS } = require("../constants");

const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: [2, "Name must be at least 2 characters"],
            maxlength: [80, "Name cannot exceed 80 characters"]
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/, "Please provide a valid email"]
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [8, "Password must be at least 8 characters"],
            select: false
        },

        role: {
            type: String,
            enum: Object.values(ROLES),
            required: true
        },

        status: {
            type: String,
            enum: Object.values(USER_STATUS),
            default: USER_STATUS.ACTIVE
        },

        statusReason: {
            type: String,
            trim: true,
            maxlength: 300,
            default: ""
        },

        lastLoginAt: Date,

        // Tokens issued before this moment are rejected.
        passwordChangedAt: Date,

        passwordResetToken: { type: String, select: false },
        passwordResetExpires: { type: Date, select: false }
    },
    {
        timestamps: true
    }
);

userSchema.index({ role: 1, status: 1 });

// Hash the password whenever it is set or changed.
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password, SALT_ROUNDS);

    if (!this.isNew) {
        // Back-date by 1s so the token issued right after a change stays valid.
        this.passwordChangedAt = new Date(Date.now() - 1000);
    }
});

userSchema.methods.comparePassword = function (candidate) {
    return bcrypt.compare(candidate, this.password);
};

// True if the password changed after the JWT was issued.
userSchema.methods.changedPasswordAfter = function (jwtIssuedAtSeconds) {
    if (!this.passwordChangedAt) return false;
    return Math.floor(this.passwordChangedAt.getTime() / 1000) > jwtIssuedAtSeconds;
};

// Never leak secrets in API responses.
userSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.password;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
