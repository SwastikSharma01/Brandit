const express = require("express");
const router = express.Router();

const devAuth = require("../../../../middleware/devAuth");
const applicationController = require("../controllers/applicationController");

router.use(devAuth);

// Creator views their own applications
router.get("/applications/my", applicationController.getMyApplications);

// Brand views applications for a campaign
router.get(
    "/campaigns/:id/applications",
    applicationController.getApplicationsByCampaign
);
// Brand updates application status
router.patch(
    "/applications/:id/status",
    applicationController.updateApplicationStatus
);
// Creator withdraws their application
router.patch(
    "/applications/:id/withdraw",
    applicationController.withdrawApplication
);

// Creator applies to a campaign
router.post("/campaigns/:id/apply", applicationController.applyToCampaign);

module.exports = router;