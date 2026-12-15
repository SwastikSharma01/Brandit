const CreatorProfile = require("../../member1/models/CreatorProfile");
const Campaign = require("../../member2/campaigns/models/Campaign");
const Shortlist = require("../models/Shortlist");
const Review = require("../models/Review");
const AppError = require("../../member1/utils/AppError");
const { rankCreators } = require("../services/matchService");
const { escapeRegex, toObjectId, getRatingMap, toCreatorCard } = require("../utils/helpers");

// Ids of the creators this brand has shortlisted (empty set for admins)
const getShortlistedSet = async (user) => {
    if (user.role !== "BRAND") return new Set();
    const rows = await Shortlist.find({ brandId: user.id }).select("creatorUserId").lean();
    return new Set(rows.map((r) => r.creatorUserId.toString()));
};

const numberOrNull = (value) => {
    if (value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isNaN(n) ? null : n;
};

// GET /api/creators  – search, filters, sorting, pagination
const getCreators = async (req, res) => {
    const { search, city, category, verifiedOnly, sort } = req.query;
    const minFollowers = numberOrNull(req.query.minFollowers);
    const maxFollowers = numberOrNull(req.query.maxFollowers);
    const minRating = numberOrNull(req.query.minRating);
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);

    const query = {};

    if (search && search.trim()) {
        const rx = new RegExp(escapeRegex(search.trim().slice(0, 100)), "i");
        query.$or = [{ displayName: rx }, { bio: rx }, { city: rx }, { categories: rx }];
    }
    if (city && city.trim()) query.city = new RegExp(escapeRegex(city.trim()), "i");
    if (category && category.trim()) query.categories = new RegExp(escapeRegex(category.trim()), "i");
    if (verifiedOnly === "true") query["verification.status"] = "VERIFIED";

    if (minFollowers !== null || maxFollowers !== null) {
        query.totalFollowers = {};
        if (minFollowers !== null) query.totalFollowers.$gte = minFollowers;
        if (maxFollowers !== null) query.totalFollowers.$lte = maxFollowers;
    }

    const profiles = await CreatorProfile.find(query).lean();
    const ratingMap = await getRatingMap(profiles.map((p) => p.userId));
    const shortlistedSet = await getShortlistedSet(req.user);

    let cards = profiles.map((p) => toCreatorCard(p, ratingMap, shortlistedSet));

    // Rating filter needs the review data, so it is applied here
    if (minRating !== null) cards = cards.filter((c) => c.rating.average >= minRating);

    if (sort === "followers") cards.sort((a, b) => b.totalFollowers - a.totalFollowers);
    else if (sort === "name") cards.sort((a, b) => a.displayName.localeCompare(b.displayName));
    else cards.sort((a, b) => b.rating.average - a.rating.average || b.totalFollowers - a.totalFollowers);

    const total = cards.length;
    const data = cards.slice((page - 1) * limit, page * limit);

    res.status(200).json({
        success: true,
        message: "Creators fetched successfully",
        data,
        pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    });
};

// GET /api/creators/recommended – ranks creators against this brand's ACTIVE campaigns
const getRecommendedCreators = async (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);

    const campaigns = await Campaign.find({ brandId: req.user.id, status: "ACTIVE" })
        .sort({ createdAt: -1 })
        .limit(20);

    const campaignsUsed = campaigns.map((c) => ({ id: c._id.toString(), title: c.title }));

    if (campaigns.length === 0) {
        return res.status(200).json({
            success: true,
            message: "Create an active campaign to get creator recommendations",
            data: [],
            campaignsUsed
        });
    }

    const shortlistedSet = await getShortlistedSet(req.user);
    const ranked = await rankCreators(campaigns, shortlistedSet);

    res.status(200).json({
        success: true,
        message: "Recommended creators fetched successfully",
        data: ranked.slice(0, limit),
        campaignsUsed
    });
};

// GET /api/creators/:id  (id = creator's user id)
const getCreatorById = async (req, res) => {
    const userId = toObjectId(req.params.id, "creator id");
    const profile = await CreatorProfile.findOne({ userId }).lean();
    if (!profile) throw new AppError("Creator not found", 404);

    const ratingMap = await getRatingMap([userId]);
    const shortlistedSet = await getShortlistedSet(req.user);
    const card = toCreatorCard(profile, ratingMap, shortlistedSet);
    card.reviewCount = await Review.countDocuments({ creatorUserId: userId });

    res.status(200).json({ success: true, message: "Creator fetched successfully", data: card });
};

module.exports = { getCreators, getRecommendedCreators, getCreatorById };
