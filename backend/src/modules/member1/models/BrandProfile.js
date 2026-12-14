const mongoose = require("mongoose");

const brandProfileSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        businessName: {
            type: String,
            required: [true, "Business name is required"],
            trim: true,
            maxlength: 120
        },

        category: {
            type: String,
            trim: true,
            maxlength: 60,
            default: ""
        },

        city: {
            type: String,
            required: [true, "City is required"],
            trim: true,
            maxlength: 60
        },

        address: { type: String, trim: true, maxlength: 250, default: "" },

        phone: {
            type: String,
            trim: true,
            maxlength: 20,
            default: ""
        },

        website: { type: String, trim: true, maxlength: 200, default: "" },

        description: { type: String, trim: true, maxlength: 1000, default: "" },

        logoUrl: { type: String, trim: true, maxlength: 500, default: "" },

        socialLinks: {
            instagram: { type: String, trim: true, default: "" },
            facebook: { type: String, trim: true, default: "" },
            linkedin: { type: String, trim: true, default: "" }
        }
    },
    {
        timestamps: true
    }
);

brandProfileSchema.index({ city: 1, category: 1 });

brandProfileSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.models.BrandProfile || mongoose.model("BrandProfile", brandProfileSchema);
