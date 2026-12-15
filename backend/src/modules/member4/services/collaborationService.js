
const mongoose = require("mongoose");

const Collaboration = require("../models/Collaboration");
const Application = require("../../member2/applications/models/Application");
const Campaign = require("../../member2/campaigns/models/Campaign");

// Create collaboration from an accepted application
const createCollaboration = async (applicationId, brandId) => {
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
        throw new Error("Invalid application ID");
    }

    const application = await Application.findById(applicationId);

    if (!application) {
        throw new Error("Application not found");
    }

    if (application.status !== "ACCEPTED") {
        throw new Error("Only accepted applications can become collaborations");
    }

    const campaign = await Campaign.findById(application.campaignId);

    if (!campaign || campaign.brandId.toString() !== brandId.toString()) {
        throw new Error("Unauthorized to create collaboration");
    }

    const existing = await Collaboration.findOne({ applicationId });

    if (existing) {
        throw new Error("Collaboration already exists");
    }

    return Collaboration.create({
        applicationId,
        campaignId: application.campaignId,
        brandId,
        creatorId: application.creatorId,
        title: campaign.title,
        agreedAmount: application.proposedPrice || campaign.budget,
        endDate: campaign.applicationDeadline
    });
};

// Get brand collaborations
const getBrandCollaborations = async (brandId) => {
    return Collaboration.find({ brandId })
        .populate("campaignId")
        .populate("creatorId", "name email")
        .sort({ createdAt: -1 });
};

// Get creator collaborations
const getCreatorCollaborations = async (creatorId) => {
    return Collaboration.find({ creatorId })
        .populate("campaignId")
        .populate("brandId", "name email")
        .sort({ createdAt: -1 });
};

// Update collaboration status
const updateCollaborationStatus = async (id, brandId, status) => {
    const collaboration = await Collaboration.findOne({
        _id: id,
        brandId
    });

    if (!collaboration) {
        throw new Error("Collaboration not found or unauthorized");
    }

    collaboration.status = status;
    return collaboration.save();
};

module.exports = {
    createCollaboration,
    getBrandCollaborations,
    getCreatorCollaborations,
    updateCollaborationStatus
};
