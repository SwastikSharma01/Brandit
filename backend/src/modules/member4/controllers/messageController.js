
const messageService = require("../services/messageService");

// Send message
const sendMessage = async (req, res, next) => {
    try {
        const message = await messageService.sendMessage(
            req.params.collaborationId,
            req.user.id,
            req.body.content
        );

        res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: message
        });
    } catch (error) {
        next(error);
    }
};

// Get conversation history
const getMessages = async (req, res, next) => {
    try {
        const messages = await messageService.getMessages(
            req.params.collaborationId,
            req.user.id
        );

        res.status(200).json({
            success: true,
            data: messages
        });
    } catch (error) {
        next(error);
    }
};

// Mark messages as read
const markMessagesAsRead = async (req, res, next) => {
    try {
        const result = await messageService.markMessagesAsRead(
            req.params.collaborationId,
            req.user.id
        );

        res.status(200).json({
            success: true,
            message: "Messages marked as read",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    sendMessage,
    getMessages,
    markMessagesAsRead
};
