
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        collaborationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Collaboration",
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
        amount: {
            type: Number,
            required: true,
            min: 0
        },
        currency: {
            type: String,
            default: "INR"
        },
        status: {
            type: String,
            enum: ["PENDING", "PROCESSING", "COMPLETED", "FAILED", "REFUNDED"],
            default: "PENDING"
        },
        paymentMethod: {
            type: String,
            enum: ["UPI", "CARD", "NET_BANKING", "OTHER"],
            default: "OTHER"
        },
        transactionId: {
            type: String,
            default: null
        },
        paidAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

paymentSchema.index({ collaborationId: 1 });
paymentSchema.index({ brandId: 1, status: 1 });
paymentSchema.index({ creatorId: 1, status: 1 });

module.exports =
    mongoose.models.Payment ||
    mongoose.model("Payment", paymentSchema);
