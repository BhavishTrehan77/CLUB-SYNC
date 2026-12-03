const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema(
    {
        clubId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Club",
            required: true
        },
        authorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        authorName: {
            type: String,
            required: true,
            trim: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        body: {
            type: String,
            required: true,
            trim: true
        },
        tag: {
            type: String,
            enum: ["Update", "Urgent", "Recruitment", "Audition", "Opportunity", "Announcement"],
            default: "Update"
        },
        pinned: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

announcementSchema.index({ clubId: 1, createdAt: -1 });
announcementSchema.index({ createdAt: -1 });

const Announcement = mongoose.model("Announcement", announcementSchema);

module.exports = Announcement;
