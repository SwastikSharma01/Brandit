
const Message = require("../models/Message");
const Collaboration = require("../models/Collaboration");

// Send a message
const sendMessage = async (collaborationId, senderId, content) => {
    if (!content || !content.trim()) {
        throw new Error("Message cannot be empty");
    }

    const collaboration = await Collaboration.findById(collaborationId);

    if (!collaboration || collaboration.status !== "ACTIVE") {
        throw new Error("Active collaboration not found");
    }

    const isParticipant =
        collaboration.brandId.toString() === senderId.toString() ||
        collaboration.creatorId.toString() === senderId.toString();

    if (!isParticipant) {
        throw new Error("You are not part of this collaboration");
    }

    const receiverId =
        collaboration.brandId.toString() === senderId.toString()
            ? collaboration.creatorId
            : collaboration.brandId;

    return Message.create({
        collaborationId,
        senderId,
        receiverId,
        content: content.trim()
    });
};

// Get conversation history
const getMessages = async (collaborationId, userId) => {
    const collaboration = await Collaboration.findById(collaborationId);

    if (!collaboration) {
        throw new Error("Collaboration not found");
    }

    const isParticipant =
        collaboration.brandId.toString() === userId.toString() ||
        collaboration.creatorId.toString() === userId.toString();

    if (!isParticipant) {
        throw new Error("Unauthorized access");
    }

    return Message.find({ collaborationId })
        .populate("senderId", "name")
        .sort({ createdAt: 1 });
};

// Mark received messages as read
const markMessagesAsRead = async (collaborationId, userId) => {
    return Message.updateMany(
        {
            collaborationId,
            receiverId: userId,
            isRead: false
        },
        {
            $set: {
                isRead: true,
                readAt: new Date()
            }
        }
    );
};

module.exports = {
    sendMessage,
    getMessages,
    markMessagesAsRead
};
