const Campaign = require("../models/Campaign");

// Escape special regex characters
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Validate optional numeric filters
const parseOptionalNumber = (value, fieldName) => {
    if (value === undefined || value === "") {
        return undefined;
    }

    const number = Number(value);

    if (!Number.isFinite(number) || number < 0) {
        throw new Error(`${fieldName} must be a valid non-negative number`);
    }

    return number;
};

// Create a new campaign
const createCampaign = async (campaignData) => {
    return await Campaign.create(campaignData);
};

// Get all campaigns with optional filters
const getAllCampaigns = async (filters = {}) => {
    const query = {};

    // Only show active campaigns by default
    const status = filters.status
        ? filters.status.toUpperCase()
        : "ACTIVE";

    const allowedStatuses = ["ACTIVE", "PAUSED", "CLOSED"];

    if (!allowedStatuses.includes(status)) {
        throw new Error("Invalid campaign status");
    }

    query.status = status;

    // Filter by city
    if (filters.city !== undefined && filters.city !== "") {
        if (typeof filters.city !== "string") {
            throw new Error("City must be a string");
        }

        query.city = {
            $regex: escapeRegex(filters.city.trim()),
            $options: "i"
        };
    }

    // Filter by category
    if (filters.category !== undefined && filters.category !== "") {
        if (typeof filters.category !== "string") {
            throw new Error("Category must be a string");
        }

        query.category = {
            $regex: escapeRegex(filters.category.trim()),
            $options: "i"
        };
    }

    // Filter by collaboration type
    if (filters.collaborationType) {
        const collaborationType = filters.collaborationType.toUpperCase();

        if (!["PAID", "BARTER"].includes(collaborationType)) {
            throw new Error("Invalid collaboration type");
        }

        query.collaborationType = collaborationType;
    }

    // Budget filters
    const minBudget = parseOptionalNumber(
        filters.minBudget,
        "Minimum budget"
    );

    const maxBudget = parseOptionalNumber(
        filters.maxBudget,
        "Maximum budget"
    );

    if (
        minBudget !== undefined &&
        maxBudget !== undefined &&
        minBudget > maxBudget
    ) {
        throw new Error("Minimum budget cannot exceed maximum budget");
    }

    if (minBudget !== undefined || maxBudget !== undefined) {
        query.budget = {};

        if (minBudget !== undefined) {
            query.budget.$gte = minBudget;
        }

        if (maxBudget !== undefined) {
            query.budget.$lte = maxBudget;
        }
    }

    // Follower range filters
    const minFollowers = parseOptionalNumber(
        filters.minFollowers,
        "Minimum followers"
    );

    const maxFollowers = parseOptionalNumber(
        filters.maxFollowers,
        "Maximum followers"
    );

    if (
        minFollowers !== undefined &&
        maxFollowers !== undefined &&
        minFollowers > maxFollowers
    ) {
        throw new Error("Minimum followers cannot exceed maximum followers");
    }

    // Find campaigns whose follower requirements overlap
    if (maxFollowers !== undefined) {
        query.minFollowers = { $lte: maxFollowers };
    }

    if (minFollowers !== undefined) {
        query.maxFollowers = { $gte: minFollowers };
    }

    // Pagination
    const page = filters.page === undefined || filters.page === ""
        ? 1
        : Number(filters.page);

    const limit = filters.limit === undefined || filters.limit === ""
        ? 10
        : Number(filters.limit);

    if (!Number.isSafeInteger(page) || page < 1) {
        throw new Error("Page must be a positive integer");
    }

    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
        throw new Error("Limit must be an integer between 1 and 50");
    }

    const skip = (page - 1) * limit;

    // Fetch campaigns and total count
    const [campaigns, total] = await Promise.all([
        Campaign.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Campaign.countDocuments(query)
    ]);

    return {
        campaigns,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

// Get campaign by ID
const getCampaignById = async (campaignId) => {
    return await Campaign.findById(campaignId);
};

// Update campaign — only the owner can update it
const updateCampaign = async (campaignId, brandId, updateData) => {
    const campaign = await Campaign.findOne({
        _id: campaignId,
        brandId
    });

    if (!campaign) {
        return null;
    }

    // Update document fields and run full schema validation
    Object.assign(campaign, updateData);

    await campaign.save();

    return campaign;
};

// Delete campaign — only the owner can delete it
const deleteCampaign = async (campaignId, brandId) => {
    return await Campaign.findOneAndDelete({
        _id: campaignId,
        brandId
    });
};

// Update campaign status
const updateCampaignStatus = async (campaignId, brandId, status) => {
    return await Campaign.findOneAndUpdate(
        {
            _id: campaignId,
            brandId
        },
        {
            status
        },
        {
            new: true,
            runValidators: true
        }
    );
};

module.exports = {
    createCampaign,
    getAllCampaigns,
    getCampaignById,
    updateCampaign,
    deleteCampaign,
    updateCampaignStatus
};
