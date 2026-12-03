const mongoose = require("mongoose");

const clubAdminAssignmentSchema = new mongoose.Schema(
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
        assignedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        assignedAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ["active", "revoked"],
            default: "active"
        },
        revokedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        revokedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

// Only one active assignment per (userId, clubId) pair; revoked history is preserved.
clubAdminAssignmentSchema.index(
    { userId: 1, clubId: 1 },
    {
        unique: true,
        partialFilterExpression: { status: "active" }
    }
);
clubAdminAssignmentSchema.index({ clubId: 1, status: 1 });
clubAdminAssignmentSchema.index({ userId: 1, status: 1 });

const ClubAdminAssignment = mongoose.model(
    "ClubAdminAssignment",
    clubAdminAssignmentSchema
);

module.exports = ClubAdminAssignment;
