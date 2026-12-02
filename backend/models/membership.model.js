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
        role: {
            type: String,
            enum: ["member", "manager", "president"],
            default: "member"
        },
        status: {
            type: String,
            enum: ["active", "pending", "rejected"],
            default: "active"
        },
        joinedAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

// Prevent duplicate memberships
membershipSchema.index(
    { userId: 1, clubId: 1 },
    { unique: true }
);

membershipSchema.index({ clubId: 1, status: 1 });

const Membership = mongoose.model("Membership", membershipSchema);

module.exports = Membership;