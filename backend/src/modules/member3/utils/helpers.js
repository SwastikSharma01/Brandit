const mongoose = require("mongoose");
const AppError = require("../../member1/utils/AppError");
const Review = require("../models/Review");
const Application = require("../../member2/applications/models/Application");

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Throws a 400 error for a bad id, otherwise returns an ObjectId
const toObjectId = (id, label = "id") => {
    if (!mongoose.isValidObjectId(id)) throw new AppError(`Invalid ${label}`, 400);
    return new mongoose.Types.ObjectId(id);
};

// { "<userId>": { average: 4.5, count: 2 } } for the given creator user ids
const getRatingMap = async (userIds) => {
    const rows = await Review.aggregate([
        { $match: { creatorUserId: { $in: userIds } } },
        { $group: { _id: "$creatorUserId", average: { $avg: "$rating" }, count: { $sum: 1 } } }
    ]);
    const map = {};
    rows.forEach((r) => {
        map[r._id.toString()] = { average: Math.round(r.average * 10) / 10, count: r.count };
    });
    return map;
};

// Average price each creator proposed in past applications (only real prices > 0)
const getAveragePriceMap = async (userIds) => {
    const rows = await Application.aggregate([
        { $match: { creatorId: { $in: userIds }, proposedPrice: { $gt: 0 } } },
        { $group: { _id: "$creatorId", average: { $avg: "$proposedPrice" } } }
    ]);
    const map = {};
    rows.forEach((r) => { map[r._id.toString()] = r.average; });
    return map;
};

// The creator object sent to the frontend
const toCreatorCard = (profile, ratingMap, shortlistedSet) => {
    const id = profile.userId.toString();
    return {
        userId: id,
        displayName: profile.displayName,
        bio: profile.bio,
        city: profile.city,
        categories: profile.categories,
        languages: profile.languages,
        platforms: profile.platforms,
        totalFollowers: profile.totalFollowers,
        avatarUrl: profile.avatarUrl,
        verificationStatus: profile.verification?.status || "UNVERIFIED",
        rating: ratingMap[id] || { average: 0, count: 0 },
        isShortlisted: shortlistedSet ? shortlistedSet.has(id) : false
    };
};

module.exports = { escapeRegex, toObjectId, getRatingMap, getAveragePriceMap, toCreatorCard };
