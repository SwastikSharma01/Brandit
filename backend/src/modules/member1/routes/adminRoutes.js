const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController");
const { protect, authorize } = require("../../../middleware/authMiddleware");
const errorHandler = require("../utils/errorHandler");

// Every admin route requires a logged-in ADMIN.
router.use(protect, authorize("ADMIN"));

router.get("/stats", adminController.getStats);

router.get("/users", adminController.listUsers);
router.patch("/users/:id/status", adminController.updateUserStatus);

router.get("/creators", adminController.listCreators);
router.patch("/creators/:id/verify", adminController.verifyCreator);

router.use(errorHandler);

module.exports = router;
