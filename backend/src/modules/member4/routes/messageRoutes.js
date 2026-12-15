
const express = require("express");
const router = express.Router();

const messageController = require("../controllers/messageController");
const { protect } = require("../../../middleware/authMiddleware");

// Send a message
router.post(
    "/:collaborationId",
    protect,
    messageController.sendMessage
);

// Get conversation history
router.get(
    "/:collaborationId",
    protect,
    messageController.getMessages
);

// Mark messages as read
router.patch(
    "/:collaborationId/read",
    protect,
    messageController.markMessagesAsRead
);

module.exports = router;
