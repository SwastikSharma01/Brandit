const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../../../middleware/authMiddleware");
const errorHandler = require("../../member1/utils/errorHandler");
const { getCampaignMatches } = require("../controllers/matchController");

// Mounted on /api/campaigns. protect is added per route (not router.use),
// so other members' /api/campaigns routes are not affected.
router.get("/:id/matches", protect, authorize("BRAND"), getCampaignMatches);

router.use(errorHandler);
module.exports = router;
