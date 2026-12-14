const mongoose = require("mongoose");
const { VERIFICATION_STATUS, SOCIAL_PLATFORMS } = require("../constants");

// NOTE for Member 3 (Discovery & Matching): filter creators on
// city, categories, languages, totalFollowers and verification.status.
// Coordinate with Member 1 before adding fields here.

const platformSchema = new mongoose.Schema(
    {
        platform: {
            type: String,
            enum: SOCIAL_PLATFORMS,
            required: true
        },
        handle: { type: String, trim: true, maxlength: 100, required: true },
        url: { type: String, trim: true, maxlength: 300, default: "" },
        followers: { type: Number, min: 0, default: 0 }
    },
    { _id: false }
);

const creatorProfileSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        displayName: {
            type: String,
            required: [true, "Display name is required"],
            trim: true,
            maxlength: 80
        },

        bio: { type: String, trim: true, maxlength: 1000, default: "" },

        city: {
            type: String,
            required: [true, "City is required"],
            trim: true,
            maxlength: 60
        },

        categories: {
            type: [String],
            default: [],
            validate: {
                validator: (v) => v.length <= 10,
                message: "You can choose up to 10 categories"
            }
        },

        languages: { type: [String], default: [] },

        platforms: {
            type: [platformSchema],
            default: []
        },

        // Sum of followers across platforms, kept in sync on save.
        totalFollowers: { type: Number, min: 0, default: 0 },

        phone: { type: String, trim: true, maxlength: 20, default: "" },

        avatarUrl: { type: String, trim: true, maxlength: 500, default: "" },

        verification: {
            status: {
                type: String,
                enum: Object.values(VERIFICATION_STATUS),
                default: VERIFICATION_STATUS.UNVERIFIED
            },
            requestedAt: Date,
            reviewedAt: Date,
            reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
            note: { type: String, trim: true, maxlength: 500, default: "" }
        }
    },
    {
        timestamps: true
    }
);

creatorProfileSchema.index({ city: 1, categories: 1 });
creatorProfileSchema.index({ "verification.status": 1 });
creatorProfileSchema.index({ totalFollowers: -1 });

creatorProfileSchema.pre("save", function () {
    if (this.isModified("platforms")) {
        this.totalFollowers = (this.platforms || []).reduce(
            (sum, p) => sum + (Number(p.followers) || 0),
            0
        );
    }
});

creatorProfileSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.models.CreatorProfile || mongoose.model("CreatorProfile", creatorProfileSchema);
