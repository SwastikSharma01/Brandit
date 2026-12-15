// Matching algorithm (pure functions, no database access).
//
// Each factor gives a value from 0 to 1, or null when the real data does
// not exist. Missing factors are skipped and the remaining weights are
// scaled up, so a creator is never punished (or rewarded) for data that
// the system does not store.

const WEIGHTS = {
    niche: 30,
    location: 25,
    engagement: 20,
    budget: 15,
    rating: 10
};

const clean = (text) => String(text || "").trim().toLowerCase();

// 1 = exact category match, 0.5 = partial text match, 0 = no match
const nicheScore = (creatorCategories, campaignCategory) => {
    const wanted = clean(campaignCategory);
    if (!wanted) return null;
    const list = (creatorCategories || []).map(clean).filter(Boolean);
    if (list.includes(wanted)) return 1;
    const partial = list.some((c) => c.includes(wanted) || wanted.includes(c));
    return partial ? 0.5 : 0;
};

const locationScore = (creatorCity, campaignCity) => {
    if (!clean(campaignCity)) return null;
    return clean(creatorCity) === clean(campaignCity) ? 1 : 0;
};

// CreatorProfile has no engagementRate field today, so this is null
// unless Member 1 adds one (percent, 10% or more counts as full score).
const engagementScore = (profile) => {
    if (typeof profile.engagementRate !== "number") return null;
    return Math.min(Math.max(profile.engagementRate, 0) / 10, 1);
};

// Creators have no price field either. We use the average price the
// creator proposed in past applications (Application.proposedPrice).
const budgetScore = (averagePrice, campaignBudget) => {
    if (!averagePrice || averagePrice <= 0) return null;
    if (!(campaignBudget > 0)) return 0;
    return averagePrice <= campaignBudget ? 1 : campaignBudget / averagePrice;
};

const ratingScore = (averageRating) => {
    if (!averageRating) return null;
    return averageRating / 5;
};

const followersInRange = (profile, campaign) => {
    const followers = profile.totalFollowers || 0;
    return followers >= campaign.minFollowers && followers <= campaign.maxFollowers;
};

// Returns { score (0-100), breakdown, followersInRange }
const calculateMatch = (profile, campaign, averageRating, averagePrice) => {
    const values = {
        niche: nicheScore(profile.categories, campaign.category),
        location: locationScore(profile.city, campaign.city),
        engagement: engagementScore(profile),
        budget: budgetScore(averagePrice, campaign.budget),
        rating: ratingScore(averageRating)
    };

    let earned = 0;
    let possible = 0;
    const breakdown = {};

    Object.keys(WEIGHTS).forEach((key) => {
        const value = values[key];
        const available = value !== null;
        if (available) {
            earned += WEIGHTS[key] * value;
            possible += WEIGHTS[key];
        }
        breakdown[key] = {
            weight: WEIGHTS[key],
            available,
            value: available ? Math.round(value * 100) / 100 : null
        };
    });

    return {
        score: possible > 0 ? Math.round((earned / possible) * 100) : 0,
        breakdown,
        followersInRange: followersInRange(profile, campaign)
    };
};

module.exports = { WEIGHTS, calculateMatch };
