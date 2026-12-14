const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const { protect } = require("../../../middleware/authMiddleware");
const rateLimit = require("../utils/rateLimit");
const errorHandler = require("../utils/errorHandler");

// Slow down password guessing and reset-link spam.
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: "Too many login attempts. Try again in 15 minutes." });
const resetLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5, message: "Too many reset requests. Try again in 15 minutes." });

// Public
router.post("/register", authController.register);
router.post("/login", loginLimiter, authController.login);
router.post("/forgot-password", resetLimiter, authController.forgotPassword);
router.post("/reset-password/:token", resetLimiter, authController.resetPassword);

// Authenticated
router.get("/me", protect, authController.getMe);
router.post("/logout", protect, authController.logout);
router.patch("/change-password", protect, authController.changePassword);

router.use(errorHandler);

module.exports = router;
