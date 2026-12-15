const campaignService = require("../services/campaignService");
const mongoose = require("mongoose");

const isValidId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

// Check whether the requester is a brand
const requireBrand = (req, res) => {
    if (req.user?.role !== "BRAND") {
        res.status(403).json({
            success: false,
            message: "Only brands can perform this action",
            data: null
        });

        return false;
    }

    return true;
};

// Identify validation errors from campaign filters
const isValidationError = (message) => {
    const validationErrors = [
        "Minimum budget",
        "Maximum budget",
        "Minimum followers",
        "Maximum followers",
        "Page must be",
        "Limit must be",
        "Invalid campaign status",
        "Invalid collaboration type",
        "City must be",
        "Category must be"
    ];

    return validationErrors.some(error =>
        message.startsWith(error)
    );
};

// Create campaign
const createCampaign = async (req, res) => {
    try {
        if (!requireBrand(req, res)) return;

        const campaignData = {
            ...(req.body || {}),
            brandId: req.user.id
        };

        const campaign = await campaignService.createCampaign(campaignData);

        return res.status(201).json({
            success: true,
            message: "Campaign created successfully",
            data: campaign
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

// Get all campaigns
const getAllCampaigns = async (req, res) => {
    try {
        const result = await campaignService.getAllCampaigns(req.query);

        return res.status(200).json({
            success: true,
            message: "Campaigns fetched successfully",
            data: result.campaigns,
            pagination: result.pagination
        });

    } catch (error) {
        const statusCode = isValidationError(error.message) ? 400 : 500;

        return res.status(statusCode).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

// Get campaign by ID
const getCampaignById = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid campaign ID",
                data: null
            });
        }

        const campaign = await campaignService.getCampaignById(req.params.id);

        if (!campaign) {
            return res.status(404).json({
                success: false,
                message: "Campaign not found",
                data: null
            });
        }

        return res.status(200).json({
            success: true,
            message: "Campaign fetched successfully",
            data: campaign
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

// Update campaign
const updateCampaign = async (req, res) => {
    try {
        if (!requireBrand(req, res)) return;

        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid campaign ID",
                data: null
            });
        }

        const allowedFields = [
            "title",
            "description",
            "category",
            "city",
            "budget",
            "collaborationType",
            "deliverables",
            "minFollowers",
            "maxFollowers",
            "preferredLanguage",
            "applicationDeadline"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body?.[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update",
                data: null
            });
        }

        const campaign = await campaignService.updateCampaign(
            req.params.id,
            req.user.id,
            updateData
        );

        if (!campaign) {
            return res.status(404).json({
                success: false,
                message: "Campaign not found or you are not authorized to update it",
                data: null
            });
        }

        return res.status(200).json({
            success: true,
            message: "Campaign updated successfully",
            data: campaign
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

// Delete campaign
const deleteCampaign = async (req, res) => {
    try {
        if (!requireBrand(req, res)) return;

        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid campaign ID",
                data: null
            });
        }

        const campaign = await campaignService.deleteCampaign(
            req.params.id,
            req.user.id
        );

        if (!campaign) {
            return res.status(404).json({
                success: false,
                message: "Campaign not found or you are not authorized to delete it",
                data: null
            });
        }

        return res.status(200).json({
            success: true,
            message: "Campaign deleted successfully",
            data: campaign
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

// Update campaign status
const updateCampaignStatus = async (req, res) => {
    try {
        if (!requireBrand(req, res)) return;

        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid campaign ID",
                data: null
            });
        }

        const allowedStatuses = ["ACTIVE", "PAUSED", "CLOSED"];

        const status = typeof req.body?.status === "string"
            ? req.body.status.toUpperCase()
            : "";

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status. Use ACTIVE, PAUSED or CLOSED",
                data: null
            });
        }

        const campaign = await campaignService.updateCampaignStatus(
            req.params.id,
            req.user.id,
            status
        );

        if (!campaign) {
            return res.status(404).json({
                success: false,
                message: "Campaign not found or unauthorized",
                data: null
            });
        }

        return res.status(200).json({
            success: true,
            message: "Campaign status updated successfully",
            data: campaign
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

module.exports = {
    createCampaign,
    getAllCampaigns,
    getCampaignById,
    updateCampaign,
    deleteCampaign,
    updateCampaignStatus
};
