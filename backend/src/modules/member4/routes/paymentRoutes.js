
const express = require("express");
const router = express.Router();

const paymentController = require("../controllers/paymentController");
const { protect } = require("../../../middleware/authMiddleware");

// Create payment record
router.post(
    "/:collaborationId",
    protect,
    paymentController.createPayment
);

// Get brand payments
router.get(
    "/brand",
    protect,
    paymentController.getBrandPayments
);

// Get creator payments
router.get(
    "/creator",
    protect,
    paymentController.getCreatorPayments
);

// Update payment status
router.patch(
    "/:id/status",
    protect,
    paymentController.updatePaymentStatus
);

module.exports = router;
