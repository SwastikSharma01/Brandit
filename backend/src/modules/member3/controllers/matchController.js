const Campaign = require("../../member2/campaigns/models/Campaign");
const Shortlist = require("../models/Shortlist");
const AppError = require("../../member1/utils/AppError");
const { rankCreators } = require("../services/matchService");
const { toObjectId } = require("../utils/helpers");

// GET /api/campaigns/:id/matches – creators ranked for ONE campaign (owner only)
const getCampaignMatches = async (req, res) => {
    const campaignId = toObjectId(req.params.id, "campaign id");
    const campaign = await Campaign.findById(campaignId);

    if (!campaign) throw new AppError("Campaign not found", 404);
    if (campaign.brandId.toString() !== req.user.id) {
        throw new AppError("You can only view matches for your own campaigns", 403);
    }

    const rows = await Shortlist.find({ brandId: req.user.id }).select("creatorUserId").lean();
    const shortlistedSet = new Set(rows.map((r) => r.creatorUserId.toString()));

    const ranked = await rankCreators([campaign], shortlistedSet);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);

    res.status(200).json({
        success: true,
        message: "Campaign matches fetched successfully",
        data: ranked.slice(0, limit),
        campaign: {
            id: campaign._id.toString(),
            title: campaign.title,
            category: campaign.category,
            city: campaign.city,
            budget: campaign.budget,
            minFollowers: campaign.minFollowers,
            maxFollowers: campaign.maxFollowers
        }
    });
};

module.exports = { getCampaignMatches };
