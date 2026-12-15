const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        campaignId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Campaign",
            required: true
        },

        creatorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        proposal: {
            type: String,
            required: [true, "Application proposal is required"],
            trim: true,
            minlength: 20,
            maxlength: 1500
        },

        proposedPrice: {
            type: Number,
            min: [0, "Proposed price cannot be negative"],
            default: 0
        },

        status: {
            type: String,
            enum: [
                "PENDING",
                "SHORTLISTED",
                "ACCEPTED",
                "REJECTED",
                "WITHDRAWN"
            ],
            default: "PENDING"
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate applications from the same creator
applicationSchema.index(
    { campaignId: 1, creatorId: 1 },
    { unique: true }
);

module.exports = mongoose.model("Application", applicationSchema);