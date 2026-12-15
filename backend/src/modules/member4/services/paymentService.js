
const Payment = require("../models/Payment");
const Collaboration = require("../models/Collaboration");

// Create payment record
const createPayment = async (collaborationId, brandId, amount, paymentMethod) => {
    const collaboration = await Collaboration.findOne({
        _id: collaborationId,
        brandId,
        status: "ACTIVE"
    });

    if (!collaboration) {
        throw new Error("Active collaboration not found or unauthorized");
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Invalid payment amount");
    }

    if (amount > collaboration.agreedAmount) {
        throw new Error("Payment amount exceeds agreed collaboration amount");
    }

    return Payment.create({
        collaborationId,
        brandId,
        creatorId: collaboration.creatorId,
        amount,
        paymentMethod: paymentMethod || "OTHER"
    });
};

// Get payments for brand
const getBrandPayments = async (brandId) => {
    return Payment.find({ brandId })
        .populate("collaborationId")
        .populate("creatorId", "name email")
        .sort({ createdAt: -1 });
};

// Get payments for creator
const getCreatorPayments = async (creatorId) => {
    return Payment.find({ creatorId })
        .populate("collaborationId")
        .populate("brandId", "name email")
        .sort({ createdAt: -1 });
};

// Update payment status
const updatePaymentStatus = async (paymentId, brandId, status, transactionId) => {
    const allowedStatuses = ["PROCESSING", "COMPLETED", "FAILED", "REFUNDED"];

    if (!allowedStatuses.includes(status)) {
        throw new Error("Invalid payment status");
    }

    const payment = await Payment.findOne({
        _id: paymentId,
        brandId
    });

    if (!payment) {
        throw new Error("Payment not found or unauthorized");
    }

    payment.status = status;

    if (transactionId) {
        payment.transactionId = transactionId;
    }

    if (status === "COMPLETED") {
        payment.paidAt = new Date();
    }

    return payment.save();
};

module.exports = {
    createPayment,
    getBrandPayments,
    getCreatorPayments,
    updatePaymentStatus
};
