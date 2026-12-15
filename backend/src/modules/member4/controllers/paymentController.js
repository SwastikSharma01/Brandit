
const paymentService = require("../services/paymentService");

// Create payment record
const createPayment = async (req, res, next) => {
    try {
        const payment = await paymentService.createPayment(
            req.params.collaborationId,
            req.user.id,
            Number(req.body.amount),
            req.body.paymentMethod
        );

        res.status(201).json({
            success: true,
            message: "Payment record created",
            data: payment
        });
    } catch (error) {
        next(error);
    }
};

// Get brand payments
const getBrandPayments = async (req, res, next) => {
    try {
        const payments = await paymentService.getBrandPayments(req.user.id);

        res.status(200).json({
            success: true,
            data: payments
        });
    } catch (error) {
        next(error);
    }
};

// Get creator payments
const getCreatorPayments = async (req, res, next) => {
    try {
        const payments = await paymentService.getCreatorPayments(req.user.id);

        res.status(200).json({
            success: true,
            data: payments
        });
    } catch (error) {
        next(error);
    }
};

// Update payment status
const updatePaymentStatus = async (req, res, next) => {
    try {
        const payment = await paymentService.updatePaymentStatus(
            req.params.id,
            req.user.id,
            req.body.status,
            req.body.transactionId
        );

        res.status(200).json({
            success: true,
            message: "Payment status updated",
            data: payment
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPayment,
    getBrandPayments,
    getCreatorPayments,
    updatePaymentStatus
};
