
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
    {
        collaborationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Collaboration",
            required: true
        },
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        receiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },
        isRead: {
            type: Boolean,
            default: false
        },
        readAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

messageSchema.index({ collaborationId: 1, createdAt: 1 });
messageSchema.index({ receiverId: 1, isRead: 1 });

module.exports =
    mongoose.models.Message ||
    mongoose.model("Message", messageSchema);
