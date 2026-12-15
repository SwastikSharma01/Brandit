const CreatorProfile = require("../../member1/models/CreatorProfile");
const Campaign = require("../../member2/campaigns/models/Campaign");
const Application = require("../../member2/applications/models/Application");
const Review = require("../models/Review");
const AppError = require("../../member1/utils/AppError");
const { toObjectId, getRatingMap } = require("../utils/helpers");

// true  = a brand may review only creators it worked with (ACCEPTED application on its campaign)
// false = any brand may review any creator (easier for demos)
const REQUIRE_ACCEPTED_COLLABORATION = true;

const hasWorkedTogether = async (brandId, creatorUserId) => {
    if (!REQUIRE_ACCEPTED_COLLABORATION) return true;
    const campaignIds = await Campaign.find({ brandId }).distinct("_id");
    const accepted = await Application.exists({
        creatorId: creatorUserId,
        campaignId: { $in: campaignIds },
        status: "ACCEPTED"
    });
    return Boolean(accepted);
};

// POST /api/reviews   body: { creatorUserId, rating, comment }   (BRAND only)
const createReview = async (req, res) => {
    const creatorUserId = toObjectId(req.body.creatorUserId, "creatorUserId");
    const rating = Number(req.body.rating);
    const comment = typeof req.body.comment === "string" ? req.body.comment.trim() : "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new AppError("Rating must be a whole number from 1 to 5", 400);
    }
    if (comment.length < 5 || comment.length > 500) {
        throw new AppError("Comment must be between 5 and 500 characters", 400);
    }
    if (creatorUserId.toString() === req.user.id) {
        throw new AppError("You cannot review yourself", 400);
    }

    const profile = await CreatorProfile.findOne({ userId: creatorUserId });
    if (!profile) throw new AppError("Creator not found", 404);

    if (!(await hasWorkedTogether(req.user.id, creatorUserId))) {
        throw new AppError("You can only review creators whose application you accepted", 403);
    }

    const duplicate = await Review.findOne({ reviewerId: req.user.id, creatorUserId });
    if (duplicate) throw new AppError("You have already reviewed this creator", 409);

    const review = await Review.create({
        reviewerId: req.user.id,
        creatorUserId,
        rating,
        comment
    });

    res.status(201).json({ success: true, message: "Review submitted successfully", data: review });
};

// GET /api/reviews/:userId – reviews + average rating for a creator
const getReviewsForCreator = async (req, res) => {
    const userId = toObjectId(req.params.userId, "user id");

    const reviews = await Review.find({ creatorUserId: userId })
        .sort({ createdAt: -1 })
        .populate("reviewerId", "name")
        .lean();

    const ratingMap = await getRatingMap([userId]);
    const summary = ratingMap[userId.toString()] || { average: 0, count: 0 };

    // Tells the frontend whether to show the review form
    let me = { canReview: false, alreadyReviewed: false };
    if (req.user.role === "BRAND") {
        const alreadyReviewed = reviews.some((r) => r.reviewerId && r.reviewerId._id.toString() === req.user.id);
        const eligible = await hasWorkedTogether(req.user.id, userId);
        me = { canReview: eligible && !alreadyReviewed, alreadyReviewed, eligible };
    }

    res.status(200).json({
        success: true,
        message: "Reviews fetched successfully",
        data: {
            average: summary.average,
            count: summary.count,
            me,
            reviews: reviews.map((r) => ({
                id: r._id.toString(),
                rating: r.rating,
                comment: r.comment,
                reviewerName: r.reviewerId ? r.reviewerId.name : "Deleted user",
                createdAt: r.createdAt
            }))
        }
    });
};

module.exports = { createReview, getReviewsForCreator };
