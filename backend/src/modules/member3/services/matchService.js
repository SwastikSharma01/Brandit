const CreatorProfile = require("../../member1/models/CreatorProfile");
const { calculateMatch } = require("../utils/matching");
const { getRatingMap, getAveragePriceMap, toCreatorCard } = require("../utils/helpers");

// Scores every creator against each of the given campaigns.
// A creator whose followers are outside a campaign's min/max range is skipped for that campaign.
// With several campaigns, each creator keeps only their best match.
const rankCreators = async (campaigns, shortlistedSet) => {
    const profiles = await CreatorProfile.find().lean();
    const userIds = profiles.map((p) => p.userId);
    const [ratingMap, priceMap] = await Promise.all([
        getRatingMap(userIds),
        getAveragePriceMap(userIds)
    ]);

    const best = {};

    campaigns.forEach((campaign) => {
        profiles.forEach((profile) => {
            const id = profile.userId.toString();
            const rating = ratingMap[id] ? ratingMap[id].average : 0;
            const match = calculateMatch(profile, campaign, rating, priceMap[id]);

            if (!match.followersInRange) return;
            if (best[id] && best[id].match.score >= match.score) return;

            best[id] = {
                profile,
                match: {
                    score: match.score,
                    breakdown: match.breakdown,
                    campaign: { id: campaign._id.toString(), title: campaign.title }
                }
            };
        });
    });

    return Object.values(best)
        .sort((a, b) => b.match.score - a.match.score)
        .map((item, index) => ({
            ...toCreatorCard(item.profile, ratingMap, shortlistedSet),
            rank: index + 1,
            match: item.match
        }));
};

module.exports = { rankCreators };
