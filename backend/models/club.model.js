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
        tagline: {
            type: String,
            trim: true,
            default: ""
        },
        specialty: {
            type: String,
            trim: true,
            default: ""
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
        tags: {
            type: [String],
            default: []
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
        meetingSpot: {
            type: String,
            trim: true,
            default: ""
        },
        meetingTime: {
            type: String,
            trim: true,
            default: ""
        },
        foundedYear: {
            type: Number
        },
        followersCount: {
            type: Number,
            default: 0,
            min: 0
        },
        coreTeam: [
            {
                name: { type: String, trim: true },
                role: { type: String, trim: true },
                batch: { type: String, trim: true }
            }
        ],
        pastEventsSummary: {
            type: [String],
            default: []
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
clubSchema.index({ status: 1, createdAt: -1 });
clubSchema.index({ createdBy: 1, createdAt: -1 });

const Club = mongoose.model("Club", clubSchema);

module.exports = Club;
