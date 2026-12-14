const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../../../middleware/authMiddleware");
const errorHandler = require("../../member1/utils/errorHandler");
const controller = require("../controllers/shortlistController");

router.use(protect, authorize("BRAND"));

router.post("/", controller.addToShortlist);
router.get("/", controller.getShortlist);
router.delete("/:creatorUserId", controller.removeFromShortlist);

router.use(errorHandler);
module.exports = router;
