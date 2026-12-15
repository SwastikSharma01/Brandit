const CreatorProfile = require("../../member1/models/CreatorProfile");
const Shortlist = require("../models/Shortlist");
const AppError = require("../../member1/utils/AppError");
const { toObjectId, getRatingMap, toCreatorCard } = require("../utils/helpers");

// POST /api/shortlists   body: { creatorUserId, note? }
const addToShortlist = async (req, res) => {
    const creatorUserId = toObjectId(req.body.creatorUserId, "creatorUserId");

    const profile = await CreatorProfile.findOne({ userId: creatorUserId });
    if (!profile) throw new AppError("Creator not found", 404);

    const existing = await Shortlist.findOne({ brandId: req.user.id, creatorUserId });
    if (existing) throw new AppError("Creator is already in your shortlist", 409);

    const entry = await Shortlist.create({
        brandId: req.user.id,
        creatorUserId,
        note: req.body.note
    });

    res.status(201).json({ success: true, message: "Creator added to shortlist", data: entry });
};

// GET /api/shortlists – only the logged-in brand's shortlist
const getShortlist = async (req, res) => {
    const entries = await Shortlist.find({ brandId: req.user.id }).sort({ createdAt: -1 }).lean();
    const userIds = entries.map((e) => e.creatorUserId);

    const profiles = await CreatorProfile.find({ userId: { $in: userIds } }).lean();
    const ratingMap = await getRatingMap(userIds);

    const profileMap = {};
    profiles.forEach((p) => { profileMap[p.userId.toString()] = p; });

    const data = entries
        .filter((e) => profileMap[e.creatorUserId.toString()])
        .map((e) => ({
            note: e.note,
            addedAt: e.createdAt,
            creator: toCreatorCard(profileMap[e.creatorUserId.toString()], ratingMap, new Set([e.creatorUserId.toString()]))
        }));

    res.status(200).json({ success: true, message: "Shortlist fetched successfully", data });
};

// DELETE /api/shortlists/:creatorUserId
const removeFromShortlist = async (req, res) => {
    const creatorUserId = toObjectId(req.params.creatorUserId, "creatorUserId");
    const result = await Shortlist.deleteOne({ brandId: req.user.id, creatorUserId });

    if (result.deletedCount === 0) throw new AppError("Creator is not in your shortlist", 404);

    res.status(200).json({ success: true, message: "Creator removed from shortlist", data: null });
};

module.exports = { addToShortlist, getShortlist, removeFromShortlist };
