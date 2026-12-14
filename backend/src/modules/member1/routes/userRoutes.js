const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const { protect, authorize } = require("../../../middleware/authMiddleware");
const errorHandler = require("../utils/errorHandler");

router.use(protect);

// Static paths first so they are not captured by "/:id".
router.patch("/profile", userController.updateMyProfile);
router.post(
    "/profile/verification-request",
    authorize("CREATOR"),
    userController.requestVerification
);

router.get("/:id", userController.getUserById);

router.use(errorHandler);

module.exports = router;
