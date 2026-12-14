const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../../../middleware/authMiddleware");
const errorHandler = require("../../member1/utils/errorHandler");
const controller = require("../controllers/reviewController");

router.use(protect);

router.post("/", authorize("BRAND"), controller.createReview);
router.get("/:userId", controller.getReviewsForCreator);

router.use(errorHandler);
module.exports = router;
