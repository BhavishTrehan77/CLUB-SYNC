const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        registrationNumber: {
            type: String,
            trim: true,
            match: [/^\d{9}$/, "Registration number must be exactly 9 digits."],
            unique: true,
            sparse: true
        },
        role: {
            type: String,
            enum: ["student", "club_admin", "super_admin"],
            default: "student"
        },
        isVerified: {
            type: Boolean,
            default: false
        },
        isActive: {
            type: Boolean,
            default: true
        },
        tokenVersion: {
            type: Number,
            default: 0
        },
        department: {
            type: String,
            trim: true,
            default: ""
        },
        year: {
            type: String,
            trim: true,
            default: ""
        },
        interests: {
            type: [String],
            default: []
        },
        resetPasswordToken: {
            type: String,
            default: null,
            select: false
        },
        resetPasswordExpire: {
            type: Date,
            default: null,
            select: false
        }
    },
    { timestamps: true }
);

UserSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }
    this.password = await bcrypt.hash(this.password, 10);
});

const User = mongoose.model("User", UserSchema);

module.exports = User;
