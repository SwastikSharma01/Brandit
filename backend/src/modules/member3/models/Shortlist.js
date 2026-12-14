const mongoose = require("mongoose");

// One document = one creator saved by one brand.
const shortlistSchema = new mongoose.Schema(
    {
        brandId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        creatorUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        note: { type: String, trim: true, maxlength: 300, default: "" }
    },
    { timestamps: true }
);

// Prevent duplicate entries
shortlistSchema.index({ brandId: 1, creatorUserId: 1 }, { unique: true });

module.exports = mongoose.models.Shortlist || mongoose.model("Shortlist", shortlistSchema);
