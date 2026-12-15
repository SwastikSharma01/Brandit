
const collaborationService = require("../services/collaborationService");

// Create collaboration
const createCollaboration = async (req, res, next) => {
    try {
        const collaboration = await collaborationService.createCollaboration(
            req.params.applicationId,
            req.user.id
        );

        res.status(201).json({
            success: true,
            message: "Collaboration created successfully",
            data: collaboration
        });
    } catch (error) {
        next(error);
    }
};

// Get brand collaborations
const getBrandCollaborations = async (req, res, next) => {
    try {
        const collaborations =
            await collaborationService.getBrandCollaborations(req.user.id);

        res.status(200).json({
            success: true,
            data: collaborations
        });
    } catch (error) {
        next(error);
    }
};

// Get creator collaborations
const getCreatorCollaborations = async (req, res, next) => {
    try {
        const collaborations =
            await collaborationService.getCreatorCollaborations(req.user.id);

        res.status(200).json({
            success: true,
            data: collaborations
        });
    } catch (error) {
        next(error);
    }
};

// Update collaboration status
const updateCollaborationStatus = async (req, res, next) => {
    try {
        const collaboration =
            await collaborationService.updateCollaborationStatus(
                req.params.id,
                req.user.id,
                req.body.status
            );

        res.status(200).json({
            success: true,
            message: "Collaboration status updated",
            data: collaboration
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createCollaboration,
    getBrandCollaborations,
    getCreatorCollaborations,
    updateCollaborationStatus
};
