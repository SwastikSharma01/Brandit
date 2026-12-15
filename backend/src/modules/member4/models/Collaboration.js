
const mongoose = require("mongoose");

const deliverableSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true,
            default: ""
        },
        dueDate: {
            type: Date,
            required: true
        },
        status: {
            type: String,
            enum: ["PENDING", "SUBMITTED", "APPROVED", "REVISION_REQUIRED"],
            default: "PENDING"
        },
        submittedAt: {
            type: Date,
            default: null
        },
        feedback: {
            type: String,
            trim: true,
            default: ""
        }
    },
    { timestamps: true }
);

const collaborationSchema = new mongoose.Schema(
    {
        applicationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Application",
            required: true,
            unique: true
        },
        campaignId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Campaign",
            required: true
        },
        brandId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        creatorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        status: {
            type: String,
            enum: ["ACTIVE", "COMPLETED", "CANCELLED"],
            default: "ACTIVE"
        },
        agreedAmount: {
            type: Number,
            required: true,
            min: 0
        },
        currency: {
            type: String,
            default: "INR"
        },
        startDate: {
            type: Date,
            default: Date.now
        },
        endDate: {
            type: Date,
            required: true
        },
        deliverables: {
            type: [deliverableSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

collaborationSchema.index({ brandId: 1, status: 1 });
collaborationSchema.index({ creatorId: 1, status: 1 });
collaborationSchema.index({ campaignId: 1 });

module.exports =
    mongoose.models.Collaboration ||
    mongoose.model("Collaboration", collaborationSchema);
