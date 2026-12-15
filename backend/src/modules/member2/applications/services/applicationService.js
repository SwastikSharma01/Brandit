const Application = require("../models/Application");
const Campaign = require("../../campaigns/models/Campaign");

// Creator applies to a campaign
const applyToCampaign = async (applicationData) => {
    const campaign = await Campaign.findById(applicationData.campaignId);

    if (!campaign) {
        throw new Error("Campaign not found");
    }

    if (campaign.status !== "ACTIVE") {
        throw new Error("This campaign is not accepting applications");
    }

    if (campaign.applicationDeadline < new Date()) {
        throw new Error("Application deadline has passed");
    }

    const existingApplication = await Application.findOne({
        campaignId: applicationData.campaignId,
        creatorId: applicationData.creatorId
    });

    if (existingApplication) {
        throw new Error("You have already applied to this campaign");
    }

    try {
        return await Application.create(applicationData);
    } catch (error) {
        // Handle duplicate application race condition
        if (error.code === 11000) {
            throw new Error("You have already applied to this campaign");
        }

        throw error;
    }
};

// Brand gets applications for its campaign
const getApplicationsByCampaign = async (campaignId, brandId, filters = {}) => {
    const campaign = await Campaign.findOne({
        _id: campaignId,
        brandId
    });

    if (!campaign) {
        throw new Error("Campaign not found or unauthorized");
    }

    const query = { campaignId };

    if (filters.status) {
        const allowedStatuses = [
            "PENDING",
            "SHORTLISTED",
            "ACCEPTED",
            "REJECTED",
            "WITHDRAWN"
        ];

        const status = filters.status.toUpperCase();

        if (!allowedStatuses.includes(status)) {
            throw new Error("Invalid application status");
        }

        query.status = status;
    }

    return await Application.find(query).sort({ createdAt: -1 });
};

// Creator gets their own applications
const getMyApplications = async (creatorId, filters = {}) => {
    const query = { creatorId };

    if (filters.status) {
        const allowedStatuses = [
            "PENDING",
            "SHORTLISTED",
            "ACCEPTED",
            "REJECTED",
            "WITHDRAWN"
        ];

        const status = filters.status.toUpperCase();

        if (!allowedStatuses.includes(status)) {
            throw new Error("Invalid application status");
        }

        query.status = status;
    }

    return await Application.find(query).sort({ createdAt: -1 });
};

// Brand updates application status
const updateApplicationStatus = async (applicationId, brandId, newStatus) => {
    const application = await Application.findById(applicationId);

    if (!application) {
        throw new Error("Application not found");
    }

    const campaign = await Campaign.findOne({
        _id: application.campaignId,
        brandId
    });

    if (!campaign) {
        throw new Error("Unauthorized to update this application");
    }

    const allowedTransitions = {
        PENDING: ["SHORTLISTED", "ACCEPTED", "REJECTED"],
        SHORTLISTED: ["ACCEPTED", "REJECTED"]
    };

    const allowedNextStatuses = allowedTransitions[application.status] || [];

    if (!allowedNextStatuses.includes(newStatus)) {
        throw new Error(
            `Cannot change application status from ${application.status} to ${newStatus}`
        );
    }

    application.status = newStatus;

    await application.save();

    return application;
};

// Creator withdraws their application
const withdrawApplication = async (applicationId, creatorId) => {
    const application = await Application.findOne({
        _id: applicationId,
        creatorId
    });

    if (!application) {
        throw new Error("Application not found or unauthorized");
    }

    if (!["PENDING", "SHORTLISTED"].includes(application.status)) {
        throw new Error(
            `Cannot withdraw an application with status ${application.status}`
        );
    }

    application.status = "WITHDRAWN";

    await application.save();

    return application;
};

module.exports = {
    applyToCampaign,
    getApplicationsByCampaign,
    getMyApplications,
    updateApplicationStatus,
    withdrawApplication
};