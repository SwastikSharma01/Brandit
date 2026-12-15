const express = require("express");
const router = express.Router();

const campaignController = require("../controllers/campaignController");
const { protect } = require("../../../../middleware/authMiddleware");

// Register authentication middleware BEFORE the routes
router.use(protect);
router.patch("/:id/status", campaignController.updateCampaignStatus);
// Create a campaign
router.post("/", campaignController.createCampaign);

// Get all campaigns
router.get("/", campaignController.getAllCampaigns);

// Get a campaign by ID
router.get("/:id", campaignController.getCampaignById);

// Update a campaign
router.patch("/:id", campaignController.updateCampaign);

// Delete a campaign
router.delete("/:id", campaignController.deleteCampaign);

module.exports = router;