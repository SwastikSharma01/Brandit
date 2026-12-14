const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../../../middleware/authMiddleware");
const errorHandler = require("../../member1/utils/errorHandler");
const controller = require("../controllers/creatorController");

router.use(protect);

// "/recommended" must stay above "/:id"
router.get("/recommended", authorize("BRAND"), controller.getRecommendedCreators);
router.get("/", authorize("BRAND", "ADMIN"), controller.getCreators);
router.get("/:id", authorize("BRAND", "ADMIN"), controller.getCreatorById);

router.use(errorHandler);
module.exports = router;
