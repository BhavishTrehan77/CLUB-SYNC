const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true
        },
        status: {
            type: String,
            enum: [
                "registered",
                "cancelled",
                "attended",
                "waitlisted"
            ],
            default: "registered"
        },
        registeredAt: {
            type: Date,
            default: Date.now
        },
        checkedInAt: {
            type: Date
        }
    },
    { timestamps: true }
);

// Prevent duplicate registrations for the same event
registrationSchema.index(
    { userId: 1, eventId: 1 },
    { unique: true }
);

registrationSchema.index({ eventId: 1, status: 1 });

const Registration = mongoose.model("Registration", registrationSchema);

module.exports = Registration;