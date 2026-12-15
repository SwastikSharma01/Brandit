
const express = require("express");
const router = express.Router();

const collaborationController = require("../controllers/collaborationController");
const { protect } = require("../../../middleware/authMiddleware");

// Create collaboration from accepted application
router.post(
    "/applications/:applicationId/collaborate",
    protect,
    collaborationController.createCollaboration
);

// Get brand collaborations
router.get(
    "/brand",
    protect,
    collaborationController.getBrandCollaborations
);

// Get creator collaborations
router.get(
    "/creator",
    protect,
    collaborationController.getCreatorCollaborations
);

// Update collaboration status
router.patch(
    "/:id/status",
    protect,
    collaborationController.updateCollaborationStatus
);

module.exports = router;
