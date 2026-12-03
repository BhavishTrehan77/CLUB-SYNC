const mongoose = require("mongoose");

const membershipSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        clubId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Club",
            required: true
        },
        applicantName: {
            type: String,
            trim: true
        },
        applicantEmail: {
            type: String,
            trim: true,
            lowercase: true
        },
        registrationNumber: {
            type: String,
            trim: true,
            match: [/^\d{9}$/, "Registration number must be exactly 9 digits."]
        },
        department: {
            type: String,
            trim: true
        },
        year: {
            type: String,
            trim: true
        },
        phone: {
            type: String,
            trim: true
        },
        preferredWing: {
            type: String,
            trim: true
        },
        motivation: {
            type: String,
            trim: true
        },
        portfolioUrl: {
            type: String,
            trim: true
        },
        requestedRole: {
            type: String,
            enum: ["member", "manager", "president"],
            default: "member"
        },
        role: {
            type: String,
            enum: ["member", "manager", "president"],
            default: null
        },
        status: {
            type: String,
            enum: ["active", "pending", "rejected"],
            default: "pending"
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        reviewedAt: {
            type: Date,
            default: null
        },
        joinedAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

// Prevent duplicate pending or active memberships while allowing rejected applicants to re-apply
membershipSchema.index(
    { userId: 1, clubId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: { $in: ["pending", "active"] }
        }
    }
);
membershipSchema.index(
    { clubId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            role: "president",
            status: "active"
        }
    }
);
membershipSchema.index({ clubId: 1, status: 1, createdAt: -1 });
membershipSchema.index({ userId: 1, createdAt: -1 });

const Membership = mongoose.model("Membership", membershipSchema);

module.exports = Membership;
