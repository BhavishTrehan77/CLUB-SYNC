const mongoose = require("mongoose");

const clubSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true
        },
        description: {
            type: String,
            required: true
        },
        category: {
            type: String,
            required: true,
            enum: [
                "Technology",
                "Cultural",
                "Sports",
                "Entrepreneurship",
                "Arts & Photography",
                "Social Impact",
                "Literary",
                "Academic",
                "Other"
            ]
        },
        logo: {
            type: String
        },
        coverImage: {
            type: String
        },
        socialLinks: {
            instagram: String,
            linkedin: String,
            website: String
        },
        whatsappLink: {
            type: String
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },
        rejectionReason: {
            type: String,
            default: null
        },

        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        approvedAt: {
            type: Date,
            default: null
        },
        isRecruiting: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

clubSchema.index({ category: 1, status: 1 });

const Club = mongoose.model("Club", clubSchema);

module.exports = Club;