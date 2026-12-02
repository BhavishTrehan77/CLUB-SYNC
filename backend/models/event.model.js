const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        clubId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Club",
            required: true
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        title: {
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
            enum: [
                "Workshop",
                "Hackathon",
                "Competition",
                "Seminar",
                "Fest",
                "Networking",
                "Audition",
                "Sports",
                "Other"
            ],
            required: true
        },
        poster: {
            type: String
        },
        venue: {
            type: String,
            required: true
        },
        startDate: {
            type: Date,
            required: true
        },
        endDate: {
            type: Date,
            required: true
        },
        registrationDeadline: {
            type: Date
        },
        registrationRequired: {
            type: Boolean,
            default: true
        },
        capacity: {
            type: Number,
            min: 1
        },
        status: {
            type: String,
            enum: ["draft", "published", "cancelled", "completed"],
            default: "draft"
        }
    },
    { timestamps: true }
);

// Indexes for event discovery
eventSchema.index({ status: 1, startDate: 1 });
eventSchema.index({ clubId: 1, startDate: 1 });
eventSchema.index({ category: 1, status: 1, startDate: 1 });

const Event = mongoose.model("Event", eventSchema);

module.exports = Event;