const mongoose = require("mongoose");

// A brand's review of a creator. One review per brand per creator.
const reviewSchema = new mongoose.Schema(
    {
        reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        creatorUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        rating: {
            type: Number,
            required: [true, "Rating is required"],
            min: [1, "Rating must be between 1 and 5"],
            max: [5, "Rating must be between 1 and 5"]
        },
        comment: {
            type: String,
            required: [true, "Comment is required"],
            trim: true,
            minlength: [5, "Comment must be at least 5 characters"],
            maxlength: [500, "Comment cannot exceed 500 characters"]
        }
    },
    { timestamps: true }
);

// Prevent duplicate reviews from the same brand for the same creator
reviewSchema.index({ reviewerId: 1, creatorUserId: 1 }, { unique: true });
reviewSchema.index({ creatorUserId: 1 });

module.exports = mongoose.models.Review || mongoose.model("Review", reviewSchema);
