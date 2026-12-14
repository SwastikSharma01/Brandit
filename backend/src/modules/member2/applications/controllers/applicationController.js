const applicationService = require("../services/applicationService");
const mongoose = require("mongoose");

// Creator applies to a campaign
const applyToCampaign = async (req, res) => {
    try {
        // Only creators can apply
        if (req.user.role !== "CREATOR") {
            return res.status(403).json({
                success: false,
                message: "Only creators can apply to campaigns",
                data: null
            });
        }

        const campaignId = req.params.id;
        const creatorId = req.user.id;

        // Validate campaign ID
        if (!mongoose.Types.ObjectId.isValid(campaignId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid campaign ID",
                data: null
            });
        }

        const { proposal, proposedPrice } = req.body || {};

        // Validate proposal
        if (
            typeof proposal !== "string" ||
            proposal.trim().length < 20 ||
            proposal.trim().length > 1500
        ) {
            return res.status(400).json({
                success: false,
                message: "Proposal must contain between 20 and 1500 characters",
                data: null
            });
        }

        // Validate proposed price
        if (
            proposedPrice !== undefined &&
            (!Number.isFinite(Number(proposedPrice)) ||
                Number(proposedPrice) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Proposed price must be a non-negative number",
                data: null
            });
        }

        const application = await applicationService.applyToCampaign({
            campaignId,
            creatorId,
            proposal: proposal.trim(),
            proposedPrice: proposedPrice === undefined
                ? 0
                : Number(proposedPrice)
        });

        return res.status(201).json({
            success: true,
            message: "Application submitted successfully",
            data: application
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};
// Brand gets applications for a campaign
const getApplicationsByCampaign = async (req, res) => {
    try {
        // Only brands can view campaign applications
        if (req.user.role !== "BRAND") {
            return res.status(403).json({
                success: false,
                message: "Only brands can view campaign applications",
                data: null
            });
        }

        const campaignId = req.params.id;
        const brandId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(campaignId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid campaign ID",
                data: null
            });
        }

        const applications = await applicationService.getApplicationsByCampaign(
            campaignId,
            brandId,
            req.query
        );

        return res.status(200).json({
            success: true,
            message: "Applications fetched successfully",
            data: applications
        });

    } catch (error) {
        const statusCode = error.message === "Invalid application status"
            ? 400
            : error.message === "Campaign not found or unauthorized"
                ? 404
                : 500;

        return res.status(statusCode).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};
// Creator gets their own applications
const getMyApplications = async (req, res) => {
    try {
        // Only creators can view their applications
        if (req.user.role !== "CREATOR") {
            return res.status(403).json({
                success: false,
                message: "Only creators can view their applications",
                data: null
            });
        }

        const creatorId = req.user.id;

        const applications = await applicationService.getMyApplications(
            creatorId,
            req.query
        );

        return res.status(200).json({
            success: true,
            message: "Your applications fetched successfully",
            data: applications
        });

    } catch (error) {
        const statusCode = error.message === "Invalid application status"
            ? 400
            : 500;

        return res.status(statusCode).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};
// Brand updates application status
const updateApplicationStatus = async (req, res) => {
    try {
        // Only brands can update application status
        if (req.user.role !== "BRAND") {
            return res.status(403).json({
                success: false,
                message: "Only brands can update application status",
                data: null
            });
        }

        const applicationId = req.params.id;
        const brandId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(applicationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID",
                data: null
            });
        }

        const allowedStatuses = [
            "SHORTLISTED",
            "ACCEPTED",
            "REJECTED"
        ];

        const status = req.body?.status?.toUpperCase();

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status. Use SHORTLISTED, ACCEPTED or REJECTED",
                data: null
            });
        }

        const application = await applicationService.updateApplicationStatus(
            applicationId,
            brandId,
            status
        );

        return res.status(200).json({
            success: true,
            message: "Application status updated successfully",
            data: application
        });

    } catch (error) {
        const statusCode =
            error.message === "Application not found" ? 404 :
            error.message === "Unauthorized to update this application" ? 403 :
            error.message.startsWith("Cannot change application status") ? 400 :
            500;

        return res.status(statusCode).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};
// Creator withdraws their application
const withdrawApplication = async (req, res) => {
    try {
        // Only creators can withdraw applications
        if (req.user.role !== "CREATOR") {
            return res.status(403).json({
                success: false,
                message: "Only creators can withdraw applications",
                data: null
            });
        }

        const applicationId = req.params.id;
        const creatorId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(applicationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID",
                data: null
            });
        }

        const application = await applicationService.withdrawApplication(
            applicationId,
            creatorId
        );

        return res.status(200).json({
            success: true,
            message: "Application withdrawn successfully",
            data: application
        });

    } catch (error) {
        const statusCode =
            error.message === "Application not found or unauthorized" ? 404 :
            error.message.startsWith("Cannot withdraw an application") ? 400 :
            500;

        return res.status(statusCode).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

module.exports = {
    applyToCampaign,
    getApplicationsByCampaign,
    getMyApplications,
    updateApplicationStatus,
    withdrawApplication
};
