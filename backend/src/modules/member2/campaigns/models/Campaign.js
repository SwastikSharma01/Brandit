const mongoose = require("mongoose");

const campaignSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Campaign title is required"],
            trim: true,
            minlength: 5,
            maxlength: 100
        },

        description: {
            type: String,
            required: [true, "Campaign description is required"],
            trim: true,
            minlength: 20,
            maxlength: 2000
        },

        category: {
            type: String,
            required: [true, "Campaign category is required"],
            trim: true
        },

        city: {
            type: String,
            required: [true, "Campaign city is required"],
            trim: true
        },

        budget: {
            type: Number,
            required: [true, "Campaign budget is required"],
            min: [0, "Budget cannot be negative"]
        },

        collaborationType: {
            type: String,
            enum: ["PAID", "BARTER"],
            required: true
        },

        deliverables: {
            type: [String],
            required: true,
            validate: {
                validator: function (value) {
                    return value.length > 0;
                },
                message: "At least one deliverable is required"
            }
        },

        minFollowers: {
            type: Number,
            required: true,
            min: 0
        },

        maxFollowers: {
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator: function (value) {
                    return value >= this.minFollowers;
                },
                message: "Maximum followers must be greater than or equal to minimum followers"
            }
        },

        preferredLanguage: {
            type: String,
            trim: true,
            default: "Any"
        },

        applicationDeadline: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["ACTIVE", "PAUSED", "CLOSED"],
            default: "ACTIVE"
        },

        brandId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Campaign", campaignSchema);